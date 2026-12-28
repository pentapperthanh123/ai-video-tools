"""Sinh giọng cho một tập 3D: đọc vo.json, căn phụ đề theo displayText, xuất VO + timing + beats + SRT.

Dùng chung cho mọi tập. Mỗi tập có tools/build_vo.py gọi run():
    python projects/hue-3d/episodes/ep02/tools/build_vo.py             # đọc phần còn thiếu trong cache rồi ghép
    python projects/hue-3d/episodes/ep02/tools/build_vo.py --check     # chỉ kiểm chữ và mốc, không gọi máy đọc
    python projects/hue-3d/episodes/ep02/tools/build_vo.py --voice hai-dang --tempo 1.02

Khác core/audio/make_episode_vo.py (dùng lại synth/align của nó, không sửa nó):
  - máy đọc spokenText, phụ đề hiện displayText (402,6 m <-> bốn trăm linh hai phẩy sáu mét);
  - mỗi câu trong đoạn (phrases) có ngữ điệu riêng: rate/pitch/volume cho edge-tts, temperature/top_k/top_p/
    repetition_penalty/pause_scale/speed/take cho vieneu (Portal ghi khi agent phân tích lời thoại); khoảng nghỉ đặt theo dấu câu: comma ở dấu phẩy,
    pause sau câu, gap_after_sec sau đoạn;
  - mốc hình/tiếng (beats.json, beats.ts) lấy từ beats.map.json theo đúng tiếng được đọc.
"""

from __future__ import annotations

import argparse
import asyncio
import difflib
import hashlib
import json
import re
import sys
import time
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf

STUDIO_ROOT = Path(__file__).resolve().parents[3]
EP_DIR = Path()  # run() đặt theo tập
BEAT_MAP: list[dict] = []
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.audio import make_episode_vo as mv  # noqa: E402
from core.audio.tts_common import load_dotenv  # noqa: E402
from core.paths import load_project  # noqa: E402

SR = mv.SR
SILENCE_DB = -46.0  # dưới mức này coi là lặng
MAX_CAPTION = 44
UNIT = {"m": "mét"}  # chữ viết tắt trên phụ đề <-> tiếng được đọc

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def rel(p: Path) -> str:
    return p.relative_to(STUDIO_ROOT).as_posix()


def put(p: Path, text: str) -> None:
    """Ghi file chữ; trên Windows file có thể đang bị Portal mở, đợi rồi ghi lại."""
    for wait in (0.1, 0.2, 0.4, 0.8, 1.6, 0):
        try:
            p.write_text(text, encoding="utf-8", newline="\n")
            return
        except OSError:
            if not wait:
                raise
            time.sleep(wait)


def phrases_of(sc: dict) -> list[dict]:
    """Các câu của một đoạn; đoạn không khai báo thì đọc liền một hơi."""
    return sc.get("phrases") or [{"say": sc["spokenText"]}]


# ---------------------------------------------------------------- kiểm chữ
# Tập nào cũng kết ở câu chốt nội dung: không móc sang tập khác, đuôi không quá dài.
NEXT_EPISODE = re.compile(r"tập\s+(sau|tới|kế|tiếp)|(phần|video|kỳ)\s+(sau|tới|tiếp theo)|hẹn gặp lại|đón xem", re.I)
TAIL_SEC = (0.5, 1.5)


def check_script(cfg: dict) -> list[str]:
    err: list[str] = []
    chapters = [c["id"] for c in cfg["chapters"]]
    scenes = cfg["scenes"]
    if not 0.80 <= float(cfg["tempo"]) <= 1.20:
        err.append(f"tempo {cfg['tempo']} nằm ngoài 0.80-1.20")
    if not TAIL_SEC[0] <= float(cfg["tail_sec"]) <= TAIL_SEC[1]:
        err.append(f"tail_sec {cfg['tail_sec']} nằm ngoài {TAIL_SEC[0]}-{TAIL_SEC[1]}")
    for i, sc in enumerate(scenes):
        sid = sc["id"]
        for key in ("displayText", "spokenText", "text"):
            s = sc[key]
            if s != unicodedata.normalize("NFC", s):
                err.append(f"{sid}.{key}: chưa chuẩn hóa NFC")
            if "  " in s or re.search(r"\s[,.;:?!]", s):
                err.append(f"{sid}.{key}: thừa khoảng trắng")
            if hit := NEXT_EPISODE.search(s):
                err.append(f"{sid}.{key}: còn lời móc sang tập khác ('{hit.group(0)}')")
        if sc["text"] != sc["spokenText"]:
            err.append(f"{sid}: text khác spokenText")
        if re.search(r"\d|TS\.|\bm\b", sc["spokenText"]):
            err.append(f"{sid}: spokenText còn chữ số hoặc viết tắt")
        if " ".join(sc["captions"]) != sc["displayText"]:
            err.append(f"{sid}: captions ghép lại không ra displayText")
        err += [f"{sid}: phụ đề dài {len(c)} ký tự: {c}" for c in sc["captions"] if len(c) > MAX_CAPTION]
        if sc["chapter"] not in chapters:
            err.append(f"{sid}: chương {sc['chapter']} chưa khai báo")
        if not 0.80 <= float(sc.get("tempo", cfg["tempo"])) <= 1.20:
            err.append(f"{sid}: tempo ngoài 0.80-1.20")
        last_of_chapter = i + 1 < len(scenes) and scenes[i + 1]["chapter"] != sc["chapter"]
        if last_of_chapter and not 0.25 <= float(sc["gap_after_sec"]) <= 0.70:
            err.append(f"{sid}: nghỉ giữa chương {sc['gap_after_sec']} ngoài 0.25-0.70")
        if " ".join(p["say"] for p in phrases_of(sc)) != sc["spokenText"]:
            err.append(f"{sid}: phrases ghép lại không ra spokenText")
        err += [f"{sid}: speed {p['speed']} ngoài 0.85-1.15" for p in phrases_of(sc) if not 0.85 <= float(p.get("speed") or 1.0) <= 1.15]
    ids = {s["id"]: s for s in scenes}
    seen: set[str] = set()
    for b in BEAT_MAP:
        if b["key"] in seen:
            err.append(f"beat trùng tên {b['key']}")
        seen.add(b["key"])
        if b["scene"] not in ids:
            err.append(f"beat {b['key']}: không có đoạn {b['scene']}")
        elif find_phrase([mv.norm(t) for t in ids[b["scene"]]["spokenText"].split()], b["at"]) is None:
            err.append(f"beat {b['key']}: không thấy cụm '{b['at']}'")
    return err


def find_phrase(tokens: list[str], phrase: str) -> tuple[int, int] | None:
    want = [mv.norm(w) for w in phrase.split()]
    for i in range(len(tokens) - len(want) + 1):
        if tokens[i : i + len(want)] == want:
            return i, i + len(want) - 1
    return None


# ---------------------------------------------------------------- đọc máy
async def edge_words(text: str, voice: str, mp3: Path, prosody: dict[str, str]) -> list[dict]:
    """edge-tts với mốc thật từng tiếng. Dịch vụ hay ngắt giữa chừng nên thử lại nhiều lần, không nhận mốc ước lượng."""
    import edge_tts

    tmp = mp3.with_suffix(".tmp.mp3")
    need = 0.6 * len(text.split())
    for attempt in range(12):
        words: list[dict] = []
        try:
            with tmp.open("wb") as f:
                async for ch in edge_tts.Communicate(text, voice, **prosody, boundary="WordBoundary").stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
            if tmp.stat().st_size > 0 and len(words) >= need:
                tmp.replace(mp3)
                return words
            print(f"    thử lại {attempt + 1}: thiếu mốc tiếng ({len(words)})", flush=True)
        except Exception as e:  # mạng ngắt hoặc bị giới hạn nhịp gọi
            print(f"    thử lại {attempt + 1}: {type(e).__name__}", flush=True)
        await asyncio.sleep(min(12, 2 + attempt * 1.5))
    tmp.unlink(missing_ok=True)
    raise RuntimeError(f"edge-tts không đọc được: {text[:50]}")


async def raw_audio(sc: dict, ph: dict, cfg: dict, cache: Path, gate: asyncio.Semaphore) -> tuple[Path, list[dict]]:
    engine, voice, text = cfg["engine"], cfg["voice"], ph["say"]
    prosody = mv.edge_prosody(ph)
    tuning = mv.line_tuning(ph, sc, cfg)  # chỉ vieneu: thông số riêng của câu, rồi tới đoạn, rồi tới cả tập
    # chỉ vieneu: `take` là lượt đọc đã chọn cho riêng câu này; đổi seed của đoạn thì mọi câu trong đoạn vẫn đổi theo
    seed = int(sc.get("seed", cfg.get("seed", 0))) + int(ph.get("take") or 0)
    if engine == "vieneu":
        src = mv.cache_source(voice, await asyncio.to_thread(mv.voice_sig, voice, cache), seed, text, **tuning)
    else:
        src = mv.edge_cache_source(voice, text, prosody) if engine == "edge-tts" else f"{engine}|{voice}||{text}"  # cùng khóa cache với core
    h = hashlib.sha256(src.encode()).hexdigest()[:16]
    audio, meta = cache / f"{h}{'.mp3' if engine == 'edge-tts' else '.wav'}", cache / f"{h}.json"
    if not (audio.is_file() and audio.stat().st_size > 0 and meta.is_file()):
        async with gate:
            print(f"  đọc [{engine}:{voice}] {sc['id']}: {text[:32]}", flush=True)
            if engine == "edge-tts":
                words = await edge_words(text, voice, audio, prosody)
            elif engine == "saydi":
                words = mv.synth_saydi(text, voice, audio)
            elif engine == "vieneu":
                words = await asyncio.to_thread(mv.synth_vieneu, text, voice, audio, seed, **tuning)
            else:
                raise SystemExit(f"engine lạ: {engine}")
            meta.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            if engine == "edge-tts":
                await asyncio.sleep(0.6)
    return audio, json.loads(meta.read_text(encoding="utf-8"))


def tighten(x: np.ndarray, words: list[dict], max_pause: float) -> tuple[np.ndarray, list[dict]]:
    """Cắt lặng đầu/cuối, ghìm quãng lặng bên trong về max_pause; dời mốc tiếng theo."""
    hop = int(0.005 * SR)
    mono = np.abs(x).mean(axis=1)
    n = len(mono) // hop
    env = np.sqrt((mono[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12)
    loud = 20 * np.log10(env) > SILENCE_DB
    idx = np.flatnonzero(loud)
    first, last = idx[0] * hop, (idx[-1] + 1) * hop
    cuts: list[tuple[int, int]] = []
    head = max(0, first - int(0.015 * SR))
    if head:
        cuts.append((0, head))
    gaps = np.flatnonzero(np.diff(idx) > 1)
    for g in gaps:
        a, b = (idx[g] + 1) * hop, idx[g + 1] * hop
        if b - a > max_pause * SR:
            cuts.append((a + int(0.6 * max_pause * SR), b - int(0.4 * max_pause * SR)))
    tail = min(len(x), last + int(0.06 * SR))
    if tail < len(x):
        cuts.append((tail, len(x)))
    keep = np.ones(len(x), bool)
    for a, b in cuts:
        keep[a:b] = False
    out = x[keep].copy()
    f = int(0.006 * SR)
    out[:f] *= np.linspace(0, 1, f)[:, None]
    out[-f:] *= np.linspace(1, 0, f)[:, None]

    def shift(t: float) -> float:
        s = t * SR
        return max(0.0, (s - sum(min(b, s) - a for a, b in cuts if a < s)) / SR)

    return out, [{"t": shift(w["t"]), "d": max(0.02, shift(w["t"] + w["d"]) - shift(w["t"])), "w": w["w"]} for w in words]


def breathe(x: np.ndarray, toks: list[dict], comma: float) -> tuple[np.ndarray, list[dict]]:
    """Đặt quãng lặng sau mỗi dấu phẩy, hai chấm bên trong câu đúng bằng `comma` giây (thêm hoặc bớt ngay giữa chỗ lặng)."""
    hop = int(0.005 * SR)
    out, toks = x, [dict(t) for t in toks]
    for i in range(len(toks) - 2, -1, -1):
        if toks[i]["tok"][-1] not in ",:;.!?":
            continue
        mono = np.abs(out).mean(axis=1)
        lo_sec = max(0.0, toks[i]["s"], toks[i]["e"] - 0.18)
        hi_sec = min(len(mono) / SR, toks[i + 1]["s"] + 0.36)
        if toks[i + 1]["tok"][-1] in ",:;.!?":
            hi_sec = min(hi_sec, max(lo_sec, toks[i + 1]["e"] - 0.04))
        lo, hi = int(lo_sec * SR), int(hi_sec * SR)
        n = (hi - lo) // hop
        if n <= 0:
            continue
        env = 20 * np.log10(np.sqrt((mono[lo : lo + n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12))
        c = int(env.argmin())
        if env[c] >= SILENCE_DB:
            # Không có chỗ lặng thật trong cửa sổ tìm kiếm -> tuyệt đối không cắt ngang chữ đang đọc để chèn 0
            continue
        a = b = c
        while a > 0 and env[a - 1] < SILENCE_DB:
            a -= 1
        while b < n - 1 and env[b + 1] < SILENCE_DB:
            b += 1
        have, at = (b - a + 1) * hop, lo + c * hop + hop // 2
        delta = int(comma * SR) - have
        if delta > 0:
            f = min(int(0.004 * SR), at, len(out) - at)
            left, right = out[:at].copy(), out[at:].copy()
            if f > 0:
                left[-f:] *= np.linspace(1, 0, f)[:, None]
                right[:f] *= np.linspace(0, 1, f)[:, None]
            out = np.concatenate([left, np.zeros((delta, 2), np.float32), right])
        elif delta < 0:
            cut_lo = max(0, lo + (a + b + 1) * hop // 2 + delta // 2)
            cut_hi = min(len(out), cut_lo - delta)
            delta = cut_lo - cut_hi
            out = np.concatenate([out[:cut_lo], out[cut_hi:]])
        else:
            continue
        for t in toks[i + 1 :]:
            t["s"], t["e"] = t["s"] + delta / SR, t["e"] + delta / SR
    return out, toks


def to_display(spoken: list[dict], display: str) -> list[dict]:
    """Mốc của từng chữ hiển thị. Số và viết tắt nhận mốc của cả cụm tiếng đọc ra chúng."""
    d_tok = display.split()
    a = [mv.norm(t["tok"]) for t in spoken]
    b = [UNIT.get(mv.norm(t), mv.norm(t)) for t in d_tok]
    out: list[dict] = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            out += [{"tok": d_tok[j1 + k], "s": spoken[i1 + k]["s"], "e": spoken[i1 + k]["e"]} for k in range(j2 - j1)]
        elif op == "replace":
            s, e = spoken[i1]["s"], spoken[i2 - 1]["e"]
            weight = [max(1, len(b[j])) for j in range(j1, j2)]
            t = s
            for j, w in zip(range(j1, j2), weight):
                step = (e - s) * w / sum(weight)
                out.append({"tok": d_tok[j], "s": t, "e": t + step})
                t += step
        else:
            raise SystemExit(f"Chữ hiển thị và chữ đọc lệch nhau ({op}): {a[i1:i2]} / {d_tok[j1:j2]}")
    return out


# ---------------------------------------------------------------- ghép
def caption_cues(tokens: list[dict], phrases: list[str]) -> list[dict]:
    cues, k = [], 0
    for p in phrases:
        n = len(p.split())
        part = tokens[k : k + n]
        cues.append({"start": part[0]["s"], "end": part[-1]["e"], "text": p})
        k += n
    return cues


async def build(args: argparse.Namespace) -> int:
    cfg = json.loads((EP_DIR / "vo.json").read_text(encoding="utf-8"))
    cfg["voice"], cfg["engine"], cfg["tempo"] = args.voice or cfg["voice"], args.engine or cfg["engine"], args.tempo or cfg["tempo"]
    errors = check_script(cfg)
    if errors:
        print("LỖI vo.json / beats.map.json:\n  " + "\n  ".join(errors))
        return 1
    n_syl = sum(len(s["spokenText"].split()) for s in cfg["scenes"])
    print(f"vo.json: {len(cfg['chapters'])} chương, {len(cfg['scenes'])} đoạn, {n_syl} tiếng, {len(BEAT_MAP)} mốc: hợp lệ")
    if args.check:
        return 0

    load_dotenv(STUDIO_ROOT)  # khóa API của saydi, chỉ khi đổi engine
    proj = load_project("hue-3d")
    ep = cfg["ep"]
    out_dir = EP_DIR / "out"
    cache = out_dir / "vo_cache"
    cache.mkdir(parents=True, exist_ok=True)
    gate = asyncio.Semaphore(1)
    raw = [await asyncio.gather(*(raw_audio(sc, ph, cfg, cache, gate) for ph in phrases_of(sc))) for sc in cfg["scenes"]]

    cursor = float(cfg["lead_in_sec"])
    parts: list[tuple[int, np.ndarray]] = []
    scenes, words, spoken_words, cues, beats = [], [], [], [], []
    for sc, takes in zip(cfg["scenes"], raw):
        begin, toks = cursor, []
        for k, (ph, (audio, meta)) in enumerate(zip(phrases_of(sc), takes)):
            tempo = float(sc.get("tempo", cfg["tempo"])) * (float(ph.get("speed") or 1.0) if cfg["engine"] == "vieneu" else 1.0)
            wav = cache / f"{audio.stem}_t{tempo:.3f}.wav"
            mv.to_wav(audio, wav, tempo)
            x, _ = sf.read(str(wav), dtype="float32", always_2d=True)
            x, meta = tighten(x, [{"t": w["t"] / tempo, "d": w["d"] / tempo, "w": w["w"]} for w in meta], 1.0)
            x, said = breathe(x, mv.align(ph["say"], meta), float(ph.get("comma", cfg["comma_sec"])))
            parts.append((int(round(cursor * SR)), x))
            toks += [{**t, "s": t["s"] + cursor, "e": max(t["e"], t["s"] + 0.05) + cursor} for t in said]
            cursor += len(x) / SR + (float(ph.get("pause", 0)) if k + 1 < len(takes) else 0)
        shown = to_display(toks, sc["displayText"])
        dur, cursor = cursor - begin, begin
        scenes.append({"id": sc["id"], "chapter": sc["chapter"], "audio_start": round(cursor, 3), "audio_end": round(cursor + dur, 3), "speech_end": round(toks[-1]["e"], 3), "tempo": float(sc.get("tempo", cfg["tempo"]))})
        words += [{"scene": sc["id"], "w": t["tok"], "s": round(t["s"], 3), "e": round(t["e"], 3)} for t in shown]
        spoken_words += [{"w": t["tok"], "s": round(t["s"], 3), "e": round(t["e"], 3)} for t in toks]
        cues += caption_cues(shown, sc["captions"])
        norm = [mv.norm(t["tok"]) for t in toks]
        for b in (b for b in BEAT_MAP if b["scene"] == sc["id"]):
            i, j = find_phrase(norm, b["at"])
            t = toks[j]["e"] if b.get("edge") == "end" else toks[i]["s"]
            beats.append({"key": b["key"], "scene": sc["id"], "t": round(t + b.get("offset", 0.0), 3), "what": b["what"]})
        cursor += dur + float(sc["gap_after_sec"])

    total = round(scenes[-1]["audio_end"] + float(cfg["tail_sec"]), 3)
    for i, s in enumerate(scenes):
        s["start"] = 0.0 if i == 0 else round((scenes[i - 1]["audio_end"] + s["audio_start"]) / 2, 3)
    for i, s in enumerate(scenes):
        s["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total
    chapters = []
    for c in cfg["chapters"]:
        own = [s for s in scenes if s["chapter"] == c["id"]]
        chapters.append({**c, "start": own[0]["start"], "end": own[-1]["end"]})
    for a, b in zip(cues, cues[1:] + [None]):  # giữ phụ đề tới câu sau, không chớp tắt
        a["end"] = b["start"] if b and b["start"] - a["end"] < 0.6 else a["end"] + 0.3

    vo = np.zeros((int(round(total * SR)), 2), np.float32)
    for at, x in parts:
        vo[at : at + len(x)] += x
    vo_wav = out_dir / f"{ep}_vo.wav"
    sf.write(str(vo_wav), vo, SR, subtype="PCM_24")

    srt = "\n".join(f"{i + 1}\n{mv.fmt(c['start'])} --> {mv.fmt(c['end'])}\n{c['text']}\n" for i, c in enumerate(cues))
    code = proj.short_name(ep)  # tập phụ: thư mục tên dài, file trong assets/public theo mã ngắn
    for p in (out_dir / f"{ep}.srt", proj.public / "subtitles" / f"{code}.srt", proj.public / "subtitles" / f"{code}.3d.srt"):
        put(p, srt)

    def dump(p: Path, obj: object, indent: int | None = 1) -> None:
        put(p, json.dumps(obj, ensure_ascii=False, indent=indent) + "\n")

    dump(out_dir / "vo_timing.json", {
        "ep": ep, "engine": cfg["engine"], "voice": cfg["voice"], "tempo": cfg["tempo"], "fps": 30, "durationSec": total, "syllables": n_syl,
        "chapters": chapters, "scenes": scenes, "words": words, "spoken": spoken_words, "cues": [{**c, "start": round(c["start"], 3), "end": round(c["end"], 3)} for c in cues],
    })
    dump(EP_DIR / "captions.json", {"_doc": "Tự sinh từ vo.json (trường captions) bằng tools/build_vo.py.", "phrases": [c["text"] for c in cues]}, 2)
    lines = ",\n".join("  " + json.dumps(b, ensure_ascii=False) for b in beats)
    put(EP_DIR / "beats.json", f"[\n{lines}\n]\n")

    src = proj.src_episode_dir(ep)
    head = f"// Tự sinh từ episodes/{ep}/vo.json bằng episodes/{ep}/tools/build_vo.py. Không sửa tay.\n"
    rows = "\n".join(f'    {{ id: "{s["id"]}", start: {s["start"]}, end: {s["end"]} }},' for s in scenes)
    put(src / "timing.ts",
        head + 'import type { Timing } from "@core/engine/types";\n\n'
        f"export const TIMING: Timing = {{\n  fps: 30,\n  durationSec: {total},\n  scenes: [\n{rows}\n  ],\n}};\n")
    beat_rows = "\n".join(f"  {b['key']}: {b['t']}, // {b['what']}" for b in beats)
    ch_rows = "\n".join(f'  {{ id: "{c["id"]}", title: {json.dumps(c["title"], ensure_ascii=False)}, start: {c["start"]}, end: {c["end"]} }},' for c in chapters)
    put(src / "beats.ts",
        head + f"/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/{ep}/beats.map.json). */\n"
        f"export const BEATS = {{\n{beat_rows}\n}} as const;\n\nexport const CHAPTERS = [\n{ch_rows}\n] as const;\n")

    voiced = sum(s["audio_end"] - s["audio_start"] for s in scenes)
    print(f"{ep}: {total:.2f} s thân tập ({n_syl / voiced:.2f} tiếng/giây), {len(cues)} câu phụ đề -> {rel(vo_wav)}")
    for c in chapters:
        print(f"   {c['id']} {c['title']:24s} {c['start']:6.2f} -> {c['end']:6.2f}  ({c['end'] - c['start']:.2f} s)")
    for s in scenes:
        print(f"      {s['id']:22s} {s['start']:6.2f} -> {s['end']:6.2f}  tempo {s['tempo']}")
    return 0


def run(ep_dir: Path) -> int:
    global EP_DIR, BEAT_MAP
    EP_DIR = ep_dir
    BEAT_MAP = json.loads((EP_DIR / "beats.map.json").read_text(encoding="utf-8"))
    ap = argparse.ArgumentParser(description=f"Sinh giọng {ep_dir.name}")
    ap.add_argument("--check", action="store_true", help="chỉ kiểm vo.json và beats.map.json")
    ap.add_argument("--engine", choices=mv.ENGINES)
    ap.add_argument("--voice")
    ap.add_argument("--tempo", type=float)
    return asyncio.run(build(ap.parse_args()))

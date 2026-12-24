"""Generate a micro-episode voiceover with word timing (VieNeu-TTS voices and clones, edge-tts, or SaydiVoice).

Input  episodes/<ep>/vo.json
  {
    "ep": "ep01",
    "engine": "vieneu",               # "vieneu" (local server, `pnpm voice`) | "edge-tts" | "saydi"
    "voice": "quang-son",             # vieneu library id (preset or "clone-…"), edge-tts voice, or SaydiVoice id
    "seed": 0,                        # vieneu: same seed → same reading; a scene may carry its own "seed"; "take" is added to it
    "tempo": 1.06,                    # ffmpeg atempo applied after synthesis
    "gap_sec": 0.35,                  # silence between scenes
    "lead_in_sec": 0.25,              # silence before the first word
    "tail_sec": 0.7,                  # silence after the last word
    "scenes": [ {"id": "ep01-s01-hook", "text": "Lời đọc cảnh 1 …"}, … ]
  }

    python scripts/make_episode_vo.py --ep ep01 [--engine vieneu|edge-tts|saydi] [--voice quang-son]
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
import wave
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project  # noqa: E402

# Data paths are PROJECT-relative: ROOT becomes projects/<slug>/ in main() (--project or studio default).
ROOT = STUDIO_ROOT
PROJ = None
from core.audio.tts_common import list_saydi_voices, load_dotenv, speak_saydi  # noqa: E402
from core.audio.vieneu_client import cache_source, line_tuning, synth_vieneu, voice_sig  # noqa: E402
SR = 48000
ENGINES = ("vieneu", "edge-tts", "saydi")
PUNCT_BREAK = set(".,!?;:—…")
MAX_CUE_CHARS = 38

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")



# episodes/<dir> → video/src/episodes/<dir> and public/subtitles/<name>.srt (bonus folder has a long name)

def norm(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    return re.sub(r"[^\w]+", "", s)


def proportional_words(text: str, dur_sec: float) -> list[dict]:
    """Fallback word boundaries weighted by token length + punctuation pause when engine omits WordBoundary."""
    toks = [m.group(0) for m in re.finditer(r"\S+", text)]
    if not toks:
        return []
    weights = [max(1.0, len(re.sub(r"[^\w]+", "", t))) + (1.8 if t[-1] in PUNCT_BREAK else 0.0) for t in toks]
    total_w = sum(weights) or 1.0
    t_cur = 0.0
    out: list[dict] = []
    for tok, w in zip(toks, weights):
        d = dur_sec * (w / total_w)
        out.append({"t": t_cur, "d": d, "w": tok})
        t_cur += d
    return out


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def infer_engine(voice: str) -> str:
    """Engine a voice id belongs to, for configs that name only the voice (project default). Portal twin: tts-engine.mjs."""
    if voice.endswith("Neural"):
        return "edge-tts"
    return "saydi" if voice.startswith(("vi-", "vc_")) else "vieneu"


def synth_saydi(text: str, voice: str, out_wav: Path, model: str = "tts-1") -> list[dict]:
    """Call SaydiVoice official API (POST /v1/audio/speech) and return proportional word timings."""
    audio_bytes = speak_saydi(text, voice, root=STUDIO_ROOT, model=model, response_format="wav")
    out_wav.write_bytes(audio_bytes)
    dur = probe_duration(out_wav)
    return proportional_words(text, dur)


def edge_prosody(line: dict) -> dict[str, str]:
    """A line's `rate`/`volume` (percent) and `pitch` (Hz) as edge-tts arguments."""
    return {"rate": f"{int(line.get('rate') or 0):+d}%", "pitch": f"{int(line.get('pitch') or 0):+d}Hz", "volume": f"{int(line.get('volume') or 0):+d}%"}


def edge_cache_source(voice: str, text: str, prosody: dict[str, str]) -> str:
    plain = set(prosody.values()) == {"+0%", "+0Hz"}
    return f"{voice}|{text}" + ("" if plain else "|" + "|".join(prosody.values()))


async def synth(text: str, voice: str, mp3: Path, prosody: dict[str, str] | None = None) -> list[dict]:
    """edge-tts → mp3 + word boundaries [{t, d, w}] in seconds (before tempo)."""
    try:
        import edge_tts
    except ImportError as exc:
        raise RuntimeError(
            "edge-tts package chưa được cài đặt trong môi trường Python này. "
            "Hãy cài 'pip install edge-tts' hoặc chọn engine 'vieneu' / 'saydi'."
        ) from exc
    words: list[dict] = []
    tmp_mp3 = mp3.with_suffix(".tmp.mp3")
    for attempt in range(8):
        use_wb = attempt < 4
        try:
            words.clear()
            com = edge_tts.Communicate(text, voice, **(prosody or {}), boundary="WordBoundary" if use_wb else "SentenceBoundary")
            with tmp_mp3.open("wb") as f:
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
            if tmp_mp3.exists() and tmp_mp3.stat().st_size > 0:
                tmp_mp3.replace(mp3)
                if not words:
                    words = proportional_words(text, probe_duration(mp3))
                return words
        except Exception as e:  # network hiccup / rate-limit: retry with backoff
            tmp_mp3.unlink(missing_ok=True)
            print(f"  edge-tts retry {attempt + 1}: {type(e).__name__}", flush=True)
            await asyncio.sleep(min(30, 5 + attempt * 5))
    tmp_mp3.unlink(missing_ok=True)
    raise RuntimeError(f"edge-tts failed for: {text[:60]}…")


def to_wav(src: Path, dst: Path, tempo: float) -> float:
    af = f"atempo={tempo:.4f}," if abs(tempo - 1.0) > 1e-3 else ""
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", f"{af}aresample={SR}", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", str(dst)],
        check=True,
    )
    with wave.open(str(dst)) as w:
        return w.getnframes() / w.getframerate()


def tokens_with_spans(text: str) -> list[dict]:
    return [{"tok": m.group(0), "a": m.start(), "b": m.end()} for m in re.finditer(r"\S+", text)]


def align(text: str, words: list[dict]) -> list[dict]:
    """Give every display token of `text` a start/end from the TTS word boundaries (sequential match)."""
    toks = tokens_with_spans(text)
    # normalized text with map back to original char index
    chars, idx = [], []
    for i, ch in enumerate(unicodedata.normalize("NFC", text)):
        n = norm(ch)
        for c in n:
            chars.append(c)
            idx.append(i)
    flat = "".join(chars)
    ptr = 0
    hits: list[tuple[int, float, float]] = []  # (orig char index, start, end)
    for w in words:
        nw = norm(w["w"])
        if not nw:
            continue
        j = flat.find(nw, ptr, ptr + 60 + len(nw))
        if j < 0:
            continue
        hits.append((idx[j], w["t"], w["t"] + w["d"]))
        ptr = j + len(nw)
    for t in toks:
        inside = [h for h in hits if t["a"] <= h[0] < t["b"]]
        if inside:
            t["s"], t["e"] = inside[0][1], inside[-1][2]
    # interpolate tokens without a hit (numbers read as several words, symbols …)
    known = [i for i, t in enumerate(toks) if "s" in t]
    for i, t in enumerate(toks):
        if "s" in t:
            continue
        prev = max((k for k in known if k < i), default=None)
        nxt = min((k for k in known if k > i), default=None)
        if prev is None and nxt is None:
            t["s"], t["e"] = 0.0, 0.3
        elif prev is None:
            t["s"] = t["e"] = toks[nxt]["s"]
        elif nxt is None:
            t["s"] = t["e"] = toks[prev]["e"]
        else:
            frac = (i - prev) / (nxt - prev)
            t["s"] = toks[prev]["e"] + frac * (toks[nxt]["s"] - toks[prev]["e"])
            t["e"] = t["s"]
    return toks


def fmt(t: float) -> str:
    ms = max(0, int(round(t * 1000)))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def build_cues(toks: list[dict]) -> list[dict]:
    cues, cur = [], []
    for t in toks:
        cur.append(t)
        text = " ".join(x["tok"] for x in cur)
        if t["tok"][-1] in PUNCT_BREAK or len(text) >= MAX_CUE_CHARS:
            cues.append(cur)
            cur = []
    if cur:
        cues.append(cur)
    out = []
    for c in cues:
        out.append({"start": c[0]["s"], "end": max(c[-1]["e"], c[0]["s"] + 0.4), "text": " ".join(x["tok"] for x in c)})
    for a, b in zip(out, out[1:]):  # close tiny gaps so captions do not flicker
        if b["start"] - a["end"] < 0.35:
            a["end"] = b["start"]
    return out


async def run(
    ep: str,
    engine_override: str | None = None,
    voice_override: str | None = None,
    tempo_override: float | None = None,
    saydi_model: str = "tts-1",
) -> int:
    load_dotenv(STUDIO_ROOT)  # .env lives at the studio root, never in a project
    ep_dir = PROJ.ep_dir(ep)
    cfg = json.loads((ep_dir / "vo.json").read_text(encoding="utf-8"))
    project_voice = PROJ.config.get("tts_voice", "vi-VN-HoaiMyNeural")
    engine = engine_override or cfg.get("engine") or infer_engine(voice_override or cfg.get("voice") or project_voice)
    if engine not in ENGINES:
        hint = " Engine này đã được thay bằng 'vieneu': chọn lại giọng ở trang Giọng đọc." if engine == "viet-tts" else ""
        raise SystemExit(f"Engine '{engine}' không hỗ trợ (có: {', '.join(ENGINES)}).{hint}")
    default_voice = os.environ.get("SAYDI_VOICE", "vi-adam-cam-xuc") if engine == "saydi" else project_voice
    voice = voice_override or cfg.get("voice", default_voice)
    tempo = float(tempo_override if tempo_override is not None else cfg.get("tempo", 1.0))
    gap, lead, tail = float(cfg.get("gap_sec", 0.35)), float(cfg.get("lead_in_sec", 0.25)), float(cfg.get("tail_sec", 0.7))
    out_dir = ep_dir / "out"
    cache = out_dir / "vo_cache"
    cache.mkdir(parents=True, exist_ok=True)

    sig = voice_sig(voice, cache) if engine == "vieneu" else ""

    pieces: list[tuple[Path, float]] = []
    scenes, all_words, cues = [], [], []
    cursor = lead
    did_net_synth = False
    for sc in cfg["scenes"]:
        raw_text = sc["text"]
        text = "\n".join(" ".join(line.split()) for line in raw_text.splitlines() if line.strip()) if engine == "vieneu" else " ".join(raw_text.split())
        seed = int(sc.get("seed", cfg.get("seed", 0))) + int(sc.get("take") or 0)
        vieneu_opts = line_tuning(sc, cfg)
        prosody = edge_prosody(sc)
        sc_tempo = tempo
        if engine == "vieneu":
            key_src = cache_source(voice, sig, seed, text, **vieneu_opts)
            sc_tempo = tempo * float(sc.get("speed") or 1.0)  # VieNeu has no rate control of its own
        else:
            key_src = edge_cache_source(voice, text, prosody) if engine == "edge-tts" else f"{engine}|{voice}||{text}"
        h = hashlib.sha256(key_src.encode()).hexdigest()[:16]
        ext = ".mp3" if engine == "edge-tts" else ".wav"
        raw_audio, meta, wav = cache / f"{h}{ext}", cache / f"{h}.json", cache / f"{h}_t{sc_tempo:.3f}.wav"
        if not (raw_audio.exists() and raw_audio.stat().st_size > 0 and meta.exists()):
            if did_net_synth and engine == "edge-tts":
                await asyncio.sleep(2.2)
            print(f"  synth [{engine}:{voice}] {sc['id']} ({len(text.split())} tiếng)", flush=True)
            if engine == "edge-tts":
                words = await synth(text, voice, raw_audio, prosody)
            elif engine == "saydi":
                words = synth_saydi(text, voice, raw_audio, model=saydi_model)
            else:
                words = synth_vieneu(text, voice, raw_audio, seed, **vieneu_opts)
            meta.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            did_net_synth = True
        words = json.loads(meta.read_text(encoding="utf-8"))
        dur = to_wav(raw_audio, wav, sc_tempo)
        words = [{"t": w["t"] / sc_tempo, "d": w["d"] / sc_tempo, "w": w["w"]} for w in words]
        toks = align(text, words)
        for t in toks:
            t["s"] += cursor
            t["e"] += cursor
        last_word_end = max(t["e"] for t in toks)
        scenes.append({"id": sc["id"], "audio_start": round(cursor, 3), "audio_end": round(cursor + dur, 3), "speech_end": round(last_word_end, 3)})
        all_words += [{"scene": sc["id"], "w": t["tok"], "s": round(t["s"], 3), "e": round(t["e"], 3)} for t in toks]
        cues += build_cues(toks)
        pieces.append((wav, dur))
        cursor += dur + gap

    total = scenes[-1]["speech_end"] + tail
    total = max(total, scenes[-1]["audio_end"] + 0.1)
    for i, s in enumerate(scenes):
        s["start"] = 0.0 if i == 0 else round(s["audio_start"] - gap / 2, 3)
    for i, s in enumerate(scenes):
        s["end"] = round(scenes[i + 1]["start"], 3) if i + 1 < len(scenes) else round(total, 3)

    # concatenate: lead silence + scenes with gaps
    concat_list = out_dir / "_vo_concat.txt"
    sil = cache / f"sil_{gap:.3f}.wav"
    sil_lead = cache / f"sil_{lead:.3f}.wav"
    for path, secs in ((sil, gap), (sil_lead, lead)):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo", "-t", f"{secs:.3f}", "-c:a", "pcm_s16le", str(path)], check=True)
    lines = [f"file '{sil_lead.as_posix()}'"]
    for k, (wav, _) in enumerate(pieces):
        lines.append(f"file '{wav.as_posix()}'")
        if k + 1 < len(pieces):
            lines.append(f"file '{sil.as_posix()}'")
    concat_list.write_text("\n".join(lines) + "\n", encoding="utf-8")
    vo_wav = out_dir / f"{ep}_vo.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-af", f"apad=whole_dur={total:.3f}", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s24le", str(vo_wav)],
        check=True,
    )
    concat_list.unlink(missing_ok=True)

    srt = "\n".join(f"{i + 1}\n{fmt(c['start'])} --> {fmt(c['end'])}\n{c['text']}\n" for i, c in enumerate(cues))
    (out_dir / f"{ep}.srt").write_text(srt, encoding="utf-8")
    pub = PROJ.public / "subtitles" / f"{PROJ.short_name(PROJ.episode_dir_name(ep))}.srt"
    pub.parent.mkdir(parents=True, exist_ok=True)
    pub.write_text(srt, encoding="utf-8")

    syll = sum(len(s["text"].split()) for s in cfg["scenes"])
    timing = {"ep": ep, "engine": engine, "voice": voice, "tempo": tempo, "fps": 30, "durationSec": round(total, 3), "syllables": syll, "scenes": scenes, "words": all_words}
    (out_dir / "vo_timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    ts_dir = PROJ.src_episode_dir(ep)
    ts_dir.mkdir(parents=True, exist_ok=True)
    rows = "\n".join(f'    {{ id: "{s["id"]}", start: {s["start"]}, end: {s["end"]} }},' for s in scenes)
    (ts_dir / "timing.ts").write_text(
        "// AUTO-GENERATED by core/audio/make_episode_vo.py from episodes/" + ep + "/vo.json — do not edit by hand.\n"
        'import type { Timing } from "@core/engine/types";\n\n'
        f"export const TIMING: Timing = {{\n  fps: 30,\n  durationSec: {round(total, 3)},\n  scenes: [\n{rows}\n  ],\n}};\n",
        encoding="utf-8",
    )
    print(f"{ep}: {syll} tiếng · {total:.2f} s · {len(scenes)} cảnh · {len(cues)} câu phụ đề -> {vo_wav.relative_to(ROOT)}")
    for s in scenes:
        print(f"   {s['id']:34s} {s['start']:6.2f} → {s['end']:6.2f}  ({s['end'] - s['start']:.2f} s)")
    if not 45 <= total <= 65:
        print(f"WARN: {total:.1f} s nằm ngoài khung 45–65 s của micro-episode")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--ep", required=False)
    ap.add_argument("--engine", choices=ENGINES, default=None)
    ap.add_argument("--voice", default=None)
    ap.add_argument("--model", default="tts-1", help="SaydiVoice model: tts-1 | tts-1-hd")
    ap.add_argument("--tempo", type=float, default=None)
    ap.add_argument("--list-saydi-voices", action="store_true", help="List Vietnamese voices on SaydiVoice (GET /samples)")
    add_project_arg(ap)
    a = ap.parse_args()
    global ROOT, PROJ
    PROJ = load_project(a.project)
    ROOT = PROJ.root
    if a.list_saydi_voices:
        load_dotenv(STUDIO_ROOT)
        for v in list_saydi_voices(STUDIO_ROOT, lang="vi"):
            print(f"{v.get('voice_id', ''):24s}  {v.get('display_name', '')}")
        return 0
    if not a.ep:
        ap.error("--ep is required unless --list-saydi-voices is set")
    return asyncio.run(
        run(
            a.ep,
            engine_override=a.engine,
            voice_override=a.voice,
            tempo_override=a.tempo,
            saydi_model=a.model,
        )
    )


if __name__ == "__main__":
    raise SystemExit(main())

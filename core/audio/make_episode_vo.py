"""Generate a micro-episode voiceover with word timing (edge-tts WordBoundary or local VietTTS/voice-clone).

Input  episodes/<ep>/vo.json
  {
    "ep": "ep01",
    "engine": "edge-tts",              # "edge-tts" | "saydi" | "viet-tts"
    "voice": "vi-VN-HoaiMyNeural",    # edge-tts voice, SaydiVoice id ("vi-adam-cam-xuc" / "vi-adam"), or vc_...
    "ref_audio": "",                  # optional path to reference WAV/MP3 for local VietTTS voice cloning
    "tempo": 1.06,                    # ffmpeg atempo applied after synthesis
    "gap_sec": 0.35,                  # silence between scenes
    "lead_in_sec": 0.25,              # silence before the first word
    "tail_sec": 0.7,                  # silence after the last word
    "scenes": [ {"id": "ep01-s01-hook", "text": "Lời đọc cảnh 1 …"}, … ]
  }

    python scripts/make_episode_vo.py --ep ep01 [--engine edge-tts|saydi|viet-tts] [--voice vi-adam-cam-xuc]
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
import time
import unicodedata
import urllib.error
import urllib.request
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
SR = 48000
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


def synth_viet_tts(text: str, voice: str, out_wav: Path, base_url: str, ref_audio: Path | None) -> list[dict]:
    """Call local VietTTS OpenAI-compatible HTTP server (/v1/audio/speech) and return proportional word timings."""
    endpoint = base_url.rstrip("/") + "/v1/audio/speech"
    payload: dict[str, object] = {
        "model": "tts-1",
        "input": text,
        "voice": voice,
        "response_format": "wav",
    }
    if ref_audio is not None:
        if not ref_audio.is_file():
            raise FileNotFoundError(f"Missing reference audio for voice clone: {ref_audio}")
        payload["reference_audio"] = str(ref_audio.resolve())
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(endpoint, data=data, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            out_wav.write_bytes(resp.read())
    except urllib.error.URLError as exc:
        raise RuntimeError(
            f"Cannot reach local VietTTS server at {endpoint} ({exc}). "
            "Start VietTTS server or pass --viet-tts-url <URL>."
        ) from exc
    dur = probe_duration(out_wav)
    return proportional_words(text, dur)


def synth_saydi(text: str, voice: str, out_wav: Path, model: str = "tts-1") -> list[dict]:
    """Call SaydiVoice official API (POST /v1/audio/speech) and return proportional word timings."""
    audio_bytes = speak_saydi(text, voice, root=STUDIO_ROOT, model=model, response_format="wav")
    out_wav.write_bytes(audio_bytes)
    dur = probe_duration(out_wav)
    return proportional_words(text, dur)


async def synth(text: str, voice: str, mp3: Path) -> list[dict]:
    """edge-tts → mp3 + word boundaries [{t, d, w}] in seconds (before tempo)."""
    try:
        import edge_tts
    except ImportError as exc:
        raise RuntimeError(
            "edge-tts package chưa được cài đặt trong môi trường Python này. "
            "Hãy cài 'pip install edge-tts' hoặc chọn engine 'viet-tts' / 'saydi'."
        ) from exc
    words: list[dict] = []
    tmp_mp3 = mp3.with_suffix(".tmp.mp3")
    for attempt in range(8):
        use_wb = attempt < 4
        try:
            words.clear()
            com = edge_tts.Communicate(text, voice, boundary="WordBoundary" if use_wb else "SentenceBoundary")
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
    viet_tts_url: str | None = None,
    ref_audio_override: str | None = None,
    saydi_model: str = "tts-1",
) -> int:
    load_dotenv(STUDIO_ROOT)  # .env lives at the studio root, never in a project
    ep_dir = PROJ.ep_dir(ep)
    cfg = json.loads((ep_dir / "vo.json").read_text(encoding="utf-8"))
    engine = engine_override or cfg.get("engine", "edge-tts")
    default_voice = os.environ.get("SAYDI_VOICE", "vi-adam-cam-xuc") if engine == "saydi" else PROJ.config.get("tts_voice", "vi-VN-HoaiMyNeural")
    voice = voice_override or cfg.get("voice", default_voice)
    tempo = float(tempo_override if tempo_override is not None else cfg.get("tempo", 1.0))
    ref_str = ref_audio_override if ref_audio_override is not None else cfg.get("ref_audio", "")
    ref_audio = Path(ref_str) if ref_str else None
    if ref_audio is not None and not ref_audio.is_absolute():
        ref_audio = ROOT / ref_audio
    tts_url = viet_tts_url or cfg.get("viet_tts_url") or os.environ.get("VIET_TTS_URL", "http://127.0.0.1:8298")
    gap, lead, tail = float(cfg.get("gap_sec", 0.35)), float(cfg.get("lead_in_sec", 0.25)), float(cfg.get("tail_sec", 0.7))
    out_dir = ep_dir / "out"
    cache = out_dir / "vo_cache"
    cache.mkdir(parents=True, exist_ok=True)

    ref_sig = ""
    if ref_audio is not None and ref_audio.is_file():
        ref_sig = hashlib.sha256(ref_audio.read_bytes()).hexdigest()[:12]

    pieces: list[tuple[Path, float]] = []
    scenes, all_words, cues = [], [], []
    cursor = lead
    did_net_synth = False
    for sc in cfg["scenes"]:
        text = " ".join(sc["text"].split())
        key_src = f"{voice}|{text}" if engine == "edge-tts" and not ref_sig else f"{engine}|{voice}|{ref_sig}|{text}"
        h = hashlib.sha256(key_src.encode()).hexdigest()[:16]
        ext = ".mp3" if engine == "edge-tts" else ".wav"
        raw_audio, meta, wav = cache / f"{h}{ext}", cache / f"{h}.json", cache / f"{h}_t{tempo:.3f}.wav"
        if not (raw_audio.exists() and raw_audio.stat().st_size > 0 and meta.exists()):
            if did_net_synth and engine == "edge-tts":
                await asyncio.sleep(2.2)
            print(f"  synth [{engine}:{voice}] {sc['id']} ({len(text.split())} tiếng)", flush=True)
            if engine == "edge-tts":
                words = await synth(text, voice, raw_audio)
            elif engine == "saydi":
                words = synth_saydi(text, voice, raw_audio, model=saydi_model)
            elif engine == "viet-tts":
                words = synth_viet_tts(text, voice, raw_audio, tts_url, ref_audio)
            else:
                raise SystemExit(f"Unsupported --engine '{engine}'. Use 'edge-tts', 'saydi', or 'viet-tts'.")
            meta.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            did_net_synth = True
        words = json.loads(meta.read_text(encoding="utf-8"))
        dur = to_wav(raw_audio, wav, tempo)
        words = [{"t": w["t"] / tempo, "d": w["d"] / tempo, "w": w["w"]} for w in words]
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
    ap.add_argument("--engine", choices=("edge-tts", "saydi", "viet-tts"), default=None)
    ap.add_argument("--voice", default=None)
    ap.add_argument("--model", default="tts-1", help="SaydiVoice model: tts-1 | tts-1-hd")
    ap.add_argument("--tempo", type=float, default=None)
    ap.add_argument("--viet-tts-url", default=None)
    ap.add_argument("--ref-audio", default=None)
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
            viet_tts_url=a.viet_tts_url,
            ref_audio_override=a.ref_audio,
            saydi_model=a.model,
        )
    )


if __name__ == "__main__":
    raise SystemExit(main())

"""Reference Video Deconstructor — measure a reference video and emit an analysis workspace.

Outputs (in --out, default content/<channel>/02_research/<ref_id>/):
  ref_metrics.json               format, shots/cuts, pacing, per-shot motion + palette, loudness, silences, onsets/beats
  frames/ + contact_sheet_ref.png first / middle / last frame of every shot, labelled with shot # and timestamps
  transcript_timed.json          sidecar subtitles | yt-dlp subtitles | faster-whisper (cpu int8) | status "missing"
  ref_blueprint.template.json    RefBlueprint (status=template): measured data filled, semantic fields empty
  raw/                           the source media copy (gitignored; never promoted)

Optional dependencies, each with a fallback recorded in ref_metrics.json["analyzer"]:
  PySceneDetect (AdaptiveDetector) -> FFmpeg `scdet`
  OpenCV (Farneback optical flow)   -> numpy frame difference
  librosa (onsets + beat_track)     -> numpy energy-flux onsets, no beat grid
  faster-whisper (device=cpu, int8) -> transcript_status "missing"
  yt-dlp (URL input: subtitles + metadata only, never the media) -> error with a clear message

Windows CPU friendly: pathlib, UTF-8, FFmpeg `-f null -`, no shell pipes.

Usage:
  python -m core.analyzer.deconstruct_ref --input <file.mp4|url> --ref-id <slug> [--channel <id> | --out <dir>]
         [--subs <file.srt|.vtt>] [--usage own|licensed|reference-only] [--scene-threshold 10] [--whisper-model small]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import shutil
import statistics
import subprocess
import sys
from datetime import date
from fractions import Fraction
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFont

_ROOT = Path(__file__).resolve().parents[2]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from core.analyzer.ref_models import RefBlueprint  # noqa: E402
from core.paths import CONFIG_DIR, ENGINE_ROOT, STUDIO_ROOT  # noqa: E402

for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")

SLUG_RE = re.compile(r"^[a-z0-9_-]+$")
HOOK_WINDOW_MS = 3000
SAMPLE_FPS = 5
MEDIA_EXTS = {".mp4", ".mov", ".webm", ".mkv", ".m4v"}


class AnalyzeError(Exception):
    pass


# ------------------------------------------------------------------ process helpers


def find_binary(name: str) -> str:
    hit = shutil.which(name)
    if hit:
        return hit
    ext = ".exe" if sys.platform.startswith("win") else ""
    nm = ENGINE_ROOT / "node_modules" / "@remotion"
    if nm.is_dir():
        for p in sorted(nm.glob(f"compositor-*/{name}{ext}")):
            if p.is_file():
                return str(p)
    raise AnalyzeError(f"Không tìm thấy `{name}` trong PATH hoặc Remotion compositor.")


def run(cmd: list[str], cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def run_bytes(cmd: list[str]) -> bytes:
    res = subprocess.run(cmd, capture_output=True)
    if res.returncode != 0:
        raise AnalyzeError(f"FFmpeg lỗi: {res.stderr.decode('utf-8', 'replace')[-400:]}")
    return res.stdout


def optional(module: str) -> Any | None:
    try:
        return __import__(module)
    except Exception:
        return None


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def rel(path: Path) -> str:
    try:
        return path.resolve().relative_to(STUDIO_ROOT.resolve()).as_posix()
    except ValueError:
        return path.as_posix()


# ------------------------------------------------------------------ probe & format


def probe(ffprobe: str, path: Path) -> dict:
    res = run([ffprobe, "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(path)])
    if res.returncode != 0:
        raise AnalyzeError(f"ffprobe không đọc được {path.name}: {res.stderr[-300:]}")
    data = json.loads(res.stdout)
    v = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    if v is None:
        raise AnalyzeError("Input không có luồng video.")
    fps = float(Fraction(v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1")) if (v.get("avg_frame_rate") or "0/0") != "0/0" else 30.0
    duration = float(data.get("format", {}).get("duration") or v.get("duration") or 0)
    w, h = int(v["width"]), int(v["height"])
    rot = int((v.get("tags") or {}).get("rotate", 0) or 0)
    for sd in v.get("side_data_list", []) or []:
        if "rotation" in sd:
            rot = int(sd["rotation"])
    if abs(rot) in (90, 270):
        w, h = h, w
    return {
        "width": w,
        "height": h,
        "fps": round(fps, 3),
        "durationMs": int(round(duration * 1000)),
        "videoCodec": v.get("codec_name"),
        "hasAudio": a is not None,
        "audioCodec": a.get("codec_name") if a else None,
        "sampleRate": int(a["sample_rate"]) if a and a.get("sample_rate") else None,
    }


def aspect_label(w: int, h: int) -> str:
    standards = {"9:16": 9 / 16, "16:9": 16 / 9, "1:1": 1.0, "4:5": 4 / 5, "4:3": 4 / 3, "3:4": 3 / 4}
    r = w / h
    best = min(standards, key=lambda k: abs(standards[k] - r))
    return best if abs(standards[best] - r) / standards[best] < 0.03 else f"{w}:{h}"


def profile_guess(w: int, h: int) -> str | None:
    path = CONFIG_DIR / "qa_profiles.json"
    if not path.is_file():
        return None
    profiles = json.loads(path.read_text(encoding="utf-8")).get("profiles", {})
    r = w / h
    scored = []
    for pid, spec in profiles.items():
        ar = spec.get("aspect_ratio")
        if ar:
            scored.append((abs(ar[0] / ar[1] - r), pid))
    scored.sort()
    return scored[0][1] if scored and scored[0][0] < 0.03 else None


# ------------------------------------------------------------------ scenes


def detect_cuts(ffmpeg: str, path: Path, threshold: float) -> tuple[list[int], str]:
    sd = optional("scenedetect")
    if sd is not None:
        try:
            from scenedetect import AdaptiveDetector, detect  # type: ignore

            scenes = detect(str(path), AdaptiveDetector())
            return [int(round(s[0].get_seconds() * 1000)) for s in scenes[1:]], "pyscenedetect-adaptive"
        except Exception as exc:  # fall through to FFmpeg
            print(f"  ! PySceneDetect lỗi ({exc}); dùng FFmpeg scdet", file=sys.stderr)
    vf = f"scale=-2:360,scdet=threshold={threshold}:sc_pass=1,metadata=mode=print"
    res = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(path), "-an", "-vf", vf, "-f", "null", "-"])
    if res.returncode != 0:
        raise AnalyzeError(f"FFmpeg scdet lỗi: {res.stderr[-400:]}")
    times = [float(m) for m in re.findall(r"lavfi\.scd\.time=([0-9.]+)", res.stderr)]
    return sorted({int(round(t * 1000)) for t in times}), f"ffmpeg-scdet(threshold={threshold})"


def build_shots(cuts: list[int], duration_ms: int, min_shot_ms: int) -> list[dict]:
    clean: list[int] = []
    for c in sorted(cuts):
        if c < min_shot_ms or duration_ms - c < min_shot_ms:
            continue
        if clean and c - clean[-1] < min_shot_ms:
            continue
        clean.append(c)
    bounds = [0, *clean, duration_ms]
    return [
        {"index": i + 1, "startMs": bounds[i], "endMs": bounds[i + 1], "durMs": bounds[i + 1] - bounds[i]}
        for i in range(len(bounds) - 1)
    ]


def pacing(shots: list[dict], duration_ms: int) -> dict:
    cuts = [s["startMs"] for s in shots[1:]]
    minutes = duration_ms / 60000
    n_win = max(3, min(8, int(duration_ms // 8000)))
    win = duration_ms / n_win
    windows = []
    for i in range(n_win):
        a, b = i * win, (i + 1) * win
        count = sum(1 for c in cuts if a <= c < b)
        windows.append({"startMs": int(a), "endMs": int(b), "cuts": count, "cutsPerMin": round(count / (win / 60000), 2)})
    rates = [w["cutsPerMin"] for w in windows]
    trend = "steady"
    if len(rates) >= 3 and max(rates) > 0:
        xs = np.arange(len(rates))
        slope = float(np.polyfit(xs, rates, 1)[0])
        rel_slope = slope * len(rates) / (statistics.mean(rates) or 1)
        flips = sum(1 for i in range(1, len(rates) - 1) if (rates[i] - rates[i - 1]) * (rates[i + 1] - rates[i]) < 0)
        if rel_slope > 0.35:
            trend = "accelerating"
        elif rel_slope < -0.35:
            trend = "decelerating"
        elif flips >= max(2, len(rates) // 2) and statistics.pstdev(rates) > 0.35 * statistics.mean(rates):
            trend = "wave"
    durs = [s["durMs"] for s in shots]
    return {
        "cutCount": len(cuts),
        "cutsPerMin": round(len(cuts) / minutes, 2) if minutes > 0 else 0.0,
        "medianShotMs": int(statistics.median(durs)),
        "meanShotMs": int(statistics.mean(durs)),
        "minShotMs": min(durs),
        "maxShotMs": max(durs),
        "hookWindowCuts": sum(1 for c in cuts if c < HOOK_WINDOW_MS),
        "firstCutMs": cuts[0] if cuts else None,
        "windows": windows,
        "pacingTrend": trend,
    }


# ------------------------------------------------------------------ per-shot visual stats


def decode_small(ffmpeg: str, path: Path, w: int, h: int) -> np.ndarray:
    raw = run_bytes([ffmpeg, "-hide_banner", "-loglevel", "error", "-i", str(path), "-an", "-vf", f"fps={SAMPLE_FPS},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    n = len(raw) // (w * h * 3)
    return np.frombuffer(raw[: n * w * h * 3], dtype=np.uint8).reshape(n, h, w, 3)


def palette_hex(pixels: np.ndarray, k: int = 5) -> list[dict]:
    img = Image.fromarray(pixels.reshape(-1, 1, 3) if pixels.ndim == 2 else pixels)
    q = img.convert("RGB").quantize(colors=k, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette() or []
    counts = sorted(q.getcolors() or [], reverse=True)
    total = sum(c for c, _ in counts) or 1
    return [
        {"hex": "#{:02X}{:02X}{:02X}".format(*pal[i * 3 : i * 3 + 3]), "share": round(c / total, 3)}
        for c, i in counts[:k]
    ]


def shot_visual_stats(frames: np.ndarray, shots: list[dict]) -> tuple[list[dict], str, list[dict]]:
    cv2 = optional("cv2")
    method = "opencv-farneback" if cv2 is not None else "numpy-framediff"
    gray = frames.astype(np.float32).mean(axis=3) if len(frames) else frames
    out = []
    for s in shots:
        a = int(s["startMs"] / 1000 * SAMPLE_FPS)
        b = max(a + 1, int(math.ceil(s["endMs"] / 1000 * SAMPLE_FPS)))
        seg = frames[a:b]
        gseg = gray[a:b]
        motion = 0.0
        if len(gseg) >= 2:
            if cv2 is not None:
                mags = []
                for i in range(1, len(gseg)):
                    flow = cv2.calcOpticalFlowFarneback(gseg[i - 1].astype(np.uint8), gseg[i].astype(np.uint8), None, 0.5, 2, 9, 2, 5, 1.1, 0)
                    mags.append(float(np.linalg.norm(flow, axis=2).mean()) / max(gseg.shape[1:]))
                motion = float(np.mean(mags))
            else:
                motion = float(np.abs(np.diff(gseg, axis=0)).mean() / 255.0)
        entry = {
            "index": s["index"],
            "motion": round(motion, 4),
            "brightness": round(float(gseg.mean() / 255.0), 3) if len(gseg) else None,
            "palette": palette_hex(seg.reshape(-1, 3)) if len(seg) else [],
        }
        out.append(entry)
    global_palette = palette_hex(frames.reshape(-1, 3), k=6) if len(frames) else []
    return out, method, global_palette


# ------------------------------------------------------------------ frames & contact sheet


def font(size: int) -> Any:
    for fn in ("arialbd.ttf", "DejaVuSans-Bold.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(fn, size)
        except Exception:
            continue
    return ImageFont.load_default()


def fmt_s(ms: int) -> str:
    return f"{ms / 1000:.2f}s"


def extract_shot_frames(ffmpeg: str, path: Path, shots: list[dict], frames_dir: Path, thumb_w: int) -> list[list[tuple[str, int, Path]]]:
    frames_dir.mkdir(parents=True, exist_ok=True)
    result = []
    for s in shots:
        pad = min(120, s["durMs"] // 4)
        picks = [("a", s["startMs"] + pad), ("m", (s["startMs"] + s["endMs"]) // 2), ("z", s["endMs"] - pad)]
        row = []
        for tag, t in picks:
            out = frames_dir / f"shot_{s['index']:03d}_{tag}_{t:07d}ms.jpg"
            res = run([ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{t / 1000:.3f}", "-i", str(path), "-frames:v", "1", "-vf", f"scale={thumb_w}:-2", "-q:v", "3", str(out)])
            if res.returncode == 0 and out.is_file():
                row.append((tag, t, out))
        result.append(row)
    return result


def build_contact_sheet(rows: list[list[tuple[str, int, Path]]], shots: list[dict], out_path: Path, title: str, portrait: bool) -> None:
    thumbs = [Image.open(p).convert("RGB") for r in rows for _, _, p in r]
    if not thumbs:
        raise AnalyzeError("Không trích được frame nào cho contact sheet.")
    tw, th = thumbs[0].size
    pad, head = 6, 30
    card_w, card_h = 3 * tw + 4 * pad, th + head + 2 * pad
    cols = 3 if portrait else 2
    n_rows = math.ceil(len(shots) / cols)
    title_h = 56
    sheet = Image.new("RGB", (cols * card_w + (cols + 1) * pad, title_h + n_rows * (card_h + pad) + pad), (18, 18, 22))
    draw = ImageDraw.Draw(sheet)
    draw.text((pad * 2, 14), title, fill=(245, 245, 245), font=font(22))
    f_head, f_ts = font(16), font(13)
    for i, (s, row) in enumerate(zip(shots, rows)):
        cx = pad + (i % cols) * (card_w + pad)
        cy = title_h + (i // cols) * (card_h + pad)
        draw.rectangle([cx, cy, cx + card_w, cy + card_h], fill=(34, 34, 42))
        draw.text((cx + pad, cy + 6), f"#{s['index']:02d}  {fmt_s(s['startMs'])} - {fmt_s(s['endMs'])}  ({fmt_s(s['durMs'])})", fill=(255, 214, 102), font=f_head)
        for j, (tag, t, p) in enumerate(row):
            im = Image.open(p).convert("RGB")
            x, y = cx + pad + j * (tw + pad), cy + head + pad
            sheet.paste(im, (x, y))
            label = f"{tag.upper()} {fmt_s(t)}"
            draw.rectangle([x, y + im.size[1] - 20, x + 8 + 8 * len(label), y + im.size[1]], fill=(0, 0, 0))
            draw.text((x + 4, y + im.size[1] - 18), label, fill=(255, 255, 255), font=f_ts)
    sheet.save(out_path, optimize=True)


# ------------------------------------------------------------------ audio


def loudness(ffmpeg: str, path: Path) -> dict:
    res = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(path), "-vn", "-filter_complex", "ebur128=peak=true", "-f", "null", "-"])
    tail = res.stderr[res.stderr.rfind("Summary:") :] if "Summary:" in res.stderr else ""

    def grab(pattern: str) -> float | None:
        m = re.search(pattern, tail)
        return float(m.group(1)) if m else None

    return {
        "integratedLufs": grab(r"I:\s+(-?[0-9.]+) LUFS"),
        "lraLu": grab(r"LRA:\s+(-?[0-9.]+) LU"),
        "truePeakDbtp": grab(r"True peak:\s+Peak:\s+(-?[0-9.inf]+) dBFS") if "inf" not in tail else None,
    }


def silences(ffmpeg: str, path: Path, noise_db: float, min_s: float) -> list[dict]:
    res = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af", f"silencedetect=noise={noise_db}dB:d={min_s}", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: (-?[0-9.]+)", res.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: (-?[0-9.]+)", res.stderr)]
    out = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else None
        out.append({"startMs": int(max(0.0, s) * 1000), "endMs": int(e * 1000) if e is not None else None})
    return out


def silences_before_cuts(sil: list[dict], cuts: list[int], before_ms: int = 450, after_ms: int = 120) -> list[int]:
    hits = []
    for c in cuts:
        for s in sil:
            end = s["endMs"] if s["endMs"] is not None else c
            if s["startMs"] <= c + after_ms and end >= c - before_ms:
                hits.append(c)
                break
    return hits


def decode_mono(ffmpeg: str, path: Path, sr: int) -> np.ndarray:
    raw = run_bytes([ffmpeg, "-hide_banner", "-loglevel", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32)


def onsets_and_beats(ffmpeg: str, path: Path) -> dict:
    librosa = optional("librosa")
    if librosa is not None:
        try:
            y = decode_mono(ffmpeg, path, 22050)
            onset_t = librosa.onset.onset_detect(y=y, sr=22050, units="time")
            tempo, beat_t = librosa.beat.beat_track(y=y, sr=22050, units="time")
            bpm = float(np.atleast_1d(tempo)[0])
            return {"method": "librosa", "onsetsMs": [int(t * 1000) for t in onset_t], "beatsMs": [int(t * 1000) for t in beat_t], "bpm": round(bpm, 1)}
        except Exception as exc:
            print(f"  ! librosa lỗi ({exc}); dùng numpy energy-flux", file=sys.stderr)
    sr, hop, win = 16000, 512, 1024
    y = decode_mono(ffmpeg, path, sr)
    if len(y) < win * 4:
        return {"method": "numpy-energy-flux", "onsetsMs": [], "beatsMs": [], "bpm": None}
    n = 1 + (len(y) - win) // hop
    frames = np.lib.stride_tricks.as_strided(y, shape=(n, win), strides=(y.strides[0] * hop, y.strides[0]))
    energy = np.log1p(1000 * np.sqrt((frames.astype(np.float64) ** 2).mean(axis=1)))
    flux = np.maximum(0.0, np.diff(energy, prepend=energy[0]))
    thr = flux.mean() + 1.5 * flux.std()
    min_gap = int(0.12 * sr / hop)
    onsets, last = [], -min_gap
    for i in range(1, n - 1):
        if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1] and i - last >= min_gap:
            onsets.append(int(i * hop / sr * 1000))
            last = i
    env = flux - flux.mean()
    ac = np.correlate(env, env, mode="full")[len(env) - 1 :]
    fps_env = sr / hop
    lo, hi = int(fps_env * 60 / 180), int(fps_env * 60 / 60)
    bpm = None
    if hi < len(ac) and hi > lo:
        lag = lo + int(np.argmax(ac[lo:hi]))
        bpm = round(60 * fps_env / lag, 1) if lag > 0 else None
    return {"method": "numpy-energy-flux (librosa chưa cài: không có beat grid)", "onsetsMs": onsets, "beatsMs": [], "bpm": bpm}


# ------------------------------------------------------------------ transcript


def _ts_to_ms(ts: str) -> int:
    ts = ts.strip().replace(",", ".")
    parts = ts.split(":")
    sec = float(parts[-1]) + (int(parts[-2]) * 60 if len(parts) >= 2 else 0) + (int(parts[-3]) * 3600 if len(parts) >= 3 else 0)
    return int(round(sec * 1000))


def parse_subtitles(path: Path) -> list[dict]:
    text = path.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")
    segs = []
    for block in re.split(r"\n\s*\n", text):
        m = re.search(r"(\d{1,2}:?\d{2}:\d{2}[.,]\d{3}|\d{2}:\d{2}[.,]\d{3})\s*-->\s*(\d{1,2}:?\d{2}:\d{2}[.,]\d{3}|\d{2}:\d{2}[.,]\d{3})", block)
        if not m:
            continue
        lines = block[m.end() :].strip().split("\n")
        content = " ".join(re.sub(r"<[^>]+>", "", ln).strip() for ln in lines if ln.strip())
        if content:
            segs.append({"startMs": _ts_to_ms(m.group(1)), "endMs": _ts_to_ms(m.group(2)), "text": content})
    dedup = []
    for s in segs:  # auto-subs repeat rolling lines
        if dedup and s["text"] == dedup[-1]["text"]:
            dedup[-1]["endMs"] = s["endMs"]
        else:
            dedup.append(s)
    return dedup


def find_sidecar(media: Path) -> Path | None:
    for ext in (".srt", ".vtt"):
        cand = media.with_suffix(ext)
        if cand.is_file():
            return cand
    return None


def fetch_url_subs(url: str, raw_dir: Path, lang: str) -> tuple[Path | None, dict]:
    yt = optional("yt_dlp")
    if yt is None:
        raise AnalyzeError("Input là URL nhưng chưa cài yt-dlp (pip install yt-dlp). Analyzer chỉ lấy phụ đề + metadata, không tải video.")
    raw_dir.mkdir(parents=True, exist_ok=True)
    opts = {
        "skip_download": True,
        "writesubtitles": True,
        "writeautomaticsub": True,
        "subtitleslangs": [lang, f"{lang}.*", "en"],
        "subtitlesformat": "vtt/srt/best",
        "outtmpl": str(raw_dir / "source.%(ext)s"),
        "quiet": True,
        "no_warnings": True,
    }
    with yt.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url, download=True)
    meta = {k: info.get(k) for k in ("duration", "width", "height", "fps", "extractor")}
    subs = sorted(p for p in raw_dir.glob("source*.*") if p.suffix in (".vtt", ".srt"))
    return (subs[0] if subs else None), meta


def whisper_transcribe(ffmpeg: str, media: Path, work: Path, model_size: str, lang: str | None) -> list[dict] | None:
    fw = optional("faster_whisper")
    if fw is None:
        return None
    wav = work / "_whisper_16k.wav"
    res = run([ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(media), "-vn", "-ac", "1", "-ar", "16000", str(wav)])
    if res.returncode != 0:
        return None
    try:
        model = fw.WhisperModel(model_size, device="cpu", compute_type="int8")
        segments, _ = model.transcribe(str(wav), language=lang, word_timestamps=True, vad_filter=True)
        out = []
        for seg in segments:
            out.append(
                {
                    "startMs": int(seg.start * 1000),
                    "endMs": int(seg.end * 1000),
                    "text": seg.text.strip(),
                    "words": [{"w": w.word.strip(), "startMs": int(w.start * 1000), "endMs": int(w.end * 1000)} for w in (seg.words or [])],
                }
            )
        return out
    finally:
        wav.unlink(missing_ok=True)


def build_transcript(segs: list[dict] | None, status: str, source: str | None, duration_ms: int, lang: str | None) -> dict:
    segs = segs or []
    words = sum(len(s["text"].split()) for s in segs)
    speech_ms = sum(max(0, s["endMs"] - s["startMs"]) for s in segs)
    return {
        "transcript_status": status if segs else "missing",
        "source": source,
        "language": lang,
        "cleanRoom": "VERBATIM — chỉ dùng để phân tích nhịp/mật độ. Không chép câu chữ vào blueprint, SKILL.md hay projects/.",
        "segmentCount": len(segs),
        "wordCount": words,
        "wordsPerSecond": round(words / (duration_ms / 1000), 2) if duration_ms else None,
        "speechShare": round(speech_ms / duration_ms, 3) if duration_ms else None,
        "segments": segs,
    }


# ------------------------------------------------------------------ main


def resolve_out(args: argparse.Namespace) -> Path:
    if args.out:
        return Path(args.out).resolve()
    if args.channel:
        if not SLUG_RE.match(args.channel):
            raise AnalyzeError(f"--channel '{args.channel}' không hợp lệ")
        return STUDIO_ROOT / "content" / args.channel / "02_research" / args.ref_id
    raise AnalyzeError("Cần --channel <id> (→ content/<id>/02_research/<ref_id>/) hoặc --out <dir>.")


def analyze(args: argparse.Namespace) -> Path:
    if not SLUG_RE.match(args.ref_id):
        raise AnalyzeError(f"--ref-id '{args.ref_id}' phải là slug a-z0-9_-")
    out = resolve_out(args)
    raw_dir = out / "raw"
    out.mkdir(parents=True, exist_ok=True)
    ffmpeg, ffprobe = find_binary("ffmpeg"), find_binary("ffprobe")
    lang = args.lang
    is_url = bool(re.match(r"^https?://", args.input))
    url_meta: dict = {}
    sub_path: Path | None = Path(args.subs).resolve() if args.subs else None

    if is_url:
        if not args.confirm_rights:
            raise AnalyzeError("Input URL: thêm --confirm-rights để xác nhận bạn có quyền dùng phụ đề/metadata của nguồn này.")
        sub_file, url_meta = fetch_url_subs(args.input, raw_dir, lang or "vi")
        sub_path = sub_path or sub_file
        media = None
        local = sorted(p for p in raw_dir.glob("*") if p.suffix.lower() in MEDIA_EXTS)
        media = local[0] if local else None
        if media is None:
            raise AnalyzeError(
                "Đã lấy phụ đề/metadata từ URL nhưng analyzer không tải video. Đặt file video bạn có quyền dùng vào "
                f"{rel(raw_dir)}/ rồi chạy lại với --input <file>."
            )
        source_kind, source_label = "url", "url-reference"
    else:
        src = Path(args.input).resolve()
        if not src.is_file():
            raise AnalyzeError(f"Không tìm thấy file {args.input}")
        raw_dir.mkdir(parents=True, exist_ok=True)
        media = src
        if not args.no_copy and raw_dir.resolve() not in src.parents:
            media = raw_dir / f"source{src.suffix.lower()}"
            shutil.copyfile(src, media)
            side = find_sidecar(src)
            if side and not sub_path:
                shutil.copyfile(side, raw_dir / f"source{side.suffix.lower()}")
        sub_path = sub_path or find_sidecar(media) or find_sidecar(src)
        source_kind, source_label = "file", f"local-file{src.suffix.lower()}"

    print(f"[1/6] probe {media.name}")
    fmt = probe(ffprobe, media)
    dur = fmt["durationMs"]

    print("[2/6] scene detection")
    cuts, scene_method = detect_cuts(ffmpeg, media, args.scene_threshold)
    shots = build_shots(cuts, dur, args.min_shot_ms)
    pace = pacing(shots, dur)

    print(f"[3/6] per-shot motion/palette ({len(shots)} shots)")
    portrait = fmt["height"] >= fmt["width"]
    sw, sh = (72, 128) if portrait else (128, 72)
    frames = decode_small(ffmpeg, media, sw, sh)
    shot_stats, motion_method, global_palette = shot_visual_stats(frames, shots)

    print("[4/6] frames + contact sheet")
    frames_dir = out / "frames"
    if frames_dir.is_dir():
        shutil.rmtree(frames_dir)
    rows = extract_shot_frames(ffmpeg, media, shots, frames_dir, 150 if portrait else 240)
    title = f"{args.ref_id}  |  {fmt['width']}x{fmt['height']} {aspect_label(fmt['width'], fmt['height'])} {fmt['fps']}fps  |  {dur / 1000:.1f}s  |  {len(shots)} shots  |  {pace['cutsPerMin']} cuts/min"

    print("[5/6] audio: ebur128, silencedetect, onsets")
    if fmt["hasAudio"]:
        loud = loudness(ffmpeg, media)
        sil = silences(ffmpeg, media, args.silence_db, args.silence_min)
        ob = onsets_and_beats(ffmpeg, media)
    else:
        loud, sil, ob = {"integratedLufs": None, "lraLu": None, "truePeakDbtp": None}, [], {"method": "no-audio", "onsetsMs": [], "beatsMs": [], "bpm": None}
    sil_cuts = silences_before_cuts(sil, [s["startMs"] for s in shots[1:]])
    if loud.get("integratedLufs") is not None:
        title += f"  |  {loud['integratedLufs']} LUFS"
    build_contact_sheet(rows, shots, out / "contact_sheet_ref.png", title, portrait)

    print("[6/6] transcript")
    t_status, t_source, segs = "missing", None, None
    if sub_path and sub_path.is_file():
        segs, t_status, t_source = parse_subtitles(sub_path), ("yt-dlp-subs" if is_url else "sidecar-subs"), rel(sub_path)
    elif not args.no_whisper and fmt["hasAudio"]:
        segs = whisper_transcribe(ffmpeg, media, out, args.whisper_model, lang)
        if segs is not None:
            t_status, t_source = "faster-whisper-cpu-int8", f"faster-whisper:{args.whisper_model}"
    transcript = build_transcript(segs, t_status, t_source, dur, lang)
    if not segs:
        transcript["note"] = (
            "Không có phụ đề kèm theo" + ("" if optional("faster_whisper") else "; faster-whisper chưa cài (pip install faster-whisper)")
            + ". Có thể truyền --subs <file.srt>."
        )
    (out / "transcript_timed.json").write_text(json.dumps(transcript, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    analyzer = {
        "tool": "core/analyzer/deconstruct_ref.py",
        "runOn": date.today().isoformat(),
        "sceneDetect": scene_method,
        "motion": motion_method,
        "onsets": ob["method"],
        "transcript": transcript["transcript_status"],
        "optional": {m: optional(m) is not None for m in ("scenedetect", "cv2", "librosa", "faster_whisper", "yt_dlp")},
    }
    src_sha = sha256_file(media)
    metrics = {
        "schemaVersion": "1.0",
        "refId": args.ref_id,
        "analyzer": analyzer,
        "source": {"kind": source_kind, "label": source_label, "sha256": src_sha, "rawPath": rel(media) if raw_dir in media.parents else None, "urlMeta": url_meta or None},
        "format": {**fmt, "aspectRatio": aspect_label(fmt["width"], fmt["height"]), "profileGuess": profile_guess(fmt["width"], fmt["height"])},
        "shots": [{**s, **{k: v for k, v in st.items() if k != "index"}} for s, st in zip(shots, shot_stats)],
        "pacing": pace,
        "palette": global_palette,
        "audio": {
            **loud,
            "silences": sil,
            "silenceParams": {"noiseDb": args.silence_db, "minSec": args.silence_min},
            "silencesBeforeCutsMs": sil_cuts,
            **{k: ob[k] for k in ("onsetsMs", "beatsMs", "bpm")},
        },
        "text": {"wordsPerSecond": transcript["wordsPerSecond"], "speechShare": transcript["speechShare"]},
    }
    (out / "ref_metrics.json").write_text(json.dumps(metrics, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    template = {
        "schemaVersion": "1.0",
        "refId": args.ref_id,
        "status": "template",
        "analyzer": analyzer,
        "source": {"kind": source_kind, "label": source_label, "sha256": src_sha, "rawPath": metrics["source"]["rawPath"], "usage": args.usage, "channel": args.channel},
        "format": {k: metrics["format"][k] for k in ("width", "height", "aspectRatio", "fps", "durationMs", "profileGuess")},
        "timeline": {"shots": shots, "cutsPerMin": pace["cutsPerMin"], "medianShotMs": pace["medianShotMs"], "hookWindowCuts": pace["hookWindowCuts"], "pacingTrend": pace["pacingTrend"]},
        "audio": {
            "integratedLufs": loud.get("integratedLufs"),
            "truePeakDbtp": loud.get("truePeakDbtp"),
            "lraLu": loud.get("lraLu"),
            "silencesBeforeCutsMs": sil_cuts,
            "onsetsMs": ob["onsetsMs"],
            "beatsMs": ob["beatsMs"],
            "bpm": ob["bpm"],
        },
        "hook_pattern": None,
        "beat_roles": [],
        "shot_archetypes": [
            {"shotIndex": st["index"], "archetype": None, "camera": "unknown", "visual_verb": None, "text": "none", "motion": st["motion"], "palette": [p["hex"] for p in st["palette"][:3]]}
            for st in shot_stats
        ],
        "layout_zones": {"title": None, "caption": None, "subject": None, "safeZoneProfile": metrics["format"]["profileGuess"]},
        "text_density": {"wordsPerSecond": transcript["wordsPerSecond"], "onScreenTextShare": None, "notes": ""},
        "audio_dynamics": {"voDucking": None, "microSilencesBeforeCuts": len(sil_cuts), "musicDropMs": [], "sfxPerMin": None, "notes": ""},
        "suggested_packs": [],
        "suggested_theme_tokens": {"palette": [p["hex"] for p in global_palette], "notes": "Bảng màu đo được — chỉ làm gợi ý token, không sao chép nhận diện thương hiệu nguồn."},
        "suggested_blueprint": None,
        "derived_rules": [],
        "retention": {"strong": [], "weak": []},
        "cleanRoom": {"forbiddenTerms": [], "verbatimRemoved": False, "properNounsRemoved": False, "noSourceMedia": False, "reviewedBy": None},
    }
    RefBlueprint.model_validate(template)
    (out / "ref_blueprint.template.json").write_text(json.dumps(template, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Mổ xẻ video tham chiếu → ref_metrics.json, contact sheet, transcript, blueprint template.")
    ap.add_argument("--input", required=True, help="file video hoặc URL (URL: chỉ phụ đề + metadata, cần yt-dlp và --confirm-rights)")
    ap.add_argument("--ref-id", required=True)
    ap.add_argument("--channel", help="kênh; output mặc định content/<channel>/02_research/<ref_id>/")
    ap.add_argument("--out", help="thư mục output (ghi đè vị trí mặc định)")
    ap.add_argument("--subs", help="file phụ đề .srt/.vtt đi kèm")
    ap.add_argument("--lang", default=None, help="mã ngôn ngữ cho whisper/phụ đề (vd: vi, en)")
    ap.add_argument("--usage", default="reference-only", choices=["own", "licensed", "reference-only"])
    ap.add_argument("--confirm-rights", action="store_true", help="bắt buộc với URL")
    ap.add_argument("--no-copy", action="store_true", help="không chép file nguồn vào raw/")
    ap.add_argument("--no-whisper", action="store_true")
    ap.add_argument("--whisper-model", default="small")
    ap.add_argument("--scene-threshold", type=float, default=10.0, help="ngưỡng FFmpeg scdet (0-100)")
    ap.add_argument("--min-shot-ms", type=int, default=250)
    ap.add_argument("--silence-db", type=float, default=-35.0)
    ap.add_argument("--silence-min", type=float, default=0.12)
    args = ap.parse_args(argv)
    try:
        out = analyze(args)
    except AnalyzeError as exc:
        print(f"Lỗi: {exc}", file=sys.stderr)
        return 1
    print(f"OK → {rel(out)}/  (ref_metrics.json, contact_sheet_ref.png, transcript_timed.json, ref_blueprint.template.json)")
    print("Bước tiếp: soi contact_sheet_ref.png + transcript, điền ref_blueprint.template.json → lưu ref_blueprint.json (status=complete).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

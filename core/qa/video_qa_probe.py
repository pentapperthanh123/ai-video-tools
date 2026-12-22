"""Cross-platform Video QA Probe, Frame Sampler & Safe-Zone Overlay Visualizer.

Reads all thresholds & relative safe-zone ratios (0.0 -> 1.0) from config/qa_profiles.json.
Never hardcodes episode names, character names, or fixed pixel coordinates.

Usage:
  python scripts/studio.py qa-video --project <slug> --ep ep01 [--profile tiktok_9x16]
  python core/qa/video_qa_probe.py <video.mp4> [--project <slug>] [--profile <id>] [--beats ...] [--cues ...]
"""

from __future__ import annotations

import argparse
from fractions import Fraction
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from PIL import Image, ImageDraw, ImageFont, ImageStat

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import ENGINE_ROOT, add_project_arg, load_project, profile as qa_profile  # noqa: E402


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
    raise FileNotFoundError(f"Could not locate `{name}` in PATH or Remotion compositor node_modules.")


def run_cmd(cmd: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", check=False)


def parse_frac(val: str | None) -> float:
    if not val or val in {"0/0", "N/A"}:
        return 0.0
    try:
        return float(Fraction(val))
    except Exception:
        return 0.0


def fmt_ts(sec: float) -> str:
    m = int(sec // 60)
    s = sec - m * 60
    return f"{m:02d}:{s:05.2f}"


def detect_black(ffmpeg: str, video: Path, d: float, pix_th: float) -> list[dict[str, float]]:
    res = run_cmd([ffmpeg, "-hide_banner", "-i", str(video), "-vf", f"blackdetect=d={d}:pix_th={pix_th}", "-map", "0:v:0", "-f", "null", "-"])
    out = []
    for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", res.stderr):
        out.append({"start": float(m.group(1)), "end": float(m.group(2)), "duration": float(m.group(3))})
    return out


def detect_freeze(ffmpeg: str, video: Path, noise_db: int | float, d: float) -> list[dict[str, float]]:
    res = run_cmd([ffmpeg, "-hide_banner", "-i", str(video), "-vf", f"freezedetect=n={noise_db}dB:d={d}", "-map", "0:v:0", "-f", "null", "-"])
    starts: list[float] = []
    events: list[dict[str, float]] = []
    for line in res.stderr.splitlines():
        ms = re.search(r"freeze_start:\s*([\d.]+)", line)
        if ms:
            starts.append(float(ms.group(1)))
        me = re.search(r"freeze_end:\s*([\d.]+)", line)
        md = re.search(r"freeze_duration:\s*([\d.]+)", line)
        if me and md:
            st = starts.pop(0) if starts else max(0.0, float(me.group(1)) - float(md.group(1)))
            events.append({"start": round(st, 3), "end": float(me.group(1)), "duration": float(md.group(1))})
    for st in starts:
        events.append({"start": round(st, 3), "end": -1.0, "duration": -1.0})
    return events


def detect_silence(ffmpeg: str, video: Path, noise_db: int | float, d: float) -> list[dict[str, float]]:
    res = run_cmd([ffmpeg, "-hide_banner", "-i", str(video), "-af", f"silencedetect=noise={noise_db}dB:duration={d}", "-f", "null", "-"])
    starts: list[float] = []
    events: list[dict[str, float]] = []
    for line in res.stderr.splitlines():
        ms = re.search(r"silence_start:\s*([\d.]+)", line)
        if ms:
            starts.append(float(ms.group(1)))
        me = re.search(r"silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)", line)
        if me:
            st = starts.pop(0) if starts else max(0.0, float(me.group(1)) - float(me.group(2)))
            events.append({"start": round(st, 3), "end": float(me.group(1)), "duration": float(me.group(2))})
    return events


def measure_ebur128(ffmpeg: str, video: Path) -> dict[str, float | None]:
    res = run_cmd([ffmpeg, "-hide_banner", "-nostats", "-i", str(video), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"])
    tail = res.stderr[-2000:]
    i_m = re.findall(r"I:\s*([-\d.]+)\s*LUFS", tail)
    lra_m = re.findall(r"LRA:\s*([-\d.]+)\s*LU", tail)
    tp_m = re.findall(r"Peak:\s*([-\d.]+)\s*dBFS", tail)
    return {
        "integrated_lufs": float(i_m[-1]) if i_m else None,
        "lra_lu": float(lra_m[-1]) if lra_m else None,
        "true_peak_dbtp": float(tp_m[-1]) if tp_m else None,
    }


def load_font(size: int) -> Any:
    for fn in ("arialbd.ttf", "DejaVuSans-Bold.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(fn, size)
        except Exception:
            continue
    return ImageFont.load_default()


def build_contact_sheet(frames: list[tuple[float, Path, str]], out_path: Path, title: str) -> None:
    if not frames:
        return
    sample = Image.open(frames[0][1]).convert("RGB")
    sw, sh = sample.size
    tw = 260
    th = max(1, int(round(sh * (tw / sw))))
    cols = 6
    rows = (len(frames) + cols - 1) // cols
    pad, gap_x, gap_y, hh, lh = 24, 14, 18, 60, 26
    cw = pad * 2 + cols * tw + (cols - 1) * gap_x
    ch = pad * 2 + hh + rows * (th + lh + gap_y)
    canvas = Image.new("RGB", (cw, ch), (245, 239, 230))
    draw = ImageDraw.Draw(canvas)
    ft = load_font(26)
    fl = load_font(15)
    draw.text((pad, pad), title, fill=(43, 45, 66), font=ft)

    for idx, (ts, p, tag) in enumerate(frames):
        r, c = divmod(idx, cols)
        x0 = pad + c * (tw + gap_x)
        y0 = pad + hh + r * (th + lh + gap_y)
        lbl = f"{fmt_ts(ts)}" + (f" ({tag})" if tag else "")
        draw.text((x0, y0), lbl[:30], fill=(30, 30, 30), font=fl)
        im = Image.open(p).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        canvas.paste(im, (x0, y0 + lh))
        draw.rectangle([x0, y0 + lh, x0 + tw, y0 + lh + th], outline=(43, 45, 66), width=2)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, optimize=True)


def build_safe_zone_overlay(
    frames: list[tuple[float, Path, str]],
    safe_zones_ratio: dict[str, list[float]],
    out_path: Path,
) -> None:
    if not frames:
        return
    # Pick up to 6 key spread frames (hook, early, mid, mid-late, pre-end, end)
    idxs = sorted({0, min(2, len(frames) - 1), len(frames) // 3, (len(frames) * 2) // 3, max(0, len(frames) - 2), len(frames) - 1})
    chosen = [frames[i] for i in idxs[:6]]
    sample = Image.open(chosen[0][1]).convert("RGB")
    sw, sh = sample.size
    tw = 340
    th = max(1, int(round(sh * (tw / sw))))
    cols = 3
    rows = (len(chosen) + cols - 1) // cols
    pad, gap_x, gap_y, hh, lh = 24, 18, 22, 64, 24
    cw = pad * 2 + cols * tw + (cols - 1) * gap_x
    ch = pad * 2 + hh + rows * (th + lh + gap_y)
    canvas = Image.new("RGB", (cw, ch), (245, 239, 230))
    draw = ImageDraw.Draw(canvas)
    ft = load_font(24)
    fl = load_font(16)
    draw.text((pad, pad), "PLATFORM SAFE-ZONE OVERLAY (Ratio bands from config/qa_profiles.json)", fill=(43, 45, 66), font=ft)
    draw.text((pad, pad + 32), "Red/Orange translucent zones = top chrome / right action rail / bottom caption / left edge guard", fill=(158, 51, 35), font=fl)

    zone_colors = {
        "top_chrome": (220, 60, 40, 85),
        "right_action_rail": (220, 110, 30, 95),
        "bottom_caption_bar": (200, 40, 40, 95),
        "left_edge_guard": (220, 140, 30, 75),
    }

    for idx, (ts, p, _tag) in enumerate(chosen):
        r, c = divmod(idx, cols)
        x0 = pad + c * (tw + gap_x)
        y0 = pad + hh + r * (th + lh + gap_y)
        draw.text((x0, y0), f"t={fmt_ts(ts)}", fill=(30, 30, 30), font=fl)
        im = Image.open(p).convert("RGBA").resize((tw, th), Image.Resampling.LANCZOS)
        overlay = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        odraw = ImageDraw.Draw(overlay)
        for zname, coords in safe_zones_ratio.items():
            if not isinstance(coords, list) or len(coords) != 4:
                continue
            rx0, ry0, rx1, ry1 = coords
            col = zone_colors.get(zname, (200, 50, 50, 80))
            odraw.rectangle([int(rx0 * tw), int(ry0 * th), int(rx1 * tw), int(ry1 * th)], fill=col, outline=(180, 20, 20, 200), width=2)
        merged = Image.alpha_composite(im, overlay).convert("RGB")
        canvas.paste(merged, (x0, y0 + lh))
        draw.rectangle([x0, y0 + lh, x0 + tw, y0 + lh + th], outline=(30, 30, 30), width=2)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, optimize=True)


def collect_sample_timestamps(
    duration: float,
    sampling_cfg: dict[str, Any],
    beats_path: Path | None,
    cues_path: Path | None,
) -> list[tuple[float, str]]:
    marks: list[tuple[float, str]] = []
    for t in sampling_cfg.get("hook_timestamps_sec", [0.0, 0.5, 1.5, 3.0]):
        if 0.0 <= t < duration:
            marks.append((float(t), "hook"))

    step = float(sampling_cfg.get("regular_interval_sec", 2.0))
    cur = step
    while cur < duration - 0.4:
        marks.append((round(cur, 2), ""))
        cur += step

    intro_offset = 0.0
    if cues_path and cues_path.is_file():
        cdata = json.loads(cues_path.read_text(encoding="utf-8"))
        intro_offset = float((cdata.get("bus1_vo") or {}).get("start_s") or 0.0)
        hero_cues = cdata.get("bus2_hero_sfx") or cdata.get("cues") or []
        for cue in hero_cues:
            if not isinstance(cue, dict):
                continue
            t_val = cue.get("time_s") if cue.get("time_s") is not None else cue.get("t_s")
            if t_val is not None and 0 <= float(t_val) < duration:
                marks.append((float(t_val), str(cue.get("id") or cue.get("sfx") or "hero")[:14]))

    if beats_path and beats_path.is_file():
        bdata = json.loads(beats_path.read_text(encoding="utf-8"))
        beat_list = bdata if isinstance(bdata, list) else (bdata.get("beats", []) if isinstance(bdata, dict) else [])
        last_scene = None
        for idx, b in enumerate(beat_list):
            if not isinstance(b, dict):
                continue
            sc = b.get("scene")
            t_val = b.get("t") if b.get("t") is not None else b.get("time_s")
            if t_val is not None:
                abs_t = float(t_val) + intro_offset
                if 0 <= abs_t < duration and (sc != last_scene or idx % 4 == 0):
                    marks.append((abs_t, str(b.get("key", "beat"))[:14]))
                    last_scene = sc

    end_off = float(sampling_cfg.get("end_offset_sec", 0.3))
    marks.append((max(0.0, round(duration - end_off, 2)), "end"))

    # Deduplicate frames closer than 0.38s while keeping explicit tags
    marks.sort(key=lambda x: x[0])
    dedup: list[tuple[float, str]] = []
    for t, tag in marks:
        t = min(max(0.0, round(t, 2)), max(0.0, duration - 0.05))
        if not dedup or (t - dedup[-1][0]) >= 0.38:
            dedup.append((t, tag))
        elif tag and not dedup[-1][1]:
            dedup[-1] = (dedup[-1][0], tag)
    return dedup


def main() -> int:
    ap = argparse.ArgumentParser(description="Automated Video QA Probe & Frame Sampler")
    ap.add_argument("video", type=Path, help="Path to target .mp4 video file")
    ap.add_argument("--profile", default=None, help="Profile id or alias in config/qa_profiles.json (default: project default_profile)")
    ap.add_argument("--beats", type=Path, default=None, help="Optional beats.json")
    ap.add_argument("--cues", type=Path, default=None, help="Optional resolved audio_cue_sheet.json")
    ap.add_argument("--sources-audio", type=Path, default=None, help="default: the project's sources_audio registry")
    ap.add_argument("--out-dir", type=Path, default=None, help="Output directory (default: <project audit>/video_qa/<video_stem>)")
    add_project_arg(ap)
    args = ap.parse_args()
    project = load_project(args.project)
    if args.sources_audio is None:
        args.sources_audio = project.path("sources_audio")

    video_path = args.video.resolve()
    if not video_path.is_file():
        print(f"ERROR: Video file not found: {video_path}")
        return 1

    profile = qa_profile(args.profile or project.config.get("default_profile"))
    prof_name = profile["id"]

    out_dir = args.out_dir or (project.audit / "video_qa" / video_path.stem)
    frames_dir = out_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    ffmpeg = find_binary("ffmpeg")
    ffprobe = find_binary("ffprobe")

    # 1) ffprobe streams & format
    pr = run_cmd([ffprobe, "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", str(video_path)])
    if pr.returncode != 0:
        print("ERROR: ffprobe failed:", pr.stderr)
        return 1
    probe = json.loads(pr.stdout)
    fmt = probe.get("format", {})
    streams = probe.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    # Full decode verification
    dec = run_cmd([ffmpeg, "-v", "error", "-i", str(video_path), "-f", "null", "-"])
    decode_errors = [ln for ln in dec.stderr.splitlines() if ln.strip()]

    duration = float(fmt.get("duration") or 0.0)
    size_bytes = int(fmt.get("size") or video_path.stat().st_size)
    size_mb = round(size_bytes / (1024 * 1024), 2)

    vw = int(v_stream.get("width", 0)) if v_stream else 0
    vh = int(v_stream.get("height", 0)) if v_stream else 0
    vcodec = v_stream.get("codec_name") if v_stream else None
    r_fps = parse_frac(v_stream.get("r_frame_rate") if v_stream else None)
    avg_fps = parse_frac(v_stream.get("avg_frame_rate") if v_stream else None)
    v_bitrate_kbps = round(int(v_stream.get("bit_rate") or fmt.get("bit_rate") or 0) / 1000.0, 1)

    acodec = a_stream.get("codec_name") if a_stream else None
    achannels = int(a_stream.get("channels", 0)) if a_stream else 0
    asr = int(a_stream.get("sample_rate") or 0) if a_stream else 0
    a_bitrate_kbps = round(int(a_stream.get("bit_rate") or 0) / 1000.0, 1) if a_stream else 0.0

    det_cfg = profile.get("detectors", {})
    blacks = detect_black(ffmpeg, video_path, det_cfg.get("blackdetect_min_sec", 0.1), det_cfg.get("blackdetect_pix_th", 0.1))
    freezes = detect_freeze(ffmpeg, video_path, det_cfg.get("freezedetect_noise_db", -60), det_cfg.get("freezedetect_min_sec", 2.0))
    silences = detect_silence(ffmpeg, video_path, det_cfg.get("silencedetect_noise_db", -40), det_cfg.get("silencedetect_min_sec", 0.5)) if a_stream else []
    ebur = measure_ebur128(ffmpeg, video_path) if a_stream else {"integrated_lufs": None, "lra_lu": None, "true_peak_dbtp": None}

    # Automated technical defect classification
    defects: list[dict[str, Any]] = []
    if decode_errors:
        defects.append({"severity": "CRITICAL", "category": "container_decode", "detail": f"FFmpeg decode errors: {decode_errors[:3]}"})
    ar_num, ar_den = profile["aspect_ratio"]
    expected_ar = ar_num / ar_den
    actual_ar = vw / vh if vh else 0.0
    if abs(actual_ar - expected_ar) > profile.get("aspect_tolerance", 0.015):
        defects.append({"severity": "CRITICAL", "category": "aspect_ratio", "detail": f"{vw}x{vh} ratio {actual_ar:.3f} != {expected_ar:.3f}"})
    min_w, min_h = profile["min_resolution"]
    if vw < min_w or vh < min_h:
        defects.append({"severity": "CRITICAL", "category": "resolution", "detail": f"{vw}x{vh} < min {min_w}x{min_h}"})
    if vcodec != profile["video_codec"]:
        defects.append({"severity": "CRITICAL", "category": "video_codec", "detail": f"Codec {vcodec} != {profile['video_codec']}"})
    if not profile.get("allow_vfr", False) and abs(r_fps - avg_fps) > 0.25:
        defects.append({"severity": "CRITICAL", "category": "vfr_detected", "detail": f"r_fps={r_fps:.3f} vs avg_fps={avg_fps:.3f} (VFR drift risk)"})
    if r_fps and r_fps not in profile.get("target_fps", [30, 60]):
        defects.append({"severity": "WARN", "category": "fps_nonstandard", "detail": f"fps={r_fps:.2f} not in {profile['target_fps']}"})
    d_min, d_max = profile["duration_sec"]["min"], profile["duration_sec"]["max"]
    if duration < d_min or duration > d_max:
        defects.append({"severity": "CRITICAL", "category": "duration_out_of_range", "detail": f"Duration {duration:.2f}s outside [{d_min}, {d_max}]s"})
    if size_mb > profile.get("max_file_size_mb", 287.0):
        defects.append({"severity": "CRITICAL", "category": "file_size", "detail": f"{size_mb} MB > {profile['max_file_size_mb']} MB"})
    b_min, b_max = profile["video_bitrate_kbps"]["min"], profile["video_bitrate_kbps"]["max"]
    if v_bitrate_kbps < b_min:
        defects.append({"severity": "WARN", "category": "low_bitrate", "detail": f"{v_bitrate_kbps} kbps < {b_min} kbps"})
    elif v_bitrate_kbps > b_max:
        defects.append({"severity": "WARN", "category": "high_bitrate", "detail": f"{v_bitrate_kbps} kbps > {b_max} kbps"})

    a_cfg = profile["audio"]
    if a_cfg.get("required", True):
        if not a_stream:
            defects.append({"severity": "CRITICAL", "category": "missing_audio", "detail": "No audio stream present"})
        else:
            if acodec != a_cfg["codec"]:
                defects.append({"severity": "CRITICAL", "category": "audio_codec", "detail": f"Audio codec {acodec} != {a_cfg['codec']}"})
            if achannels != a_cfg["channels"]:
                defects.append({"severity": "WARN", "category": "audio_channels", "detail": f"Channels {achannels} != {a_cfg['channels']}"})
            if asr != a_cfg["sample_rate_hz"]:
                defects.append({"severity": "WARN", "category": "sample_rate", "detail": f"{asr} Hz != {a_cfg['sample_rate_hz']} Hz"})
            if a_bitrate_kbps and a_bitrate_kbps < a_cfg["min_bitrate_kbps"]:
                defects.append({"severity": "WARN", "category": "audio_bitrate", "detail": f"{a_bitrate_kbps} kbps < {a_cfg['min_bitrate_kbps']} kbps"})
            lufs = ebur.get("integrated_lufs")
            tp = ebur.get("true_peak_dbtp")
            target_lufs = a_cfg["integrated_lufs_target"]
            tol = a_cfg["lufs_tolerance"]
            if lufs is not None and abs(lufs - target_lufs) > tol:
                defects.append({"severity": "CRITICAL", "category": "loudness_out_of_target", "detail": f"LUFS {lufs:.2f} outside {target_lufs}±{tol}"})
            if tp is not None and tp > a_cfg["max_true_peak_dbtp"]:
                defects.append({"severity": "CRITICAL", "category": "audio_clipping_peak", "detail": f"True peak {tp:.2f} dBTP > {a_cfg['max_true_peak_dbtp']} dBTP"})

    if blacks:
        defects.append({"severity": "WARN", "category": "black_frames", "detail": f"{len(blacks)} black segment(s) detected: {blacks[:3]}"})

    # External audio source provenance check
    audio_sources_count = 0
    if args.sources_audio and args.sources_audio.is_file():
        sadata = json.loads(args.sources_audio.read_text(encoding="utf-8"))
        entries = sadata.get("sources") or sadata.get("assets") or (sadata if isinstance(sadata, list) else [])
        audio_sources_count = len(entries)

    # 2) Extract real decoded frames & compose contact + safe-zone overlay sheets
    samples = collect_sample_timestamps(duration, profile.get("sampling", {}), args.beats, args.cues)
    extracted: list[tuple[float, Path, str]] = []
    uniform_frames: list[dict[str, Any]] = []
    for stale in frames_dir.glob("f_*.jpg"):  # frames of a previous probe would mix two cuts in one folder
        stale.unlink()
    for idx, (ts, tag) in enumerate(samples):
        out_frame = frames_dir / f"f_{idx:02d}_{ts:05.2f}s.jpg"
        run_cmd([ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{ts:.3f}", "-i", str(video_path), "-frames:v", "1", "-q:v", "2", str(out_frame)])
        if out_frame.is_file():
            extracted.append((ts, out_frame, tag))
            with Image.open(out_frame).convert("RGB") as im:
                st = ImageStat.Stat(im)
                avg_std = sum(st.stddev) / 3.0
                if avg_std < 12.0:
                    uniform_frames.append({"timestamp_s": round(ts, 2), "tag": tag, "stddev": round(avg_std, 2)})

    if uniform_frames:
        defects.append({"severity": "CRITICAL", "category": "uniform_blank_frames", "detail": f"Solid/empty transition frame(s) detected: {uniform_frames}"})

    cs_path = out_dir / "contact_sheet_frames.png"
    sz_path = out_dir / "safe_zone_overlay.png"
    build_contact_sheet(extracted, cs_path, f"MP4 FRAMES: {video_path.name} ({profile['label']})")
    build_safe_zone_overlay(extracted, profile.get("safe_zones_ratio", {}), sz_path)

    metrics = {
        "video_path": str(video_path).replace("\\", "/"),
        "video_mtime": video_path.stat().st_mtime,
        "profile": prof_name,
        "format": {
            "container": fmt.get("format_name"),
            "duration_s": round(duration, 3),
            "size_mb": size_mb,
            "overall_bitrate_kbps": round(int(fmt.get("bit_rate") or 0) / 1000.0, 1),
        },
        "video_stream": {
            "codec": vcodec,
            "width": vw,
            "height": vh,
            "r_fps": round(r_fps, 3),
            "avg_fps": round(avg_fps, 3),
            "is_vfr": abs(r_fps - avg_fps) > 0.25,
            "bitrate_kbps": v_bitrate_kbps,
        },
        "audio_stream": {
            "codec": acodec,
            "channels": achannels,
            "sample_rate_hz": asr,
            "bitrate_kbps": a_bitrate_kbps,
            **ebur,
        },
        "detectors": {
            "decode_errors": decode_errors,
            "black_segments": blacks,
            "freeze_segments": freezes,
            "silence_segments": silences,
            "uniform_blank_frames": uniform_frames,
        },
        "sources_audio_records": audio_sources_count,
        "extracted_frames_count": len(extracted),
        "artifacts": {
            "contact_sheet": str(cs_path).replace("\\", "/"),
            "safe_zone_overlay": str(sz_path).replace("\\", "/"),
            "frames_dir": str(frames_dir).replace("\\", "/"),
        },
        "technical_defects": defects,
    }

    metrics_path = out_dir / "qa_metrics.json"
    metrics_path.write_text(json.dumps(metrics, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Probed {video_path.name}: {vw}x{vh} {vcodec} {r_fps:.1f}fps (avg {avg_fps:.1f}) {duration:.2f}s {size_mb}MB")
    print(f"Audio: {acodec} {achannels}ch {asr}Hz {a_bitrate_kbps}kbps LUFS={ebur['integrated_lufs']} TP={ebur['true_peak_dbtp']} dBTP")
    print(f"Black={len(blacks)} Freeze={len(freezes)} Silence={len(silences)} Extracted={len(extracted)} frames")
    for d in defects:
        print(f"  [{d['severity']}] {d['category']}: {d['detail']}")
    print(f"Metrics -> {metrics_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

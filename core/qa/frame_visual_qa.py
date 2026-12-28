"""Generic visual & motion QA for any image or rendered video (core/qa).

Measures objective frame health with zero project-specific rules:
  - Luminance stats (mean, std, crushed_black_pct, clipped_white_pct)
  - For videos: frame-to-frame motion smoothness (FREEZE / JERK detection outside hard cuts)
  - Warnings when exposure looks clipped or excessively dark/flat

Usage:
  python core/qa/frame_visual_qa.py <image.png|video.mp4> [--out report.json] [--fps 30]
Windows-safe: pathlib, UTF-8, ffmpeg via subprocess (no shell pipe).
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

VIDEO_EXTS = {".mp4", ".mov", ".webm", ".mkv"}
THUMB_W, THUMB_H = 135, 240  # aspect-preserving not required for global luma/motion stats


def analyze_luma(arr_rgb: np.ndarray) -> dict[str, Any]:
    """Compute Rec.709 luminance statistics on an HxWx3 uint8 array."""
    rgb = arr_rgb.astype(np.float32)
    luma = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    total = float(luma.size) if luma.size else 1.0
    mean_luma = float(luma.mean())
    std_luma = float(luma.std())
    crushed_pct = float((luma <= 8.0).sum()) / total * 100.0
    clipped_pct = float((luma >= 253.0).sum()) / total * 100.0

    warnings: list[str] = []
    if clipped_pct > 65.0:
        warnings.append(f"HIGH_CLIPPED_WHITE ({clipped_pct:.1f}% >= 253)")
    if crushed_pct > 55.0:
        warnings.append(f"HIGH_CRUSHED_BLACK ({crushed_pct:.1f}% <= 8)")
    if std_luma < 14.0:
        warnings.append(f"LOW_CONTRAST_FLAT (std={std_luma:.1f})")

    return {
        "mean_luma": round(mean_luma, 2),
        "std_luma": round(std_luma, 2),
        "crushed_black_pct": round(crushed_pct, 2),
        "clipped_white_pct": round(clipped_pct, 2),
        "warnings": warnings,
    }


def decode_video_gray(video: Path) -> np.ndarray:
    cmd = [
        "ffmpeg", "-v", "error", "-i", str(video),
        "-vf", f"scale={THUMB_W}:{THUMB_H},format=gray",
        "-f", "rawvideo", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(res.stdout, np.uint8).reshape(-1, THUMB_H, THUMB_W).astype(np.float32)


def decode_mid_frame_rgb(video: Path) -> np.ndarray:
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "format=duration:stream=width,height", "-of", "json", str(video)],
        capture_output=True, text=True, check=True,
    )
    meta = json.loads(probe.stdout or "{}")
    dur = float((meta.get("format") or {}).get("duration") or 0.0)
    stream = (meta.get("streams") or [{}])[0]
    w = int(stream.get("width") or 360)
    h = int(stream.get("height") or 640)
    ts = max(0.0, dur * 0.5)
    tw = 360
    th = max(2, int(round(h * (tw / max(1, w)) / 2) * 2))
    cmd = [
        "ffmpeg", "-v", "error", "-ss", f"{ts:.3f}", "-i", str(video),
        "-frames:v", "1", "-vf", f"scale={tw}:{th}",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
    ]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(th, tw, 3)


def analyze_motion(frames: np.ndarray, fps: float) -> dict[str, Any]:
    if len(frames) < 3:
        return {"frames": int(len(frames)), "cuts": 0, "mean_diff": 0.0, "freeze": 0, "jerk_info": 0, "issues": [], "passed": True}

    d = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))
    cut = d > max(12.0, float(np.median(d)) * 8.0)
    issues: list[dict[str, Any]] = []
    win = 15
    for i in range(1, len(d) - 1):
        if cut[i] or cut[i - 1] or (i + 1 < len(cut) and cut[i + 1]):
            continue
        lo, hi = max(0, i - win), min(len(d), i + win + 1)
        local = d[lo:hi][~cut[lo:hi]]
        med = float(np.median(local)) if len(local) else 0.0
        if d[i] < 0.02 and d[i - 1] > 0.3 and d[i + 1] > 0.3:
            issues.append({"frame": i + 1, "t": round((i + 1) / fps, 3), "kind": "FREEZE", "diff": round(float(d[i]), 3)})
        elif med > 0.15 and d[i] > 2.5 * med and d[i] > 1.0:
            issues.append({"frame": i + 1, "t": round((i + 1) / fps, 3), "kind": "JERK", "diff": round(float(d[i]), 3)})

    non_cut = d[~cut]
    freeze_count = sum(1 for x in issues if x["kind"] == "FREEZE")
    return {
        "frames": int(len(frames)),
        "cuts": int(cut.sum()),
        "mean_diff": round(float(non_cut.mean()), 3) if len(non_cut) else 0.0,
        "freeze": freeze_count,
        "jerk_info": sum(1 for x in issues if x["kind"] == "JERK"),
        "issues": issues[:40],
        "issues_total": len(issues),
        "passed": freeze_count == 0,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Generic luminance/exposure/motion QA for image or video.")
    ap.add_argument("target", help="Path to an image (.png/.jpg) or video (.mp4/.mov/.webm)")
    ap.add_argument("--out", help="Optional JSON report output path")
    ap.add_argument("--fps", type=float, default=30.0, help="Video FPS for timestamping motion issues")
    args = ap.parse_args()

    target = Path(args.target)
    if not target.is_file():
        print(json.dumps({"error": f"File not found: {target}"}), file=sys.stderr)
        sys.exit(2)

    if target.suffix.lower() in VIDEO_EXTS:
        mid_rgb = decode_mid_frame_rgb(target)
        exposure = analyze_luma(mid_rgb)
        motion = analyze_motion(decode_video_gray(target), args.fps)
        report: dict[str, Any] = {
            "target": str(target),
            "kind": "video",
            "exposure": exposure,
            "motion": motion,
            "passed": bool(motion["passed"] and len(exposure["warnings"]) == 0),
        }
    else:
        img = Image.open(target).convert("RGB")
        exposure = analyze_luma(np.asarray(img))
        report = {
            "target": str(target),
            "kind": "image",
            "exposure": exposure,
            "passed": len(exposure["warnings"]) == 0,
        }

    txt = json.dumps(report, ensure_ascii=False, indent=2)
    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(txt + "\n", encoding="utf-8")
    print(txt)


if __name__ == "__main__":
    main()

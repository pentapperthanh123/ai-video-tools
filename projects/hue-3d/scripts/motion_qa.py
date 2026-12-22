"""Motion smoothness QA for a rendered episode (hue-3d).

Decodes the video at low resolution (grey 135x240), measures the mean absolute difference between consecutive
frames, and flags inside each shot (cuts are detected as big jumps and excluded):
  - FREEZE : a frame identical to the previous one while its neighbours move (dropped / duplicated frame)
  - JERK   : a frame-to-frame change > 2.5x the local median of its shot (informational: beat pop-ins count too)
PASS = no FREEZE.
Usage: python projects/hue-3d/scripts/motion_qa.py <video.mp4> [--out report.json]
Windows-safe: pathlib, UTF-8, ffmpeg via subprocess (no shell).
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

import numpy as np

W, H = 135, 240


def frames(video: Path) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out")
    ap.add_argument("--fps", type=float, default=30.0)
    a = ap.parse_args()
    f = frames(Path(a.video))
    d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))  # d[i] = change from frame i to i+1
    cut = d > max(12.0, np.median(d) * 8)  # hard cuts between shots
    issues = []
    win = 15
    for i in range(1, len(d) - 1):
        if cut[i] or cut[i - 1] or (i + 1 < len(cut) and cut[i + 1]):
            continue
        lo, hi = max(0, i - win), min(len(d), i + win + 1)
        local = d[lo:hi][~cut[lo:hi]]
        med = float(np.median(local)) if len(local) else 0.0
        if d[i] < 0.02 and d[i - 1] > 0.3 and d[i + 1] > 0.3:
            issues.append({"frame": i + 1, "t": round((i + 1) / a.fps, 3), "kind": "FREEZE", "diff": round(float(d[i]), 3), "local_median": round(med, 3)})
        elif med > 0.15 and d[i] > 2.5 * med and d[i] > 1.0:
            issues.append({"frame": i + 1, "t": round((i + 1) / a.fps, 3), "kind": "JERK", "diff": round(float(d[i]), 3), "local_median": round(med, 3)})
    rep = {
        "video": str(a.video), "frames": int(len(f)), "cuts": int(cut.sum()),
        "mean_diff": round(float(d[~cut].mean()), 3),
        "freeze": sum(1 for x in issues if x["kind"] == "FREEZE"),
        "jerk_info": sum(1 for x in issues if x["kind"] == "JERK"),  # includes intended beat pop-ins (cards, stamps)
        "issues": issues,
        "passed": not any(x["kind"] == "FREEZE" for x in issues),
    }
    txt = json.dumps(rep, ensure_ascii=False, indent=2)
    if a.out:
        Path(a.out).parent.mkdir(parents=True, exist_ok=True)
        Path(a.out).write_text(txt + "\n", encoding="utf-8")
    print(txt if len(issues) < 40 else json.dumps({**rep, "issues": issues[:40], "issues_total": len(issues)}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

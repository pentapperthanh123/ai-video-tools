"""Golden regression: compare a re-rendered video against the pre-refactor golden (frames + audio).

Usage: python scripts/golden_regression.py --golden <a.mp4> --candidate <b.mp4> --out-json <m.json> --out-png <sheet.png> [--every 1.0]
Windows-safe: ffmpeg writes PNGs to a temp folder; decoding uses `-f null -` style piping only through Python.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def probe(p: Path) -> dict:
    r = subprocess.run(["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", str(p)], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    v = next(s for s in d["streams"] if s["codec_type"] == "video")
    return {"duration_s": round(float(d["format"]["duration"]), 3), "frames": int(v.get("nb_frames", 0)), "size": f"{v['width']}x{v['height']}", "fps": v["r_frame_rate"]}


def frames(p: Path, every: float, out: Path) -> list[Path]:
    out.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"fps=1/{every}", str(out / "f_%04d.png")], check=True)
    return sorted(out.glob("f_*.png"))


def pcm(p: Path) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vn", "-ac", "2", "-ar", "48000", "-f", "s16le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16)


def ebur(p: Path) -> dict:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    tail = r.stderr[-1200:]
    import re
    i = re.findall(r"I:\s*([-\d.]+)\s*LUFS", tail)
    tp = re.findall(r"Peak:\s*([-\d.]+)\s*dBFS", tail)
    return {"lufs": float(i[-1]) if i else None, "true_peak": float(tp[-1]) if tp else None}


def psnr(a: np.ndarray, b: np.ndarray) -> float:
    mse = float(np.mean((a.astype(np.float64) - b.astype(np.float64)) ** 2))
    return 99.0 if mse == 0 else 10 * np.log10(255.0**2 / mse)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--golden", type=Path, required=True)
    ap.add_argument("--candidate", type=Path, required=True)
    ap.add_argument("--out-json", type=Path, required=True)
    ap.add_argument("--out-png", type=Path, required=True)
    ap.add_argument("--every", type=float, default=1.0)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as td:
        ga = frames(a.golden, a.every, Path(td) / "g")
        ca = frames(a.candidate, a.every, Path(td) / "c")
        n = min(len(ga), len(ca))
        rows = []
        for i in range(n):
            A = np.asarray(Image.open(ga[i]).convert("RGB"))
            B = np.asarray(Image.open(ca[i]).convert("RGB"))
            d = np.abs(A.astype(int) - B.astype(int)).max(axis=2)
            rows.append({"t_s": round(i * a.every, 2), "psnr_db": round(psnr(A, B), 2), "px_diff_gt16_pct": round(100 * float((d > 16).mean()), 4)})
        worst = sorted(rows, key=lambda r: r["psnr_db"])[:3]
        picks = sorted({0, n // 2, max(0, n - 2)} | {int(w["t_s"] / a.every) for w in worst[:1]})
        thumbs = []
        for i in picks:
            A = Image.open(ga[i]).convert("RGB")
            B = Image.open(ca[i]).convert("RGB")
            D = Image.fromarray((np.clip(np.abs(np.asarray(A).astype(int) - np.asarray(B).astype(int)) * 8, 0, 255)).astype(np.uint8))
            thumbs.append((i * a.every, [im.resize((A.width // 4, A.height // 4)) for im in (A, B, D)]))
    tw, th = thumbs[0][1][0].size
    sheet = Image.new("RGB", (tw * 3 + 40, (th + 40) * len(thumbs) + 50), (245, 239, 230))
    dr = ImageDraw.Draw(sheet)
    try:
        ft = ImageFont.truetype("arial.ttf", 20)
    except OSError:
        ft = ImageFont.load_default()
    dr.text((10, 10), "GOLDEN (before)  |  AFTER core refactor  |  |diff| x8", fill=(30, 30, 30), font=ft)
    for r, (t, ims) in enumerate(thumbs):
        y = 50 + r * (th + 40)
        dr.text((10, y - 2), f"t = {t:.1f}s", fill=(30, 30, 30), font=ft)
        for c, im in enumerate(ims):
            sheet.paste(im, (10 + c * (tw + 10), y + 22))
    a.out_png.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(a.out_png)
    pa, pb = pcm(a.golden), pcm(a.candidate)
    m = min(len(pa), len(pb))
    audio = {
        "samples_golden": int(len(pa)),
        "samples_after": int(len(pb)),
        "identical_pcm": bool(len(pa) == len(pb) and hashlib.sha256(pa.tobytes()).digest() == hashlib.sha256(pb.tobytes()).digest()),
        "max_abs_sample_diff": int(np.max(np.abs(pa[:m].astype(int) - pb[:m].astype(int)))) if m else None,
        "golden": ebur(a.golden),
        "after": ebur(a.candidate),
    }
    res = {
        "golden": {"path": a.golden.as_posix(), **probe(a.golden)},
        "after": {"path": a.candidate.as_posix(), **probe(a.candidate)},
        "frames_compared": n,
        "psnr_min_db": min(r["psnr_db"] for r in rows),
        "psnr_mean_db": round(float(np.mean([r["psnr_db"] for r in rows])), 2),
        "px_diff_gt16_max_pct": max(r["px_diff_gt16_pct"] for r in rows),
        "worst_frames": worst,
        "audio": audio,
        "per_frame": rows,
    }
    a.out_json.write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in res.items() if k != "per_frame"}, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

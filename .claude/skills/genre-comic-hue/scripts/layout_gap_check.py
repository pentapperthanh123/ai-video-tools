"""Đo tự động các lỗi bố cục trên PNG 1080x1920 đã render.

Đo:
  - dead_gap_pct: dải ngang trống dài nhất (hàng gần như toàn màu nền giấy) trong vùng y=8%..92%.
  - bottom_empty_pct: phần trống dưới đáy khung (khung không chạm đáy / bỏ phí).
  - flat_ratio: tỉ lệ ô 24x24 gần như một màu (dấu hiệu khối trơn, low-poly, thiếu texture).
  - size_ok: đúng 1080x1920.

Ngưỡng (theo style_guide.md): dead_gap_pct <= 5 → PASS, <= 8 → WARN, > 8 → FAIL.
Xuất JSON ra stdout hoặc --out.

  python -I layout_gap_check.py renders/ep01/*.png --out audit/layout_ep01.json
"""

from __future__ import annotations

import argparse
import glob
import json
from pathlib import Path
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import numpy as np
from PIL import Image

PAPER = np.array([245, 239, 230], dtype=np.int16)


def analyse(path: Path, tol: int = 14) -> dict:
    img = Image.open(path).convert("RGB")
    w, h = img.size
    arr = np.asarray(img, dtype=np.int16)
    diff = np.abs(arr - PAPER).max(axis=2)
    row_bg = (diff <= tol).mean(axis=1)  # fraction of background pixels per row
    empty = row_bg >= 0.985
    y0, y1 = int(h * 0.08), int(h * 0.92)
    best = run = 0
    best_start = 0
    for y in range(y0, y1):
        if empty[y]:
            run += 1
            if run > best:
                best, best_start = run, y - run + 1
        else:
            run = 0
    # empty tail at bottom
    tail = 0
    for y in range(h - 1, int(h * 0.5), -1):
        if empty[y]:
            tail += 1
        else:
            break
    # flatness: blocks with almost no variation
    bs = 24
    gh, gw = h // bs, w // bs
    small = arr[: gh * bs, : gw * bs].reshape(gh, bs, gw, bs, 3)
    rng = small.max(axis=(1, 3)) - small.min(axis=(1, 3))
    flat = (rng.max(axis=2) <= 3)
    nonpaper = np.abs(small.mean(axis=(1, 3)) - PAPER).max(axis=2) > tol
    flat_ratio = float((flat & nonpaper).sum() / max(1, nonpaper.sum()))
    gap_pct = 100 * best / h
    verdict = "PASS" if gap_pct <= 5 else ("WARN" if gap_pct <= 8 else "FAIL")
    return {
        "file": str(path).replace("\\", "/"),
        "size": [w, h],
        "size_ok": (w, h) == (1080, 1920),
        "dead_gap_px": best,
        "dead_gap_start_y": best_start,
        "dead_gap_pct": round(gap_pct, 2),
        "bottom_empty_pct": round(100 * tail / h, 2),
        "flat_ratio": round(flat_ratio, 3),
        "layout_verdict": verdict,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()
    paths: list[Path] = []
    for pattern in a.files:
        paths += [Path(p) for p in glob.glob(pattern)] or [Path(pattern)]
    results = [analyse(p) for p in sorted(set(paths)) if p.is_file()]
    text = json.dumps(results, ensure_ascii=False, indent=2)
    if a.out:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(text + "\n", encoding="utf-8")
    for r in results:
        print(f"{r['layout_verdict']:4} gap={r['dead_gap_pct']:5.1f}% tail={r['bottom_empty_pct']:5.1f}% flat={r['flat_ratio']:.2f}  {Path(r['file']).name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

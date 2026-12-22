"""Compare two folders of lossless PNG frames (from video/scripts/golden-frames.mjs) pixel by pixel.

  python scripts/golden_frames_compare.py --before <dir> --after <dir> --out-json <file>

PASS means every common frame is bit-identical (max abs diff 0). Exit 1 otherwise.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--before", type=Path, required=True)
    ap.add_argument("--after", type=Path, required=True)
    ap.add_argument("--out-json", type=Path, required=True)
    a = ap.parse_args()
    names_b = {p.name for p in a.before.glob("*.png")}
    names_a = {p.name for p in a.after.glob("*.png")}
    common = sorted(names_b & names_a)
    rows = []
    for n in common:
        x = np.asarray(Image.open(a.before / n).convert("RGBA"), dtype=np.int16)
        y = np.asarray(Image.open(a.after / n).convert("RGBA"), dtype=np.int16)
        if x.shape != y.shape:
            rows.append({"frame": n, "shape_before": list(x.shape), "shape_after": list(y.shape), "identical": False})
            continue
        d = np.abs(x - y)
        rows.append({
            "frame": n,
            "identical": bool(d.max() == 0),
            "max_abs_diff": int(d.max()),
            "px_diff_pct": round(float((d.max(axis=2) > 0).mean() * 100), 4),
        })
    bad = [r for r in rows if not r["identical"]]
    report = {
        "before": str(a.before), "after": str(a.after),
        "frames_compared": len(common),
        "missing_in_after": sorted(names_b - names_a), "missing_in_before": sorted(names_a - names_b),
        "identical_frames": len(common) - len(bad),
        "verdict": "PASS" if common and not bad and names_b == names_a else "FAIL",
        "differing": bad, "per_frame": rows,
    }
    a.out_json.parent.mkdir(parents=True, exist_ok=True)
    a.out_json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{report['identical_frames']}/{len(common)} frames bit-identical -> {report['verdict']} ({a.out_json})")
    for r in bad[:10]:
        print(f"  DIFF {r['frame']}: max {r.get('max_abs_diff')} px {r.get('px_diff_pct')}%")
    return 0 if report["verdict"] == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())

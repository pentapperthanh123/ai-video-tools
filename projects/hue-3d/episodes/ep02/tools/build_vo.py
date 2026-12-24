"""EP02: đọc vo.json, xuất giọng, mốc và phụ đề. Phần chung nằm ở projects/hue-3d/scripts/episode_vo.py.

    python projects/hue-3d/episodes/ep02/tools/build_vo.py [--check] [--voice hai-dang] [--tempo 1.0]
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_vo import run  # noqa: E402

if __name__ == "__main__":
    raise SystemExit(run(EP))

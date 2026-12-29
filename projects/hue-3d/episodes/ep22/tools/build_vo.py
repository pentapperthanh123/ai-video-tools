"""EP22: đọc vo.json, xuất giọng, mốc và phụ đề qua projects/hue-3d/scripts/episode_vo.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_vo import run  # noqa: E402

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(run(EP))

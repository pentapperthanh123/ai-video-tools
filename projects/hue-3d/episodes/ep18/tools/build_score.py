"""EP18: dựng nhạc nền bằng scripts/series_music.py (bản nhạc khai trong PLAN)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from series_music import score  # noqa: E402

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(score(EP.name))

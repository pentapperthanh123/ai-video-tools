"""EP12: tổng hợp tiếng động riêng của tập (chuông 1815, gió, bước chân trên bậc đá). Cách làm từng tiếng nằm ở scripts/foley.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import save  # noqa: E402


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("bell", F.bell(104, 5.0, 1815))
    out("bell_soft", F.bell(104, 5.0, 1816, 2.0))
    out("night_gust", F.gust(1.9, 35))
    out("steps", F.steps(5, 0.46))
    out("page_turn", F.page_turn(23))
    for i in range(3):
        out(f"wood_set_{i + 1}", F.wood_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

"""EP09: tổng hợp tiếng động riêng của tập (sách cổ, dựng chùa, gió trên đồi, bút lông, thuyền đi biển). Cách làm từng tiếng nằm ở scripts/foley.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import save  # noqa: E402


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("book_open", F.book_open())
    out("page_turn", F.page_turn())
    out("strike_out", F.ink_brush(0.5, 52))
    out("brush", F.ink_brush(0.6, 53))
    out("hill_gust", F.gust(1.9, 33))
    out("temple_set", F.stone_step(1))
    out("bell_far", F.bell(104, 4.5, 1815))
    out("oar", F.water_lap(1.3, True, 7))
    out("land", F.water_lap(1.1, False, 9))
    out("mast", F.creak(0.8, 11))
    for i in range(3):
        out(f"wood_set_{i + 1}", F.wood_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

"""EP10: tổng hợp tiếng động riêng của tập (bánh xe trên nóc đình, tầng tháp đặt xuống, đình sập, nhịp thép gãy). Cách làm từng tiếng nằm ở scripts/foley.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import save  # noqa: E402


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("wheel_turn", F.wheel_turn())
    out("storm_gust", F.gust(2.2, 34))
    out("creak", F.creak())
    out("wood_crash", F.wood_crash())
    out("steel_fall", F.steel_fall())
    out("frame_lift", F.creak(0.7, 12))
    out("frame_down", F.stone_step(2))
    for i in range(3):
        out(f"storey_{i + 1}", F.stone_step(i))
        out(f"wood_set_{i + 1}", F.wood_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

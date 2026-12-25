"""EP05: tổng hợp tiếng động riêng của tập (phao gỗ, nước lên xuống, nhịp thép gãy, nhịp bê tông). Cách làm từng tiếng nằm ở scripts/foley.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import concrete_thud, save  # noqa: E402


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("steel_fall", F.steel_fall())
    out("water_up", F.water_lap(1.3, True, 7))
    out("water_down", F.water_lap(1.3, False, 8))
    out("concrete_thud", concrete_thud())
    out("sign_turn", F.wood_set(1))
    out("traffic_loop", F.traffic_loop())
    for i in range(3):
        out(f"float_set_{i + 1}", F.wood_set(i))
        out(f"span_down_{i + 1}", F.stone_step(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

"""EP11: tổng hợp tiếng động riêng của tập (vạc đồng, vàng bạc thả vào vạc, bia đá, ô tô đời cũ). Cách làm từng tiếng nằm ở scripts/foley.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import save  # noqa: E402


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("fire_loop", F.fire_loop())
    out("car_pass", F.car_pass())
    out("stone_set", F.stone_step(0))
    out("brush", F.ink_brush(0.9, 54))
    out("steps", F.steps(4, 0.44))
    for i in range(3):
        out(f"metal_drop_{i + 1}", F.metal_drop(i))
        out(f"wood_set_{i + 1}", F.wood_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

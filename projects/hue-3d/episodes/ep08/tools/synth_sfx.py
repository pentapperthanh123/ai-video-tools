"""EP08: tổng hợp tiếng động riêng (gió biển Thuận An, bật sáng 64 lọng vàng)."""
import sys
from pathlib import Path
import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import bump, concrete_thud, light_on, norm, save, shaped, span_set  # noqa: E402


def sea_breeze():
    return norm(shaped(1.6, lambda f, t: np.sin(np.pi * np.clip(t / 1.6, 0, 1)) * (bump(f, 340, 0.85) + 0.35 * bump(f, 1100, 0.8)), 2026, 0.65))


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("concrete_thud", concrete_thud())
    out("sea_breeze", sea_breeze())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

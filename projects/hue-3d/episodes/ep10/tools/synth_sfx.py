"""EP10: tổng hợp tiếng động riêng (sập gỗ bão 1904, chuông trầm)."""
import sys
from pathlib import Path
import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, light_on, lowpass, norm, save, shaped, span_set, tt  # noqa: E402


def wood_collapse():
    rng, y = np.random.default_rng(1904), np.zeros((int(1.6 * SR), 2))
    add(y, concrete_thud(), 0.08, 0.9)
    for k in range(10):
        t = tt(0.25)
        f = rng.uniform(160, 420)
        add(y, np.sin(2 * np.pi * f * t) * np.exp(-t / 0.04), 0.05 + k * 0.09, 0.35, rng.uniform(-0.6, 0.6))
    gust = norm(shaped(1.4, lambda f, u: np.minimum(1, u / 0.08) * np.exp(-u / 0.4) * bump(f, 380, 0.9), 1905, 0.6))
    add(y, gust, 0.0, 0.55)
    return lowpass(y, 4000)


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("concrete_thud", concrete_thud())
    out("wood_collapse", wood_collapse())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

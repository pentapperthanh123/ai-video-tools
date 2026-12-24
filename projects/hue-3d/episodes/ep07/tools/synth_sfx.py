"""EP07: tổng hợp tiếng động riêng (cửa cống thép hạ xuống, sóng nước mặn)."""
import sys
from pathlib import Path
import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, light_on, norm, save, shaped, span_set, tt  # noqa: E402


def gate_slam():
    y = np.zeros((int(1.2 * SR), 2))
    add(y, span_set(0), 0.0, 1.0)
    t = tt(0.75)
    add(y, np.sin(2 * np.pi * np.cumsum(48 + 56 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.16), 0.05, 0.85)
    splash = norm(shaped(0.9, lambda f, u: np.minimum(1, u / 0.04) * np.exp(-u / 0.25) * bump(f, 700, 0.85), 1500, 0.5))
    add(y, splash, 0.08, 0.55)
    return y


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("concrete_thud", concrete_thud())
    out("gate_slam", gate_slam())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

"""EP09: tổng hợp tiếng động riêng (sách cổ, chuông trầm chùa Thiên Mụ)."""
import sys
from pathlib import Path
import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, concrete_thud, light_on, lowpass, save, span_set, tt  # noqa: E402


def temple_gong():
    t = tt(2.4)
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((110, 1.0, 1.3), (166, 0.55, 0.9), (247, 0.35, 0.65), (371, 0.18, 0.4)))
    out = np.zeros((len(t), 2))
    add(out, lowpass(y, 1600) * np.clip(t / 0.008, 0, 1), 0.0, 1.0)
    return out


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("concrete_thud", concrete_thud())
    out("temple_gong", temple_gong())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

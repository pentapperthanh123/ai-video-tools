"""EP04: tổng hợp tiếng động riêng (sập thép xuống nước, bão gió mạnh, chớp nổ trầm, tiếng nước dội)."""
import sys
from pathlib import Path

import numpy as np
from scipy import signal

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, light_on, lowpass, norm, save, shaped, span_set, tt  # noqa: E402

rng_of = np.random.default_rng


def steel_splash() -> np.ndarray:
    """Nhịp thép sập xuống mặt sông Hương: cộp thép, rầm trầm, rồi nước tạt."""
    rng, y = rng_of(1904), np.zeros((int(1.65 * SR), 2))
    add(y, span_set(1), 0.0, 0.9)
    t = tt(0.9)
    add(y, np.sin(2 * np.pi * np.cumsum(46 + 52 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.18), 0.06, 0.85)
    splash = shaped(1.2, lambda f, u: np.minimum(1, u / 0.04) * np.exp(-u / 0.34) * (bump(f, 520, 0.9) + 0.45 * bump(f, 1800, 0.85)), 1905, 0.55)
    add(y, norm(splash), 0.14, 0.72)
    return lowpass(y, 4800)


def wind_gust() -> np.ndarray:
    """Cơn gió bão rít qua vòm thép, dài 1,8 giây."""
    dur = 1.8
    return shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.85 * (bump(f, 260 + 210 * np.sin(np.pi * t / dur), 0.75) + 0.32 * bump(f, 820, 0.8)), 1906, 0.65)


def muffled_blast() -> np.ndarray:
    """Tiếng nổ trầm 1946/1968: không chói tai, chỉ giữ xung lực trầm và dư âm vọng sông."""
    rng, dur = rng_of(1946), 1.7
    t = tt(dur)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 75 * np.exp(-t / 0.035)) / SR) * np.exp(-t / 0.24)
    rumble = shaped(dur, lambda f, u: np.minimum(1, u / 0.02) * np.exp(-u / 0.42) * (bump(f, 140, 0.9) + 0.35 * bump(f, 480, 0.8)), 1947, 0.5)
    y = np.zeros((len(t), 2))
    add(y, sub, 0.0, 0.9)
    add(y, norm(rumble), 0.0, 0.75)
    for at, g in ((0.18, 0.28), (0.37, 0.16)):
        add(y, lowpass(y[: int(0.8 * SR), 0], 600), at, g, rng.uniform(-0.5, 0.5))
    return y


def main() -> int:
    out = lambda name, x, db=-3.0: save(EP / "sfx", name, x, db)
    out("steel_splash", steel_splash())
    out("wind_gust", wind_gust())
    out("muffled_blast", muffled_blast())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

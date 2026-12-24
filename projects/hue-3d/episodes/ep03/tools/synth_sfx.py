"""EP03: tổng hợp tiếng động riêng (trượt dầm thép, búa tán đinh, cưa cắt bao lơn, gió lướt thước đo)."""
import sys
from pathlib import Path

import numpy as np
from scipy import signal

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, light_on, lowpass, norm, save, shaped, span_set, tt  # noqa: E402

rng_of = np.random.default_rng


def steel_slide() -> np.ndarray:
    """Hai lối đi thép trượt ngang ra ngoài vòm: tiếng ma sát trầm, mượt."""
    dur = 0.95
    y = norm(shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * (bump(f, 280 + 260 * (t / dur), 0.75) + 0.35 * bump(f, 820, 0.7)) * (0.72 + 0.28 * np.sin(2 * np.pi * 24 * t)), 1937, 0.45))
    t = tt(dur)
    add(y, np.sin(2 * np.pi * np.cumsum(92 + 40 * (t / dur)) / SR) * np.sin(np.pi * np.clip(t / dur, 0, 1)) * 0.22, 0)
    return y


def rivet_cut() -> np.ndarray:
    """Cắt bỏ bao lơn 1995: một nhát cắt kim loại nặng, cụt, kèm tiếng thép rơi trầm."""
    rng, y = rng_of(1995), np.zeros((int(0.85 * SR), 2))
    saw = shaped(0.32, lambda f, t: np.minimum(1, t / 0.02) * np.exp(-np.maximum(t - 0.14, 0) / 0.08) * (bump(f, 1100, 0.65) + 0.5 * bump(f, 420, 0.7)) * (0.55 + 0.45 * np.sin(2 * np.pi * 55 * t)), 1996, 0.35)
    add(y, norm(saw), 0.0, 0.7)
    add(y, span_set(1), 0.24, 0.9, -0.25)
    add(y, span_set(2), 0.40, 0.55, 0.35)
    t = tt(0.35)
    add(y, lowpass(np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.08), 900), 0.24, 0.45)
    return y


def girder_lock() -> np.ndarray:
    """Bao lơn mới khóa vào trụ cầu (2017): chắc, trầm, tắt gọn."""
    rng, t = rng_of(2017), tt(0.55)
    y = span_set(0)
    out = np.zeros((len(t), 2))
    add(out, y, 0.0, 1.0)
    add(out, np.sin(2 * np.pi * (196 + 15 * np.exp(-t / 0.015)) * t) * np.exp(-t / 0.09) * 0.25, 0.04)
    ping = signal.sosfilt(signal.butter(2, [380, 1400], "band", fs=SR, output="sos"), rng.standard_normal(len(t))) * np.exp(-t / 0.01)
    add(out, norm(ping), 0.0, 0.35)
    return out


def main() -> int:
    out = lambda name, x, db=-3.0: save(EP / "sfx", name, x, db)
    out("steel_slide", steel_slide())
    out("rivet_cut", rivet_cut())
    out("girder_lock", girder_lock())
    out("concrete_thud", concrete_thud())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

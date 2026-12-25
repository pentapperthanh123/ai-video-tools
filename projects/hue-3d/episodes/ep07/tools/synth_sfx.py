"""EP07: tiếng động riêng: cửa van dựng lên và nằm xuống, xi lanh, nước lũ, cần cẩu, nước nhỏ, máy hàn, tấm cửa lật, xe máy."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, lowpass, norm, save, shaped, span_set, tt  # noqa: E402

rng = np.random.default_rng(2008)


def modes(dur: float, parts, seed: int = 0) -> np.ndarray:
    """Vật cứng bị gõ: vài tần số riêng tắt nhanh. parts = (Hz, biên độ, giây tắt)."""
    t, r = tt(dur), np.random.default_rng(seed)
    return sum(a * np.sin(2 * np.pi * f * t + r.random() * 6) * np.exp(-t / d) for f, a, d in parts) * np.clip(t / 0.001, 0, 1)


def steel(i: int, dur: float = 0.5) -> np.ndarray:
    """Tấm thép nặng chạm bệ: "cồng" trầm, tắt nhanh."""
    k = (1.0, 0.94, 1.06)[i % 3]
    return modes(dur, ((82 * k, 1.0, 0.13), (147 * k, 0.75, 0.09), (263 * k, 0.45, 0.06), (471 * k, 0.24, 0.035), (790 * k, 0.1, 0.02)), 20 + i)


def edges(y: np.ndarray, a: float, b: float) -> np.ndarray:
    t = tt(len(y) / SR)[: len(y)]
    return y[: len(t)] * (np.clip(t / a, 0, 1) * np.clip((t[-1] - t) / b, 0, 1))[:, None]


def pour(dur: float, seed: int, tail: float) -> np.ndarray:
    """Nước đổ: rào lên rồi lơi dần."""
    return norm(shaped(dur, lambda f, u: (bump(f, 620 + 500 * np.exp(-u / 0.2), 1.05) + 0.3 * bump(f, 2500, 0.8)) * np.minimum(1, u / 0.1) * np.exp(-u / tail), seed, 0.7))


def hydraulic() -> np.ndarray:
    """Xi lanh đẩy: bơm dầu gằn nhẹ, cao dần theo tải, rồi khựng lại."""
    dur = 1.0
    t = tt(dur)
    f = 58 + 22 * np.clip(t / 0.7, 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    hum = lowpass(sum(np.sin(k * ph) / k for k in range(1, 8)), 520)
    y = np.zeros((int(dur * SR), 2))
    add(y, norm(hum) * (np.clip(t / 0.08, 0, 1) * np.clip((0.78 - t) / 0.1, 0, 1))[:, None] if hum.ndim > 1 else norm(hum) * np.clip(t / 0.08, 0, 1) * np.clip((0.78 - t) / 0.1, 0, 1), 0, 0.7)
    add(y, norm(shaped(0.85, lambda f2, u: bump(f2, 900, 0.8) * np.minimum(1, u / 0.1) * np.clip((0.78 - u) / 0.12, 0, 1), 31, 0.4)), 0, 0.16)
    add(y, steel(0, 0.25), 0.7, 0.6)
    return edges(y, 0.01, 0.06)


def gate_rise() -> np.ndarray:
    """Cánh cửa trồi lên khỏi mặt nước: dầu đẩy, nước chảy tràn qua mép thép."""
    y = np.zeros((int(1.7 * SR), 2))
    add(y, hydraulic(), 0, 0.55)
    add(y, pour(1.5, 41, 0.5), 0.16, 0.75)
    return edges(y, 0.01, 0.4)


def gate_fall() -> np.ndarray:
    """Cánh cửa nằm xuống: nước ùa qua, thép chạm bệ dưới đáy."""
    y = np.zeros((int(1.7 * SR), 2))
    add(y, pour(1.6, 43, 0.42), 0.0, 0.85)
    add(y, lowpass(np.stack([steel(1, 0.7)] * 2, axis=1), 420), 0.55, 0.8)
    return edges(y, 0.02, 0.4)


def flood_rush() -> np.ndarray:
    """Nước lũ chảy xiết: ù trầm và sóng cuộn dồn từng đợt."""
    dur = 3.4
    y = norm(shaped(dur, lambda f, u: (0.9 * bump(f, 170, 1.0) + 0.6 * bump(f, 520, 1.0) + 0.16 * bump(f, 1900, 0.9)) * (0.72 + 0.28 * np.sin(2 * np.pi * u / 1.15)), 51, 0.7))
    return edges(y, 0.35, 0.9)


def salt_creep() -> np.ndarray:
    """Nước mặn lấn vào: một lớp sóng dài trườn lên."""
    y = norm(shaped(2.4, lambda f, u: bump(f, 260 + 240 * np.clip(u / 1.6, 0, 1), 0.95) * np.sin(np.pi * np.clip(u / 2.4, 0, 1)) ** 1.4, 61, 0.7))
    return edges(y, 0.1, 0.4)


def crane() -> np.ndarray:
    """Cần cẩu kéo: tời quay đều, cáp căng cót két hai lần."""
    dur = 2.0
    t = tt(dur)
    ph = 2 * np.pi * np.cumsum(72 + 6 * np.clip(t / 0.4, 0, 1)) / SR
    y = np.zeros((int(dur * SR), 2))
    add(y, norm(lowpass(sum(np.sin(k * ph) / k for k in range(1, 9)), 480)), 0, 0.45)
    for at in np.arange(0.1, 1.7, 0.145):
        add(y, modes(0.08, ((340, 1.0, 0.012), (610, 0.5, 0.008)), int(at * 100)), float(at), 0.22)
    for at, f0 in ((0.45, 210), (1.15, 185)):
        u = tt(0.4)
        add(y, norm(np.sin(2 * np.pi * np.cumsum(f0 + 26 * np.sin(9 * u)) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * u))) * np.sin(np.pi * u / 0.4)), at, 0.12)
    return lowpass(edges(y, 0.08, 0.35), 2600)


def drips() -> np.ndarray:
    """Nước từ tấm thép nhỏ tong tong xuống sông."""
    y = np.zeros((int(1.8 * SR), 2))
    for i in range(16):
        t = tt(0.07)
        f = 520 + 420 * rng.random()
        add(y, np.sin(2 * np.pi * np.cumsum(f + 3000 * t) / SR) * np.exp(-t / 0.017), 0.05 + 1.6 * (i / 16) + 0.05 * rng.random(), 0.3 + 0.4 * rng.random(), rng.random() * 1.4 - 0.7)
    return lowpass(y, 2600)


def weld() -> np.ndarray:
    """Máy hàn: xì xèo ngắt quãng, êm."""
    dur = 1.5
    t = tt(dur)
    gate = np.repeat(rng.random(int(dur * 60) + 1) ** 0.6, SR // 60 + 1)[: len(t)]
    y = norm(shaped(dur, lambda f, u: bump(f, 1500, 0.9) + 0.35 * bump(f, 3100, 0.6), 71, 0.3)) * gate[:, None]
    hum = np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)
    return edges(lowpass(y + 0.12 * np.stack([hum, hum], axis=1), 4200), 0.05, 0.3)


def plate_turn(i: int) -> np.ndarray:
    """Tấm cửa lật mặt trên giá: phất nhẹ rồi "cạch" thép nhỏ."""
    k = (1.0, 0.93, 1.07)[i]
    y = np.zeros((int(0.34 * SR), 2))
    add(y, norm(shaped(0.16, lambda f, u: bump(f, 700, 0.8) * np.sin(np.pi * np.clip(u / 0.15, 0, 1)) ** 2, 80 + i, 0.4)), 0, 0.3)
    add(y, modes(0.2, ((215 * k, 1.0, 0.035), (428 * k, 0.6, 0.024), (760 * k, 0.25, 0.013)), 84 + i), 0.1, 1.0)
    return lowpass(y, 2800)


def bike() -> np.ndarray:
    """Xe máy chạy đều bên cạnh máy quay: máy nổ êm và lốp lăn."""
    dur = 3.4
    t = tt(dur)
    ph = 2 * np.pi * np.cumsum(92 + 5 * np.sin(1.7 * t)) / SR
    y = np.zeros((int(dur * SR), 2))
    add(y, norm(lowpass(sum(np.sin(k * ph + k) / k for k in range(1, 8)) * (0.8 + 0.2 * np.sin(ph / 2)), 620)), 0, 0.6)
    add(y, norm(shaped(dur, lambda f, u: bump(f, 520, 1.0), 91, 0.5)), 0, 0.28)
    return edges(y, 0.5, 0.9)


def oar_dip() -> np.ndarray:
    """Mái chèo khỏa nước: hai nhịp êm."""
    y = np.zeros((int(1.7 * SR), 2))
    for k, at in enumerate((0.05, 0.85)):
        add(y, norm(shaped(0.75, lambda f, u: bump(f, 480 + 350 * np.sin(5 * u), 0.8) * np.sin(np.pi * np.clip(u / 0.7, 0, 1)) ** 1.5, 95 + k, 0.7)), at, 0.8)
    return y


def span_land(i: int) -> np.ndarray:
    """Nhịp cầu nặng hạ xuống trụ: khối bê tông "bộp" kèm gối thép."""
    y = np.zeros((int(1.0 * SR), 2))
    add(y, norm(concrete_thud())[: int(1.0 * SR)], 0, 0.85)
    add(y, norm(span_set(i)), 0.012, 0.4)
    return y


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    for f in (hydraulic, gate_rise, gate_fall, flood_rush, salt_creep, crane, drips, weld, bike, oar_dip):
        out(f.__name__, f())
    for i in range(3):
        out(f"plate_turn_{i + 1}", plate_turn(i))
        out(f"span_land_{i + 1}", span_land(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

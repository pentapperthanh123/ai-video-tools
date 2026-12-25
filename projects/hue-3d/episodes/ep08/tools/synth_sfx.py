"""EP08: tổng hợp tiếng động riêng của tập, toàn tiếng của vật trên hình: cắt băng, xe nổ máy và chạy qua, cánh hạc, dãy đèn bật,
sóng biển, còi tàu trầm, phiếu giấy bay, vải trượt, mái chèo."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, light_on, looped, lowpass, norm, save, shaped, span_set, tt  # noqa: E402


def arch(u):
    return np.sin(np.pi * np.clip(u, 0, 1))


def ribbon_snip() -> np.ndarray:
    """Kéo cắt băng lụa: hai lưỡi thép miết vào nhau rồi khép, lụa rơi."""
    y = np.zeros((int(0.75 * SR), 2))
    add(y, norm(shaped(0.16, lambda f, t: np.clip(t / 0.09, 0, 1) ** 2 * np.exp(-np.maximum(t - 0.1, 0) / 0.012) * bump(f, 2300, 0.55), 26, 0.2)), 0.0, 0.55)
    add(y, span_set(2), 0.105, 0.4)
    add(y, norm(shaped(0.5, lambda f, t: arch(t / 0.5) ** 1.5 * bump(f, 620, 0.8), 27, 0.5)), 0.16, 0.45)
    return y


def engines_go() -> np.ndarray:
    """Cả dòng xe cùng lăn bánh: tiếng máy trầm dày lên rồi xa dần."""
    dur = 2.2
    t, y = tt(dur), np.zeros((int(dur * SR), 2))
    for i, (f0, at, pan) in enumerate(((46, 0.0, -0.5), (58, 0.16, 0.2), (39, 0.3, -0.1), (66, 0.42, 0.6))):
        u = np.clip((t - at) / 1.5, 0, 1)
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.75 * u)) / SR
        tone = sum(np.sin(k * ph + i) / k**1.15 for k in range(1, 7))
        add(y, lowpass(tone * np.clip((t - at) / 0.12, 0, 1) * np.exp(-np.maximum(t - at - 0.6, 0) / 0.55), 620), 0, 0.22, pan)
    add(y, norm(shaped(dur, lambda f, q: arch(q / dur) * bump(f, 240, 0.9), 28, 0.5)), 0, 0.4)
    return y


def car_pass(i: int) -> np.ndarray:
    """Một chiếc xe chạy vụt qua: tiếng lốp và gió, cao độ hạ xuống khi qua mặt."""
    dur, side = 0.62, (-1, 1, -1)[i]
    env = lambda t: np.exp(-0.5 * ((t - 0.24) / 0.095) ** 2)
    n = norm(shaped(dur, lambda f, t: env(t) * bump(f, (430 + 60 * i) * (1.25 - 0.5 * np.clip((t - 0.1) / 0.3, 0, 1)), 0.75), 60 + i, 0.4))
    t, y = tt(dur), np.zeros((int(dur * SR), 2))
    pan = side * (0.7 - 1.4 * np.clip((t - 0.05) / 0.45, 0, 1))
    y[:, 0] = n[: len(t), 0] * (1 - pan) / 1.7
    y[:, 1] = n[: len(t), 1] * (1 + pan) / 1.7
    return y


def crane_wings() -> np.ndarray:
    """Đàn hạc vỗ cánh: bốn nhịp hơi mềm, chậm."""
    y = np.zeros((int(1.9 * SR), 2))
    for i in range(4):
        w = norm(shaped(0.42, lambda f, t: np.clip(t / 0.09, 0, 1) * np.exp(-np.maximum(t - 0.09, 0) / 0.09) * bump(f, 330 - 20 * i, 0.8), 80 + i, 0.4))
        add(y, w, 0.02 + i * 0.44, 0.75 - 0.1 * i, (-0.4, 0.1, 0.35, 0.5)[i])
        add(y, w, 0.10 + i * 0.44, 0.35, (0.4, -0.3, 0, 0.2)[i])
    return y


def lamp_sweep() -> np.ndarray:
    """Dãy đèn bật từ hai đầu vào giữa trong khoảng 0,7 giây: những tiếng phụp êm nối nhau."""
    y = np.zeros((int(1.3 * SR), 2))
    for k in range(8):
        for s in (-1, 1):
            add(y, light_on((k + (s > 0)) % 3), 0.085 * k + (0.02 if s > 0 else 0), 0.42 + 0.05 * k, s * (0.85 - 0.11 * k))
    return y


def wave(dur: float, seed: int, at: float) -> np.ndarray:
    """Một con sóng dâng lên rồi rút."""
    env = lambda t: np.clip(t / at, 0, 1) ** 2 * np.exp(-np.maximum(t - at, 0) / (0.3 * (dur - at)))
    return norm(shaped(dur, lambda f, t: env(t) * (bump(f, 380, 1.1) + 0.3 * bump(f, 1500, 0.9) * np.clip((t - 0.6 * at) / at, 0, 1)), seed, 0.6))


def sea_loop() -> np.ndarray:
    """Nền biển lặp liền mạch: gió nhẹ, sóng vỗ thưa."""
    dur, loop = 16.0, 14.0
    y = 0.28 * norm(shaped(dur, lambda f, t: bump(f, 260, 1.0) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 7)), 2026, 0.7))
    for i, a in enumerate((0.6, 4.4, 8.3, 11.6)):
        add(y, wave(3.4, 300 + i, 1.3), a, 0.5 + 0.1 * (i % 2), (-0.4, 0.3, 0.1, -0.2)[i])
    return looped(y, loop)


def ship_horn() -> np.ndarray:
    """Còi tàu hàng nghe từ xa: hai nốt trầm, vang trên mặt nước."""
    dur = 2.4
    t = tt(dur)
    env = np.clip(t / 0.18, 0, 1) * np.exp(-np.maximum(t - 1.05, 0) / 0.3)
    tone = sum(a * sum(np.sin(2 * np.pi * k * f * t + k) / k**1.3 for k in range(1, 6)) for f, a in ((87, 1.0), (110, 0.7)))
    x, y = lowpass(tone * env, 520), np.zeros((len(t), 2))
    for d, a, p in ((0, 1, 0), (0.17, 0.35, -0.7), (0.29, 0.28, 0.7), (0.46, 0.16, 0)):
        add(y, x, d, a, p)
    return y


def ballots() -> np.ndarray:
    """Phiếu giấy bay rồi rơi thành chồng: loạt sột soạt ngắn, dày dần rồi thưa."""
    rng, y = np.random.default_rng(8400), np.zeros((int(2.0 * SR), 2))
    for i in range(26):
        d = 0.05 + 0.07 * rng.random()
        leaf = norm(shaped(d + 0.05, lambda f, t: np.exp(-t / (0.4 * d)) * np.clip(t / 0.004, 0, 1) * bump(f, 900 + 900 * rng.random(), 0.7), 500 + i, 0.3))
        at = 1.75 * (0.5 + 0.5 * np.sin(np.pi * (i / 25 - 0.5)))
        add(y, leaf, at, 0.25 + 0.4 * rng.random(), 1.4 * rng.random() - 0.7)
    return y


def silk_fall() -> np.ndarray:
    """Tấm vải đỏ trượt khỏi biển tên."""
    dur = 0.95
    return norm(shaped(dur, lambda f, t: arch(t / dur) ** 1.2 * (bump(f, 900 - 560 * np.clip(t / dur, 0, 1), 0.75) + 0.3 * bump(f, 210, 0.7)) * (0.8 + 0.2 * np.sin(2 * np.pi * 11 * t)), 411, 0.5))


def oar_dip() -> np.ndarray:
    """Mái chèo cắm xuống nước, kéo một nhịp, nước chảy theo."""
    y = np.zeros((int(1.4 * SR), 2))
    add(y, norm(shaped(0.35, lambda f, t: np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.07) * (bump(f, 420, 0.7) + 0.4 * bump(f, 1100, 0.6)), 71, 0.3)), 0.0, 0.8)
    add(y, norm(shaped(1.1, lambda f, t: arch(t / 1.1) * bump(f, 560, 0.7) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)), 72, 0.5)), 0.12, 0.45)
    t = tt(0.16)
    for i, a in enumerate((0.55, 0.78, 0.94)):
        add(y, np.sin(2 * np.pi * np.cumsum(330 + 40 * i + 900 * t) / SR) * np.exp(-t / 0.03) * np.clip(t / 0.004, 0, 1), a, 0.12, 0.3 * i - 0.3)
    return y


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    for name, make in (("concrete_thud", concrete_thud), ("ribbon_snip", ribbon_snip), ("engines_go", engines_go), ("crane_wings", crane_wings), ("lamp_sweep", lamp_sweep),
                       ("sea_loop", sea_loop), ("ship_horn", ship_horn), ("ballots", ballots), ("silk_fall", silk_fall), ("oar_dip", oar_dip)):
        out(name, make())
    out("sea_wash", wave(2.6, 77, 0.9))
    for i in range(3):
        out(f"car_pass_{i + 1}", car_pass(i))
        out(f"span_set_{i + 1}", span_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

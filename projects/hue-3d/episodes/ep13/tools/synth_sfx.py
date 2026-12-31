"""EP13: tổng hợp tiếng động riêng của tập (nước, cổng sắt, kính vỡ, nhà sập, máy ảnh, máy bay). Cách làm từng tiếng chung nằm ở scripts/foley.py."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import SR, add, bump, concrete_thud, light_on, lowpass, norm, save, shaped, span_set, tt  # noqa: E402


def tape() -> np.ndarray:
    """Thước dây kéo ra: rẹt đều, mau dần."""
    y = 0.4 * norm(shaped(0.8, lambda f, t: np.sin(np.pi * np.clip(t / 0.8, 0, 1)) * bump(f, 900, 0.7), 1301, 0.4))
    for k in range(16):
        add(y, F.wood_set(k)[: int(0.06 * SR)], 0.72 * (k / 16) ** 0.8, 0.3)
    return lowpass(y, 3200)


def fountain(dur: float = 2.6) -> np.ndarray:
    """Nhạc nước phun: nước rào rào, dâng rồi tắt."""
    return norm(shaped(dur, lambda f, t: np.clip(t / 0.3, 0, 1) * np.clip((dur - t) / 1.1, 0, 1) * (bump(f, 700, 1.1) + 0.35 * bump(f, 2300, 0.8)), 1302, 0.8))


def gate_slam() -> np.ndarray:
    """Hai cánh cổng sắt đập vào nhau: ầm trầm, song sắt rung ngắn."""
    y, t = np.zeros((int(1.3 * SR), 2)), tt(0.9)
    add(y, concrete_thud(), 0, 0.9)
    for i, (at, p) in enumerate(((0.0, -0.3), (0.055, 0.35), (0.13, -0.2))):
        add(y, span_set(i), at, 0.75 - 0.2 * i, p)
    rattle = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((233, 1, 0.26), (377, 0.7, 0.2), (611, 0.4, 0.13), (987, 0.2, 0.08)))
    add(y, norm(rattle), 0.004, 0.32)
    return lowpass(y, 4200)


def glass_break() -> np.ndarray:
    """Kính vỡ: nứt gọn rồi mảnh rơi lạo xạo."""
    rng, y = np.random.default_rng(1303), np.zeros((int(1.5 * SR), 2))
    add(y, norm(shaped(0.35, lambda f, t: np.minimum(1, t / 0.004) * np.exp(-t / 0.05) * (bump(f, 2600, 1.0) + 0.5 * bump(f, 700, 0.8)), 1304, 0.6)), 0, 0.9)
    for _ in range(46):
        t, f0, at = tt(0.14), rng.uniform(1700, 5200), 0.02 + rng.exponential(0.24)
        if at < 1.3:
            add(y, (np.sin(2 * np.pi * f0 * t) + 0.6 * np.sin(2 * np.pi * f0 * 1.53 * t)) * np.exp(-t / rng.uniform(0.006, 0.03)), at, rng.uniform(0.06, 0.24) * np.exp(-at), rng.uniform(-0.8, 0.8))
    return lowpass(y, 7500)


def heartbeat() -> np.ndarray:
    y, t = np.zeros((int(1.2 * SR), 2)), tt(0.3)
    b = np.sin(2 * np.pi * np.cumsum(58 + 38 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.08) + 0.25 * np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.03)
    for at, g in ((0.0, 1), (0.2, 0.7), (0.57, 1), (0.77, 0.7)):
        add(y, b, at, g)
    return y


def shutter() -> np.ndarray:
    """Máy ảnh: màn trập mở, đóng."""
    y = np.zeros((int(0.3 * SR), 2))
    for k, at in enumerate((0.0, 0.075)):
        c = shaped(0.09, lambda f, t: np.minimum(1, t / 0.002) * np.exp(-t / 0.013) * (bump(f, 1900, 0.8) + 0.6 * bump(f, 520, 0.6)), 1305 + k, 0.3)
        add(y, norm(c), at, 1 - 0.25 * k)
    return lowpass(y, 5200)


def plane_pass(dur: float = 2.8) -> np.ndarray:
    """Máy bay lướt qua: ù trầm, tới gần rồi xa, cao độ hạ dần."""
    g = lambda t: np.exp(-(((t - 1.25) / 0.7) ** 2))
    y = norm(shaped(dur, lambda f, t: g(t) * (bump(f, 340 - 70 * np.clip(t / dur, 0, 1), 0.9) + 0.25 * bump(f, 1300 - 500 * np.clip(t / dur, 0, 1), 0.5)), 1307, 0.6))
    return y * np.clip((dur - tt(dur)) / 0.5, 0, 1)[:, None]


def house_crash() -> np.ndarray:
    """Quả tạ trúng nhà cũ: một cú nặng, rồi tường gạch và khung gỗ đổ."""
    y = np.zeros((int(2.1 * SR), 2))
    add(y, concrete_thud(), 0, 1.1)
    add(y, F.wood_crash()[int(0.40 * SR):], 0.03, 0.8)
    for k in range(6):
        add(y, F.stone_step(k), 0.12 + 0.13 * k, 0.55 * 0.82**k, 0.5 * (-1) ** k)
    return lowpass(y, 4200)


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("tape", tape())
    out("splash", F.splash(1310, 1.3))
    out("splash_ride_1", F.splash(1311, 0.7))
    out("splash_ride_2", F.splash(1312, 0.6))
    out("water_rise", F.water_lap(1.7, True, 1313))
    out("fountain", fountain())
    out("page_turn", F.page_turn(1314))
    out("gate_creak", F.creak(1.05, 1315))
    out("gate_slam", gate_slam())
    out("stairs", F.steps(5, 0.4, 1316))
    out("root_creak", F.creak(1.5, 1317))
    out("glass_break", glass_break())
    out("heartbeat", heartbeat())
    out("shutter", shutter())
    out("plane_pass", plane_pass())
    out("crane_creak", F.creak(1.6, 1318))
    out("house_crash", house_crash())
    for i in range(3):
        out(f"croc_{i + 1}", F.metal_drop(i))
        out(f"slab_{i + 1}", F.stone_step(i))
        out(f"lamp_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

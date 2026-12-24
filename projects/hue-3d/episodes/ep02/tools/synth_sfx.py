"""EP02: tự tổng hợp các tiếng của xưởng đúc tiền và của cây cầu mà kho âm thanh chung chưa có.

Chỉ dùng numpy/scipy, có hạt giống cố định nên chạy lại ra đúng file cũ. Không lấy mẫu từ bên ngoài.
Đồng và tiền xu đều được giữ trầm và tắt nhanh: nghe ra kim loại nặng, không thành tiếng "ting" hay "bíp".
Chạy:  python projects/hue-3d/episodes/ep02/tools/synth_sfx.py      -> episodes/ep02/sfx/*.wav (48 kHz, 24-bit, stereo)
"""
import sys
from pathlib import Path

import numpy as np
from scipy import signal

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, light_on, looped, lowpass, norm, save, shaped, span_set, tt  # noqa: E402

rng_of = np.random.default_rng


def room(y: np.ndarray, dry: np.ndarray, taps=((0.017, 0.26, -0.6), (0.031, 0.2, 0.6), (0.052, 0.13, -0.3), (0.081, 0.08, 0.4))) -> np.ndarray:
    lp = lowpass(dry, 1300)
    add(y, dry, 0)
    for at, a, p in taps:
        add(y, lp, at, a, p)
    return y


def bronze(dur: float, seed: int, size: float = 1.0, ring: float = 1.0) -> np.ndarray:
    """Thân súng đồng đặc bị gõ: "coong" trầm, đục; các hoạ âm lệch nhau và tắt trong 1/3 giây."""
    rng, t = rng_of(seed), tt(dur)
    y = np.zeros(len(t))
    for f, a, d in ((148, 0.7, 0.12), (263, 1.0, 0.15), (391, 0.9, 0.11), (587, 0.62, 0.075), (842, 0.34, 0.045), (1230, 0.14, 0.025)):
        y += a * np.sin(2 * np.pi * f / size * t * (1 + 0.004 * rng.standard_normal()) + rng.random() * 6) * np.exp(-t / (d * ring))
    hit = signal.sosfilt(signal.butter(2, [220, 2600], "band", fs=SR, output="sos"), rng.standard_normal(len(t))) * np.exp(-t / 0.009)
    thump = np.sin(2 * np.pi * np.cumsum(58 + 70 * np.exp(-t / 0.018)) / SR) * np.exp(-t / 0.09)
    return (y / 2.4 + 0.75 * norm(hit) + 0.45 * thump) * np.clip(t / 0.0012, 0, 1)


def bronze_hit() -> np.ndarray:
    dry = bronze(0.8, 1776)
    return room(np.zeros((len(dry), 2)), dry)


def bronze_break() -> np.ndarray:
    """Nòng súng vỡ: nhát búa nặng, tiếng nứt, rồi vài mảnh đồng rơi lộp độp xuống đất."""
    rng, y = rng_of(177), np.zeros((int(1.35 * SR), 2))
    room(y, np.pad(bronze(0.8, 9, 1.18, 0.8), (0, int(0.55 * SR))))
    crack = shaped(0.3, lambda f, t: bump(f, 900 + 1500 * np.exp(-t / 0.03), 1.0) * np.minimum(1, t / 0.003) * np.exp(-t / 0.05) * (0.45 + np.abs(np.sin(2 * np.pi * 43 * t)) ** 3), 178, 0.4)
    add(y, norm(crack), 0.0, 0.85)
    for at, size, g in ((0.2, 0.86, 0.34), (0.31, 0.72, 0.26), (0.39, 0.95, 0.24), (0.54, 0.7, 0.16), (0.66, 0.8, 0.1)):
        add(y, lowpass(bronze(0.4, int(1000 * at), size, 0.35), 2200), at + 0.015 * rng.random(), g, rng.uniform(-0.6, 0.6))
    return y


def crackle(y: np.ndarray, rng, a: float, b: float, n: int, gain: float) -> None:
    """Củi nổ lép bép, mỗi tiếng vài phần nghìn giây."""
    for _ in range(n):
        k = tt(rng.uniform(0.002, 0.009))
        pop = rng.standard_normal(len(k)) * np.exp(-k / 0.0016)
        add(y, lowpass(pop, rng.uniform(1500, 5200)), a + (b - a) * rng.random(), gain * rng.random() ** 2.2, rng.uniform(-0.7, 0.7))


def furnace() -> np.ndarray:
    """8 giây lò rực, lặp liền mạch: hơi lửa trầm phập phù, thỉnh thoảng củi nổ."""
    loop, extra = 8.0, 0.8
    lfo = lambda t, ks: sum(a * np.sin(2 * np.pi * k * t / loop + p) for k, a, p in ks)
    g = lambda f, t: np.clip(0.7 + 0.3 * lfo(t, ((3, 0.5, 0.2), (7, 0.4, 2.0), (17, 0.35, 1.0), (31, 0.25, 4.0))), 0.15, None) * (bump(f, 105, 0.8) + 0.42 * bump(f, 330, 0.7) + 0.09 * bump(f, 1500, 0.9))
    y = norm(shaped(loop + extra, g, 220, 0.5))
    crackle(y, rng_of(6), 0.85, loop - 0.1, 46, 0.55)
    return looped(y, loop)


def furnace_flare() -> np.ndarray:
    """Bễ thổi, lửa phụt lên."""
    dur = 1.1
    y = norm(shaped(dur, lambda f, t: bump(f, 150 + 420 * np.exp(-((t - 0.2) / 0.16) ** 2), 0.85) * np.minimum(1, t / 0.12) * np.exp(-np.maximum(t - 0.2, 0) / 0.26) * (0.75 + 0.25 * np.sin(2 * np.pi * 19 * t)), 221, 0.5))
    crackle(y, rng_of(7), 0.1, 0.8, 26, 0.5)
    return y


def molten_pour() -> np.ndarray:
    """Đồng lỏng rót vào khuôn (0,85 giây) rồi xèo lên khi nguội."""
    dur, stop, rng = 1.7, 0.85, rng_of(1777)
    pour = lambda t: np.clip(t / 0.06, 0, 1) * np.clip((stop + 0.05 - t) / 0.12, 0, 1)
    y = norm(shaped(dur, lambda f, t: pour(t) * (bump(f, 300 + 60 * np.sin(2 * np.pi * 5.3 * t), 0.6) + 0.3 * bump(f, 900, 0.6)) * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)), 222, 0.35))
    for _ in range(46):  # chất lỏng đặc: bọt to, trầm
        k, f = tt(rng.uniform(0.03, 0.075)), rng.uniform(150, 520)
        at = rng.random() * (stop - 0.05)
        add(y, np.sin(2 * np.pi * (f * k + 2.4 * f * k**2)) * np.hanning(len(k)), at, 0.32 * rng.random(), rng.uniform(-0.5, 0.5))
    hiss = norm(shaped(dur, lambda f, t: np.minimum(1, np.maximum(t - 0.12, 0) / 0.5) * np.exp(-np.maximum(t - stop, 0) / 0.22) * (bump(f, 3400, 0.8) + 0.4 * bump(f, 1500, 0.7)), 223, 0.6))
    return y + 0.3 * hiss


def coin_fly() -> np.ndarray:
    """Đồng tiền lớn xoay tít lao tới rồi chui qua lỗ vuông: gió quạt chậm dần, đỉnh ở giây 0,5."""
    dur, peak = 1.1, 0.5
    spin = lambda t: 0.5 + 0.5 * np.cos(2 * np.pi * (15 * t - 9 * t**2))
    env = lambda t: np.where(t < peak, np.clip(t / peak, 0, 1) ** 1.7, np.exp(-np.maximum(t - peak, 0) / 0.16))
    y = norm(shaped(dur, lambda f, t: env(t) * (0.35 + 0.65 * spin(np.minimum(t, peak))) * (bump(f, 260 + 900 * np.clip(t / peak, 0, 1) ** 2, 0.7) + 0.5 * bump(f, 120, 0.7)), 224, 0.55))
    add(y, bronze(0.6, 12, 1.5, 0.7), peak, 0.5)
    return y


def coins_drop(i: int) -> np.ndarray:
    """Một xâu tiền thả xuống chiếu: hàng chục đồng va nhau rào rào, đục, rồi "bịch" nhẹ xuống nền."""
    rng, dur = rng_of(3000 + i), 0.75
    y = np.zeros((int(dur * SR), 2))
    for _ in range(70):
        k, at = tt(rng.uniform(0.012, 0.035)), 0.03 + 0.34 * rng.beta(1.3, 3.2)
        f = rng.uniform(900, 2300)
        clink = sum(a * np.sin(2 * np.pi * f * r * k + rng.random() * 6) for r, a in ((1, 1), (1.57, 0.7), (2.31, 0.4))) * np.exp(-k / rng.uniform(0.004, 0.011)) + 0.6 * rng.standard_normal(len(k)) * np.exp(-k / 0.0014)
        add(y, clink, at, 0.3 * rng.uniform(0.35, 1) * np.exp(-at / 0.3), rng.uniform(-0.55, 0.55))
    y = lowpass(y, 4200)
    t = tt(0.3)
    add(y, np.sin(2 * np.pi * np.cumsum(82 + 60 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.06), 0.03, 0.34)
    mat = norm(shaped(0.3, lambda f, u: bump(f, 700, 1.0) * np.minimum(1, u / 0.004) * np.exp(-u / 0.035), 3100 + i, 0.3))
    add(y, mat, 0.03, 0.4)
    return y


def sheds_down() -> np.ndarray:
    """Lán tranh tre dỡ xuống: tre răng rắc, mái lá sột soạt, rồi đổ êm trong bụi."""
    rng, dur = rng_of(1800), 1.6
    y = norm(shaped(dur, lambda f, t: (np.minimum(1, t / 0.25) * np.exp(-np.maximum(t - 0.75, 0) / 0.25)) * (bump(f, 2100, 0.9) + 0.5 * bump(f, 620, 0.7)) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5.1 * t)) ** 2), 1801, 0.6)) * 0.5
    for _ in range(17):  # ống tre: gõ rỗng, trầm
        k, f, at = tt(0.09), rng.uniform(190, 520), 0.08 + 0.85 * rng.random()
        add(y, (np.sin(2 * np.pi * f * k) + 0.4 * np.sin(2 * np.pi * 2.7 * f * k)) * np.exp(-k / 0.018), at, 0.4 * rng.uniform(0.3, 1), rng.uniform(-0.7, 0.7))
    t = tt(0.5)
    for at, g in ((0.62, 0.45), (0.8, 0.8)):
        add(y, np.sin(2 * np.pi * np.cumsum(50 + 40 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.13), at, g)
    dust = norm(shaped(0.8, lambda f, u: bump(f, 420, 1.1) * np.minimum(1, u / 0.03) * np.exp(-u / 0.2), 1802, 0.7))
    add(y, dust, 0.8, 0.5)
    return y


def oar(i: int) -> np.ndarray:
    """Một nhịp chèo: mái chèo khua nước, cọc chèo kẽo kẹt rất nhỏ, giọt nước rơi."""
    rng, dur = rng_of(500 + i), 1.15
    y = norm(shaped(dur, lambda f, t: np.minimum(1, t / 0.07) * np.exp(-np.maximum(t - 0.12, 0) / 0.2) * (bump(f, 480 + 500 * np.exp(-t / 0.12), 0.9) + 0.35 * bump(f, 1700, 0.8)), 510 + i, 0.55)) * 0.8
    for _ in range(24):
        k, f = tt(rng.uniform(0.02, 0.05)), rng.uniform(260, 620)
        add(y, np.sin(2 * np.pi * (f * k + 3 * f * k**2)) * np.hanning(len(k)), 0.08 + 0.85 * rng.random() ** 1.4, 0.09, rng.uniform(-0.6, 0.6))
    return y


def brush(i: int, dur: float = 0.62, centre: float = 1500) -> np.ndarray:
    """Bút lông to quét mực trên giấy: "soạt" ướt và mềm."""
    env = lambda t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.8
    return shaped(dur, lambda f, t: env(t) * (bump(f, centre * (0.8 + 0.5 * t / dur), 0.75) + 0.45 * bump(f, 380, 0.7)) * (0.72 + 0.28 * np.sin(2 * np.pi * (31 + 9 * i) * t)), 700 + i, 0.4)


def roller() -> np.ndarray:
    """Ba con lăn sơn chạy dọc khung hình: tiếng lăn dính, ướt, đỉnh ở giây 0,45, rồi sơn chảy xuống."""
    dur = 1.05
    env = lambda t: np.minimum(1, t / 0.14) * np.exp(-np.maximum(t - 0.5, 0) / 0.17)
    y = norm(shaped(dur, lambda f, t: env(t) * (bump(f, 760, 0.8) + 0.5 * bump(f, 240, 0.7) + 0.16 * bump(f, 3000, 0.7)) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 14 * t)) ** 0.7), 800, 0.5))
    rng = rng_of(801)
    for _ in range(150):  # sơn dính nhả ra lép nhép
        k = tt(rng.uniform(0.003, 0.008))
        add(y, np.sin(2 * np.pi * rng.uniform(500, 1900) * k) * np.exp(-k / 0.0025), 0.05 + 0.75 * rng.random(), 0.16 * rng.random(), rng.uniform(-0.7, 0.7))
    return y


def spray(i: int) -> np.ndarray:
    """Súng phun sơn nhấn một nhát: hơi xì ngắn, êm."""
    dur = 0.42
    return shaped(dur, lambda f, t: np.minimum(1, t / 0.02) * np.clip((dur - 0.06 - t) / 0.12, 0, 1) * (bump(f, 2300 + 200 * i, 0.8) + 0.3 * bump(f, 700, 0.8)), 820 + i, 0.4)


def coat_sweep() -> np.ndarray:
    """Lớp sơn bạc chạy qua sáu nhịp cầu: hơi gió sáng dần, lướt từ trái sang phải, 1,25 giây."""
    dur = 1.5
    y = norm(shaped(dur, lambda f, t: np.minimum(1, t / 0.3) * np.exp(-np.maximum(t - 1.0, 0) / 0.16) * (bump(f, 420 + 900 * np.clip(t / 1.1, 0, 1), 0.7) + 0.2 * bump(f, 3200, 0.8)) * (0.7 + 0.3 * np.cos(2 * np.pi * t / 0.123)), 840, 0.3))
    pan = np.clip(np.linspace(-0.7, 0.9, len(y)), -0.7, 0.7)
    a = (pan + 1) * np.pi / 4
    return y * np.stack([np.cos(a), np.sin(a)], axis=1) * 1.4142


def tin_plate() -> np.ndarray:
    """Tấm biển sắt tráng men đung đưa rồi đứng lại: "cạch" khô của tôn dày."""
    y, rng = np.zeros((int(0.6 * SR), 2)), rng_of(808)
    for at, g in ((0.0, 1.0), (0.13, 0.4), (0.24, 0.16)):
        t = tt(0.25)
        p = sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / d) for f, a, d in ((212, 0.9, 0.05), (347, 0.7, 0.045), (533, 0.5, 0.03), (911, 0.28, 0.018)))
        hit = signal.sosfilt(signal.butter(2, [500, 3000], "band", fs=SR, output="sos"), rng.standard_normal(len(t))) * np.exp(-t / 0.006)
        add(y, (p + 0.9 * norm(hit)) * np.clip(t / 0.001, 0, 1), at, g, rng.uniform(-0.3, 0.3))
    return y


def main() -> int:
    out = lambda name, x, db=-3.0: save(EP / "sfx", name, x, db)
    out("bronze_hit", bronze_hit())
    out("bronze_break", bronze_break())
    out("furnace_loop", furnace(), -4)
    out("furnace_flare", furnace_flare())
    out("molten_pour", molten_pour())
    out("coin_fly", coin_fly())
    out("sheds_down", sheds_down())
    out("roller", roller())
    out("coat_sweep", coat_sweep())
    out("tin_plate", tin_plate())
    out("concrete_thud", concrete_thud())
    out("brush_big_1", brush(1, 0.62, 1250))
    out("brush_big_2", brush(2, 0.7, 1500))
    for i in range(3):
        out(f"coins_drop_{i + 1}", coins_drop(i))
        out(f"oar_{i + 1}", oar(i))
        out(f"brush_dab_{i + 1}", brush(3 + i, 0.26 + 0.04 * i, 1900))
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
        out(f"spray_{i + 1}", spray(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

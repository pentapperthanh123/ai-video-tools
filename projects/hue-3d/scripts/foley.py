"""Tiếng động của vật thật dùng cho ep05 trở đi: gỗ, nước, thép, bê tông, giấy, chuông đồng, lửa, ô tô, gió, chân bước.

Mọi tiếng đều tổng hợp bằng numpy/scipy (không lấy bản thu của ai), trầm và khô, không có nốt ngắn kiểu bíp. Hàm nào nhận i thì
i chỉ đổi chất tiếng chút ít để ba tiếng liền nhau không giống hệt, không cao dần theo số đếm.
"""
import numpy as np
from scipy import signal

from episode_sound import SR, add, bump, concrete_thud, looped, lowpass, norm, shaped, span_set, tt

rng_of = np.random.default_rng


def _env(t, rise, fall):
    return np.clip(t / rise, 0, 1) * np.exp(-t / fall)


def wood_set(i: int = 0) -> np.ndarray:
    """Tấm gỗ đặt lên gỗ: "cộp" mộc, tắt nhanh."""
    rng, t, k = rng_of(300 + i), tt(0.36), (1.0, 0.93, 1.06)[i % 3]
    y = sum(a * np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t / d) for f, a, d in ((142, 1.0, 0.06), (318, 0.7, 0.032), (540, 0.4, 0.02), (905, 0.2, 0.011)))
    y = lowpass(y * np.clip(t / 0.0015, 0, 1) + 0.5 * norm(rng.standard_normal(len(t))) * np.exp(-t / 0.006), 3000)
    out = np.zeros((len(t), 2))
    for at, a, p in ((0, 1, 0), (0.017, 0.2, -0.6), (0.026, 0.15, 0.6)):
        add(out, y, at, a, p)
    return out


def water_lap(dur: float = 1.3, up: bool = True, seed: int = 7) -> np.ndarray:
    """Nước dâng (tối sang sáng) hoặc rút (sáng về tối), có vài tiếng óc ách."""
    rng = rng_of(seed)
    c = lambda t: 330 + 420 * ((t / dur) if up else 1 - t / dur)
    y = norm(shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.8 * (bump(f, 1, 9) * 0 + np.exp(-0.5 * (np.log2(np.maximum(f, 20) / c(t)) / 0.8) ** 2)), seed, 0.6))
    for _ in range(7):
        d = rng.uniform(0.05, 0.11)
        t, f0 = tt(d), rng.uniform(260, 520)
        add(y, np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.9 * t / d)) / SR) * np.sin(np.pi * t / d) ** 2, rng.uniform(0.15, dur - 0.3), rng.uniform(0.12, 0.3), rng.uniform(-0.7, 0.7))
    return lowpass(y, 3600)


def splash(seed: int = 3, size: float = 1.0) -> np.ndarray:
    """Vật nặng xuống nước: "ùm" rồi nước tạt."""
    y, t = np.zeros((int(1.4 * SR), 2)), tt(0.4)
    add(y, np.sin(2 * np.pi * np.cumsum(62 + 60 * np.exp(-t / 0.04)) / SR) * np.exp(-t / (0.12 * size)), 0, 0.8 * size)
    add(y, norm(shaped(1.25, lambda f, u: np.minimum(1, u / 0.05) * np.exp(-u / (0.26 * size)) * (bump(f, 560, 0.9) + 0.4 * bump(f, 1900, 0.8)), seed, 0.6)), 0.03, 0.7)
    return lowpass(y, 5200)


def steel_fall() -> np.ndarray:
    """Nhịp thép gãy, xuống mặt nước."""
    y = np.zeros((int(1.9 * SR), 2))
    for at, i, g, p in ((0.0, 1, 0.8, -0.2), (0.12, 2, 0.55, 0.3), (0.27, 0, 0.5, -0.4)):
        add(y, span_set(i), at, g, p)
    creak = shaped(0.5, lambda f, t: np.sin(np.pi * np.clip(t / 0.5, 0, 1)) * (bump(f, 240, 0.35) + 0.6 * bump(f, 610, 0.25)) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)), 1968, 0.4)
    add(y, norm(creak), 0.0, 0.5)
    add(y, splash(1969, 1.4), 0.42, 0.95)
    return lowpass(y, 4800)


def wood_crash() -> np.ndarray:
    """Khung nhà gỗ đổ: răng rắc, rầm, vài thanh lăn theo."""
    rng, y = rng_of(1904), np.zeros((int(2.1 * SR), 2))
    for k in range(9):  # gỗ nứt
        t = tt(0.05)
        add(y, norm(signal.sosfilt(signal.butter(2, [420, 2400], "band", fs=SR, output="sos"), rng.standard_normal(len(t)))) * np.exp(-t / 0.008), 0.02 + k * 0.045 + rng.uniform(0, 0.02), rng.uniform(0.25, 0.5), rng.uniform(-0.6, 0.6))
    add(y, concrete_thud(), 0.42, 1.0)
    for k in range(9):
        add(y, wood_set(k), 0.44 + 0.055 * k + rng.uniform(0, 0.05) + 0.004 * k * k, 0.75 * 0.87**k, rng.uniform(-0.7, 0.7))
    add(y, norm(shaped(1.1, lambda f, u: np.minimum(1, u / 0.05) * np.exp(-u / 0.3) * bump(f, 300, 1.0), 1905, 0.6)), 0.42, 0.45)
    return lowpass(y, 4200)


def creak(dur: float = 0.8, seed: int = 11) -> np.ndarray:
    """Gỗ rên khi nghiêng."""
    y = shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) * (bump(f, 210 + 90 * t / dur, 0.22) + 0.5 * bump(f, 470 + 160 * t / dur, 0.2)) * (0.45 + 0.55 * (np.sin(2 * np.pi * (19 + 9 * t) * t) > 0.2)), seed, 0.35)
    return lowpass(norm(y), 2200)


def page_turn(seed: int = 21) -> np.ndarray:
    """Lật một tờ giấy dó: sột nhẹ rồi tờ giấy nằm xuống."""
    dur = 0.62
    y = norm(shaped(dur, lambda f, t: (np.exp(-(((t - 0.17) / 0.09) ** 2)) + 0.55 * np.exp(-(((t - 0.36) / 0.05) ** 2))) * (bump(f, 1700 + 900 * t, 0.8) + 0.35 * bump(f, 700, 0.6)), seed, 0.7))
    t = tt(0.16)
    add(y, np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.03), 0.42, 0.3)
    return lowpass(y, 5200)


def book_open() -> np.ndarray:
    """Mở bìa sách cũ: bìa cứng bật nhẹ, giấy sột soạt."""
    y = np.zeros((int(0.95 * SR), 2))
    add(y, wood_set(1), 0.0, 0.3)
    add(y, page_turn(22), 0.06, 0.8)
    add(y, wood_set(2), 0.62, 0.42)
    return lowpass(y, 4600)


def bell(f0: float = 104.0, dur: float = 5.0, seed: int = 1815, soft: float = 1.0) -> np.ndarray:
    """Chuông chùa bằng đồng, chày gỗ thúc: "boong" trầm, ngân dài, rung chậm vì mỗi âm thành phần là một cặp lệch nhau chút xíu."""
    rng, t = rng_of(seed), tt(dur)
    out = np.zeros((len(t), 2))
    for ratio, a, d in ((1.0, 1.0, 3.2), (2.0, 0.62, 2.0), (2.41, 0.4, 1.5), (3.02, 0.26, 1.05), (4.05, 0.2, 0.75), (5.4, 0.1, 0.42), (6.8, 0.06, 0.25)):
        for s, pan in ((-1, -0.35), (1, 0.35)):
            f = f0 * ratio + s * (0.32 + 0.1 * ratio)
            add(out, np.sin(2 * np.pi * f * t + rng.random() * 6) * np.clip(t / (0.004 + 0.002 * soft), 0, 1) * np.exp(-t / d), 0, 0.5 * a, pan)
    k = tt(0.25)
    add(out, np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-k / 0.02)) / SR) * np.exp(-k / 0.05), 0, 0.5)
    return lowpass(out, 2600) * np.clip((dur - t) / 1.2, 0, 1)[:, None]


def metal_drop(i: int = 0) -> np.ndarray:
    """Món đồ nhỏ rơi vào đồng nấu chảy: "bõm" đặc, không leng keng."""
    t, k = tt(0.42), (1.0, 0.9, 1.1)[i % 3]
    y = np.zeros((len(t), 2))
    add(y, np.sin(2 * np.pi * np.cumsum(k * (150 + 190 * np.clip(t / 0.09, 0, 1))) / SR) * _env(t, 0.006, 0.05), 0, 0.8)
    add(y, norm(shaped(0.42, lambda f, u: _env(u, 0.01, 0.07) * bump(f, 620 * k, 0.8), 60 + i, 0.5)), 0.0, 0.6)
    return lowpass(y, 2600)


def fire_loop(loop: float = 6.0) -> np.ndarray:
    """Lửa lò: phừng trầm, lách tách thưa."""
    n, rng = loop + 0.8, rng_of(1710)
    y = norm(shaped(n, lambda f, t: (0.75 + 0.25 * np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 1.9 * t)) * (bump(f, 170, 1.0) + 0.16 * bump(f, 900, 0.9)), 1711, 0.6))
    for _ in range(26):
        t = tt(0.03)
        add(y, norm(signal.sosfilt(signal.butter(2, [700, 3200], "band", fs=SR, output="sos"), rng.standard_normal(len(t)))) * np.exp(-t / 0.004), rng.uniform(0, n - 0.1), rng.uniform(0.08, 0.3), rng.uniform(-0.8, 0.8))
    return looped(y, loop)


def car_pass(dur: float = 4.2) -> np.ndarray:
    """Ô tô đời cũ đi xa dần trên phố vắng: máy nổ êm, trầm, nhỏ dần."""
    t = tt(dur)
    f = 46 * (1 + 0.1 * np.clip(t / 1.2, 0, 1)) * (1 + 0.006 * np.sin(2 * np.pi * 5.1 * t))
    ph, away = 2 * np.pi * np.cumsum(f) / SR, np.clip(t / 0.35, 0, 1) / (1 + (t / 1.5) ** 1.6)
    y = sum(a * np.sin(h * ph + h) for h, a in ((1, 0.7), (2, 1.0), (3, 0.5), (4, 0.55), (6, 0.25), (8, 0.14))) * away
    out = np.zeros((len(t), 2))
    add(out, norm(lowpass(y, 700)), 0, 0.8)
    add(out, norm(shaped(dur, lambda q, u: np.clip(u / 0.35, 0, 1) / (1 + (u / 1.5) ** 1.8) * bump(q, 420, 1.0), 1963, 0.5)), 0, 0.35)
    return out * np.clip((dur - t) / 0.8, 0, 1)[:, None]


def traffic_loop(loop: float = 9.0) -> np.ndarray:
    """Xe qua cầu nghe từ vỉa hè: tiếng lốp trầm, vài lượt xe tới rồi đi, không còi."""
    n, rng = loop + 1.0, rng_of(1970)
    passes = [(rng.uniform(0, n), rng.uniform(0.5, 1.0), rng.uniform(0.55, 1.0)) for _ in range(8)]
    lvl = lambda t: 0.3 + sum(a * np.exp(-(((t - c) / w) ** 2)) for c, a, w in passes)
    return looped(norm(shaped(n, lambda f, t: lvl(t) * (bump(f, 260, 1.0) + 0.3 * bump(f, 900, 0.8)), 1971, 0.8)), loop)


def gust(dur: float = 1.8, seed: int = 31) -> np.ndarray:
    """Một cơn gió mạnh."""
    return norm(shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.85 * (bump(f, 260 + 220 * np.sin(np.pi * np.clip(t / dur, 0, 1)), 0.75) + 0.3 * bump(f, 840, 0.8)), seed, 0.7))


def wheel_turn(dur: float = 1.6) -> np.ndarray:
    """Bánh xe gỗ trên nóc quay theo gió: lạch cạch đều, êm."""
    y, k = 0.35 * gust(dur, 32), 0
    at = 0.05
    while at < dur - 0.3:
        add(y, wood_set(k), at, 0.35, 0.3 * (-1) ** k)
        at, k = at + 0.2 - 0.004 * k, k + 1
    return lowpass(y, 2600)


def stone_step(i: int = 0) -> np.ndarray:
    """Một tầng tháp đặt xuống: khối gạch nặng, vang ngắn."""
    y = concrete_thud()
    add(y, wood_set(i), 0.0, 0.12)
    return lowpass(y, 1300 + 150 * (i % 3))


def steps(n: int = 5, gap: float = 0.46, seed: int = 41) -> np.ndarray:
    """Bước chân trên bậc đá, nhẹ."""
    rng, y = rng_of(seed), np.zeros((int((n * gap + 0.3) * SR), 2))
    for k in range(n):
        t = tt(0.12)
        s = norm(signal.sosfilt(signal.butter(2, [240, 1500], "band", fs=SR, output="sos"), rng.standard_normal(len(t)))) * _env(t, 0.004, 0.022)
        add(y, s + 0.6 * np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.025), k * gap + rng.uniform(0, 0.03), rng.uniform(0.7, 1.0), 0.25 * (-1) ** k)
    return y


def ink_brush(dur: float = 0.55, seed: int = 51) -> np.ndarray:
    """Bút lông đi một nét trên giấy."""
    return lowpass(norm(shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)) * bump(f, 1500 - 500 * t / dur, 0.7), seed, 0.4)), 3800)

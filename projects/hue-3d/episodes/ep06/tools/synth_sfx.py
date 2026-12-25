"""EP06: tiếng động riêng: tàu hơi nước, tàu chạy trên cầu thép, cầu gỗ cót két rồi gãy, bê tông đặt xuống, bảng tên lật, mái chèo, xe chạy."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, lowpass, norm, save, shaped, span_set, tt  # noqa: E402

rng = np.random.default_rng(1908)


def modes(dur: float, parts, seed: int = 0) -> np.ndarray:
    """Vật cứng bị gõ: vài tần số riêng tắt nhanh. parts = (Hz, biên độ, giây tắt)."""
    t, r = tt(dur), np.random.default_rng(seed)
    return sum(a * np.sin(2 * np.pi * f * t + r.random() * 6) * np.exp(-t / d) for f, a, d in parts) * np.clip(t / 0.001, 0, 1)


def knock(dur: float, seed: int, lo: float, hi: float, tail: float) -> np.ndarray:
    """Tiếng va khô: nhiễu ngắn trong dải lo–hi."""
    mid, octv = np.sqrt(lo * hi), np.log2(hi / lo) / 2.6
    return norm(shaped(dur, lambda f, u: bump(f, mid, octv) * np.minimum(1, u / 0.004) * np.exp(-u / tail), seed, 0.35))


def steam_train() -> np.ndarray:
    """Đầu máy hơi nước chạy chậm: phì phò đều, bánh lăn nặng, hơi xì nhẹ."""
    dur, y = 3.4, np.zeros((int(3.4 * SR), 2))
    roll = shaped(dur, lambda f, u: 0.8 * bump(f, 78, 0.7) + 0.2 * bump(f, 230, 0.8), 11, 0.5)
    y += 0.35 * norm(roll)
    at, k = 0.05, 0
    while at < dur - 0.3:
        puff = norm(shaped(0.3, lambda f, u: (bump(f, 330 + 260 * np.exp(-u / 0.05), 0.85) + 0.22 * bump(f, 1800, 0.8)) * np.minimum(1, u / 0.012) * np.exp(-u / 0.075), 40 + k, 0.5))
        add(y, puff, at, (0.9, 0.62, 0.74, 0.58)[k % 4])
        at, k = at + 0.255 - 0.012 * min(k, 4), k + 1
    env = np.clip(tt(dur) / 0.25, 0, 1) * np.clip((dur - tt(dur)) / 0.9, 0, 1)
    return y * env[:, None]


def train_pass() -> np.ndarray:
    """Tàu chạy trên cầu thép: bánh qua mối ray "cạch cạch" từng cặp, nhịp thép rung trầm."""
    dur, y = 3.2, np.zeros((int(3.2 * SR), 2))
    y += 0.3 * norm(shaped(dur, lambda f, u: bump(f, 110, 0.8) + 0.35 * bump(f, 420, 0.8) + 0.08 * bump(f, 1500, 0.7), 21, 0.6))
    for i in range(6):
        for j, off in enumerate((0.0, 0.115)):
            hit = modes(0.22, ((118, 1.0, 0.05), (292, 0.6, 0.035), (540, 0.4, 0.03), (870, 0.22, 0.02)), 7 * i + j)
            add(y, hit, 0.12 + i * 0.5 + off, 0.55 - 0.1 * j, 0.5 * np.sin(i))
    env = np.clip(tt(dur) / 0.35, 0, 1) * np.clip((dur - tt(dur)) / 0.9, 0, 1)
    return y * env[:, None]


def wood_creak() -> np.ndarray:
    """Dầm gỗ oằn: thớ gỗ trượt giật, nhanh dần, cộng tiếng ván kêu."""
    dur = 1.1
    n, y, t = int(dur * SR), np.zeros(int(dur * SR)), 0.02
    while t < dur - 0.08:
        u = t / dur
        i = int(t * SR)
        pulse = modes(0.07, ((230 + 60 * u, 1.0, 0.02), (470 + 90 * u, 0.8, 0.016), (820, 0.5, 0.01), (1330, 0.25, 0.007)), int(t * 1000))
        y[i : i + len(pulse)] += pulse[: n - i] * (0.25 + 0.75 * u) * (0.6 + 0.4 * rng.random())
        t += (0.052 - 0.03 * u) * (0.75 + 0.5 * rng.random())
    return lowpass(np.stack([y, np.roll(y, 90)], axis=1), 3000) * np.clip(tt(dur) / 0.06, 0, 1)[:, None]


def wood_break() -> np.ndarray:
    """Gãy đôi: một tiếng "rắc" lớn, ván rơi lộp bộp, rồi nước đổ ùm."""
    dur = 2.3
    y = np.zeros((int(dur * SR), 2))
    for at, g, s in ((0.0, 1.0, 1), (0.045, 0.7, 2), (0.11, 0.55, 3), (0.2, 0.4, 4)):
        add(y, knock(0.25, 60 + s, 320, 3200, 0.03), at, g)
        add(y, modes(0.3, ((165, 1.0, 0.06), (390, 0.7, 0.04), (720, 0.45, 0.025)), s), at, 0.8 * g, 0.4 * (-1) ** s)
    for i in range(9):  # ván rơi
        add(y, modes(0.16, ((250 + 45 * (i % 4), 1.0, 0.028), (560 + 60 * (i % 3), 0.5, 0.016)), 90 + i), 0.28 + 0.075 * i + 0.03 * rng.random(), 0.34 - 0.018 * i, 0.7 * np.sin(2.4 * i))
    for at, g, s in ((0.58, 0.95, 5), (0.78, 0.6, 6), (1.0, 0.35, 7)):  # nước
        add(y, norm(shaped(1.1, lambda f, u: (bump(f, 520 + 700 * np.exp(-u / 0.08), 1.0) + 0.3 * bump(f, 2600, 0.7)) * np.minimum(1, u / 0.02) * np.exp(-u / 0.24), 70 + s, 0.7)), at, 0.62 * g)
        add(y, modes(0.4, ((62, 1.0, 0.12), (96, 0.5, 0.08)), s), at, 0.7 * g)
    return y


def sign_flip() -> np.ndarray:
    """Bảng tên bằng tôn lật mặt: phất một cái rồi "cạch" vào khung."""
    y = np.zeros((int(0.62 * SR), 2))
    add(y, norm(shaped(0.3, lambda f, u: bump(f, 420 + 900 * u, 0.8) * np.sin(np.pi * np.clip(u / 0.28, 0, 1)) ** 2, 81, 0.5)), 0.0, 0.42)
    add(y, sign_clack()[: int(0.34 * SR)], 0.26, 1.0)
    return y


def sign_clack() -> np.ndarray:
    """Bảng tôn đóng vào chỗ: "cạch" trầm, không ngân."""
    y = np.zeros((int(0.4 * SR), 2))
    add(y, modes(0.3, ((176, 1.0, 0.045), (333, 0.7, 0.034), (612, 0.42, 0.022), (985, 0.2, 0.013)), 3), 0)
    add(y, knock(0.1, 82, 500, 2600, 0.008), 0, 0.5)
    add(y, modes(0.2, ((205, 0.6, 0.03), (410, 0.4, 0.02)), 4), 0.05, 0.35)
    return lowpass(y, 3200)


def oar_dip() -> np.ndarray:
    """Mái chèo khỏa nước: hai nhịp êm."""
    y = np.zeros((int(1.7 * SR), 2))
    for k, at in enumerate((0.05, 0.85)):
        add(y, norm(shaped(0.75, lambda f, u: bump(f, 480 + 350 * np.sin(5 * u), 0.8) * np.sin(np.pi * np.clip(u / 0.7, 0, 1)) ** 1.5, 90 + k, 0.7)), at, 0.8)
        for i in range(5):  # giọt nước rơi lại
            t = tt(0.06)
            add(y, np.sin(2 * np.pi * np.cumsum(520 + 90 * i + 2600 * t) / SR) * np.exp(-t / 0.016), at + 0.5 + 0.05 * i, 0.09, 0.5 * (-1) ** i)
    return y


def cars_go() -> np.ndarray:
    """Đoàn xe lăn bánh lướt qua: lốp trên mặt đường và máy nổ trầm, không còi."""
    dur = 2.8
    y, t = np.zeros((int(dur * SR), 2)), tt(dur)
    for at, pan, f0, s in ((0.95, -0.4, 84, 1), (1.75, 0.3, 97, 2)):
        swell = np.exp(-(((t - at) / 0.42) ** 2))
        tyre = norm(shaped(dur, lambda f, u: bump(f, 640, 1.1) + 0.25 * bump(f, 2300, 0.8), 100 + s, 0.5)) * swell[:, None]
        f = f0 * (1.06 - 0.1 / (1 + np.exp(-(t - at) / 0.09)))
        ph = 2 * np.pi * np.cumsum(f) / SR
        engine = lowpass(sum(np.sin(k * ph) / k for k in range(1, 7)), 420) * swell
        add(y, tyre, 0, 0.75)
        add(y, norm(engine), 0, 0.45, pan)
    return y * np.clip((dur - t) / 0.5, 0, 1)[:, None]


def wood_set(i: int) -> np.ndarray:
    """Cột gỗ đặt lên bệ đá: "cộc" ấm và khô."""
    k = (1.0, 0.95, 1.04)[i]
    y = np.zeros((int(0.3 * SR), 2))
    add(y, modes(0.26, ((168 * k, 1.0, 0.05), (384 * k, 0.55, 0.03), (655 * k, 0.28, 0.018)), 30 + i), 0)
    add(y, knock(0.08, 110 + i, 380, 1800, 0.007), 0, 0.4)
    return lowpass(y, 2400)


def span_land(i: int) -> np.ndarray:
    """Nhịp cầu nặng hạ xuống trụ: khối bê tông "bộp" kèm gối thép."""
    y = np.zeros((int(1.0 * SR), 2))
    add(y, norm(concrete_thud())[: int(1.0 * SR)], 0, 0.85)
    add(y, norm(span_set(i)), 0.012, 0.4)
    return y


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    for f in (steam_train, train_pass, wood_creak, wood_break, sign_flip, sign_clack, oar_dip, cars_go, concrete_thud):
        out(f.__name__, f())
    for i in range(3):
        out(f"wood_set_{i + 1}", wood_set(i))
        out(f"span_land_{i + 1}", span_land(i))
        out(f"span_set_{i + 1}", span_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

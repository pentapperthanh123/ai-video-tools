"""EP01: tự tổng hợp những tiếng mà kho âm thanh chung chưa có (gió bão, sấm, vài cầu đổ, bê tông, nhịp thép đặt xuống gối, đèn cầu bật, tiếng gảy cho vần).

Chỉ dùng numpy/scipy, có hạt giống cố định nên chạy lại ra đúng file cũ. Không lấy mẫu từ bên ngoài.
Chạy:  python projects/hue-3d/episodes/ep01/tools/synth_sfx.py      -> episodes/ep01/sfx/*.wav (48 kHz, 24-bit, stereo)
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
OUT = Path(__file__).resolve().parents[1] / "sfx"


def tt(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def shaped(dur: float, gain, seed: int, width: float = 0.45) -> np.ndarray:
    """Tiếng ồn trắng nắn phổ theo thời gian: gain(f, t) là biên độ. width = độ rộng stereo (0 = mono)."""
    n, rng = int(dur * SR), np.random.default_rng(seed)
    mid, side = rng.standard_normal((2, n))
    x = np.stack([mid + width * side, mid - width * side])
    f, t, z = signal.stft(x, SR, nperseg=2048, noverlap=1536)
    _, y = signal.istft(z * gain(f[:, None], t[None, :]), SR, nperseg=2048, noverlap=1536)
    return y[:, :n].T


def bump(f, centre, octaves):
    return np.exp(-0.5 * (np.log2(np.maximum(f, 20) / centre) / octaves) ** 2)


def add(buf: np.ndarray, clip: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i = int(at * SR)
    clip = clip[: max(0, len(buf) - i)]
    if clip.ndim == 1:
        a = (pan + 1) * np.pi / 4
        clip = np.stack([clip * np.cos(a), clip * np.sin(a)], axis=1) * 1.4142
    buf[i : i + len(clip)] += clip * gain


def save(name: str, x: np.ndarray, peak_db: float = -3.0) -> None:
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    k = min(len(x) // 4, int(0.004 * SR))
    x = x.copy()
    x[-k:] *= np.linspace(1, 0, k)[:, None]
    x *= 10 ** (peak_db / 20) / np.abs(x).max()
    sf.write(OUT / name, x, SR, subtype="PCM_24")
    print(f"  {name:22s} {len(x) / SR:5.2f} s")


def storm_wind() -> np.ndarray:
    """12 giây lặp liền mạch: ba luồng rít đổi cao độ và những cơn giật."""
    loop, extra = 12.0, 1.0

    def lfo(t, *parts):
        return sum(a * np.sin(2 * np.pi * k * t / loop + p) for k, a, p in parts)

    def g(f, t):
        gust = 0.62 + 0.38 * lfo(t, (2, 0.6, 0.4), (5, 0.35, 2.1), (9, 0.2, 4.0))
        f1 = 210 * 2 ** (0.55 * lfo(t, (2, 0.7, 0.2), (3, 0.4, 1.7)))
        f2 = 470 * 2 ** (0.5 * lfo(t, (3, 0.7, 2.4), (5, 0.35, 0.6)))
        f3 = 930 * 2 ** (0.45 * lfo(t, (4, 0.6, 1.1), (7, 0.4, 3.3)))
        howl = 1.0 * bump(f, f1, 0.30) + 0.75 * bump(f, f2, 0.16) + 0.42 * bump(f, f3, 0.12) * np.clip(gust - 0.45, 0, None) * 2.2
        return np.clip(gust, 0.12, None) * (howl + 0.5 * bump(f, 95, 0.8) + 0.05 * bump(f, 2600, 1.0))

    x, n, k = shaped(loop + extra, g, 1904), int(loop * SR), int(extra * SR)
    w = np.sin(np.linspace(0, np.pi / 2, k))[:, None]
    y = x[:n].copy()
    y[:k] = y[:k] * w + x[n : n + k] * np.sqrt(1 - w**2)
    return y


def thunder(seed: int, crack: float) -> np.ndarray:
    """Sấm rền: một tiếng nứt mờ rồi nhiều lớp dội xa dần."""
    dur, rng = 4.6, np.random.default_rng(seed)
    claps = [(0.02, 1.0, 0.34)] + [(0.22 + 0.42 * i + 0.16 * rng.random(), 0.78 * 0.8**i, 0.32 + 0.12 * i) for i in range(7)]

    def g(f, t):
        env = sum(a * np.where(t >= c, np.minimum(1, (t - c) / 0.03) * np.exp(-np.maximum(t - c, 0) / d), 0) for c, a, d in claps)
        dark = 1 / (1 + (f / (90 + 260 * np.exp(-t / 0.5))) ** 2.4)
        return env * dark * np.minimum(1, f / 34)

    y = shaped(dur, g, seed, 0.6)
    c = shaped(0.5, lambda f, t: crack * bump(f, 1500, 1.1) * np.exp(-t / 0.055) * (1 + 0.8 * np.sin(2 * np.pi * 31 * t) ** 2), seed + 1, 0.3)
    add(y, c, 0.0, np.abs(y).max() / max(1e-6, np.abs(c).max()) * 0.5 * crack)
    return y


def span_fall(i: int) -> np.ndarray:
    """Vài cầu đổ: thép rên, đinh bật, rồi ùm xuống nước (ùm đúng 0,80 giây sau khi bắt đầu nghiêng)."""
    rng, dur = np.random.default_rng(60 + i), 2.5
    y = np.zeros((int(dur * SR), 2))
    t = tt(0.86)
    f0 = 88 * [1.0, 1.12, 0.9, 1.05][i]
    bend = 1 - 0.2 * (t / 0.86) ** 1.4
    phase = 2 * np.pi * np.cumsum(f0 * bend) / SR
    body = sum(a * np.sin(r * phase + p) for r, a, p in ((1, 1, 0), (1.52, 0.8, 1), (2.13, 0.65, 2), (2.94, 0.5, 0.5), (3.71, 0.35, 1.4), (5.1, 0.25, 2.6)))
    slip = np.abs(np.sin(np.pi * np.cumsum(13 + 20 * t / 0.86) / SR)) ** 6  # thép kẹt rồi trượt từng nấc
    groan = np.tanh(1.9 * body * (0.25 + 0.75 * slip)) * np.sin(np.pi * np.clip(t / 0.86, 0, 1)) ** 0.7
    add(y, groan, 0.0, 0.34)
    for at in (0.04, 0.21 + 0.04 * rng.random(), 0.44):
        k = tt(0.16)
        ping = sum(np.sin(2 * np.pi * f * k) for f in rng.uniform(900, 3000, 4)) * np.exp(-k / 0.03)
        add(y, ping, at, 0.07, rng.uniform(-0.4, 0.4))
    hit = 0.80
    k = tt(0.6)
    add(y, np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-k / 0.07)) / SR) * np.exp(-k / 0.16), hit, 0.85)
    water = shaped(1.6, lambda f, u: bump(f, 420 + 2600 * np.exp(-u / 0.3), 0.95) * np.minimum(1, u / 0.014) * (np.exp(-u / 0.24) + 0.32 * np.exp(-u / 0.75)), 70 + i, 0.5)
    add(y, water / np.abs(water).max(), hit, 0.62)
    for _ in range(26):  # bọt nước
        k = tt(rng.uniform(0.018, 0.05))
        f = rng.uniform(420, 1700)
        add(y, np.sin(2 * np.pi * (f * k + 0.5 * f * 6 * k**2)) * np.hanning(len(k)), hit + 0.12 + 1.1 * rng.random() ** 1.5, 0.06, rng.uniform(-0.7, 0.7))
    return y


def concrete_pour() -> np.ndarray:
    """Sỏi và vữa chảy ra mặt cầu."""
    dur, rng = 2.1, np.random.default_rng(1906)
    env = lambda u: np.clip(u / 0.25, 0, 1) * np.clip((dur - u) / 0.45, 0, 1)
    y = shaped(dur, lambda f, u: env(u) * (bump(f, 360 + 90 * np.sin(2 * np.pi * 3.1 * u), 0.8) + 0.35 * bump(f, 2100, 0.7) * (0.6 + 0.4 * np.sin(2 * np.pi * 6.3 * u) ** 2)), 77, 0.4)
    y *= 0.3 / np.abs(y).max()
    for _ in range(950):
        at = rng.random() * (dur - 0.05)
        k = tt(rng.uniform(0.004, 0.016))
        add(y, np.sin(2 * np.pi * rng.uniform(600, 3800) * k + rng.random() * 6) * np.exp(-k / 0.0035), at, 0.11 * rng.random() ** 2 * float(env(at)), rng.uniform(-0.6, 0.6))
    return y


def concrete_thud() -> np.ndarray:
    """Một tiếng 'bộp' đặc, vang ngắn: tấm bê tông đã nằm chắc."""
    dur = 1.2
    t = tt(0.7)
    dry = np.zeros(int(dur * SR))
    dry[: len(t)] += np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.15)
    dry[: len(t)] += 0.42 * np.sin(2 * np.pi * 164 * t) * np.exp(-t / 0.055) + 0.2 * np.sin(2 * np.pi * 271 * t) * np.exp(-t / 0.035)
    c = np.random.default_rng(5).standard_normal(int(0.03 * SR))
    c = signal.sosfilt(signal.butter(2, [260, 2400], "band", fs=SR, output="sos"), c) * np.exp(-np.arange(len(c)) / (0.007 * SR))
    dry[: len(c)] += 0.8 * c / np.abs(c).max()
    lp = signal.sosfilt(signal.butter(2, 1100, fs=SR, output="sos"), dry)
    y = np.zeros((len(dry), 2))
    add(y, dry, 0)
    for k, (d, a) in enumerate(((0.019, 0.42), (0.037, 0.32), (0.058, 0.23), (0.083, 0.16), (0.121, 0.11), (0.168, 0.07))):
        add(y, lp, d, a, 0.6 if k % 2 else -0.6)
    return y


def span_set(i: int) -> np.ndarray:
    """Một nhịp thép đặt xuống gối: "cộp" trầm và khô. Dùng cho mọi chỗ đếm, nên không ngân và không cao dần theo số đếm."""
    dur, rng = 0.32, np.random.default_rng(1899 + i)
    t, k = tt(dur), (1.0, 0.96, 1.03)[i]
    body = np.sin(2 * np.pi * np.cumsum(k * (128 + 70 * np.exp(-t / 0.012))) / SR) * np.exp(-t / 0.055)
    for f, a, d in ((287, 0.6, 0.034), (431, 0.6, 0.026), (668, 0.42, 0.017)):  # hông thép dày, tắt rất nhanh
        body += a * np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t / d)
    grit = signal.sosfilt(signal.butter(2, [350, 1900], "band", fs=SR, output="sos"), rng.standard_normal(len(t)))
    y = body + 1.3 * grit / np.abs(grit).max() * np.exp(-t / 0.011)
    y = signal.sosfilt(signal.butter(2, 2600, fs=SR, output="sos"), y) * np.clip(t / 0.0015, 0, 1)
    out = np.zeros((len(t), 2))
    add(out, y, 0)
    add(out, y, 0.013, 0.16, -0.6)
    add(out, y, 0.021, 0.12, 0.6)
    return out


def light_on(i: int) -> np.ndarray:
    """Một nhịp cầu bật đèn: "phụp" êm và trầm như đèn sân khấu, chỉ có hơi gió, không có nốt nên không thành tiếng bíp."""
    dur = 0.34
    y = shaped(dur, lambda f, u: (bump(f, 210 + 500 * np.exp(-u / 0.03), 0.75) + 0.12 * bump(f, 1500, 0.8)) * np.minimum(1, u / 0.012) * np.exp(-u / 0.075), 520 + i, 0.35)
    y /= np.abs(y).max()
    t = tt(dur)
    add(y, np.sin(2 * np.pi * np.cumsum(72 + 45 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.07) * np.clip(t / 0.004, 0, 1), 0, 0.55)
    return y


def pluck(freq: float) -> np.ndarray:
    """Tiếng gảy kiểu dây tranh, có nhấn nhẹ lúc đầu: ba tiếng bắt vần cùng một chất tiếng."""
    t = tt(1.9)
    cents = -45 * np.exp(-t / 0.05) + 7 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(freq * 2 ** (cents / 1200)) / SR
    y = sum(np.sin(n * np.sqrt(1 + 0.00022 * n * n) * ph) * np.exp(-0.16 * (n - 1)) / n**0.95 * np.exp(-t * (1.5 + 0.75 * n)) * abs(np.sin(n * np.pi * 0.17)) for n in range(1, 17))
    pick = np.random.default_rng(3).standard_normal(len(t)) * np.exp(-t / 0.004)
    y = y + 0.12 * signal.sosfilt(signal.butter(2, 1800, "high", fs=SR, output="sos"), pick)
    d = np.zeros((len(t), 2))
    add(d, y, 0)
    for at, a, p in ((0.031, 0.16, -0.7), (0.047, 0.13, 0.7), (0.079, 0.09, -0.4), (0.113, 0.06, 0.5)):
        add(d, y, at, a, p)
    return d * np.clip((1.9 - t) / 0.3, 0, 1)[:, None]


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    save("storm_wind_loop.wav", storm_wind(), -4)
    save("thunder_near.wav", thunder(41, 1.0))
    save("thunder_far.wav", thunder(57, 0.25))
    for i in range(4):
        save(f"span_fall_{i + 1}.wav", span_fall(i))
    save("concrete_pour.wav", concrete_pour())
    save("concrete_thud.wav", concrete_thud())
    for i in range(3):
        save(f"span_set_{i + 1}.wav", span_set(i))
        save(f"light_on_{i + 1}.wav", light_on(i))
    # rê, mi, sol quãng giữa: đều nằm trong thang La thứ ngũ cung của nhạc nền (score.wav)
    for i, f in enumerate((293.66, 329.63, 392.0)):
        save(f"rhyme_{i + 1}.wav", pluck(f))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

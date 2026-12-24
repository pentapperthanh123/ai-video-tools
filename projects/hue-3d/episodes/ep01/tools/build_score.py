"""EP01: ghép nhạc nền cả tập từ hai bản CC0 của cùng một tác giả (đàn tranh, sáo, trống; cùng giọng La thứ ngũ cung).

Lotus Pond   (120 BPM, 32 ô nhịp): đoạn ca dao, giọng kể chậm.
Dragon Dance (140 BPM, 40 ô nhịp): mở bài, đếm nhịp, bão, sửa cầu, kết.
Mỗi đoạn được ghim một vạch nhịp của bản nhạc vào đúng một mốc của hình, nên chỗ đổi nhạc luôn rơi vào chỗ đổi cảnh.
Nguồn và giấy phép: assets/audio/sources_audio.json (bgm_lotus_pond, bgm_dragon_dance).

Chạy:  python projects/hue-3d/episodes/ep01/tools/build_score.py      -> episodes/ep01/sfx/score.wav (48 kHz, 24-bit, stereo)
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

EP = Path(__file__).resolve().parents[1]
BGM = EP.parents[1] / "assets/audio/library/bgm"
SR = 48000
LOTUS, DRAGON = ("bgm_lotus_pond.wav", 240 / 120), ("bgm_dragon_dance.wav", 240 / 140)  # file, độ dài một ô nhịp (giây)

D = json.loads(subprocess.run(["node", "--experimental-strip-types", "--no-warnings", str(EP / "tools" / "dump_counts.mjs")], capture_output=True, check=True, encoding="utf-8").stdout)
B, CH = D["beats"], {c["id"]: c for c in D["chapters"]}
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))
SUA, KE, CHUA = B["c4_sua"], B["c4_ke"], B["c5_chuyen"]
TAIL = 3.0  # đoạn vang sau tiếng cuối

# (bản nhạc, vạch nhịp số mấy, rơi vào giây nào của lời đọc, từ giây, đến giây, vào dần, ra dần, độ to LUFS)
PARTS = [
    (DRAGON, 8, C2, 0.0, C2, 0.02, 0.10, -20.5),  # đoạn mở của bản nhạc dài vừa đúng chương 1
    (DRAGON, 4, C2, C2 - 0.10, C3 + 0.10, 0.10, 0.25, -21.5),  # giai điệu vào cùng bản vẽ; chủ đề chính vào lúc tách đôi hai hông
    (LOTUS, 24, C4, C3 - 0.15, C4 + 1.8, 0.30, 1.60, -24.0),  # sáo và đàn tranh dưới ca dao; tiếng chiêng rơi đúng lúc trời sập tối
    (DRAGON, 32, SUA, C4 + 0.05, SUA, 0.12, 0.12, -21.0),  # bốn ô nhịp trống và sáo rung cho trận bão
    (DRAGON, 12, SUA, SUA - 0.10, KE + 0.15, 0.10, 0.45, -21.5),  # sửa cầu: chủ đề chính trở lại
    (LOTUS, 12, C5, KE - 0.10, CHUA + 0.9, 0.45, 0.90, -24.5),  # câu hát xi-moong: chỉ còn đàn tranh; chiêng mở sang đêm
    (DRAGON, 34, CHUA, CHUA - 0.06, max(CH["c5"]["end"], CHUA + 4 * DRAGON[1]) + TAIL, 0.06, 0.60, -20.5),  # đoạn kết phủ đủ chương 5
]


def biquad(kind: str, f0: float, gain: float, q: float) -> np.ndarray:
    """Bộ lọc EQ một khâu (công thức RBJ)."""
    a, w = 10 ** (gain / 40), 2 * np.pi * f0 / SR
    c, al = np.cos(w), np.sin(w) / (2 * q)
    if kind == "peak":
        b, d = [1 + al * a, -2 * c, 1 - al * a], [1 + al / a, -2 * c, 1 - al / a]
    else:  # lowshelf
        r = 2 * np.sqrt(a) * al
        b = [a * ((a + 1) - (a - 1) * c + r), 2 * a * ((a - 1) - (a + 1) * c), a * ((a + 1) - (a - 1) * c - r)]
        d = [(a + 1) + (a - 1) * c + r, -2 * ((a - 1) + (a + 1) * c), (a + 1) + (a - 1) * c - r]
    return np.array([[*b, *d]]) / d[0]


def tone(x: np.ndarray, low: float) -> np.ndarray:
    """Bớt trống trầm (loa điện thoại không phát được mà vẫn ăn hết độ to) và chừa chỗ cho giọng đọc quanh 1–3 kHz."""
    sos = np.vstack([signal.butter(2, 40, "high", fs=SR, output="sos"), biquad("shelf", 125, low, 0.7), biquad("peak", 1900, -3.5, 0.7)])
    return signal.sosfilt(sos, x, axis=0)


def lufs(x: np.ndarray) -> float:
    """Độ to tích hợp theo BS.1770 (lọc K, khối 400 ms, hai ngưỡng)."""
    k = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1.0, -1.69065929318241, 0.73248077421585], [1.0, -2.0, 1.0, 1.0, -1.99004745483398, 0.99007225036621]])
    p = (signal.sosfilt(k, x, axis=0) ** 2).sum(1)
    n, h = int(0.4 * SR), int(0.1 * SR)
    c = np.concatenate([[0], np.cumsum(p)])
    z = (c[n::h] - c[:-n:h][: len(c[n::h])]) / n
    db = -0.691 + 10 * np.log10(np.maximum(z, 1e-12))
    z = z[db > -70]
    z = z[-0.691 + 10 * np.log10(z) > -0.691 + 10 * np.log10(z.mean()) - 10]
    return float(-0.691 + 10 * np.log10(z.mean()))


def main() -> int:
    src = {}
    for name, low in ((LOTUS[0], 0.0), (DRAGON[0], -6.0)):
        x, sr = sf.read(BGM / name, dtype="float64", always_2d=True)
        x = signal.resample_poly(x, SR, sr, axis=0) if sr != SR else x
        src[name] = tone(x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, axis=1), low)
    total = max(p[4] for p in PARTS)
    out = np.zeros((int(total * SR), 2))
    for (name, bar), line, anchor, a, b, fi, fo, level in PARTS:
        i, n = round((line * bar + a - anchor) * SR), round((b - a) * SR)
        if i < 0:
            raise SystemExit(f"{name}: vạch {line} ghim tại {anchor:.2f} s thì thiếu nhạc ở đầu đoạn ({i / SR:.2f} s)")
        seg = src[name][i : i + n]
        seg = np.pad(seg, ((0, n - len(seg)), (0, 0)))
        gain = level - lufs(seg)
        u = np.arange(n) / SR
        env = np.sin(np.pi / 2 * np.clip(u / fi, 0, 1)) * np.sin(np.pi / 2 * np.clip((b - a - u) / fo, 0, 1))  # chéo đều công suất
        j = round(a * SR)
        out[j : j + n] += (seg * env[:, None] * 10 ** (gain / 20))[: len(out) - j]
        print(f"  {a:6.2f}–{b:6.2f} s  {name[4:-4]:13s} ô nhịp {i / SR / bar + 1:5.1f} -> {(i + n) / SR / bar + 1:5.1f}  {level:.1f} LUFS ({gain:+.1f} dB)")
    peak = np.abs(out).max()
    sf.write(EP / "sfx/score.wav", out, SR, subtype="PCM_24")
    print(f"score.wav {total:.2f} s, đỉnh {20 * np.log10(peak):.1f} dBFS, {lufs(out):.1f} LUFS")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

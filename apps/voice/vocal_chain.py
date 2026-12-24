"""Chuỗi xử lý âm thanh phòng thu và nhịp ngắt nghỉ tự nhiên cho VieNeu (48 kHz mono).

Mọi bộ lọc dùng SciPy/NumPy thuần (không tốn thời gian gọi tiến trình ngoài) để cả phần
nghe thử trong Portal lẫn khi sinh file VO thật của tập cho ra đúng một chất âm.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

import numpy as np
from scipy.signal import butter, lfilter, sosfilt

AUDIO_PROFILES = ("raw", "studio", "warm", "intimate", "crisp")
DEFAULT_AUDIO_PROFILE = "raw"
DEFAULT_PAUSE_SCALE = 1.0


@dataclass(frozen=True)
class ProfileSpec:
    hp_hz: float
    bands: tuple[tuple[str, float, float, float], ...]  # (kind: "peak"|"hshelf", freq, q_or_s, gain_db)
    comp_thresh_db: float
    comp_ratio: float
    drive: float
    target_peak: float


SPECS: dict[str, ProfileSpec] = {
    # Phòng thu chuẩn: ấm dải trung trầm, bớt vang hộp (~420 Hz), thoáng sáng dải cao.
    "studio": ProfileSpec(
        hp_hz=85.0,
        bands=(("peak", 180.0, 0.85, 1.8), ("peak", 420.0, 1.2, -1.6), ("hshelf", 5500.0, 0.7, 1.4)),
        comp_thresh_db=-22.0,
        comp_ratio=2.2,
        drive=0.18,
        target_peak=0.85,
    ),
    # Kể chuyện trầm ấm: dày giọng ngực, dịu âm gió, êm tai kiểu radio/podcast.
    "warm": ProfileSpec(
        hp_hz=75.0,
        bands=(("peak", 150.0, 0.75, 2.8), ("peak", 430.0, 1.2, -2.0), ("peak", 6500.0, 1.5, -1.3), ("hshelf", 10000.0, 0.7, -1.2)),
        comp_thresh_db=-23.0,
        comp_ratio=2.0,
        drive=0.24,
        target_peak=0.84,
    ),
    # Tâm sự gần micro: hiệu ứng proximity trầm ấm sát tai, tiết chế sibilance.
    "intimate": ProfileSpec(
        hp_hz=72.0,
        bands=(("peak", 135.0, 0.72, 3.2), ("peak", 400.0, 1.1, -1.8), ("peak", 3200.0, 1.0, 1.3), ("peak", 7000.0, 1.5, -2.0)),
        comp_thresh_db=-24.0,
        comp_ratio=2.4,
        drive=0.22,
        target_peak=0.82,
    ),
    # Sáng rõ / Tin tức / Hook: gọn dải trầm, nổi phụ âm để nghe nét trên loa điện thoại.
    "crisp": ProfileSpec(
        hp_hz=100.0,
        bands=(("peak", 450.0, 1.2, -1.5), ("peak", 2800.0, 1.0, 2.2), ("hshelf", 6000.0, 0.7, 1.8)),
        comp_thresh_db=-21.0,
        comp_ratio=2.6,
        drive=0.14,
        target_peak=0.88,
    ),
}


def _biquad_sos(kind: str, freq: float, q_or_s: float, gain_db: float, sr: int) -> np.ndarray:
    a_amp = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * min(freq, sr * 0.45) / sr
    cos_w, sin_w = math.cos(w0), math.sin(w0)
    if kind == "peak":
        alpha = sin_w / (2.0 * max(0.1, q_or_s))
        b0 = 1.0 + alpha * a_amp
        b1 = -2.0 * cos_w
        b2 = 1.0 - alpha * a_amp
        a0 = 1.0 + alpha / a_amp
        a1 = -2.0 * cos_w
        a2 = 1.0 - alpha / a_amp
    else:  # high-shelf
        s_val = max(0.2, q_or_s)
        alpha = (sin_w / 2.0) * math.sqrt(max(0.01, (a_amp + 1.0 / a_amp) * (1.0 / s_val - 1.0) + 2.0))
        sq = 2.0 * math.sqrt(a_amp) * alpha
        b0 = a_amp * ((a_amp + 1.0) + (a_amp - 1.0) * cos_w + sq)
        b1 = -2.0 * a_amp * ((a_amp - 1.0) + (a_amp + 1.0) * cos_w)
        b2 = a_amp * ((a_amp + 1.0) + (a_amp - 1.0) * cos_w - sq)
        a0 = (a_amp + 1.0) - (a_amp - 1.0) * cos_w + sq
        a1 = 2.0 * ((a_amp - 1.0) - (a_amp + 1.0) * cos_w)
        a2 = (a_amp + 1.0) - (a_amp - 1.0) * cos_w - sq
    return np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)


def _fade_edges(x: np.ndarray, fade_samples: int) -> np.ndarray:
    n = min(fade_samples, len(x) // 4)
    if n <= 1:
        return x
    y = x.copy()
    ramp = 0.5 * (1.0 - np.cos(np.pi * np.arange(n, dtype=np.float32) / n))
    y[:n] *= ramp
    y[-n:] *= ramp[::-1]
    return y


def adjust_pauses(x: np.ndarray, sr: int, pause_scale: float = 1.0, trim_edges: bool = True) -> np.ndarray:
    """Cắt gọn khoảng lặng chết đầu/cuối và co giãn quãng nghỉ nội bộ theo `pause_scale`."""
    if len(x) < sr // 20:
        return x
    hop = max(1, sr // 100)  # khung 10 ms
    n_frames = len(x) // hop
    if n_frames < 5:
        return x
    rms = np.sqrt((x[: n_frames * hop].reshape(n_frames, hop) ** 2).mean(axis=1) + 1e-12)
    db = 20.0 * np.log10(rms)
    speech_db = float(np.percentile(db, 90))
    if speech_db < -55.0:
        return x
    thresh = max(speech_db - 36.0, -52.0)
    voiced = db > thresh
    idx = np.flatnonzero(voiced)
    if idx.size == 0:
        return x

    if trim_edges:
        pad_head = int(0.025 * sr)
        pad_tail = int(0.045 * sr)
        start = max(0, int(idx[0]) * hop - pad_head)
        end = min(len(x), int(idx[-1] + 1) * hop + pad_tail)
        x = x[start:end]
        n_frames = len(x) // hop
        if n_frames < 5:
            return _fade_edges(x, int(0.004 * sr))
        rms = np.sqrt((x[: n_frames * hop].reshape(n_frames, hop) ** 2).mean(axis=1) + 1e-12)
        db = 20.0 * np.log10(rms)
        idx = np.flatnonzero(db > thresh)

    if abs(pause_scale - 1.0) > 1e-3 and idx.size > 1:
        min_gap_frames = 18  # >= 180 ms mới coi là quãng nghỉ có ý nghĩa
        gaps = np.flatnonzero(np.diff(idx) > min_gap_frames)
        if gaps.size > 0:
            chunks: list[np.ndarray] = []
            cursor = 0
            for g in gaps:
                a = int(idx[g] + 1) * hop
                b = int(idx[g + 1]) * hop
                gap_sec = (b - a) / sr
                target_sec = min(1.3, max(0.07, gap_sec * pause_scale))
                delta = round((target_sec - gap_sec) * sr)
                mid = (a + b) // 2
                if delta < 0:
                    cut = min(-delta, max(0, b - a - int(0.06 * sr)))
                    cut_a = max(cursor, mid - cut // 2)
                    cut_b = min(len(x), cut_a + cut)
                    chunks.append(x[cursor:cut_a])
                    cursor = cut_b
                elif delta > 0:
                    chunks.append(x[cursor:mid])
                    chunks.append(np.zeros(delta, dtype=np.float32))
                    cursor = mid
            chunks.append(x[cursor:])
            x = np.concatenate(chunks)

    return _fade_edges(x, int(0.004 * sr))


def apply_vocal_chain(
    x: np.ndarray,
    sr: int,
    *,
    audio_profile: str = DEFAULT_AUDIO_PROFILE,
    pause_scale: float = DEFAULT_PAUSE_SCALE,
    trim_edges: bool | None = None,
) -> np.ndarray:
    """Áp EQ + nén giọng + ấm âm + cân nhịp nghỉ lên tín hiệu mono float32."""
    wav = np.asarray(x, dtype=np.float32).reshape(-1)
    if len(wav) == 0:
        return wav

    profile = audio_profile if audio_profile in SPECS or audio_profile == "raw" else "raw"
    should_trim = (profile != "raw") if trim_edges is None else bool(trim_edges)
    pause_scale = max(0.5, min(1.4, float(pause_scale)))

    if should_trim or abs(pause_scale - 1.0) > 1e-3:
        wav = adjust_pauses(wav, sr, pause_scale=pause_scale, trim_edges=should_trim)

    spec = SPECS.get(profile)
    if spec is None:
        return wav

    # 1. Cắt ù trầm + EQ nhiều dải (lọc chuẩn float64 tránh trôi số học).
    y = wav.astype(np.float64)
    sos_list = [butter(2, spec.hp_hz, btype="highpass", fs=sr, output="sos")]
    for kind, freq, q_or_s, gain_db in spec.bands:
        sos_list.append(_biquad_sos(kind, freq, q_or_s, gain_db, sr))
    y = sosfilt(np.vstack(sos_list), y)

    # 2. Nén nhẹ đều âm lượng từng âm tiết (RMS follower 1 cực).
    a_rms = math.exp(-1.0 / (0.015 * sr))
    env_sq = lfilter([1.0 - a_rms], [1.0, -a_rms], y * y)
    db = 10.0 * np.log10(np.maximum(env_sq, 1e-12))
    over = np.maximum(0.0, db - spec.comp_thresh_db)
    gain_db = over * (1.0 / spec.comp_ratio - 1.0)
    a_rel = math.exp(-1.0 / (0.060 * sr))
    smooth_gain_db = lfilter([1.0 - a_rel], [1.0, -a_rel], gain_db)
    y = y * (10.0 ** (smooth_gain_db / 20.0))

    # 3. Chuẩn hóa mức đỉnh nhẹ + bão hòa ấm rất êm trên đỉnh sóng.
    peak = float(np.max(np.abs(y)))
    if peak > 1e-6:
        gain = min(4.0, spec.target_peak / peak)
        y = y * gain
    if spec.drive > 0:
        y = np.tanh(y * (1.0 + spec.drive)) / math.tanh(1.0 + spec.drive)
        peak2 = float(np.max(np.abs(y)))
        if peak2 > spec.target_peak:
            y = y * (spec.target_peak / peak2)

    return np.clip(y, -1.0, 1.0).astype(np.float32)

"""Offline DSP sounds that only the 3D cut needs (48 kHz stereo, deterministic seeds, all original, no samples).

The 2D library (projects/hue-history/assets/audio/library) is paper/comic foley: card slides, stamps, highlighter swipes.
The 3D picture is a moving camera over a lit world, so it needs space and air instead:

  ambience/night_river_insects_loop.wav  river wash + cicada/cricket chirps + far town hum (night opening / outro)
  ambience/day_river_birds_loop.wav      river wash + sparse light bird chirps (day shots)
  ambience/wind_golden_loop.wav          soft gusting air (golden north-bank view)
  ui/span_light_01..06.wav               bell-glass shimmer, rising pentatonic — one per span lighting up
  ui/cam_glide_01..03.wav                soft band-passed air swell under camera moves / cuts
  ui/label_pop_soft.wav (+ _02, _03)     small rounded "bloop" for tags / world-pinned labels (3 pitches, round-robin)
  ui/card_in.wav                         short air swell + soft landing thup for cards / quotes springing in
  ui/cloth_swish_01..02.wav              áo dài sleeve swish under each mascot gesture change
  ui/flag_flutter.wav                    short cloth flutter for the Kỳ Đài flag reveal

Usage:  python projects/hue-3d/scripts/synth_3d_sfx.py
Writes assets/audio/library/** and assets/audio/library/sources_3d_sfx.json (provenance: "synthesized, series original").
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "assets" / "audio" / "library"
SR = 48000


def norm(x: np.ndarray, peak_db: float) -> np.ndarray:
    return (x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)).astype(np.float32)


def bp(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfiltfilt(sos, x, axis=0).astype(np.float32)


def lp(x: np.ndarray, f: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, f, btype="low", fs=SR, output="sos")
    return signal.sosfiltfilt(sos, x, axis=0).astype(np.float32)


def loopable(x: np.ndarray, xfade_s: float = 1.5) -> np.ndarray:
    """Crossfade the tail into the head so the mixer's looped bed has no seam."""
    n = int(xfade_s * SR)
    head, tail = x[:n], x[-n:]
    w = np.linspace(0, 1, n)[:, None] if x.ndim == 2 else np.linspace(0, 1, n)
    out = x[n:].copy()
    out[-n:] = tail * (1 - w) + head * w
    return out


def river(dur: float, rng: np.random.Generator) -> np.ndarray:
    n = int(dur * SR)
    w = rng.standard_normal((n, 2)).astype(np.float32)
    body = lp(w, 700) * 0.9 + bp(w, 1200, 3500) * 0.12
    t = np.arange(n) / SR
    swell = 0.75 + 0.15 * np.sin(2 * np.pi * 0.11 * t)[:, None] + 0.1 * np.sin(2 * np.pi * 0.037 * t + 1.3)[:, None]
    return body * swell


def chirp_train(dur: float, rng: np.random.Generator, f0: float, rate: float, n_calls: int, pan: float) -> np.ndarray:
    """Cricket-like call: bursts of 4-6 fast sine pulses at f0, repeated at random gaps."""
    n = int(dur * SR)
    out = np.zeros(n, np.float32)
    t_call = rng.uniform(0, 1.2)
    for _ in range(n_calls):
        if t_call > dur - 0.5:
            break
        pulses = int(rng.integers(4, 7))
        f = f0 * rng.uniform(0.97, 1.03)
        for k in range(pulses):
            s = int((t_call + k / rate) * SR)
            m = int(0.018 * SR)
            if s + m >= n:
                break
            tt = np.arange(m) / SR
            out[s:s + m] += np.sin(2 * np.pi * f * tt) * np.sin(np.pi * np.arange(m) / m) ** 2
        t_call += pulses / rate + rng.uniform(0.35, 1.4)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.stack([out * l, out * r], axis=1)


def night_bed(dur: float = 24.0) -> np.ndarray:
    rng = np.random.default_rng(1101)
    x = river(dur + 1.5, rng) * 1.0
    for f0, rate, pan, gain in [(4300, 38, -0.6, 0.05), (4900, 44, 0.5, 0.04), (3700, 30, 0.1, 0.035), (5600, 52, -0.2, 0.025)]:
        x += chirp_train(dur + 1.5, rng, f0, rate, 60, pan) * gain
    t = np.arange(len(x)) / SR
    hum = (np.sin(2 * np.pi * 62 * t) + 0.4 * np.sin(2 * np.pi * 124 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t))
    x += np.stack([hum, hum], axis=1) * 0.012
    return norm(loopable(x), -6.0)


def day_bed(dur: float = 24.0) -> np.ndarray:
    rng = np.random.default_rng(1202)
    x = river(dur + 1.5, rng)
    n = len(x)
    t_b = rng.uniform(0.5, 2.0)
    while t_b < dur:
        notes = int(rng.integers(2, 5))
        pan = rng.uniform(-0.7, 0.7)
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for k in range(notes):
            d = rng.uniform(0.06, 0.12)
            m = int(d * SR)
            s = int((t_b + k * rng.uniform(0.09, 0.16)) * SR)
            if s + m >= n:
                break
            tt = np.arange(m) / SR
            f = rng.uniform(2600, 3900) * (1 + 0.25 * np.sin(np.pi * tt / d))  # little up-down sweep
            ph = 2 * np.pi * np.cumsum(f) / SR
            ch = np.sin(ph) * np.sin(np.pi * np.arange(m) / m) ** 1.5 * 0.05
            x[s:s + m, 0] += ch * l
            x[s:s + m, 1] += ch * r
        t_b += rng.uniform(1.6, 4.2)
    return norm(loopable(x), -6.0)


def wind_bed(dur: float = 20.0) -> np.ndarray:
    rng = np.random.default_rng(1303)
    n = int((dur + 1.5) * SR)
    w = rng.standard_normal((n, 2)).astype(np.float32)
    t = np.arange(n) / SR
    gust = 0.55 + 0.3 * np.sin(2 * np.pi * 0.09 * t) + 0.15 * np.sin(2 * np.pi * 0.23 * t + 0.7)
    x = (lp(w, 420) * 1.0 + bp(w, 600, 1600) * 0.25 * gust[:, None]) * gust[:, None]
    return norm(loopable(x), -6.0)


def span_light(k: int) -> np.ndarray:
    """Glass-bell shimmer; k = 0..5 climbs a major pentatonic so the 6 spans 'count up' musically."""
    penta = [0, 2, 4, 7, 9, 12]
    f = 880.0 * 2 ** (penta[k] / 12)
    d = 1.1
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for ratio, amp, decay in [(1, 1.0, 2.6), (2.01, 0.45, 4.0), (3.02, 0.22, 6.0), (4.17, 0.12, 8.0)]:
        x += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-decay * t)
    x *= np.minimum(1, t / 0.004)
    sparkle = bp(np.random.default_rng(1400 + k).standard_normal(n).astype(np.float32), 6000, 11000) * np.exp(-14 * t) * 0.25
    x = x + sparkle
    dly = int(0.09 * SR)  # tiny stereo spread
    st = np.stack([x, np.concatenate([np.zeros(dly), x[:-dly]]) * 0.85 + x * 0.15], axis=1)
    return norm(st, -3.0)


def cam_glide(seed: int, dur: float) -> np.ndarray:
    rng = np.random.default_rng(1500 + seed)
    n = int(dur * SR)
    w = rng.standard_normal((n, 2)).astype(np.float32)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2.2
    centre = np.linspace(500, 1400, n)  # rising sweep, done in 8 blocks of band-pass
    out = np.zeros_like(w)
    blocks = 8
    for b in range(blocks):
        s, e = b * n // blocks, (b + 1) * n // blocks
        c = centre[(s + e) // 2]
        seg = bp(w, c * 0.6, c * 1.6)[s:e]
        out[s:e] = seg
    out = lp(out, 2400) * env[:, None]
    return norm(out, -4.0)


def label_pop(base: float = 520.0) -> np.ndarray:
    d = 0.16
    n = int(d * SR)
    t = np.arange(n) / SR
    f = base + 380 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.045) * np.minimum(1, t / 0.003)
    return norm(np.stack([x, x], axis=1), -4.0)


def card_in() -> np.ndarray:
    rng = np.random.default_rng(1701)
    d = 0.34
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    swell = np.clip(t / 0.22, 0, 1) ** 2 * (t < 0.24)
    air = bp(w, 900, 4200) * swell[:, None] * 0.5
    land = np.zeros(n)
    k = t >= 0.22
    tt = t[k] - 0.22
    land[k] = np.sin(2 * np.pi * (180 + 160 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.04)
    x = air + np.stack([land, land], axis=1) * 0.9
    return norm(x, -4.0)


def cloth_swish(seed: int, dur: float) -> np.ndarray:
    rng = np.random.default_rng(1800 + seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    env = (np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 3)[:, None]
    x = (bp(w, 1500, 6500) * 0.8 + bp(w, 400, 1200) * 0.4) * env
    return norm(x, -5.0)


def flag_flutter() -> np.ndarray:
    rng = np.random.default_rng(1601)
    d = 1.2
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    flap = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (7 + 3 * np.sin(2 * np.pi * 0.8 * t)) * t))
    env = np.sin(np.linspace(0, np.pi, n)) ** 1.5
    x = bp(w, 300, 2600) * (0.35 + 0.65 * lp(flap, 60))[:, None] * env[:, None]
    return norm(x, -5.0)


def _stereo(x: np.ndarray, pan: float = 0.0) -> np.ndarray:
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l, x * r], axis=1).astype(np.float32)


def light_switch_tock(k: int) -> np.ndarray:
    """Crisp pentatonic glass/relay click as each bridge span light turns on."""
    penta = [0, 2, 4, 7, 9, 12]
    f = 1046.5 * 2 ** (penta[k] / 12)
    d = 0.14
    n = int(d * SR)
    t = np.arange(n) / SR
    click = bp(np.random.default_rng(1900 + k).standard_normal(n).astype(np.float32), 2200, 7500) * np.exp(-t / 0.008) * 0.7
    tone = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.02 * t)) * np.exp(-t / 0.038)
    x = (click + tone) * np.minimum(1.0, t / 0.0015)
    return norm(_stereo(x, 0.0), -4.0)


def count_pop(k: int) -> np.ndarray:
    """Musical ascending pop/ting for counting 1..6."""
    penta = [0, 2, 4, 7, 9, 12]
    f0 = 523.25 * 2 ** (penta[k] / 12)
    d = 0.22
    n = int(d * SR)
    t = np.arange(n) / SR
    sweep = f0 * (1.0 + 0.35 * np.exp(-t / 0.018))
    x = np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.exp(-t / 0.055)
    x += 0.3 * np.sin(2 * np.pi * f0 * 2 * t) * np.exp(-t / 0.035)
    x *= np.minimum(1.0, t / 0.002)
    return norm(_stereo(x, 0.0), -3.5)


def open_boom_whoosh() -> np.ndarray:
    rng = np.random.default_rng(2001)
    d = 0.75
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    air = bp(w, 280, 1800) * np.exp(-((t - 0.14) / 0.14) ** 2)[:, None] * 0.55
    boom_f = 105.0 * np.exp(-t / 0.18) + 46.0
    boom = np.sin(2 * np.pi * np.cumsum(boom_f) / SR) * np.exp(-t / 0.24) * np.minimum(1.0, t / 0.008)
    return norm(air + np.stack([boom, boom], axis=1), -2.5)


def cam_whoosh_orbit() -> np.ndarray:
    rng = np.random.default_rng(2002)
    d = 0.65
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    pan = np.linspace(-0.75, 0.75, n)
    l = np.cos((pan + 1) * np.pi / 4)[:, None]
    r = np.sin((pan + 1) * np.pi / 4)[:, None]
    mid = bp(w, 420, 2600) * env[:, None]
    st = np.concatenate([mid[:, :1] * l, mid[:, 1:] * r], axis=1)
    return norm(st, -3.5)


def swap_zip_whoosh() -> np.ndarray:
    rng = np.random.default_rng(2003)
    d = 0.52
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal(n).astype(np.float32)
    zip_a = bp(_stereo(w, -0.5), 900, 3800) * np.exp(-((t - 0.12) / 0.06) ** 2)[:, None]
    zip_b = bp(_stereo(w, 0.5), 1100, 4400) * np.exp(-((t - 0.28) / 0.06) ** 2)[:, None]
    sub = _stereo(np.sin(2 * np.pi * (140 * np.exp(-t / 0.08) + 52) * t) * np.exp(-t / 0.15) * 0.7, 0.0)
    return norm(zip_a + zip_b + sub, -3.0)


def tease_stinger_chime() -> np.ndarray:
    """Two-note pentatonic hook chime ending with an open upward fifth."""
    d = 0.85
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for t0, f in [(0.0, 587.33), (0.16, 880.0)]:
        k = t >= t0
        tt = t[k] - t0
        x[k] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt / 0.22) * np.minimum(1.0, tt / 0.004)
    return norm(_stereo(x, 0.0), -3.5)


def soft_riser() -> np.ndarray:
    rng = np.random.default_rng(2004)
    d = 1.4
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    env = (t / d) ** 2.2
    hi = bp(w, 1200, 5200) * env[:, None] * 0.6
    tone = _stereo(np.sin(2 * np.pi * np.cumsum(np.linspace(180, 620, n)) / SR) * env * 0.45, 0.0)
    return norm(hi + tone, -4.0)


def whoosh_in() -> np.ndarray:
    rng = np.random.default_rng(2005)
    d = 0.35
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    env = (t / d) ** 1.6 * np.exp(-np.maximum(0, t - 0.25) / 0.04)
    return norm(bp(w, 500, 3200) * env[:, None], -3.0)


def rubber_stamp_slam() -> np.ndarray:
    rng = np.random.default_rng(2006)
    d = 0.38
    n = int(d * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (160 * np.exp(-t / 0.025) + 55) * t) * np.exp(-t / 0.085)
    slap = bp(rng.standard_normal(n).astype(np.float32), 700, 3800) * np.exp(-t / 0.02) * 0.65
    return norm(_stereo((thud + slap) * np.minimum(1.0, t / 0.002), 0.0), -2.0)


def stamp_sub_thump() -> np.ndarray:
    d = 0.45
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 92 * np.exp(-t / 0.06) + 42
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * np.minimum(1.0, t / 0.004)
    return norm(_stereo(x, 0.0), -2.5)


def ding_winner_chime() -> np.ndarray:
    d = 0.9
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for t0, f in [(0.0, 880.0), (0.08, 1174.66), (0.16, 1318.51)]:
        k = t >= t0
        tt = t[k] - t0
        x[k] += (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt / 0.26)
    return norm(_stereo(x * np.minimum(1.0, t / 0.003), 0.0), -3.5)


def timeline_active_chime() -> np.ndarray:
    d = 0.65
    n = int(d * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 659.25 * t) + 0.5 * np.sin(2 * np.pi * 987.77 * t)) * np.exp(-t / 0.18)
    return norm(_stereo(x * np.minimum(1.0, t / 0.004), 0.0), -4.0)


def mascot_pop() -> np.ndarray:
    return label_pop(460.0)


def outro_pop() -> np.ndarray:
    return label_pop(640.0)


def glass_glint() -> np.ndarray:
    d = 0.55
    n = int(d * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 1760 * t) + 0.5 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t / 0.14) * np.minimum(1.0, t / 0.003)
    return norm(_stereo(x, 0.2), -4.0)


def archival_folder_flip() -> np.ndarray:
    rng = np.random.default_rng(2007)
    d = 0.32
    n = int(d * SR)
    t = np.arange(n) / SR
    w = rng.standard_normal((n, 2)).astype(np.float32)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return norm(bp(w, 1200, 4800) * env[:, None], -4.5)


def rivet_hammer_hit() -> np.ndarray:
    rng = np.random.default_rng(2008)
    d = 0.42
    n = int(d * SR)
    t = np.arange(n) / SR
    clang = (np.sin(2 * np.pi * 412 * t) + 0.6 * np.sin(2 * np.pi * 965 * t) + 0.35 * np.sin(2 * np.pi * 1610 * t)) * np.exp(-t / 0.12)
    hit = bp(rng.standard_normal(n).astype(np.float32), 1400, 6200) * np.exp(-t / 0.015) * 0.5
    return norm(_stereo((clang + hit) * np.minimum(1.0, t / 0.0015), 0.0), -3.0)


def bgm_investigative_hue(dur: float = 24.0) -> np.ndarray:
    """108 BPM D-pentatonic plucked rhythmic bed leaving 1.5-3.5 kHz clean for VO."""
    step_s = 60.0 / 108.0 / 2.0  # eighth note (~0.2778s)
    total_steps = int(round((dur + 1.5) / step_s))
    n = int(total_steps * step_s * SR)
    t_all = np.arange(n) / SR
    melody = [293.66, 329.63, 392.00, 440.00, 493.88, 440.00, 392.00, 329.63]  # D4 E4 G4 A4 B4
    bass = [73.42, 73.42, 98.00, 98.00, 110.00, 110.00, 98.00, 82.41]
    out = np.zeros((n, 2), np.float32)
    rng = np.random.default_rng(2101)
    for idx in range(total_steps):
        s = int(idx * step_s * SR)
        m = min(int(0.32 * SR), n - s)
        if m <= 0:
            break
        tt = np.arange(m) / SR
        f = melody[idx % len(melody)]
        pluck = (np.sin(2 * np.pi * f * tt) + 0.28 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt / 0.14) * np.minimum(1.0, tt / 0.005)
        pan = -0.25 if idx % 2 == 0 else 0.25
        out[s:s + m] += _stereo(pluck * 0.24, pan)
        if idx % 2 == 0:
            bf = bass[(idx // 2) % len(bass)]
            mb = min(int(0.5 * SR), n - s)
            ttb = np.arange(mb) / SR
            bnote = np.sin(2 * np.pi * bf * ttb) * np.exp(-ttb / 0.28) * np.minimum(1.0, ttb / 0.01)
            out[s:s + mb] += _stereo(bnote * 0.35, 0.0)
        if idx % 2 == 1:
            mh = min(int(0.06 * SR), n - s)
            sh = bp(rng.standard_normal(mh).astype(np.float32), 4500, 8500) * np.exp(-np.arange(mh) / SR / 0.015)
            out[s:s + mh] += _stereo(sh * 0.06, 0.15)
    out = lp(out, 2800) + 0.04 * _stereo(np.sin(2 * np.pi * 146.83 * t_all), 0.0)
    return norm(loopable(out), -6.5)


def bgm_warm_heritage(dur: float = 24.0) -> np.ndarray:
    """84 BPM warm pentatonic pad + gentle arpeggio."""
    step_s = 60.0 / 84.0  # quarter note
    total_steps = int(round((dur + 1.5) / step_s))
    n = int(total_steps * step_s * SR)
    t_all = np.arange(n) / SR
    arp = [293.66, 392.00, 440.00, 493.88, 587.33, 493.88, 440.00, 392.00]
    pad_freqs = [146.83, 220.00, 293.66]
    out = np.zeros((n, 2), np.float32)
    pad = sum(np.sin(2 * np.pi * f * t_all) for f in pad_freqs) * (0.08 + 0.02 * np.sin(2 * np.pi * 0.2 * t_all))
    out += _stereo(pad, 0.0)
    for idx in range(total_steps):
        s = int(idx * step_s * SR)
        m = min(int(0.75 * SR), n - s)
        if m <= 0:
            break
        tt = np.arange(m) / SR
        f = arp[idx % len(arp)]
        note = (np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt / 0.35) * np.minimum(1.0, tt / 0.008)
        out[s:s + m] += _stereo(note * 0.22, 0.18 if idx % 2 == 0 else -0.18)
    out = lp(out, 2600)
    return norm(loopable(out), -6.5)


def main() -> int:
    items = {
        "ambience/night_river_insects_loop.wav": night_bed(),
        "ambience/day_river_birds_loop.wav": day_bed(),
        "ambience/wind_golden_loop.wav": wind_bed(),
        "bgm/bgm_investigative_hue_3d.wav": bgm_investigative_hue(),
        "bgm/bgm_warm_heritage_3d.wav": bgm_warm_heritage(),
        "impact/open_boom_whoosh.wav": open_boom_whoosh(),
        "impact/cam_whoosh_orbit.wav": cam_whoosh_orbit(),
        "impact/swap_zip_whoosh.wav": swap_zip_whoosh(),
        "impact/tease_stinger_chime.wav": tease_stinger_chime(),
        "impact/soft_riser.wav": soft_riser(),
        "impact/whoosh_in.wav": whoosh_in(),
        "impact/rubber_stamp_slam.wav": rubber_stamp_slam(),
        "impact/stamp_sub_thump.wav": stamp_sub_thump(),
        "impact/ding_winner_chime.wav": ding_winner_chime(),
        "impact/rivet_hammer_hit_01.wav": rivet_hammer_hit(),
        "ui/label_pop_soft.wav": label_pop(),
        "ui/label_pop_soft_02.wav": label_pop(600.0),
        "ui/label_pop_soft_03.wav": label_pop(450.0),
        "ui/card_in.wav": card_in(),
        "ui/cloth_swish_01.wav": cloth_swish(0, 0.2),
        "ui/cloth_swish_02.wav": cloth_swish(1, 0.26),
        "ui/flag_flutter.wav": flag_flutter(),
        "ui/timeline_active_chime.wav": timeline_active_chime(),
        "ui/mascot_pop.wav": mascot_pop(),
        "ui/outro_pop.wav": outro_pop(),
        "ui/glass_glint.wav": glass_glint(),
        "ui/archival_folder_flip.wav": archival_folder_flip(),
        **{f"ui/light_switch_tock_{k + 1:02d}.wav": light_switch_tock(k) for k in range(6)},
        **{f"ui/count_pop_{k + 1:02d}.wav": count_pop(k) for k in range(6)},
        **{f"ui/span_light_{k + 1:02d}.wav": span_light(k) for k in range(6)},
        **{f"ui/cam_glide_{s + 1:02d}.wav": cam_glide(s, d) for s, d in enumerate([0.9, 1.2, 0.75])},
    }
    prov = []
    for rel, x in items.items():
        p = LIB / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        sf.write(str(p), x, SR, subtype="PCM_24")
        prov.append({"path": f"assets/audio/library/{rel}", "duration_s": round(len(x) / SR, 3), "license": "series original",
                     "source": "synthesized offline by projects/hue-3d/scripts/synth_3d_sfx.py (no samples)"})
        print(f"wrote {rel} ({len(x) / SR:.2f}s)")
    (LIB / "sources_3d_sfx.json").write_text(json.dumps({"assets": prov}, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

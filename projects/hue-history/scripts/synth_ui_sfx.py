"""Offline Python DSP synthesizer for Hue storytelling UI SFX, impacts, ambience, and BGM.

Usage:
  python scripts/synth_ui_sfx.py                     # rebuild the whole library (deterministic seed)
  python scripts/synth_ui_sfx.py --only count_pop    # write only files whose id starts with a prefix
                                                     # (other files untouched, provenance merged)
Round-robin families (pick one per hit, rising pitch for counting): timeline_tick_01..06,
count_pop_01..06 (pentatonic C5→A5), dossier_tap_01..03, rivet_hammer_hit_01..03. The mixer adds
±pitch_jitter semitones per cue (0.6–1.0 st ≈ ±3.5–6 %).
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import numpy as np
from scipy import signal
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]  # projects/hue-history (project tool: the catalog is series-specific)
SHARED_AUDIO = ROOT / "assets" / "audio" / "library"
SOURCES_JSON = ROOT / "assets" / "audio" / "sources_audio.json"
SR = 48000


def to_stereo(mono: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """Convert mono signal to equal-power stereo with pan in [-1.0, 1.0]."""
    p = float(np.clip(pan, -1.0, 1.0))
    angle = (p + 1.0) * (np.pi / 4.0)
    left = mono * np.cos(angle)
    right = mono * np.sin(angle)
    return np.stack([left, right], axis=1).astype(np.float32)


def normalize_peak(audio: np.ndarray, peak_db: float = -3.0) -> np.ndarray:
    """Scale signal so peak sits at peak_db."""
    peak = float(np.max(np.abs(audio)))
    if peak < 1e-8:
        return audio.astype(np.float32)
    target = 10.0 ** (peak_db / 20.0)
    return (audio * (target / peak)).astype(np.float32)


def bandpass(x: np.ndarray, low_hz: float, high_hz: float, order: int = 3) -> np.ndarray:
    """Apply Butterworth bandpass filter safely."""
    nyq = SR * 0.5
    lo = max(20.0, low_hz) / nyq
    hi = min(nyq - 200.0, high_hz) / nyq
    sos = signal.butter(order, [lo, hi], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def lowpass(x: np.ndarray, cutoff_hz: float, order: int = 3) -> np.ndarray:
    """Apply Butterworth lowpass filter."""
    sos = signal.butter(order, min(cutoff_hz, SR * 0.45) / (SR * 0.5), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def highpass(x: np.ndarray, cutoff_hz: float, order: int = 2) -> np.ndarray:
    """Apply Butterworth highpass filter."""
    sos = signal.butter(order, max(20.0, cutoff_hz) / (SR * 0.5), btype="highpass", output="sos")
    return signal.sosfilt(sos, x)


def pink_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    """Generate smooth 1/f-like pink noise via Voss-McCartney approximation."""
    white = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1.0, -2.494956002, 2.017265875, -0.522189400]
    pink = signal.lfilter(b, a, white)
    return pink / (np.max(np.abs(pink)) + 1e-8)


def save_wav(rel_path: str, audio: np.ndarray, records: list[dict], category: str, note: str) -> None:
    """Write 48kHz stereo WAV and register provenance."""
    out_path = SHARED_AUDIO / rel_path
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if audio.ndim == 1:
        audio = to_stereo(audio)
    sf.write(str(out_path), audio, SR, subtype="PCM_24")
    records.append(
        {
            "id": out_path.stem,
            "path": f"assets/audio/library/{rel_path}",
            "category": category,
            "source_type": "python_dsp",
            "author": "projects/hue-history/scripts/synth_ui_sfx.py",
            "license": "Project Original DSP (CC0-equivalent)",
            "url": "local://projects/hue-history/scripts/synth_ui_sfx.py",
            "sample_rate": SR,
            "channels": 2,
            "duration_s": round(len(audio) / SR, 3),
            "used_in_scene": note,
        }
    )


def synth_timeline_tick(freq_hz: float, rng: np.random.Generator) -> np.ndarray:
    dur = 0.075
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.exp(-t * 72.0)
    click = np.sin(2 * np.pi * freq_hz * t) * 0.7 + np.sin(2 * np.pi * (freq_hz * 2.4) * t) * 0.3
    wood = bandpass(rng.standard_normal(len(t)), 900, 3200) * np.exp(-t * 110.0) * 0.35
    return normalize_peak((click * env) + wood, -6.0)


def synth_count_pop(freq_hz: float) -> np.ndarray:
    """Counting pop: short pitched blip with a quick upward chirp (numbers 1→6 popping in)."""
    dur = 0.14
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = freq_hz * (0.86 + 0.14 * (1.0 - np.exp(-t * 60.0)))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t * 30.0)
    body = np.sin(phase) * 0.8 + np.sin(2 * phase) * 0.18
    return normalize_peak(body * env, -6.0)


def synth_timeline_active_chime() -> np.ndarray:
    dur = 0.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n1 = np.sin(2 * np.pi * 784.0 * t) * np.exp(-t * 6.5)
    delay = int(0.07 * SR)
    n2 = np.zeros_like(t)
    t2 = t[:-delay]
    n2[delay:] = np.sin(2 * np.pi * 1174.66 * t2) * np.exp(-t2 * 5.2)
    shimmer = np.sin(2 * np.pi * 2349.32 * t) * np.exp(-t * 14.0) * 0.22
    return normalize_peak(n1 * 0.65 + n2 * 0.75 + shimmer, -4.5)


def synth_mascot_pop() -> np.ndarray:
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 280.0 + 520.0 * (1.0 - np.exp(-t * 28.0))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.025)) * np.exp(-t * 24.0)
    return normalize_peak(np.sin(phase) * env, -5.0)


def synth_glass_glint() -> np.ndarray:
    dur = 0.48
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.exp(-t * 9.5) * (1.0 - np.exp(-t * 120.0))
    sig = (
        0.5 * np.sin(2 * np.pi * 2637.0 * t)
        + 0.35 * np.sin(2 * np.pi * 3520.0 * t)
        + 0.2 * np.sin(2 * np.pi * 5274.0 * t)
    ) * env
    return normalize_peak(sig, -6.5)


def synth_paper_card_slide(rng: np.random.Generator) -> np.ndarray:
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.3
    noise = bandpass(pink_noise(len(t), rng), 700, 3800) * env
    air = lowpass(rng.standard_normal(len(t)), 650) * np.exp(-((t - 0.14) ** 2) / 0.005) * 0.4
    return normalize_peak(noise * 0.75 + air, -7.0)


def synth_highlighter_swipe(rng: np.random.Generator) -> np.ndarray:
    dur = 0.36
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (1.0 - np.exp(-t * 60.0)) * np.exp(-np.maximum(0.0, t - 0.18) * 14.0)
    # Sweep center frequency slightly to mimic pen stroke across paper
    base = bandpass(rng.standard_normal(len(t)), 1600, 5600)
    stroke = base * env
    L = stroke * np.linspace(1.0, 0.7, len(t))
    R = stroke * np.linspace(0.65, 1.0, len(t))
    return normalize_peak(np.stack([L, R], axis=1), -6.5)


def synth_whoosh(dur: float, rng: np.random.Generator, high_hz: float = 2800.0) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.8
    raw = bandpass(pink_noise(len(t), rng), 240, high_hz)
    return normalize_peak(raw * env, -5.5)


def synth_rubber_stamp_slam(rng: np.random.Generator) -> np.ndarray:
    dur = 0.32
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Wooden handle transient + rubber pad slap
    f_drop = 190.0 * np.exp(-t * 32.0) + 65.0
    wood_hit = np.sin(2 * np.pi * np.cumsum(f_drop) / SR) * np.exp(-t * 22.0)
    slap_noise = bandpass(rng.standard_normal(len(t)), 450, 4200) * np.exp(-t * 48.0) * 0.75
    return normalize_peak(wood_hit * 0.85 + slap_noise, -2.5)


def synth_sub_thump(freq_start: float = 92.0, freq_end: float = 48.0, dur: float = 0.38) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = freq_end + (freq_start - freq_end) * np.exp(-t * 22.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t * 260.0)) * np.exp(-t * 9.5)
    return normalize_peak(np.sin(phase) * env, -2.5)


def synth_paper_rattle(rng: np.random.Generator) -> np.ndarray:
    dur = 0.30
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pulse = np.exp(-t * 14.0) * (0.55 + 0.45 * np.sin(2 * np.pi * 24.0 * t))
    crisp = highpass(bandpass(rng.standard_normal(len(t)), 2200, 8500), 1800)
    return normalize_peak(crisp * pulse, -6.5)


def synth_folder_flip(rng: np.random.Generator) -> np.ndarray:
    dur = 0.32
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    flap1 = np.exp(-((t - 0.06) ** 2) / 0.0008)
    flap2 = np.exp(-((t - 0.16) ** 2) / 0.0012) * 0.8
    body = bandpass(pink_noise(len(t), rng), 800, 4800)
    return normalize_peak(body * (flap1 + flap2), -6.0)


def synth_ruler_zip(rng: np.random.Generator) -> np.ndarray:
    dur = 0.36
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ratchet = 0.5 + 0.5 * signal.sawtooth(2 * np.pi * 55.0 * t)
    metal = bandpass(rng.standard_normal(len(t)), 2000, 7200) * ratchet * np.exp(-t * 6.5)
    lock_t = np.maximum(0.0, t - 0.25)
    lock = (t >= 0.25) * np.sin(2 * np.pi * 1450 * lock_t) * np.exp(-lock_t * 60.0)
    return normalize_peak(metal * 0.65 + lock * 0.8, -6.0)


def synth_door_clack(rng: np.random.Generator) -> np.ndarray:
    dur = 0.28
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thud = np.sin(2 * np.pi * 110.0 * t) * np.exp(-t * 25.0)
    latch = bandpass(rng.standard_normal(len(t)), 1400, 4500) * np.exp(-np.maximum(0.0, t - 0.04) * 70.0) * (t >= 0.04)
    return normalize_peak(thud * 0.8 + latch * 0.5, -5.0)


def synth_slide_whistle_drop() -> np.ndarray:
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 920.0 * np.exp(-t * 3.1) + 180.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t * 45.0)) * np.exp(-t * 4.5)
    return normalize_peak(np.sin(phase) * env, -7.0)


def synth_rivet_hit(pitch_scale: float, rng: np.random.Generator) -> np.ndarray:
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freqs = [1180.0 * pitch_scale, 1890.0 * pitch_scale, 2740.0 * pitch_scale]
    ring = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (10.0 + idx * 5.0)) for idx, f in enumerate(freqs))
    hit = bandpass(rng.standard_normal(len(t)), 1800, 6500) * np.exp(-t * 90.0) * 0.55
    return normalize_peak(ring * 0.45 + hit, -4.5)


def synth_storm_rumble(rng: np.random.Generator) -> np.ndarray:
    dur = 1.6
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 0.9
    rumble = lowpass(pink_noise(len(t), rng), 210.0) * env
    wind = bandpass(pink_noise(len(t), rng), 350, 1100) * env * 0.35
    return normalize_peak(rumble + wind, -5.0)


def synth_distant_boom(rng: np.random.Generator) -> np.ndarray:
    dur = 1.25
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sub = synth_sub_thump(82.0, 38.0, dur)[:, 0] if False else np.sin(2 * np.pi * np.cumsum(38 + 48 * np.exp(-t * 14)) / SR) * np.exp(-t * 3.8)
    blast = lowpass(pink_noise(len(t), rng), 420.0) * np.exp(-t * 4.5)
    return normalize_peak(sub * 0.7 + blast * 0.65, -3.5)


def synth_paintbrush_swish(pitch_shift: float, rng: np.random.Generator) -> np.ndarray:
    dur = 0.55
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.4
    bristle = bandpass(rng.standard_normal(len(t)), 1400 * pitch_shift, 6200 * pitch_shift) * env
    sheen = np.sin(2 * np.pi * 1760 * pitch_shift * t) * env * 0.08
    return normalize_peak(bristle * 0.8 + sheen, -6.5)


def synth_soft_riser(rng: np.random.Generator) -> np.ndarray:
    dur = 2.2
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (t / dur) ** 2.2 * np.exp(-np.maximum(0.0, t - 2.05) * 28.0)
    tone = np.sin(2 * np.pi * np.cumsum(160 + 220 * (t / dur)) / SR) * 0.35
    air = bandpass(pink_noise(len(t), rng), 500, 3200) * 0.65
    return normalize_peak((tone + air) * env, -7.5)


def synth_seamless_ambience_river(dur: float, rng: np.random.Generator) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    raw = pink_noise(n, rng)
    water = bandpass(raw, 220, 1450)
    # Slow river lapping modulation (periodic across loop length!)
    lfo = 0.55 + 0.45 * np.sin(2 * np.pi * (3.0 / dur) * t)
    breeze = lowpass(pink_noise(n, rng), 320.0) * 0.45
    L = water * lfo + breeze
    R = np.roll(water, int(0.03 * SR)) * (0.55 + 0.45 * np.cos(2 * np.pi * (3.0 / dur) * t)) + breeze
    stereo = np.stack([L, R], axis=1)
    # Crossfade loop boundaries smoothly
    fade = int(0.4 * SR)
    w = np.linspace(0, 1, fade)[:, None]
    stereo[:fade] = stereo[:fade] * w + stereo[-fade:] * (1 - w)
    return normalize_peak(stereo, -16.0)


def synth_seamless_archive_air(dur: float, rng: np.random.Generator) -> np.ndarray:
    n = int(SR * dur)
    room = lowpass(pink_noise(n, rng), 260.0)
    subtle = bandpass(pink_noise(n, rng), 400, 900) * 0.12
    stereo = to_stereo(room + subtle, 0.0)
    return normalize_peak(stereo, -22.0)


def synth_temple_bell_tail() -> np.ndarray:
    dur = 5.5
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    partials = [(220.0, 1.0, 0.55), (440.0, 0.45, 0.75), (659.0, 0.28, 1.1), (880.0, 0.18, 1.5), (1318.0, 0.08, 2.2)]
    sig = np.zeros_like(t)
    for freq, amp, decay in partials:
        sig += amp * np.sin(2 * np.pi * freq * t) * np.exp(-t * decay)
    sig *= 1.0 - np.exp(-t * 40.0)
    return normalize_peak(sig, -6.0)


def synth_hue_bgm_loop(mood: str) -> np.ndarray:
    """Synthesize warm Hue pentatonic plucked/pad seamless loop (16s)."""
    dur = 16.0
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    beat_s = 0.5  # 120 BPM eighth-note pulse

    # Hue Dan Tranh pentatonic scale (D, E, G, A, B, D5, E5, G5)
    if mood == "investigative":
        melody_hz = [293.66, 329.63, 440.0, 392.0, 293.66, 329.63, 493.88, 440.0]
        pad_roots = [146.83, 146.83, 164.81, 130.81]
        step_s = 0.5
    elif mood == "tension":
        melody_hz = [293.66, 261.63, 293.66, 349.23, 293.66, 261.63, 220.0, 246.94]
        pad_roots = [146.83, 130.81, 110.0, 146.83]
        step_s = 0.5
    else:  # warm heritage
        melody_hz = [293.66, 392.0, 440.0, 587.33, 493.88, 440.0, 392.0, 329.63]
        pad_roots = [146.83, 196.0, 220.0, 164.81]
        step_s = 0.5

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # Plucked pentatonic notes
    num_steps = int(dur / step_s)
    for step in range(num_steps):
        if mood == "investigative" and step % 4 == 3:
            continue
        start = int(step * step_s * SR)
        note_len = min(int(1.3 * SR), n - start)
        nt = np.linspace(0, note_len / SR, note_len, endpoint=False)
        f = melody_hz[step % len(melody_hz)]
        pluck = (
            0.7 * np.sin(2 * np.pi * f * nt)
            + 0.25 * np.sin(2 * np.pi * f * 2.0 * nt) * np.exp(-nt * 8.0)
            + 0.08 * np.sin(2 * np.pi * f * 3.0 * nt) * np.exp(-nt * 14.0)
        ) * np.exp(-nt * 4.2) * (1.0 - np.exp(-nt * 180.0))
        pan = -0.25 if step % 2 == 0 else 0.25
        st = to_stereo(pluck, pan)
        left[start : start + note_len] += st[:, 0] * 0.55
        right[start : start + note_len] += st[:, 1] * 0.55

    # Warm low drone pad per 4-second bar
    bar_s = 4.0
    for bar_idx, root in enumerate(pad_roots):
        start = int(bar_idx * bar_s * SR)
        blen = min(int(bar_s * SR), n - start)
        bt = np.linspace(0, blen / SR, blen, endpoint=False)
        env = np.sin(np.pi * (bt / bar_s)) ** 0.35
        pad = (
            0.65 * np.sin(2 * np.pi * root * bt)
            + 0.25 * np.sin(2 * np.pi * root * 1.5 * bt)
        ) * env * 0.32
        left[start : start + blen] += pad
        right[start : start + blen] += pad

    # Subtle woodblock/drum pulse for tension/investigative
    for b in range(int(dur / beat_s)):
        if b % 2 != 0:
            continue
        start = int(b * beat_s * SR)
        plen = min(int(0.18 * SR), n - start)
        pt = np.linspace(0, plen / SR, plen, endpoint=False)
        thump = np.sin(2 * np.pi * 88.0 * pt) * np.exp(-pt * 24.0) * (0.28 if mood == "tension" else 0.14)
        left[start : start + plen] += thump
        right[start : start + plen] += thump

    stereo = np.stack([left, right], axis=1)
    stereo[:, 0] = lowpass(stereo[:, 0], 4200.0)
    stereo[:, 1] = lowpass(stereo[:, 1], 4200.0)
    return normalize_peak(stereo, -11.0)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--only", default="", help="comma-separated id prefixes to (re)write; default = everything")
    args = ap.parse_args()
    only = tuple(p.strip() for p in args.only.split(",") if p.strip())
    global save_wav
    _save = save_wav

    def save_wav(rel_path: str, audio: np.ndarray, records: list[dict], category: str, note: str) -> None:  # noqa: F811
        if only and not Path(rel_path).stem.startswith(only):
            return
        _save(rel_path, audio, records, category, note)

    rng = np.random.default_rng(20261217)
    records: list[dict] = []

    # 1. Micro-SFX & UI
    tick_freqs = [820.0, 910.0, 1010.0, 1120.0, 1245.0, 1380.0]
    for idx, f in enumerate(tick_freqs, 1):
        save_wav(f"ui_sfx/timeline_tick_0{idx}.wav", synth_timeline_tick(f, rng), records, "ui_sfx", f"Timeline tick variant {idx}")

    # counting pops 1→6, Huế pentatonic C5 D5 E5 G5 A5 C6 (rising)
    for idx, f in enumerate([523.25, 587.33, 659.25, 783.99, 880.0, 1046.5], 1):
        save_wav(f"ui_sfx/count_pop_0{idx}.wav", synth_count_pop(f), records, "ui_sfx", f"Number count pop {idx} (rising)")
    save_wav("ui_sfx/timeline_active_chime.wav", synth_timeline_active_chime(), records, "ui_sfx", "Active gold milestone badge")
    save_wav("ui_sfx/mascot_pop.wav", synth_mascot_pop(), records, "ui_sfx", "Hue mascot appearance")
    save_wav("ui_sfx/glass_glint.wav", synth_glass_glint(), records, "ui_sfx", "Magnifying glass / silver sheen glint")
    save_wav("ui_sfx/paper_card_slide.wav", synth_paper_card_slide(rng), records, "ui_sfx", "Editorial card slide")
    save_wav("ui_sfx/highlighter_marker_swipe.wav", synth_highlighter_swipe(rng), records, "ui_sfx", "Yellow marker highlight swipe")
    save_wav("ui_sfx/archival_folder_flip.wav", synth_folder_flip(rng), records, "ui_sfx", "Scene transition folder flip")
    save_wav("ui_sfx/quill_scroll_open.wav", synth_paper_card_slide(rng) * 1.05, records, "ui_sfx", "Royal edict scroll open")
    for idx, f in enumerate([540.0, 575.0, 615.0], 1):
        save_wav(f"ui_sfx/dossier_tap_0{idx}.wav", synth_timeline_tick(f, rng), records, "ui_sfx", f"Dossier highlight tap {idx}")
    save_wav("ui_sfx/ruler_zip.wav", synth_ruler_zip(rng), records, "ui_sfx", "6m bridge ruler measurement")
    save_wav("ui_sfx/door_close_clack.wav", synth_door_clack(rng), records, "ui_sfx", "1893 Eiffel resignation door close")
    save_wav("ui_sfx/slide_whistle_drop.wav", synth_slide_whistle_drop(), records, "ui_sfx", "SCLP bid rejected whistle drop")
    save_wav("ui_sfx/phone_flip_pop.wav", synth_mascot_pop() * 0.9, records, "ui_sfx", "Viral trap phone screen flip")
    save_wav("ui_sfx/cross_section_whoosh.wav", synth_whoosh(0.65, rng, 3400.0), records, "ui_sfx", "1900->1939 cross-section expansion")
    save_wav("ui_sfx/paintbrush_silver_swish_01.wav", synth_paintbrush_swish(1.0, rng), records, "ui_sfx", "Silver paint brush sweep 1")
    save_wav("ui_sfx/paintbrush_silver_swish_02.wav", synth_paintbrush_swish(1.07, rng), records, "ui_sfx", "Silver paint brush sweep 2")
    save_wav("ui_sfx/blueprint_unroll.wav", synth_whoosh(0.85, rng, 4200.0), records, "ui_sfx", "10m blueprint scroll unroll")
    save_wav("ui_sfx/outro_pop.wav", synth_mascot_pop(), records, "ui_sfx", "Outro Episode 2 teaser pop")
    save_wav("ui_sfx/soft_riser.wav", synth_soft_riser(rng), records, "ui_sfx", "Transition buildup riser")
    save_wav("ui_sfx/pause_drop_tail.wav", normalize_peak(lowpass(pink_noise(int(SR * 0.9), rng), 300.0) * np.exp(-np.linspace(0, 0.9, int(SR * 0.9)) * 4.5), -10.0), records, "ui_sfx", "Ending warm fade tail")

    # 2. Hero Impacts
    save_wav("impact_sfx/whoosh_in.wav", synth_whoosh(0.28, rng, 3200.0), records, "impact_sfx", "Pre-impact air whoosh")
    save_wav("impact_sfx/rubber_stamp_slam.wav", synth_rubber_stamp_slam(rng), records, "impact_sfx", "Stamp slam transient")
    save_wav("impact_sfx/stamp_sub_thump.wav", synth_sub_thump(90.0, 48.0, 0.36), records, "impact_sfx", "Sub-bass 60-90Hz stamp weight")
    save_wav("impact_sfx/paper_rattle_short.wav", synth_paper_rattle(rng), records, "impact_sfx", "Paper flutter after stamp")
    save_wav("impact_sfx/ding_winner_chime.wav", synth_timeline_active_chime(), records, "impact_sfx", "Winning bid bell")
    for idx, ps in enumerate([0.96, 1.0, 1.05], 1):
        save_wav(f"impact_sfx/rivet_hammer_hit_0{idx}.wav", synth_rivet_hit(ps, rng), records, "impact_sfx", f"1937 rivet hammer round-robin {idx}")
    save_wav("impact_sfx/storm_1904_rumble.wav", synth_storm_rumble(rng), records, "impact_sfx", "1904 Year of the Dragon storm")
    save_wav("impact_sfx/distant_boom_1946.wav", synth_distant_boom(rng), records, "impact_sfx", "1946 north-bank demolition distant boom")

    # 3. Ambience
    save_wav("ambience/song_huong_soft_loop.wav", synth_seamless_ambience_river(12.0, rng), records, "ambience", "Perfume River soft water loop")
    save_wav("ambience/archive_room_air.wav", synth_seamless_archive_air(12.0, rng), records, "ambience", "Archival document room tone")
    save_wav("ambience/hue_rain_light_loop.wav", normalize_peak(to_stereo(bandpass(pink_noise(int(SR * 12.0), rng), 900, 6500) * 0.45), -18.0), records, "ambience", "Hue light drizzle loop (Ep 2-4)")
    save_wav("ambience/temple_bell_1815_tail.wav", synth_temple_bell_tail(), records, "ambience", "Hue bronze temple bell 1815 resonance (Ep 3-4)")

    # 4. BGM Loops
    save_wav("bgm/bgm_investigative_hue.wav", synth_hue_bgm_loop("investigative"), records, "bgm", "Investigative Hue pentatonic loop")
    save_wav("bgm/bgm_warm_heritage.wav", synth_hue_bgm_loop("warm"), records, "bgm", "Warm Hue heritage pentatonic loop")
    save_wav("bgm/bgm_tension_storm.wav", synth_hue_bgm_loop("tension"), records, "bgm", "Dramatic Hue storm/tension loop")

    SOURCES_JSON.parent.mkdir(parents=True, exist_ok=True)
    if only and SOURCES_JSON.is_file():
        merged = {r["id"]: r for r in json.loads(SOURCES_JSON.read_text(encoding="utf-8")).get("assets", [])}
        merged.update({r["id"]: r for r in records})
        records = list(merged.values())
    SOURCES_JSON.write_text(json.dumps({"assets": records}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Da tong hop {len(records)} file am thanh DSP 48kHz tai {SHARED_AUDIO.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())


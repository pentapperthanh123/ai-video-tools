"""SFX source seam: a cue's `asset` → 48 kHz stereo WAV.

  "dsp:<recipe>?dur=0.5&seed=2"   synthesised offline (click, whoosh, hit, pad, air), cached by SHA-256 of the recipe
  "<path>"                        file relative to the channel root (its licence belongs in sources_audio.json)

pitchJitter picks a small deterministic pitch offset from (cue id, seed), so repeats do not sound identical and the
same job always renders the same audio. Freesound/ElevenLabs downloads stay in fetch_cc_sfx.py / generate_ai_sfx.py.
"""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Callable
from urllib.parse import parse_qsl

import numpy as np

from core.audio import dsp

RECIPE_VERSION = 1


def _hit(dur: float, seed: int) -> np.ndarray:
    n = int(dur * dsp.SR)
    t = np.arange(n) / dsp.SR
    body = np.sin(2 * np.pi * (55 * t + 45 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 6)
    return dsp.normalize(body + 0.25 * dsp.noise(dur, seed)[:n] * np.exp(-t * 60), -4.0)


def _air(dur: float, seed: int) -> np.ndarray:
    """Decorrelated L/R filtered noise: a wide ambience bed."""
    return np.stack([dsp.normalize(dsp.lowpass(dsp.noise(dur, seed + ch), 0.02), -14.0) for ch in (0, 1)], axis=1)


RECIPES: dict[str, tuple[float, Callable[[float, int], np.ndarray]]] = {
    "click": (0.06, lambda _dur, seed: dsp.click(seed)),
    "whoosh": (0.5, dsp.whoosh),
    "hit": (0.9, _hit),
    "pad": (8.0, lambda dur, seed: dsp.pad_bed(dur, 174.6 + (seed % 5) * 11.0)),
    "air": (8.0, _air),
}


def resolve_sfx(asset: str, channel_root: Path, cache_dir: Path) -> Path:
    if not asset.startswith("dsp:"):
        p = Path(channel_root) / asset
        if not p.is_file():
            raise FileNotFoundError(f"sfx: không thấy {asset} trong kênh")
        return p
    name, _, query = asset[4:].partition("?")
    if name not in RECIPES:
        raise KeyError(f"sfx: recipe '{name}' không có (có: {', '.join(RECIPES)})")
    default_dur, fn = RECIPES[name]
    q = dict(parse_qsl(query))
    dur, seed = float(q.get("dur", default_dur)), int(q.get("seed", 1))
    if not 0.02 <= dur <= 120:
        raise ValueError(f"sfx: dur={dur} ngoài khoảng 0.02–120 s")
    key = hashlib.sha256(f"{RECIPE_VERSION}|{name}|{dur}|{seed}".encode()).hexdigest()
    out = Path(cache_dir) / f"{name}_{key[:16]}.wav"
    if not out.is_file():
        dsp.write(out, fn(dur, seed))
    return out


def pitch_ratio(cue_id: str, seed: str | int, jitter: float) -> float:
    """1.0 ± jitter semitones, stable for (cue_id, seed)."""
    u = int(hashlib.sha256(f"{seed}|{cue_id}".encode()).hexdigest()[:8], 16) / 0xFFFFFFFF
    return 2 ** ((2 * u - 1) * jitter / 12)

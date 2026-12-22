"""Generic DSP sound primitives (48 kHz stereo, deterministic seeds). No project content here.

Used by projects to build placeholder / UI sound libraries offline, and by the smoke test:
  python -m core.audio.dsp smoke --out-dir projects/<slug>/assets/audio/library --seconds 5
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SR = 48000


def env_adsr(n: int, a: float = 0.005, d: float = 0.05, s: float = 0.6, r: float = 0.08) -> np.ndarray:
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    ns = max(0, n - na - nd - nr)
    e = np.concatenate([np.linspace(0, 1, na, False), np.linspace(1, s, nd, False), np.full(ns, s), np.linspace(s, 0, nr)])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


def tone(freq: float, dur: float, harmonics: int = 3) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    return sum((0.6**k) * np.sin(2 * np.pi * freq * (k + 1) * t) for k in range(harmonics)).astype(np.float32)


def noise(dur: float, seed: int) -> np.ndarray:
    return np.random.default_rng(seed).standard_normal(int(dur * SR)).astype(np.float32)


def lowpass(x: np.ndarray, alpha: float) -> np.ndarray:
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def normalize(x: np.ndarray, peak_db: float = -3.0) -> np.ndarray:
    return (x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)).astype(np.float32)


def stereo(x: np.ndarray) -> np.ndarray:
    return np.stack([x, x], axis=1)


def click(seed: int = 1) -> np.ndarray:
    n = int(0.06 * SR)
    return normalize(noise(0.06, seed) * np.exp(-np.arange(n) / (0.006 * SR)), -4.0)


def whoosh(dur: float = 0.5, seed: int = 2) -> np.ndarray:
    x = lowpass(noise(dur, seed), 0.08)
    return normalize(x * np.sin(np.linspace(0, np.pi, len(x))) ** 2, -6.0)


def pad_bed(dur: float, root: float = 196.0) -> np.ndarray:
    x = tone(root, dur, 2) + 0.7 * tone(root * 1.5, dur, 2) + 0.5 * tone(root * 2, dur, 1)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.25 * np.arange(len(x)) / SR)
    fade = np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / (0.4 * SR))
    return normalize(x * lfo * fade, -10.0)


def voice_proxy(dur: float, seed: int = 3) -> np.ndarray:
    """Syllable-rate modulated formant tone — a NON-speech placeholder for the VO bus (pipeline tests)."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = 170 + 25 * np.sin(2 * np.pi * 0.7 * t)
    phase = 2 * np.pi * np.cumsum(f0) / SR
    x = np.sin(phase) + 0.5 * np.sin(2 * phase) + 0.3 * np.sin(3 * phase) + 0.05 * rng.standard_normal(n)
    syll = 0.55 + 0.45 * np.clip(np.sin(2 * np.pi * 4.2 * t), 0, None)
    lead = int(0.15 * SR)
    gate = np.ones(n)
    gate[:lead] = np.linspace(0, 1, lead)
    gate[-lead:] = np.linspace(1, 0, lead)
    return normalize(x * syll * gate, -3.0)


def write(path: Path, x: np.ndarray) -> dict:
    path.parent.mkdir(parents=True, exist_ok=True)
    data = stereo(x) if x.ndim == 1 else x
    sf.write(str(path), data, SR, subtype="PCM_24")
    return {"path": path.as_posix(), "duration_s": round(len(data) / SR, 3), "sample_rate": SR, "channels": 2}


def build_smoke(out_dir: Path, seconds: float) -> list[dict]:
    items = {
        "vo_proxy.wav": voice_proxy(seconds - 0.4),
        "ui_click.wav": click(),
        "whoosh.wav": whoosh(),
        "bed_pad.wav": pad_bed(seconds + 0.5),
    }
    return [{"id": Path(k).stem, **write(out_dir / k, v), "source_type": "python_dsp", "author": "core/audio/dsp.py", "license": "Project Original DSP (CC0-equivalent)"} for k, v in items.items()]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sm = sub.add_parser("smoke", help="placeholder VO + UI click + whoosh + pad bed")
    sm.add_argument("--out-dir", type=Path, required=True)
    sm.add_argument("--seconds", type=float, default=5.0)
    sm.add_argument("--registry", type=Path, default=None, help="write a sources_audio.json here (paths relative to --rel-root)")
    sm.add_argument("--rel-root", type=Path, default=None)
    a = ap.parse_args()
    recs = build_smoke(a.out_dir, a.seconds)
    if a.registry:
        root = (a.rel_root or a.registry.parent).resolve()
        for r in recs:
            r["path"] = Path(r["path"]).resolve().relative_to(root).as_posix()
        a.registry.parent.mkdir(parents=True, exist_ok=True)
        a.registry.write_text(json.dumps({"assets": recs}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for r in recs:
        print(f"  {r['id']:10s} {r['duration_s']:5.2f}s  {r['path']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

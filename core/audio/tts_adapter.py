"""TTS provider seam: one interface, a content-addressed cache, per-channel secrets.

Built-in providers
  silent_mock  offline; silent WAV as long as the sentence would take to read (pipeline / timing tests)
  tone_mock    offline; non-speech hum of the same length (ducking and loudness tests need a signal)
  edge_draft   edge-tts, free online voice for drafts (needs network; commercial terms not verified here)
  vieneu       VieNeu-TTS voices and clones from the local voice server (`pnpm voice`); settings: {"seed": 0}

Add a provider without editing core: subclass TtsProvider and call register_provider("my_tts", MyTts), or name it in
the job as "plugin:<python.module>:<Class>". The provider receives ChannelSecrets (projects/<slug>/.env, then the
process environment). Keys are never logged, cached or hashed.

The episode pipeline (core/audio/make_episode_vo.py) is separate and shares the vieneu client.
"""

from __future__ import annotations

import asyncio
import hashlib
import importlib
import json
import os
import subprocess
import wave
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from core.audio.make_episode_vo import proportional_words
from core.io.atomic_store import write_json

SR = 48000
CACHE_VERSION = 1
#: average reading speed of the mocks (Vietnamese: one written word ≈ one syllable)
MOCK_WORDS_PER_SEC = 3.8
_PAUSES = {",": 0.18, ";": 0.22, ":": 0.22, ".": 0.38, "!": 0.38, "?": 0.38, "…": 0.45, "—": 0.2}


class ChannelSecrets:
    """Read-only view of <channel>/.env over os.environ. repr() shows names only, never values."""

    def __init__(self, channel_root: Path | None = None):
        self._env: dict[str, str] = {}
        env = Path(channel_root) / ".env" if channel_root else None
        if env and env.is_file():
            for raw in env.read_text(encoding="utf-8").splitlines():
                line = raw.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    self._env[k.strip()] = v.strip().strip("\"'")

    def get(self, name: str) -> str | None:
        return self._env.get(name) or os.environ.get(name)

    def require(self, name: str) -> str:
        v = self.get(name)
        if not v:
            raise RuntimeError(f"thiếu {name}: đặt trong projects/<kênh>/.env (không commit file này)")
        return v

    def __repr__(self) -> str:
        return f"ChannelSecrets({', '.join(sorted(self._env)) or 'empty'})"


@dataclass(frozen=True)
class TtsRequest:
    spoken_text: str
    voice: str = ""
    tempo: float = 1.0
    settings: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class TtsResult:
    wav: Path
    duration_ms: int
    words: list[dict]  # [{w, startMs, endMs}] of spoken_text
    cached: bool = False


class TtsProvider(ABC):
    """synthesize() writes any FFmpeg-readable audio to out_dir and returns (file, words|None) before tempo."""

    id: str
    capabilities: tuple[str, ...] = ("single_voice",)

    def __init__(self, secrets: ChannelSecrets):
        self.secrets = secrets

    @abstractmethod
    def synthesize(self, req: TtsRequest, out_dir: Path) -> tuple[Path, list[dict] | None]:
        """words: [{"t": sec, "d": sec, "w": str}] or None (then timing is estimated from text length)."""

    def fingerprint(self, req: TtsRequest, cache_dir: Path) -> str:
        """Changes when the voice behind the same id changes (a clone recorded again); part of the cache key."""
        return ""


def estimate_seconds(text: str) -> float:
    return max(0.4, len(text.split()) / MOCK_WORDS_PER_SEC + sum(_PAUSES.get(c, 0.0) for c in text))


class SilentMock(TtsProvider):
    id = "silent_mock"
    capabilities = ("single_voice", "multi_voice")

    def synthesize(self, req: TtsRequest, out_dir: Path) -> tuple[Path, None]:
        out = out_dir / "raw.wav"
        with wave.open(str(out), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(b"\0" * (4 * round(estimate_seconds(req.spoken_text) * SR)))
        return out, None


class ToneMock(TtsProvider):
    id = "tone_mock"
    capabilities = ("single_voice", "multi_voice")

    def synthesize(self, req: TtsRequest, out_dir: Path) -> tuple[Path, None]:
        from core.audio import dsp

        seed = int(hashlib.sha256(f"{req.voice}|{req.spoken_text}".encode()).hexdigest()[:8], 16)
        out = out_dir / "raw.wav"
        dsp.write(out, dsp.voice_proxy(estimate_seconds(req.spoken_text), seed))
        return out, None


class EdgeDraft(TtsProvider):
    id = "edge_draft"
    capabilities = ("single_voice", "multi_voice", "word_timing")

    def synthesize(self, req: TtsRequest, out_dir: Path) -> tuple[Path, list[dict]]:
        from core.audio.make_episode_vo import synth

        out = out_dir / "raw.mp3"
        return out, asyncio.run(synth(req.spoken_text, req.voice or "vi-VN-HoaiMyNeural", out))


class VieNeu(TtsProvider):
    id = "vieneu"
    capabilities = ("single_voice", "multi_voice", "voice_clone")

    def synthesize(self, req: TtsRequest, out_dir: Path) -> tuple[Path, list[dict]]:
        from core.audio.vieneu_client import synth_vieneu

        out = out_dir / "raw.wav"
        s = req.settings
        return out, synth_vieneu(
            req.spoken_text,
            req.voice,
            out,
            int(s.get("seed", 0)),
            temperature=float(s.get("temperature", 0.8)),
            top_k=int(s.get("top_k", 25)),
            top_p=float(s.get("top_p", 0.95)),
            repetition_penalty=float(s.get("repetition_penalty", 1.2)),
            use_ref_codes=bool(s.get("use_ref_codes", True)),
            audio_profile=str(s.get("audio_profile", "raw")),
            pause_scale=float(s.get("pause_scale", 1.0)),
        )

    def fingerprint(self, req: TtsRequest, cache_dir: Path) -> str:
        from core.audio.vieneu_client import voice_sig

        return voice_sig(req.voice, cache_dir)


_PROVIDERS: dict[str, Callable[[ChannelSecrets], TtsProvider]] = {c.id: c for c in (SilentMock, ToneMock, EdgeDraft, VieNeu)}


def register_provider(provider_id: str, factory: Callable[[ChannelSecrets], TtsProvider]) -> None:
    if provider_id in _PROVIDERS:
        raise ValueError(f"tts provider '{provider_id}' đã đăng ký")
    _PROVIDERS[provider_id] = factory


def get_provider(provider_id: str, secrets: ChannelSecrets | None = None) -> TtsProvider:
    secrets = secrets or ChannelSecrets()
    if provider_id.startswith("plugin:"):
        _, module, cls = provider_id.split(":", 2)
        provider = getattr(importlib.import_module(module), cls)(secrets)
        if not isinstance(provider, TtsProvider):
            raise TypeError(f"{provider_id} phải kế thừa core.audio.tts_adapter.TtsProvider")
        return provider
    if provider_id not in _PROVIDERS:
        raise KeyError(f"tts provider '{provider_id}' chưa đăng ký (có: {', '.join(sorted(_PROVIDERS))})")
    return _PROVIDERS[provider_id](secrets)


def cache_key(provider_id: str, req: TtsRequest, fingerprint: str = "") -> str:
    parts = [CACHE_VERSION, provider_id, req.voice, req.spoken_text, req.tempo, req.settings, *([fingerprint] if fingerprint else [])]
    raw = json.dumps(parts, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def wav_ms(path: Path) -> int:
    with wave.open(str(path)) as w:
        return round(w.getnframes() * 1000 / w.getframerate())


def synthesize(provider: TtsProvider, req: TtsRequest, cache_dir: Path) -> TtsResult:
    """Cached synthesis → 48 kHz stereo WAV. A hit needs both files; the JSON is written last."""
    text = " ".join(req.spoken_text.split())
    if not text:
        raise ValueError("tts: spokenText rỗng")
    req = TtsRequest(text, req.voice, req.tempo, req.settings)
    cache_dir = Path(cache_dir)
    key = cache_key(provider.id, req, provider.fingerprint(req, cache_dir))
    wav, meta = cache_dir / f"{key}.wav", cache_dir / f"{key}.json"
    if wav.is_file() and meta.is_file():
        m = json.loads(meta.read_text(encoding="utf-8"))
        return TtsResult(wav, m["durationMs"], m["words"], cached=True)
    tmp = cache_dir / f"_{key[:16]}_{os.getpid()}"
    tmp.mkdir(parents=True, exist_ok=True)
    try:
        raw, words = provider.synthesize(req, tmp)
        out = tmp / "out.wav"
        tempo = f"atempo={req.tempo:.4f}," if abs(req.tempo - 1.0) > 1e-3 else ""
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", f"{tempo}aresample={SR}", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(out)],
            check=True,
        )
        ms = wav_ms(out)
        if words is None:
            words = proportional_words(text, ms / 1000 * req.tempo)
        timed = [{"w": w["w"], "startMs": round(w["t"] * 1000 / req.tempo), "endMs": min(ms, round((w["t"] + w["d"]) * 1000 / req.tempo))} for w in words]
        os.replace(out, wav)
        write_json(meta, {"provider": provider.id, "voice": req.voice, "durationMs": ms, "words": timed})
    finally:
        for f in tmp.glob("*"):
            f.unlink(missing_ok=True)
        tmp.rmdir()
    return TtsResult(wav, ms, timed)

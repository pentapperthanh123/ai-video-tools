"""Client for the local voice server (apps/voice, VieNeu-TTS): stdlib only, core never imports the server.

The server is found through VIENEU_URL (default http://127.0.0.1:8310). `voice` is a library id ("quang-son",
"clone-…") or a display name. Same voice profile + text + seed → identical audio.
"""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from core.audio.word_align import estimate_words

DEFAULT_URL = "http://127.0.0.1:8310"
START_HINT = "Mở terminal khác chạy `pnpm voice`, hoặc bật ở trang Giọng đọc trong Portal."


class VoiceServerDown(RuntimeError):
    pass


def base_url() -> str:
    return (os.environ.get("VIENEU_URL") or DEFAULT_URL).rstrip("/")


def _call(path: str, body: dict | None = None, timeout: float = 600) -> tuple[bytes, dict]:
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    req = urllib.request.Request(base_url() + path, data=data, headers={"Content-Type": "application/json"} if data else {})
    # VIENEU_WAIT_SEC: how long to wait for a server that was only just started (the portal sets it).
    deadline = time.monotonic() + float(os.environ.get("VIENEU_WAIT_SEC") or 0)
    while True:
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read(), dict(r.headers)
        except urllib.error.HTTPError as exc:
            try:
                msg = json.loads(exc.read())["error"]
            except (ValueError, KeyError, TypeError):
                msg = f"HTTP {exc.code}"
            raise RuntimeError(f"Máy chủ giọng đọc: {msg}") from exc
        except (urllib.error.URLError, ConnectionError, TimeoutError) as exc:
            if time.monotonic() >= deadline:
                raise VoiceServerDown(f"Chưa kết nối được máy chủ giọng đọc tại {base_url()}. {START_HINT}") from exc
            time.sleep(1.0)


def list_voices() -> list[dict]:
    return json.loads(_call("/v1/voices", timeout=120)[0])["voices"]


def voice_info(voice: str) -> dict:
    return json.loads(_call("/v1/voices/" + urllib.parse.quote(voice, safe=""), timeout=120)[0])


def voice_sig(voice: str, cache_dir: Path) -> str:
    """Fingerprint of the voice for cache keys. Falls back to the last known one, so cached lines need no server."""
    memo = Path(cache_dir) / "vieneu_voices.json"
    known = json.loads(memo.read_text(encoding="utf-8")) if memo.is_file() else {}
    try:
        sig = voice_info(voice)["sig"]
    except VoiceServerDown:
        if voice in known:
            return known[voice]
        raise
    if known.get(voice) != sig:
        memo.parent.mkdir(parents=True, exist_ok=True)
        memo.write_text(json.dumps({**known, voice: sig}, ensure_ascii=False, indent=1), encoding="utf-8")
    return sig


DEFAULT_TEMPERATURE = 0.8
DEFAULT_TOP_K = 25
DEFAULT_TOP_P = 0.95
DEFAULT_REPETITION_PENALTY = 1.2
DEFAULT_USE_REF_CODES = True
DEFAULT_AUDIO_PROFILE = "raw"
DEFAULT_PAUSE_SCALE = 1.0


def line_tuning(*levels: dict) -> dict:
    """Sampling options for one line: the first level (line, scene, episode) that sets a key wins."""
    defaults = {
        "temperature": DEFAULT_TEMPERATURE,
        "top_k": DEFAULT_TOP_K,
        "top_p": DEFAULT_TOP_P,
        "repetition_penalty": DEFAULT_REPETITION_PENALTY,
        "use_ref_codes": DEFAULT_USE_REF_CODES,
        "audio_profile": DEFAULT_AUDIO_PROFILE,
        "pause_scale": DEFAULT_PAUSE_SCALE,
    }
    return {k: type(d)(next((lv[k] for lv in levels if lv.get(k) is not None), d)) for k, d in defaults.items()}


def cache_source(
    voice: str,
    sig: str,
    seed: int,
    text: str,
    *,
    temperature: float = DEFAULT_TEMPERATURE,
    top_k: int = DEFAULT_TOP_K,
    top_p: float = DEFAULT_TOP_P,
    repetition_penalty: float = DEFAULT_REPETITION_PENALTY,
    use_ref_codes: bool = DEFAULT_USE_REF_CODES,
    audio_profile: str = DEFAULT_AUDIO_PROFILE,
    pause_scale: float = DEFAULT_PAUSE_SCALE,
) -> str:
    if (
        round(float(temperature), 3) == DEFAULT_TEMPERATURE
        and int(top_k) == DEFAULT_TOP_K
        and round(float(top_p), 3) == DEFAULT_TOP_P
        and round(float(repetition_penalty), 3) == DEFAULT_REPETITION_PENALTY
        and bool(use_ref_codes) is DEFAULT_USE_REF_CODES
        and str(audio_profile) == DEFAULT_AUDIO_PROFILE
        and round(float(pause_scale), 2) == DEFAULT_PAUSE_SCALE
    ):
        return f"vieneu|{voice}|{sig}|{seed}|{text}"
    return (
        f"vieneu|{voice}|{sig}|{seed}"
        f"|t={float(temperature):.3f}|k={int(top_k)}|p={float(top_p):.3f}"
        f"|rp={float(repetition_penalty):.3f}|rc={int(bool(use_ref_codes))}"
        f"|ap={audio_profile}|ps={float(pause_scale):.2f}|{text}"
    )


def synth_vieneu(
    text: str,
    voice: str,
    out_wav: Path,
    seed: int = 0,
    *,
    temperature: float = DEFAULT_TEMPERATURE,
    top_k: int = DEFAULT_TOP_K,
    top_p: float = DEFAULT_TOP_P,
    repetition_penalty: float = DEFAULT_REPETITION_PENALTY,
    use_ref_codes: bool = DEFAULT_USE_REF_CODES,
    audio_profile: str = DEFAULT_AUDIO_PROFILE,
    pause_scale: float = DEFAULT_PAUSE_SCALE,
) -> list[dict]:
    """Writes a 48 kHz mono WAV and returns estimated word times (VieNeu gives none)."""
    import soundfile as sf

    body: dict = {"input": text, "voice": voice, "seed": int(seed), "response_format": "wav"}
    if round(float(temperature), 3) != DEFAULT_TEMPERATURE:
        body["temperature"] = float(temperature)
    if int(top_k) != DEFAULT_TOP_K:
        body["top_k"] = int(top_k)
    if round(float(top_p), 3) != DEFAULT_TOP_P:
        body["top_p"] = float(top_p)
    if round(float(repetition_penalty), 3) != DEFAULT_REPETITION_PENALTY:
        body["repetition_penalty"] = float(repetition_penalty)
    if not bool(use_ref_codes):
        body["use_ref_codes"] = False
    if str(audio_profile) != DEFAULT_AUDIO_PROFILE:
        body["audio_profile"] = str(audio_profile)
    if round(float(pause_scale), 2) != DEFAULT_PAUSE_SCALE:
        body["pause_scale"] = float(pause_scale)

    data, _ = _call("/v1/audio/speech", body)
    Path(out_wav).write_bytes(data)
    x, sr = sf.read(str(out_wav), dtype="float32")
    return estimate_words(text, x, sr)

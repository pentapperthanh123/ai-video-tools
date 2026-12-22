"""Shared helpers for SaydiVoice API and .env loading across TTS scripts."""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

SAYDI_BASE_URL = "https://voice.saydi.ai/api"


def load_dotenv(root: Path) -> None:
    """Populate os.environ from <root>/.env if present (without overwriting existing vars)."""
    env_path = root / ".env"
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


def _require_saydi_key(root: Path) -> str:
    load_dotenv(root)
    key = os.environ.get("SAYDI_API_KEY", "").strip()
    if not key or "REPLACE_WITH" in key:
        raise RuntimeError(
            "Thieu SAYDI_API_KEY. Hay dan key (sv_live_...) vao file .env o thu muc goc "
            "(xem .env.example) roi chay lai."
        )
    return key


def speak_saydi(
    text: str,
    voice_id: str = "vi-adam-cam-xuc",
    *,
    root: Path,
    model: str = "tts-1",
    response_format: str = "wav",
    tries: int = 4,
) -> bytes:
    """Call POST /v1/audio/speech on SaydiVoice and return raw audio bytes."""
    key = _require_saydi_key(root)
    endpoint = f"{SAYDI_BASE_URL}/v1/audio/speech"
    payload = json.dumps(
        {
            "model": model,
            "voice": voice_id,
            "input": text,
            "response_format": response_format,
        },
        ensure_ascii=False,
    ).encode("utf-8")

    for attempt in range(tries):
        req = urllib.request.Request(
            endpoint,
            data=payload,
            headers={
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=180) as resp:
                ctype = (resp.headers.get("Content-Type") or "").lower()
                body = resp.read()
                if "application/json" in ctype:
                    raise RuntimeError(f"SaydiVoice API returned JSON instead of audio: {body.decode('utf-8', errors='replace')[:300]}")
                return body
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            if exc.code == 429 and attempt + 1 < tries:
                wait = int(exc.headers.get("Retry-After", "5") or "5")
                delay = max(1, wait) * (2**attempt)
                print(f"  SaydiVoice 429 rate-limit, retry after {delay}s...")
                time.sleep(delay)
                continue
            raise RuntimeError(f"SaydiVoice HTTP {exc.code}: {err_body[:300]}") from exc
    raise RuntimeError("SaydiVoice rate-limited after retries.")


def list_saydi_voices(root: Path, lang: str = "vi") -> list[dict]:
    """List voices from GET /samples filtered by language."""
    key = _require_saydi_key(root)
    url = f"{SAYDI_BASE_URL}/samples?lang={lang}&limit=50"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}"}, method="GET")
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


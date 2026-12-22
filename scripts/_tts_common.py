"""Moved to core/audio/tts_common.py (core refactor). Re-export shim."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core.audio.tts_common import *  # noqa: E402,F401,F403
from core.audio.tts_common import list_saydi_voices, load_dotenv, speak_saydi  # noqa: E402,F401

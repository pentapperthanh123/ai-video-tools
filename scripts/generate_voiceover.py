"""Moved to projects/hue-history/scripts/legacy/generate_voiceover.py (core refactor 2026-12-18). Shim: old commands keep working.

Prefer: python scripts/studio.py ... (see scripts/studio.py --help). Pass --project <slug> where supported.
"""

import runpy
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
runpy.run_path(str(ROOT / "projects/hue-history/scripts/legacy/generate_voiceover.py"), run_name="__main__")

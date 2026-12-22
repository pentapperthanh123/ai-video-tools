"""Retime SFX cues in episodes/<ep>/audio_cue_sheet.json from the VO beat sheet.

Reads episodes/<ep>/beats.json (from beat_sheet_from_srt.py) and episodes/<ep>/sfx_beat_map.json
({bus: {cue_id: [beat_key, offset_s]}}), writes new time_s values (rounded to 0.01 s) and keeps a
backup of the previous cue sheet. Cues not in the map are left alone.

    python scripts/retime_cues_from_beats.py --episode tap_1 [--dry-run]
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project  # noqa: E402

# Data paths are PROJECT-relative: ROOT becomes projects/<slug>/ in main() (--project or studio default).
ROOT = STUDIO_ROOT
PROJ = None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--episode", default="tap_1")
    ap.add_argument("--dry-run", action="store_true")
    add_project_arg(ap)
    args = ap.parse_args()
    global ROOT, PROJ
    PROJ = load_project(args.project)
    ROOT = PROJ.root

    ep_dir = PROJ.ep_dir(args.episode)
    beats = {b["key"]: float(b["t"]) for b in json.loads((ep_dir / "beats.json").read_text(encoding="utf-8"))}
    mapping = json.loads((ep_dir / "sfx_beat_map.json").read_text(encoding="utf-8"))
    cue_path = ep_dir / "audio_cue_sheet.json"
    cues = json.loads(cue_path.read_text(encoding="utf-8"))
    total = float(cues.get("total_duration_s", 1e9))

    errors: list[str] = []
    changes: list[tuple[str, float, float]] = []
    for bus, table in mapping.items():
        if bus.startswith("_"):
            continue
        by_id = {c["id"]: c for c in cues.get(bus, [])}
        for cue_id, (key, offset) in table.items():
            if cue_id not in by_id:
                errors.append(f"{bus}: cue '{cue_id}' not in cue sheet")
                continue
            if key not in beats:
                errors.append(f"{bus}: beat '{key}' not in beats.json")
                continue
            new_t = round(beats[key] + float(offset), 2)
            if not 0 <= new_t < total:
                errors.append(f"{bus}: {cue_id} -> {new_t}s outside 0..{total}")
                continue
            old_t = float(by_id[cue_id]["time_s"])
            by_id[cue_id]["time_s"] = new_t
            changes.append((cue_id, old_t, new_t))

    for cue_id, old_t, new_t in changes:
        flag = "  " if abs(new_t - old_t) < 0.05 else "->"
        print(f"{flag} {cue_id:28s} {old_t:8.2f} {new_t:8.2f}  ({new_t - old_t:+.2f})")
    for e in errors:
        print("ERROR", e, file=sys.stderr)
    if errors:
        return 1
    if args.dry_run:
        print(f"dry run: {len(changes)} cue(s) would change")
        return 0

    for bus in ("bus2_hero_sfx", "bus3_ui_sfx"):
        cues[bus] = sorted(cues.get(bus, []), key=lambda c: float(c["time_s"]))
    backup = ep_dir / f"audio_cue_sheet.before_beats_{datetime.now():%Y%m%d-%H%M%S}.json"
    shutil.copy2(cue_path, backup)
    cue_path.write_text(json.dumps(cues, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"retimed {len(changes)} cue(s) -> {cue_path.relative_to(ROOT)} (backup {backup.name})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

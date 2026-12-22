"""P5 migration: move the Huế series into projects/hue-history/ (same-volume renames, nothing deleted).

Every move is logged to audit/refactor_moves.json; scripts/rollback_core_refactor.py replays it backwards.
Path strings inside JSON data (cue sheets, sources registries) are rewritten from the old repo-relative
layout to project-relative paths; the original files are in the archive snapshot.

Usage: python scripts/migrate_hue_history.py [--dry-run]
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
PROJ = ROOT / "projects" / "hue-history"
LOG = ROOT / "audit" / "refactor_moves.json"

# (source, destination) relative to ROOT
MOVES = [
    ("video/src/episodes", "projects/hue-history/src/episodes"),
    ("video/src/shared", "projects/hue-history/src/shared"),
    ("video/src/legacy", "projects/hue-history/src/legacy"),
    ("video/src/compositions", "projects/hue-history/src/_replaced_by_core/compositions"),
    ("video/public", "projects/hue-history/assets/public"),
    ("shared/audio", "projects/hue-history/assets/audio/library"),
    ("shared/mascot", "projects/hue-history/assets/mascot"),
    ("shared/data/entities.json", "projects/hue-history/data/entities.json"),
    ("assets/audio/sources_audio.json", "projects/hue-history/assets/audio/sources_audio.json"),
    ("assets/audio/ai_sfx_prompts.json", "projects/hue-history/assets/audio/ai_sfx_prompts.json"),
    ("assets/audio/cc0_manifest.json", "projects/hue-history/assets/audio/cc0_manifest.json"),
    ("assets/audio/cache", "projects/hue-history/assets/audio/cache"),
    ("episodes", "projects/hue-history/episodes"),
    ("dist_final", "projects/hue-history/dist_final"),
]
# after the moves: files that change place inside the project
POST_MOVES = [
    ("projects/hue-history/assets/audio/library/intro_outro_cues.json", "projects/hue-history/assets/audio/intro_outro_cues.json"),
    ("projects/hue-history/assets/public/assets/sources.json", "projects/hue-history/assets/sources.json"),
    # the older, smaller duplicate of entities.json (the root shared/data copy is the newer superset)
    ("projects/hue-history/src/shared/data/entities.json", "projects/hue-history/src/_replaced_by_core/entities.video-src-copy.json"),
]

REWRITES = [("shared/audio/intro_outro_cues.json", "assets/audio/intro_outro_cues.json"), ("shared/audio/", "assets/audio/library/"), ("video/public/", "assets/public/"), ("assets/audio/cc0/", "assets/audio/cc0/")]


def move(src: Path, dst: Path, dry: bool, log: list) -> None:
    if not src.exists():
        print(f"  skip (missing) {src.relative_to(ROOT).as_posix()}")
        return
    if dst.exists():
        raise SystemExit(f"destination exists, refusing to overwrite: {dst}")
    print(f"  mv {src.relative_to(ROOT).as_posix()} -> {dst.relative_to(ROOT).as_posix()}")
    if not dry:
        dst.parent.mkdir(parents=True, exist_ok=True)
        src.rename(dst)  # same-volume rename only: never a copy+delete fallback
        log.append({"from": src.relative_to(ROOT).as_posix(), "to": dst.relative_to(ROOT).as_posix()})


def rewrite_json_paths(dry: bool) -> int:
    targets = list((PROJ / "episodes").glob("*/audio_cue_sheet*.json"))
    targets += list((PROJ / "episodes").glob("*/out/*_cues_resolved.json"))
    targets += [PROJ / "assets" / "audio" / "sources_audio.json", PROJ / "assets" / "audio" / "intro_outro_cues.json", PROJ / "assets" / "sources.json"]
    n = 0
    for p in targets:
        if not p.is_file():
            continue
        txt = p.read_text(encoding="utf-8")
        new = txt
        for a, b in REWRITES:
            new = new.replace(f'"{a}', f'"{b}')
        if new != txt:
            n += 1
            json.loads(new)  # must still parse
            if not dry:
                p.write_text(new, encoding="utf-8")
    return n


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    log: list = []
    print("moves:")
    for a, b in MOVES + POST_MOVES:
        move(ROOT / a, ROOT / b, args.dry_run, log)
    n = rewrite_json_paths(args.dry_run)
    print(f"rewrote path strings in {n} JSON file(s)")
    if not args.dry_run:
        prev = json.loads(LOG.read_text(encoding="utf-8")) if LOG.is_file() else {"batches": []}
        prev["batches"].append({"at": datetime.now().isoformat(timespec="seconds"), "moves": log, "json_rewrites": REWRITES})
        LOG.write_text(json.dumps(prev, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"logged {len(log)} move(s) -> {LOG.relative_to(ROOT).as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

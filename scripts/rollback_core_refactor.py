"""Roll back the core refactor moves (reverse of audit/refactor_moves.json), newest batch first.

Moves are same-volume renames, so rollback is instant. Source files that were edited during the
refactor (video/src/*, scripts/*) can be restored from the snapshot with --restore-source.

Usage:
  python scripts/rollback_core_refactor.py --dry-run
  python scripts/rollback_core_refactor.py [--restore-source]
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
LOG = ROOT / "audit" / "refactor_moves.json"
SNAP = ROOT / "_archive_before_core_refactor" / "20261218-213000" / "source_snapshot"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--restore-source", action="store_true", help="also restore video/src, video/scripts, video config, scripts/ and JSON data from the snapshot")
    args = ap.parse_args()
    data = json.loads(LOG.read_text(encoding="utf-8"))
    for batch in reversed(data["batches"]):
        for mv in reversed(batch["moves"]):
            src, dst = ROOT / mv["to"], ROOT / mv["from"]
            print(f"  mv {mv['to']} -> {mv['from']}")
            if not args.dry_run and src.exists() and not dst.exists():
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.move(str(src), str(dst))
    if args.restore_source:
        pairs = [(SNAP / "video" / "src", ROOT / "video" / "src"), (SNAP / "video" / "scripts", ROOT / "video" / "scripts"), (SNAP / "scripts", ROOT / "scripts")]
        for f in ("package.json", "package-lock.json", "remotion.config.ts", "tsconfig.json"):
            pairs.append((SNAP / "video" / f, ROOT / "video" / f))
        for src, dst in pairs:
            print(f"  restore {dst.relative_to(ROOT).as_posix()} from snapshot")
            if args.dry_run:
                continue
            if src.is_dir():
                shutil.copytree(src, dst, dirs_exist_ok=True)
            else:
                shutil.copy2(src, dst)
        for rel in ("assets/audio/sources_audio.json", "shared/audio/intro_outro_cues.json"):
            print(f"  restore {rel} from snapshot")
            if not args.dry_run and (SNAP / rel).is_file():
                shutil.copy2(SNAP / rel, ROOT / rel)
        src_json = ROOT / "video" / "public" / "assets" / "sources.json"
        if src_json.is_file() and not args.dry_run:
            src_json.write_text(src_json.read_text(encoding="utf-8").replace('"assets/public/', '"video/public/'), encoding="utf-8")
        nonmedia = SNAP / "episodes_nonmedia"
        print("  restore episode JSON/MD data (cue sheets with old paths) from snapshot")
        if not args.dry_run and nonmedia.is_dir():
            shutil.copytree(nonmedia, ROOT / "episodes", dirs_exist_ok=True)
    print("done" + (" (dry run)" if args.dry_run else ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

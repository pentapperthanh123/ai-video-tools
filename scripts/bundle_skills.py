"""Fold a family of externally installed skills into one skill folder, so .agents/skills/ stays short.

Tools only discover <name>/SKILL.md directly under skills/, so a family becomes one router skill whose members are
`<bundle>/<member>/REFERENCE.md` (the layout remotion-best-practices ships with). Run it after `npx skills add/update`
puts the members back as top-level folders:

    python scripts/bundle_skills.py            # fold, then sync .claude/skills
    python scripts/bundle_skills.py --check    # exit 1 when a member still sits at top level
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
SKILL_DIRS = (ROOT / ".agents" / "skills", ROOT / ".claude" / "skills")
LOCK = ROOT / "skills-lock.json"
# bundle -> (member prefix, "move": members are moved in | "shipped": upstream's bundle already contains them)
BUNDLES = {"threejs": ("threejs-", "move"), "remotion-best-practices": ("remotion-", "shipped")}


def members(base: Path, bundle: str) -> list[Path]:
    prefix = BUNDLES[bundle][0]
    return sorted(p for p in base.glob(f"{prefix}*") if p.is_dir() and p.name != bundle)


def bundled_path(target: Path, member: Path, file: Path) -> Path:
    rel = file.relative_to(member)
    return target / member.name / ("REFERENCE.md" if rel.as_posix() == "SKILL.md" else rel)


def fold(bundle: str, lock: dict) -> list[str]:
    mode = BUNDLES[bundle][1]
    target = SKILL_DIRS[0] / bundle
    found = members(SKILL_DIRS[0], bundle)
    if mode == "shipped":  # refuse to drop anything the shipped bundle does not have
        lost = [f for m in found for f in m.rglob("*") if f.is_file() and not bundled_path(target, m, f).is_file()]
        if lost:
            raise SystemExit(f"{bundle} chưa chứa: " + ", ".join(f.relative_to(ROOT).as_posix() for f in lost))
    elif found:
        upstream_path = target / "upstream.json"
        upstream = json.loads(upstream_path.read_text(encoding="utf-8")) if upstream_path.is_file() else {}
        for m in found:
            if (target / m.name).exists():
                shutil.rmtree(target / m.name)
            shutil.copytree(m, target / m.name)
            (target / m.name / "SKILL.md").rename(target / m.name / "REFERENCE.md")
            if m.name in lock["skills"]:
                upstream[m.name] = lock["skills"][m.name]
        upstream_path.write_text(json.dumps(upstream, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for base in SKILL_DIRS:
        for m in members(base, bundle):
            shutil.rmtree(m)
    for m in found:
        lock["skills"].pop(m.name, None)
    return [m.name for m in found]


def main() -> int:
    ap = argparse.ArgumentParser(description="Gói họ skill cài ngoài vào một thư mục.")
    ap.add_argument("--check", action="store_true", help="chỉ báo skill thành viên còn nằm rời")
    args = ap.parse_args()
    if args.check:
        loose = [p.relative_to(ROOT).as_posix() for base in SKILL_DIRS for b in BUNDLES for p in members(base, b)]
        print("\n".join(loose) or "OK: không còn skill rời")
        return 1 if loose else 0
    lock = json.loads(LOCK.read_text(encoding="utf-8"))
    for bundle in BUNDLES:
        done = fold(bundle, lock)
        print(f"{bundle}: gói {len(done)} skill" + (f" ({', '.join(done)})" if done else ""))
    LOCK.write_text(json.dumps(lock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    from validate_workspace import sync_custom_skills

    sync_custom_skills()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

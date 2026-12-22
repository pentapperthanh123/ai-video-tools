"""Validate multi-agent rules, skill frontmatters, and Antigravity/Claude skill parity."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys


ROOT = Path(__file__).resolve().parent.parent
AGENTS_SKILLS_DIR = ROOT / ".agents" / "skills"
CLAUDE_SKILLS_DIR = ROOT / ".claude" / "skills"
CUSTOM_SKILLS = (
    "tiktok-hook-deconstructor",
    "hue-reup-adapter",
    "hue-voice-localizer",
    "hue-story-audio-designer",
    "hue-story-illustrator",
    "video-core-qa",
    "video-audio-5layer",
    "genre-comic-hue",
    "_legacy_redirects",
)
REQUIRED_ROOT_FILES = (
    "AGENTS.md",
    "GEMINI.md",
    "CLAUDE.md",
    "skills-lock.json",
)
REQUIRED_CLAUDE_RULES = (
    ".claude/rules/hue-local-voice.md",
    ".claude/rules/reup-fact-safety.md",
    ".claude/rules/tiktok-script-format.md",
    ".claude/rules/remotion-threejs-video.md",
)
SKILL_NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def sync_custom_skills() -> list[str]:
    """Copy project custom skills from .agents/skills/ to .claude/skills/."""
    synced: list[str] = []
    CLAUDE_SKILLS_DIR.mkdir(parents=True, exist_ok=True)
    for skill in CUSTOM_SKILLS:
        src = AGENTS_SKILLS_DIR / skill
        dst = CLAUDE_SKILLS_DIR / skill
        if not src.is_dir():
            continue
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
        synced.append(skill)
    return synced


def extract_frontmatter(skill_md: Path) -> dict[str, str]:
    """Extract top-level YAML frontmatter keys from a SKILL.md file."""
    text = skill_md.read_text(encoding="utf-8")
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise ValueError(f"{skill_md}: thieu YAML frontmatter mo dau '---'")

    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        raise ValueError(f"{skill_md}: khong tim thay dong dong '---' cua frontmatter")

    fields: dict[str, str] = {}
    current_key: str | None = None
    for line in lines[1:end_idx]:
        if not line.strip():
            continue
        if line[0].isspace() and current_key is not None:
            fields[current_key] = f"{fields[current_key]} {line.strip()}".strip()
            continue
        if ":" in line:
            key, val = line.split(":", 1)
            current_key = key.strip()
            cleaned_val = val.strip().strip('"').strip("'")
            fields[current_key] = "" if cleaned_val in (">", ">-", "|", "|-") else cleaned_val
    return fields


def hash_tree(directory: Path) -> dict[str, str]:
    """Build relative-path -> sha256 map for all files in a skill directory."""
    hashes: dict[str, str] = {}
    for file_path in sorted(p for p in directory.rglob("*") if p.is_file()):
        rel = file_path.relative_to(directory).as_posix()
        hashes[rel] = hashlib.sha256(file_path.read_bytes()).hexdigest()
    return hashes


def validate_skill_dir(base_dir: Path, label: str, errors: list[str]) -> set[str]:
    """Validate all skill folders under a root skills directory."""
    if not base_dir.is_dir():
        errors.append(f"Thieu thu muc skills: {base_dir.relative_to(ROOT)}")
        return set()

    found: set[str] = set()
    for skill_dir in sorted(p for p in base_dir.iterdir() if p.is_dir()):
        found.add(skill_dir.name)
        if skill_dir.name.startswith("_"):
            continue  # "_"-prefixed folders are docs (e.g. _legacy_redirects), synced but not skills
        skill_md = skill_dir / "SKILL.md"
        if not skill_md.is_file():
            errors.append(f"[{label}] Thieu SKILL.md trong {skill_dir.name}")
            continue
        try:
            fm = extract_frontmatter(skill_md)
        except ValueError as exc:
            errors.append(f"[{label}] {exc}")
            continue

        name = fm.get("name", "")
        desc = fm.get("description", "")
        if not name:
            errors.append(f"[{label}] {skill_dir.name}/SKILL.md thieu 'name'")
        elif name != skill_dir.name:
            errors.append(f"[{label}] '{name}' khong khop ten thu muc '{skill_dir.name}'")
        elif not SKILL_NAME_RE.match(name):
            errors.append(f"[{label}] '{name}' khong dung dinh dang lowercase-hyphenated")

        if not desc:
            errors.append(f"[{label}] {skill_dir.name}/SKILL.md thieu 'description'")
    return found


def validate_workspace() -> tuple[list[str], int]:
    """Run all workspace structural and parity checks."""
    errors: list[str] = []

    for rel in REQUIRED_ROOT_FILES + REQUIRED_CLAUDE_RULES:
        if not (ROOT / rel).is_file():
            errors.append(f"Thieu file bat buoc: {rel}")

    lock_path = ROOT / "skills-lock.json"
    if lock_path.is_file():
        try:
            json.loads(lock_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"skills-lock.json khong hop le: {exc}")

    agents_skills = validate_skill_dir(AGENTS_SKILLS_DIR, "antigravity", errors)
    claude_skills = validate_skill_dir(CLAUDE_SKILLS_DIR, "claude-code", errors)

    for skill in CUSTOM_SKILLS:
        if skill not in agents_skills:
            errors.append(f"Thieu custom skill trong .agents/skills/: {skill}")
        if skill not in claude_skills:
            errors.append(f"Thieu custom skill trong .claude/skills/: {skill}")

    if agents_skills != claude_skills:
        only_agents = sorted(agents_skills - claude_skills)
        only_claude = sorted(claude_skills - agents_skills)
        if only_agents:
            errors.append(f"Chi co trong .agents/skills/: {', '.join(only_agents)}")
        if only_claude:
            errors.append(f"Chi co trong .claude/skills/: {', '.join(only_claude)}")

    for shared in sorted(agents_skills & claude_skills):
        if hash_tree(AGENTS_SKILLS_DIR / shared) != hash_tree(CLAUDE_SKILLS_DIR / shared):
            errors.append(f"Skill '{shared}' bi lech noi dung giua .agents/skills/ va .claude/skills/")

    return errors, len(agents_skills)


def main() -> int:
    parser = argparse.ArgumentParser(description="Kiem tra va dong bo cau truc workspace huecuatui.")
    parser.add_argument("--sync", action="store_true", help="Dong bo custom skills tu .agents/skills sang .claude/skills")
    args = parser.parse_args()

    if args.sync:
        synced = sync_custom_skills()
        print(f"Da dong bo {len(synced)} custom skills sang .claude/skills/: {', '.join(synced)}")

    errors, skill_count = validate_workspace()
    if errors:
        print("Phat hien loi cau truc:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"OK: Workspace huecuatui hop le (Antigravity + Claude Code + {skill_count} skills dong bo).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

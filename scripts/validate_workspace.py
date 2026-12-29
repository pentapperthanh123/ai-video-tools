"""Validate multi-agent rules, skill frontmatters, Antigravity/Claude skill parity, channel layer and core boundaries."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys
from urllib.parse import unquote

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
AGENTS_SKILLS_DIR = ROOT / ".agents" / "skills"
CLAUDE_SKILLS_DIR = ROOT / ".claude" / "skills"
# Custom skill bat buoc phai co (kiem tra thieu). Danh sach dong bo thuc te = moi thu muc
# trong .agents/skills/ KHONG nam trong skills-lock.json (xem custom_skills()), nen skill moi
# (video-reference-deconstructor, ket qua promote_ref.py to-skill) duoc --sync tu dong.
CUSTOM_SKILLS = (
    "tiktok-hook-deconstructor",
    "hue-reup-adapter",
    "hue-voice-localizer",
    "hue-3d-short",
    "video-core-qa",
    "video-audio-5layer",
    "genre-comic-hue",
    "video-reference-deconstructor",
    "repo-hygiene",
    "threejs",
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
    ".claude/rules/core-boundaries.md",
    ".claude/rules/channel-hue-history.md",
    ".claude/rules/threejs-only.md",
)
# Muc duoc phep o root (bang "Cay thu muc" trong docs/architecture.md). Muc khac -> WARN.
ROOT_ENTRIES = frozenset(
    (
        ".agents .claude .git .gitattributes .github .gitignore .env .env.example .npmrc .vscode .idea node_modules "
        "AGENTS.md CLAUDE.md GEMINI.md README.md package.json pnpm-lock.yaml pnpm-workspace.yaml skills-lock.json "
        "apps audit blueprints channels config content core docs knowledge packs projects references scripts themes video"
    ).split()
)
# Tai lieu duoc kiem link tuong doi (khong gom skill cai ngoai va khuon mau content-templates/).
DOC_GLOBS = (
    "*.md",
    "docs/**/*.md",
    "scripts/*.md",
    "video/*.md",
    "core/*.md",
    "apps/*/README.md",
    "blueprints/*.md",
    "blueprints/*/skills/*.md",
    "knowledge/**/*.md",
    "packs/*/README.md",
    "projects/*/README.md",
    "projects/*/docs/**/*.md",
    "references/**/*.md",
    ".claude/rules/*.md",
)
MD_LINK_RE = re.compile(r"\[[^\]]*\]\(<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\)")
SKILL_NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def locked_external_skills() -> set[str]:
    """Skills installed from outside (npx skills) — never overwritten by --sync."""
    lock = ROOT / "skills-lock.json"
    if not lock.is_file():
        return set()
    try:
        return set((json.loads(lock.read_text(encoding="utf-8")).get("skills") or {}).keys())
    except json.JSONDecodeError:
        return set()


def custom_skills() -> list[str]:
    """Every .agents/skills/<dir> not locked in skills-lock.json, plus the required list."""
    external = locked_external_skills()
    found = {p.name for p in AGENTS_SKILLS_DIR.iterdir() if p.is_dir() and p.name not in external} if AGENTS_SKILLS_DIR.is_dir() else set()
    return sorted(found | set(CUSTOM_SKILLS))


def sync_custom_skills() -> list[str]:
    """Copy project custom skills from .agents/skills/ to .claude/skills/."""
    synced: list[str] = []
    CLAUDE_SKILLS_DIR.mkdir(parents=True, exist_ok=True)
    for skill in custom_skills():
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
            continue  # "_"-prefixed folders are docs , synced but not skills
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


def check_core_imports(errors: list[str]) -> None:
    """One-way imports, drive paths and render determinism of core/, themes/, packs/ (core/qa/boundary_check.py)."""
    sys.path.insert(0, str(ROOT))
    from core.qa.boundary_check import check_tree

    errors.extend(f"[core-boundary] {v}" for v in check_tree(ROOT))


def check_lock_integrity(errors: list[str]) -> None:
    """skills-lock.json (npx skills) and origin.lock.json (channel_ctl) must stay separate and consistent."""
    try:
        skills_lock = json.loads((ROOT / "skills-lock.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return  # reported by validate_workspace()
    locked = skills_lock.get("skills", {})
    for key in ("parts", "channelId", "knowledge"):
        if key in skills_lock:
            errors.append(f"[locks] skills-lock.json chua key '{key}' cua origin.lock — hai lock phai tach rieng")
    for name, entry in locked.items():
        if not entry.get("computedHash") or not entry.get("source"):
            errors.append(f"[locks] skills-lock.json: '{name}' thieu source/computedHash")
        if not (AGENTS_SKILLS_DIR / name / "SKILL.md").is_file():
            errors.append(f"[locks] skills-lock.json khoa '{name}' nhung .agents/skills/{name}/SKILL.md khong ton tai")
        if name in CUSTOM_SKILLS:  # required custom names must never be shadowed by an external lock
            errors.append(f"[locks] '{name}' vua la skill ngoai (skills-lock) vua la custom skill — --sync se ghi de ban cai ngoai")
    lock_paths = sorted((ROOT / "projects").glob("*/origin.lock.json")) + sorted((ROOT / "channels" / "_archived").glob("*/origin.lock.json"))
    for lock_path in lock_paths:
        rel = lock_path.relative_to(ROOT).as_posix()
        try:
            lock = json.loads(lock_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"[locks] {rel} khong hop le: {exc}")
            continue
        if "skills" in lock or "computedHash" in json.dumps(lock):
            errors.append(f"[locks] {rel} chua du lieu skills-lock (skills/computedHash) — khong duoc tron hai lock")
        if lock.get("channelId") != lock_path.parent.name:
            errors.append(f"[locks] {rel}: channelId='{lock.get('channelId')}' khac thu muc")
        for part, entry in lock.get("parts", {}).items():
            for key in ("override", "fork"):
                target = (entry.get(key) or {}).get("path", "")
                if target and (".." in Path(target).parts or target.startswith((".agents/", ".claude/", "/"))):
                    errors.append(f"[locks] {rel}: part {part}.{key} ghi ra ngoai thu muc kenh ('{target}')")


def check_channels(errors: list[str]) -> list[str]:
    """Run channel_ctl doctor; returns warnings (errors appended in place)."""
    sys.path.insert(0, str(ROOT / "scripts"))
    try:
        import channel_ctl
    except Exception as exc:  # pragma: no cover - import failure is itself a workspace error
        errors.append(f"[channels] khong import duoc scripts/channel_ctl.py: {exc}")
        return []
    doc_errors, doc_warnings = channel_ctl.run_doctor()
    errors.extend(f"[doctor] {e}" for e in doc_errors)
    return doc_warnings


def check_root_entries(root: Path = ROOT) -> list[str]:
    """Files or folders at the workspace root that docs/architecture.md does not list (warnings only)."""
    return [
        f"'{p.name}' khong nam trong cau truc root; chuyen theo bang 'Dat file o dau' cua docs/architecture.md"
        for p in sorted(root.iterdir())
        if p.name not in ROOT_ENTRIES
    ]


def markdown_text(path: Path) -> str:
    """Markdown without fenced code blocks and inline code, which may hold sample links and '#' comments."""
    text = path.read_text(encoding="utf-8")
    return re.sub(r"^(```|~~~).*?^\1", "", text, flags=re.M | re.S)


def heading_anchors(path: Path) -> set[str]:
    """GitHub-style anchors of the headings in a Markdown file."""
    anchors: set[str] = set()
    for title in re.findall(r"^#{1,6}\s+(.+?)\s*$", markdown_text(path), flags=re.M):
        slug = re.sub(r"[^\w\- ]", "", title.lower()).replace(" ", "-")
        anchor, n = slug, 0
        while anchor in anchors:
            n += 1
            anchor = f"{slug}-{n}"
        anchors.add(anchor)
    return anchors


def check_doc_links(root: Path = ROOT) -> list[str]:
    """Relative links (and #anchors into Markdown files) in the main docs must resolve."""
    errors: list[str] = []
    for doc in sorted({p for pattern in DOC_GLOBS for p in root.glob(pattern)}):
        for link in MD_LINK_RE.findall(re.sub(r"`[^`\n]*`", "", markdown_text(doc))):
            if re.match(r"[a-z][a-z0-9+.\-]*:", link, flags=re.I):
                continue
            rel, _, anchor = unquote(link).partition("#")
            target = (doc.parent / rel) if rel else doc
            where = doc.relative_to(root).as_posix()
            if not target.exists():
                errors.append(f"[docs] {where}: link gay '{link}'")
            elif anchor and target.suffix == ".md" and anchor.lower() not in heading_anchors(target):
                errors.append(f"[docs] {where}: khong co de muc '#{anchor}' trong {target.name}")
    return errors


def check_hygiene() -> list[str]:
    """Artifact hygiene of audit/ (warnings only, never fails the build)."""
    sys.path.insert(0, str(ROOT / "scripts"))
    try:
        import cleanup_workspace

        return cleanup_workspace.check_budget(ROOT)
    except Exception as exc:  # a broken hygiene config must not block validation
        return [f"khong kiem tra duoc ve sinh audit/: {exc}"]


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

    from bundle_skills import BUNDLES, members

    loose = [m.name for b in BUNDLES for m in members(AGENTS_SKILLS_DIR, b)]
    if loose:
        errors.append(f"Skill chua goi vao bundle (chay python scripts/bundle_skills.py): {', '.join(loose)}")

    errors.extend(check_doc_links())
    check_core_imports(errors)
    check_lock_integrity(errors)
    return errors, len(agents_skills)


def main() -> int:
    parser = argparse.ArgumentParser(description="Kiem tra va dong bo cau truc workspace huecuatui.")
    parser.add_argument("--sync", action="store_true", help="Dong bo custom skills tu .agents/skills sang .claude/skills")
    parser.add_argument("--skip-channels", action="store_true", help="Bo qua channel_ctl doctor (blueprints/knowledge/manifest)")
    args = parser.parse_args()

    if args.sync:
        synced = sync_custom_skills()
        print(f"Da dong bo {len(synced)} custom skills sang .claude/skills/: {', '.join(synced)}")

    errors, skill_count = validate_workspace()
    warnings = [] if args.skip_channels else check_channels(errors)
    for warn in warnings:
        print(f"  WARN [doctor] {warn}")
    for warn in check_root_entries():
        print(f"  WARN [root] {warn}")
    for warn in check_hygiene():
        print(f"  WARN [hygiene] {warn}")
    if errors:
        print("Phat hien loi cau truc:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"OK: Workspace huecuatui hop le (Antigravity + Claude Code + {skill_count} skills dong bo; core boundary, locks, channel doctor PASS).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

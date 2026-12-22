"""Workspace hygiene: classify artifacts by rule, quarantine or archive the unreferenced ones, restore, check budgets.

  python scripts/cleanup_workspace.py                          = scan (read-only; writes only the plan file)
  python scripts/cleanup_workspace.py scan   [--scope <id,...>] [--channel <slug>] [--keep-runs N] [--include-tracked] [--json]
  python scripts/cleanup_workspace.py apply  --plan <json> [--mode quarantine|archive_zip] [--scope …] [--channel …]
                                             [--keep-runs N] [--include-tracked] [--dry-run]
  python scripts/cleanup_workspace.py restore --manifest <…/manifest.json>
  python scripts/cleanup_workspace.py check-budget [--scope …] [--channel …] [--strict]
  python scripts/cleanup_workspace.py apply  --purge-quarantine-older-than <days> --confirm

What is scanned comes from config/hygiene_rules.json → targets[]; storage folders come from scripts/studio_paths.py.
blueprints/<bp>/hygiene.override.json and projects/<ch>/hygiene.override.json may add patterns inside the channel's own
folders or make protection stricter; they can never switch a guard off.

Safety:
- never moved: folders pinned with a `.keep` file, `protected` globs, links, files tracked by Git (unless
  --include-tracked), and anything that code, a rule, a skill or a channel file still names (REFERENCED);
- apply re-scans and skips an entry whose content or status changed since the plan; locked files are SKIPPED_LOCKED;
- nothing is deleted, except quarantine folders purged with BOTH --purge-quarantine-older-than and --confirm.
Standard library only.
"""

from __future__ import annotations

import argparse
import datetime as dt
import fnmatch
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from dataclasses import dataclass, field, replace
from functools import lru_cache
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio_paths as sp  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

ROOT = sp.ROOT
RULES_REL = "config/hygiene_rules.json"
OVERRIDE_NAME = "hygiene.override.json"
PIN = ".keep"
CLASSES = ("KEEP_ACTIVE", "ARCHIVE_RUN", "QUARANTINE_CANDIDATE", "MANUAL_REVIEW")
ACTIONS = ("report_only", "archive_zip", "quarantine")  # from most to least conservative
ACTION_OF = {"QUARANTINE_CANDIDATE": "quarantine", "ARCHIVE_RUN": "archive_zip"}
CLASS_OF = {v: k for k, v in ACTION_OF.items()}
MOVABLE = ("ORPHAN", "NOT_CHECKED")
PLAN_VERSION = "2.0"
DATED_DIR = re.compile(r"^(\d{4}-\d{2}-\d{2})(?:_\d+)?$")
MB = 1024 * 1024


def write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.{os.getpid()}.tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def rel(root: Path, p: Path) -> str:
    return p.relative_to(root).as_posix()


def is_link(p: Path) -> bool:
    return p.is_symlink() or (hasattr(p, "is_junction") and p.is_junction())


def is_locked(exc: OSError) -> bool:
    """Windows reports a file opened by another program as WinError 5, 32 or 33."""
    return isinstance(exc, PermissionError) or getattr(exc, "winerror", None) in (5, 32, 33)


def files_of(p: Path) -> list[Path]:
    return [p] if p.is_file() else sorted(f for f in p.rglob("*") if f.is_file())


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        while chunk := f.read(MB):
            h.update(chunk)
    return h.hexdigest()


def digest(p: Path) -> str:
    """File hash, or a hash over (relative path, file hash) for a folder."""
    if p.is_file():
        return sha256(p)
    h = hashlib.sha256()
    for f in files_of(p):
        h.update(f"{f.relative_to(p).as_posix()}\0{sha256(f)}\n".encode())
    return h.hexdigest()


def tracked_files(root: Path) -> set[str]:
    """Paths in the Git index. No repository → empty; a repository that cannot be read → error (never guess 'untracked')."""
    if not (root / ".git").exists():
        return set()
    try:
        out = subprocess.run(["git", "-c", "core.quotepath=off", "ls-files", "-z"], cwd=root, capture_output=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError) as exc:
        raise ValueError(f"không đọc được git ls-files, dừng để không động nhầm file đang track: {exc}") from exc
    return {x for x in out.decode("utf-8", "replace").split("\0") if x}


# ----------------------------------------------------------------------------- rules, targets, overrides


@lru_cache(maxsize=None)
def glob_regex(pattern: str) -> re.Pattern:
    """Workspace-relative glob: `*` and `?` stay inside one path segment, `**/` spans any number of segments."""
    out, i = "", 0
    while i < len(pattern):
        if pattern.startswith("**/", i):
            out, i = out + "(?:[^/]+/)*", i + 3
        elif pattern.startswith("**", i):
            out, i = out + ".*", i + 2
        elif pattern[i] == "*":
            out, i = out + "[^/]*", i + 1
        elif pattern[i] == "?":
            out, i = out + "[^/]", i + 1
        elif pattern[i] == "[" and "]" in pattern[i + 2 :]:
            end = pattern.index("]", i + 2)
            out, i = out + "[" + pattern[i + 1 : end].replace("\\", "") + "]", end + 1
        else:
            out, i = out + re.escape(pattern[i]), i + 1
    return re.compile(out + r"\Z")


def matches(path: str, globs: tuple[str, ...]) -> bool:
    return any(glob_regex(g).match(path) for g in globs)


def covered(path: str, globs: tuple[str, ...]) -> bool:
    """True when the path or one of its parent folders matches."""
    pp = PurePosixPath(path)
    return any(matches(x.as_posix(), globs) for x in (pp, *pp.parents) if x.as_posix() != ".")


def check_glob(g: object, where: str) -> str:
    if not isinstance(g, str) or not g or g.startswith("/") or ":" in g or "\\" in g or ".." in PurePosixPath(g).parts:
        raise ValueError(f"{where}: glob không hợp lệ {g!r} (chỉ nhận đường dẫn tương đối, dấu /, không có ..)")
    return g


@dataclass(frozen=True)
class Target:
    id: str
    root: str
    globs: tuple[str, ...]  # workspace-relative from here on
    exclude: tuple[str, ...]
    action: str
    keep_last_runs: int | None
    max_total_mb: float | None
    require_orphan_check: bool
    max_items: int | None = None
    find_duplicates: bool = False
    class_rules: tuple[dict, ...] = ()
    description: str = ""


@dataclass(frozen=True)
class Rules:
    targets: tuple[Target, ...]
    protected: tuple[str, ...]
    skip_dirs: frozenset[str]
    quarantine_max_mb: float
    reference_scan: dict
    channels: tuple[str, ...]
    per_channel: dict[str, dict[str, Target]] = field(default_factory=dict)  # channel → target id → stricter settings

    def effective(self, t: Target, channel: str | None) -> Target:
        return self.per_channel.get(channel or "", {}).get(t.id, t)


TARGET_KEYS = {"id", "description", "root", "globs", "exclude_globs", "action", "keep_last_runs", "max_total_mb", "max_items", "require_orphan_check", "find_duplicates", "class_rules"}
OVERRIDE_TARGET_KEYS = {"id", "globs", "exclude_globs", "action", "keep_last_runs", "max_total_mb", "require_orphan_check"}


def under(base: str, g: str) -> str:
    return g if base == "." else f"{base}/{g}"


def parse_target(d: dict) -> Target:
    where = f"{RULES_REL} target {d.get('id')!r}"
    if set(d) - TARGET_KEYS:
        raise ValueError(f"{where}: khóa lạ {sorted(set(d) - TARGET_KEYS)}")
    if missing := {"id", "root", "globs", "action", "require_orphan_check"} - set(d):
        raise ValueError(f"{where}: thiếu {sorted(missing)}")
    if d["action"] not in ACTIONS:
        raise ValueError(f"{where}: action phải là {' | '.join(ACTIONS)}")
    root = check_glob(d["root"], where)
    for r in d.get("class_rules", []):
        if r["class"] not in CLASSES:
            raise ValueError(f"{where}: class lạ {r['class']!r}")
    return Target(
        id=d["id"],
        root=root,
        globs=tuple(under(root, check_glob(g, where)) for g in d["globs"]),
        exclude=tuple(under(root, check_glob(g, where)) for g in d.get("exclude_globs", [])),
        action=d["action"],
        keep_last_runs=d.get("keep_last_runs"),
        max_total_mb=d.get("max_total_mb"),
        max_items=d.get("max_items"),
        require_orphan_check=d["require_orphan_check"],
        find_duplicates=d.get("find_duplicates", False),
        class_rules=tuple(d.get("class_rules", [])),
        description=d.get("description", ""),
    )


def channel_roots(root: Path, channel: str) -> tuple[str, ...]:
    return (rel(root, sp.get_projects_dir(root) / channel), f"content/{channel}")


def override_files(root: Path, channel: str) -> list[Path]:
    """blueprint first, then the channel itself."""
    home = sp.get_projects_dir(root) / channel
    out = []
    manifest = home / "channel.manifest.json"
    if manifest.is_file():
        bp = json.loads(manifest.read_text(encoding="utf-8")).get("extendsBlueprint")
        if isinstance(bp, str) and re.fullmatch(r"[a-z0-9][a-z0-9_-]*", bp):
            out.append(root / "blueprints" / bp / OVERRIDE_NAME)
    return [p for p in (*out, home / OVERRIDE_NAME) if p.is_file()]


def merge_override(t: Target, o: dict, where: str, roots: tuple[str, ...]) -> Target:
    """Adds patterns inside the channel's own folders; every other field may only become stricter."""
    if set(o) - OVERRIDE_TARGET_KEYS:
        raise ValueError(f"{where}: khóa không được phép {sorted(set(o) - OVERRIDE_TARGET_KEYS)}")

    def anchored(key: str) -> tuple[str, ...]:
        gs = [check_glob(g, where) for g in o.get(key, [])]
        if key == "globs" and (broad := [g for g in gs if len(re.sub(r"\[[^\]]*\]|[^A-Za-z0-9]", "", PurePosixPath(g).name)) < 2]):
            raise ValueError(f"{where}: glob quá rộng {broad} (đoạn cuối phải có ít nhất 2 chữ hoặc số cố định)")
        return tuple(f"{r}/{g}" for r in roots for g in gs)

    changes: dict = {"globs": t.globs + anchored("globs"), "exclude": t.exclude + anchored("exclude_globs")}
    if "action" in o:
        if o["action"] not in ACTIONS or ACTIONS.index(o["action"]) > ACTIONS.index(t.action):
            raise ValueError(f"{where}: action {o['action']!r} lỏng hơn {t.action!r}")
        changes["action"] = o["action"]
    if "require_orphan_check" in o:
        if o["require_orphan_check"] is not True:
            raise ValueError(f"{where}: không được tắt require_orphan_check")
        changes["require_orphan_check"] = True
    if "keep_last_runs" in o:
        if t.keep_last_runs is None or not isinstance(o["keep_last_runs"], int) or o["keep_last_runs"] < t.keep_last_runs:
            raise ValueError(f"{where}: keep_last_runs phải ≥ {t.keep_last_runs}")
        changes["keep_last_runs"] = o["keep_last_runs"]
    if "max_total_mb" in o:
        if not isinstance(o["max_total_mb"], (int, float)) or (t.max_total_mb is not None and o["max_total_mb"] > t.max_total_mb):
            raise ValueError(f"{where}: max_total_mb phải ≤ {t.max_total_mb}")
        changes["max_total_mb"] = o["max_total_mb"]
    return replace(t, **changes)


def load_rules(root: Path) -> Rules:
    data = json.loads((root / RULES_REL).read_text(encoding="utf-8"))
    if data.get("schemaVersion") != "2.0":
        raise ValueError(f"{RULES_REL}: cần schemaVersion 2.0")
    targets = [parse_target(d) for d in data["targets"]]
    if len({t.id for t in targets}) != len(targets):
        raise ValueError(f"{RULES_REL}: trùng target id")
    protected = [check_glob(g, RULES_REL) for g in data["protected"]]
    projects = sp.get_projects_dir(root)
    channels = tuple(sorted(p.name for p in projects.iterdir() if p.is_dir() and sp.valid_channel(p.name))) if projects.is_dir() else ()
    per_channel: dict[str, dict[str, Target]] = {}
    for ch in channels:
        own, roots = {t.id: t for t in targets}, channel_roots(root, ch)
        for f in (files := override_files(root, ch)):
            o, where = json.loads(f.read_text(encoding="utf-8")), rel(root, f)
            if set(o) - {"schemaVersion", "description", "protected", "targets"}:
                raise ValueError(f"{where}: khóa không được phép {sorted(set(o) - {'schemaVersion', 'description', 'protected', 'targets'})}")
            protected += [f"{r}/{check_glob(g, where)}" for r in roots for g in o.get("protected", [])]
            for d in o.get("targets", []):
                if d.get("id") not in own:
                    raise ValueError(f"{where}: target {d.get('id')!r} không có trong {RULES_REL}")
                own[d["id"]] = merge_override(own[d["id"]], d, f"{where} target {d['id']!r}", roots)
        if files:
            per_channel[ch] = own
    return Rules(
        targets=tuple(targets),
        protected=tuple(protected),
        skip_dirs=frozenset({".git", *data["skip_dirs"]}),
        quarantine_max_mb=data["quarantine_max_mb"],
        reference_scan=data["reference_scan"],
        channels=channels,
        per_channel=per_channel,
    )


def storage_dirs(root: Path) -> tuple[Path, Path]:
    return sp.get_quarantine_dir(root), sp.get_archive_dir(root)


def channel_of(root: Path, path: str, rules: Rules) -> str | None:
    runs = rel(root, sp.get_runs_dir(root)) + "/"
    if path.startswith(runs):
        m = sp.RUN_NAME.match(path[len(runs) :].split("/")[0])
        named = [c for c in rules.channels if m and m.group(2).startswith(c + "_")]
        return max(named, key=len) if named else None
    return next((c for c in rules.channels for r in channel_roots(root, c) if path == r or path.startswith(r + "/")), None)


# ----------------------------------------------------------------------------- references

PLACEHOLDER = re.compile(r"\$\{[^}\n]*\}|\{[^{}\n]*\}|<[^<>\s]{1,30}>|\*")
TEMPLATE_TOKEN = re.compile(r"(?:[\w.\-]|\$\{[^}\n]*\}|\{[^{}\n]*\}|<[^<>\s]{1,30}>|\*)+\.(?:json|jsonl|png|jpg|md|log|txt|srt|mp4)\b")


def template_regex(token: str) -> re.Pattern | None:
    """`dom_geometry_${EP}.json` → regex; None when there is no placeholder or too little literal text to be specific."""
    if not PLACEHOLDER.search(token):
        return None
    literals = PLACEHOLDER.split(token)
    stem = "".join(literals).rsplit(".", 1)[0]
    if len(re.sub(r"[^A-Za-z]", "", stem)) < 6:
        return None
    return re.compile(r"[\w.\-]+".join(re.escape(x) for x in literals) + r"\Z")


def reference_files(root: Path, cfg: dict) -> tuple[list[Path], list[str]]:
    exts, skip_dirs = set(cfg["extensions"]), set(cfg["exclude_dirs"])
    excluded = [PurePosixPath(p) for p in cfg["exclude_paths"]]
    out: list[Path] = []
    too_big: list[str] = []
    for name in cfg["roots"]:
        base = root / name
        if base.is_file():
            out.append(base)
            continue
        for d, dirs, names in os.walk(base):
            dirs[:] = sorted(x for x in dirs if x not in skip_dirs)
            for n in sorted(names):
                p = Path(d) / n
                r = PurePosixPath(rel(root, p))
                if p.suffix.lower() not in exts or any(r == e or e in r.parents for e in excluded):
                    continue
                if p.stat().st_size > cfg["max_file_mb"] * MB:
                    too_big.append(str(r))
                else:
                    out.append(p)
    return out, too_big


def find_references(root: Path, entries: dict[str, bool], sources: list[Path]) -> dict[str, list[dict]]:
    """entries: {workspace path: is_dir}. Files match by exact name or by a templated name; folders by "<parent>/<name>" forms."""
    refs: dict[str, list[dict]] = {p: [] for p in entries}
    by_name: dict[str, list[str]] = {}
    dir_res: dict[str, re.Pattern] = {}
    for path, is_dir in entries.items():
        pp = PurePosixPath(path)
        if is_dir:
            parent = re.escape(pp.parent.name) + r"""["'`]?\)?\s*[/\\,]+\s*["'`]?""" if pp.parent.name else r"""(?<![\w.\-/])"""
            dir_res[path] = re.compile(parent + re.escape(pp.name) + r"(?![\w\-])")
        else:
            by_name.setdefault(pp.name, []).append(path)
    if not refs:
        return refs
    exact = re.compile(r"(?<![\w.\-])(" + "|".join(re.escape(n) for n in sorted(by_name, key=len, reverse=True)) + r")(?![\w\-])") if by_name else None
    for src in sources:
        text, src_rel = src.read_text(encoding="utf-8", errors="ignore"), rel(root, src)
        found: dict[tuple[str, str], int] = {}
        if exact:
            for m in exact.finditer(text):
                found.setdefault((m.group(1), "name"), m.start())
            for m in TEMPLATE_TOKEN.finditer(text):
                rx = template_regex(m.group(0))
                if rx:
                    for n in by_name:
                        if rx.match(n):
                            found.setdefault((n, "pattern"), m.start())
        hits = [(p, kind, pos) for (n, kind), pos in found.items() for p in by_name[n]]
        hits += [(p, "name", m.start()) for p, rx in dir_res.items() if (m := rx.search(text))]
        for p, kind, pos in hits:
            if src_rel != p and not src_rel.startswith(p + "/"):  # an entry does not keep itself alive
                refs[p].append({"file": src_rel, "line": text.count("\n", 0, pos) + 1, "kind": kind})
    return refs


# ----------------------------------------------------------------------------- scan


@dataclass
class Entry:
    path: str
    target: Target  # with the channel's stricter settings already applied
    channel: str | None
    is_dir: bool
    files: list[Path]
    size: int
    mtime: float
    locked: str | None = None


def collect(root: Path, rules: Rules) -> list[Entry]:
    """One walk. The first target that matches claims the entry; a claimed folder is not searched further."""
    managed = set(storage_dirs(root))
    out: list[Entry] = []

    def claim(p: Path) -> bool:
        path = rel(root, p)
        channel = channel_of(root, path, rules)
        for base in rules.targets:
            t = rules.effective(base, channel)
            if matches(path, t.globs) and not covered(path, t.exclude):
                e = Entry(path, t, channel, p.is_dir(), [], 0, 0.0)
                try:
                    e.files = [] if is_link(p) else files_of(p)
                    stats = [f.stat() for f in e.files]
                    e.size, e.mtime = sum(s.st_size for s in stats), max((s.st_mtime for s in stats), default=p.lstat().st_mtime)
                except OSError as exc:
                    e.locked = str(exc)
                out.append(e)
                return True
        return False

    for d, dirs, names in os.walk(root):
        here = Path(d)
        keep = []
        for x in sorted(dirs, key=str.lower):
            p = here / x
            if x in rules.skip_dirs or p in managed or claim(p) or is_link(p):
                continue
            keep.append(x)
        dirs[:] = keep
        for n in sorted(names, key=str.lower):
            if n != PIN:
                claim(here / n)
    order = {t.id: i for i, t in enumerate(rules.targets)}
    return sorted(out, key=lambda e: (order[e.target.id], e.path.lower()))


def select(entries: list[Entry], scopes: list[str] | None, channel: str | None) -> list[Entry]:
    return [e for e in entries if (not scopes or e.target.id in scopes) and (channel is None or e.channel == channel)]


def check_filter(rules: Rules, scopes: list[str] | None, channel: str | None) -> None:
    if bad := set(scopes or []) - {t.id for t in rules.targets}:
        raise ValueError(f"scope không có: {', '.join(sorted(bad))}. Đang có: {', '.join(t.id for t in rules.targets)}")
    if channel is not None and channel not in rules.channels:
        raise ValueError(f"không có kênh {channel!r}. Đang có: {', '.join(rules.channels)}")


def recent_runs(entries: list[Entry], keep_runs: int | None) -> dict[str, int]:
    """Paths kept by keep_last_runs (newest N per target and channel) → N."""
    groups: dict[tuple[str, str | None], list[Entry]] = {}
    for e in entries:
        if e.target.keep_last_runs is not None and sp.RUN_NAME.match(PurePosixPath(e.path).name):
            groups.setdefault((e.target.id, e.channel), []).append(e)
    kept: dict[str, int] = {}
    for group in groups.values():
        own = group[0].target.keep_last_runs or 0
        n = own if keep_runs is None else max(0, keep_runs)
        group.sort(key=lambda e: (PurePosixPath(e.path).name[:10], e.mtime), reverse=True)
        kept |= {e.path: n for e in group[:n]}
    return kept


def classify(e: Entry, kept: dict[str, int]) -> tuple[str, str]:
    t, name = e.target, PurePosixPath(e.path).name
    if e.path in kept:
        return "KEEP_ACTIVE", f"trong {kept[e.path]} lượt chạy gần nhất"
    if t.keep_last_runs is not None:
        return ("MANUAL_REVIEW", "tên không theo <YYYY-MM-DD>_<kênh|global>_<task>") if not sp.RUN_NAME.match(name) else (CLASS_OF.get(t.action, "MANUAL_REVIEW"), "cũ hơn số lượt chạy cần giữ")
    if t.class_rules:
        rule = next((r for r in t.class_rules if fnmatch.fnmatchcase(name, r["match"])), None)
        return (rule["class"], rule["reason"]) if rule else ("MANUAL_REVIEW", f"chưa có quy tắc trong {RULES_REL}")
    return CLASS_OF.get(t.action, "MANUAL_REVIEW"), t.description


def pinned_by(root: Path, e: Entry) -> str | None:
    """A `.keep` file in the entry, below it, or in any parent folder."""
    inside = next((f for f in e.files if f.name == PIN), None)
    above = next((p / PIN for p in (root / e.path).parents if p.is_relative_to(root) and (p / PIN).is_file()), None)
    hit = inside or above
    return rel(root, hit) if hit else None


def scan(root: Path, rules: Rules | None = None, *, scopes: list[str] | None = None, channel: str | None = None, keep_runs: int | None = None, include_tracked: bool = False, duplicates: bool = True) -> dict:
    rules = rules or load_rules(root)
    check_filter(rules, scopes, channel)
    everything = collect(root, rules)
    kept = recent_runs(everything, keep_runs)
    entries = select(everything, scopes, channel)
    tracked = tracked_files(root)
    sources, too_big = reference_files(root, rules.reference_scan)
    refs = find_references(root, {e.path: e.is_dir for e in entries if e.target.require_orphan_check}, sources)
    flat_docs = [root / e.path for e in entries if e.target.class_rules and e.path.endswith(".md")]
    doc_refs = find_references(root, {e.path: e.is_dir for e in entries if e.target.class_rules}, flat_docs)

    items = []
    for e in entries:
        cls, reason = classify(e, kept)
        wanted = "none" if e.target.action == "report_only" else ACTION_OF.get(cls, "none")
        n_tracked = sum(rel(root, f) in tracked for f in e.files)
        pin = pinned_by(root, e)
        status = "ORPHAN" if e.target.require_orphan_check else "NOT_CHECKED"
        if is_link(root / e.path):
            cls, reason, wanted = "MANUAL_REVIEW", "là liên kết (symlink/junction), không xử lý tự động", "none"
        elif pin:
            status, reason = "PINNED", f"ghim bằng {pin}"
        elif covered(e.path, rules.protected) or any(covered(rel(root, f), rules.protected) for f in e.files):
            status = "PROTECTED"
        elif refs.get(e.path):
            status = "REFERENCED"
        elif n_tracked and not include_tracked:
            status = "GIT_TRACKED"
        action, sha = (wanted if status in MOVABLE else "none"), None
        if e.locked:
            action, status, reason = "none", "SKIPPED_LOCKED", e.locked
        elif action != "none":
            try:
                sha = digest(root / e.path)
            except OSError as exc:
                action, status, reason = "none", "SKIPPED_LOCKED", str(exc)
        items.append(
            {
                "path": e.path,
                "scope": e.target.id,
                "channel": e.channel,
                "type": "dir" if e.is_dir else "file",
                "class": cls,
                "status": status,
                "action": action,
                "rule_action": wanted,
                "reason": reason,
                "size": e.size,
                "files": len(e.files),
                "git_tracked": n_tracked > 0,
                "tracked_files": n_tracked,
                "mtime": dt.datetime.fromtimestamp(e.mtime).isoformat(timespec="seconds"),
                "sha256": sha,
                "references": refs.get(e.path, []),
                "docReferences": doc_refs.get(e.path, []),
            }
        )
    return {
        "schemaVersion": PLAN_VERSION,
        "createdAt": dt.datetime.now().isoformat(timespec="seconds"),
        "scopes": scopes or [t.id for t in rules.targets],
        "channel": channel,
        "keep_runs": keep_runs,
        "include_tracked": include_tracked,
        "items": items,
        "duplicates": duplicate_groups(root, [e for e in entries if e.target.find_duplicates]) if duplicates else [],
        "scannedFiles": len(sources),
        "skippedLargeFiles": too_big,
    }


def duplicate_groups(root: Path, entries: list[Entry]) -> list[dict]:
    by_size: dict[int, list[Path]] = {}
    for e in entries:
        for f in e.files:
            by_size.setdefault(f.stat().st_size, []).append(f)
    groups: dict[str, list[Path]] = {}
    for size, fs in by_size.items():
        if size and len(fs) > 1:
            for f in fs:
                try:
                    groups.setdefault(sha256(f), []).append(f)
                except OSError:
                    continue  # locked: cannot be compared now
    out = [{"sha256": h, "size": fs[0].stat().st_size, "paths": [rel(root, f) for f in fs]} for h, fs in groups.items() if len(fs) > 1]
    return sorted(out, key=lambda g: -g["size"] * (len(g["paths"]) - 1))


def fmt_size(n: float) -> str:
    return f"{n / MB:.1f} MB" if n >= MB else f"{n / 1024:.0f} KB"


def print_plan(plan: dict) -> None:
    for scope in plan["scopes"]:
        rows = [i for i in plan["items"] if i["scope"] == scope]
        print(f"\n== {scope} ({len(rows)} mục, {fmt_size(sum(i['size'] for i in rows))})")
        for i in sorted(rows, key=lambda i: CLASSES.index(i["class"])):
            mark = f"→ {i['action']}" if i["action"] != "none" else "giữ nguyên"
            if i["status"] == "GIT_TRACKED" and i["rule_action"] != "none":
                mark = f"giữ ({i['rule_action']} cần --include-tracked)"
            by = ", ".join(sorted({f"{r['file']}:{r['line']}" for r in i["references"] if not r["file"].startswith(".claude/skills/")})[:2])
            print(f"  {i['path']:46s} {fmt_size(i['size']):>9s}  {i['class']:20s} {i['status']:14s} {mark}  {i['reason']}{f'  [{by}]' if by else ''}")
    print()
    for action in ("quarantine", "archive_zip"):
        rows = [i for i in plan["items"] if i["action"] == action]
        held = [i for i in plan["items"] if i["rule_action"] == action and i["status"] == "GIT_TRACKED"]
        print(f"Có thể {action}: {len(rows)} mục, {fmt_size(sum(i['size'] for i in rows))}; đang giữ vì git_tracked: {len(held)} mục, {fmt_size(sum(i['size'] for i in held))}")
    dup = plan["duplicates"]
    if dup:
        print(f"Nhóm file trùng SHA-256: {len(dup)} (thừa {fmt_size(sum(g['size'] * (len(g['paths']) - 1) for g in dup))})")
        for g in dup[:5]:
            print(f"  {fmt_size(g['size']):>9s} × {len(g['paths'])}: {' = '.join(g['paths'][:3])}")
    if plan["skippedLargeFiles"]:
        print(f"CHƯA quét tham chiếu vì quá lớn: {', '.join(plan['skippedLargeFiles'])}")


# ----------------------------------------------------------------------------- apply / restore / purge


def safe_target(root: Path, rules: Rules, path: str) -> Path:
    """Plan and manifest paths are data: accept only plain workspace paths outside .git, protected and storage folders."""
    pp = PurePosixPath(path)
    storage = [PurePosixPath(rel(root, d)) for d in storage_dirs(root)]
    if (
        path in ("", ".")
        or pp.is_absolute()
        or ":" in path
        or "\\" in path
        or ".." in pp.parts
        or rules.skip_dirs & set(pp.parts)
        or any(m == pp or m in pp.parents or pp in m.parents for m in storage)
        or covered(path, rules.protected)
    ):
        raise ValueError(f"đường dẫn không hợp lệ trong plan/manifest: {path}")
    return root / pp


def new_store(base: Path) -> Path:
    today = dt.date.today().isoformat()
    n = 1
    while (base / (today if n == 1 else f"{today}_{n}")).exists():
        n += 1
    return base / (today if n == 1 else f"{today}_{n}")


def zip_entry(src: Path, arc_root: str, dst: Path) -> None:
    """ZIP a file or folder under its workspace path, then read every member back and compare SHA-256."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    fs = files_of(src)
    arc = {f: arc_root if src.is_file() else f"{arc_root}/{f.relative_to(src).as_posix()}" for f in fs}
    try:
        with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as z:
            for f in fs:
                z.write(f, arc[f])
        with zipfile.ZipFile(dst) as z:
            for f in fs:
                h = hashlib.sha256()
                with z.open(arc[f]) as m:
                    while chunk := m.read(MB):
                        h.update(chunk)
                if h.hexdigest() != sha256(f):
                    raise OSError(f"ZIP không khớp bản gốc: {arc[f]}")
    except OSError:
        dst.unlink(missing_ok=True)  # only the ZIP written just now
        raise


def apply_plan(root: Path, plan: dict, mode: str = "quarantine", *, scopes: list[str] | None = None, channel: str | None = None, keep_runs: int | None = None, include_tracked: bool = False, dry_run: bool = False) -> tuple[Path | None, list[dict], list[str]]:
    """Returns (manifest path, moved entries, skipped reasons).

    archive_zip writes a verified ZIP to the archive folder and moves the original to quarantine, so nothing is deleted.
    """
    if plan.get("schemaVersion") != PLAN_VERSION:
        raise ValueError(f"plan schemaVersion {plan.get('schemaVersion')!r} không được hỗ trợ; chạy scan lại")
    rules = load_rules(root)
    check_filter(rules, scopes, channel)
    now_items = scan(root, rules, keep_runs=plan["keep_runs"] if keep_runs is None else keep_runs, include_tracked=include_tracked, duplicates=False)["items"]
    fresh = {i["path"]: i for i in now_items}
    wanted = {i["path"]: i for i in plan["items"] if i["action"] == mode}
    if keep_runs is not None:  # explicit retention overrides the number stored in the plan
        by_runs = {t.id for t in rules.targets if t.keep_last_runs is not None and t.id in plan["scopes"]}
        wanted = {p: i for p, i in wanted.items() if i["scope"] not in by_runs}
        wanted |= {p: i for p, i in fresh.items() if i["scope"] in by_runs and i["action"] == mode and plan["channel"] in (None, i["channel"])}
    todo, skipped = [], []
    for path, item in wanted.items():
        safe_target(root, rules, path)
        now = fresh.get(path)
        if now is None:
            skipped.append(f"{path}: không còn tồn tại hoặc không thuộc target nào")
        elif (scopes and now["scope"] not in scopes) or (channel is not None and now["channel"] != channel):
            continue
        elif now["status"] == "REFERENCED":
            skipped.append(f"{path}: REFERENCED bởi {now['references'][0]['file']}")
        elif now["status"] == "GIT_TRACKED":
            skipped.append(f"{path}: GIT_TRACKED, cần --include-tracked")
        elif now["status"] not in MOVABLE:
            skipped.append(f"{path}: {now['status']} ({now['reason']})")
        elif now["action"] != mode:
            skipped.append(f"{path}: phân loại hiện tại là {now['class']}")
        elif now["sha256"] != item["sha256"]:
            skipped.append(f"{path}: nội dung đã đổi từ lúc lập plan — chạy scan lại")
        else:
            todo.append(now)
    if dry_run or not todo:
        return None, todo, skipped

    quarantine, archive = storage_dirs(root)
    store = new_store(quarantine)
    manifest_path = store / "manifest.json"
    manifest = {
        "schemaVersion": PLAN_VERSION,
        "createdAt": dt.datetime.now().isoformat(timespec="seconds"),
        "mode": mode,
        "restoreCommand": f"python scripts/cleanup_workspace.py restore --manifest {rel(root, manifest_path)}",
        "entries": [
            {"from": i["path"], "to": f"{rel(root, store)}/{i['path']}", "scope": i["scope"], "type": i["type"], "size": i["size"], "files": i["files"], "sha256": i["sha256"], "tracked_files": i["tracked_files"], "reason": i["reason"], "docReferences": [r["file"] for r in i["docReferences"]], "state": "pending"}
            for i in todo
        ],
    }
    zips = new_store(archive) if mode == "archive_zip" else None
    zip_manifest = {**{k: manifest[k] for k in ("schemaVersion", "createdAt", "mode")}, "restoreCommand": f"python scripts/cleanup_workspace.py restore --manifest {rel(root, zips / 'manifest.json')}", "entries": []} if zips else None
    write_json(manifest_path, manifest)  # written first: an interrupted run can still be restored
    moved = []
    for e in manifest["entries"]:
        src, dst = root / e["from"], root / e["to"]
        dst.parent.mkdir(parents=True, exist_ok=True)
        try:
            os.rename(src, dst)
            e["state"] = "moved"
            if zips:
                z = zips / (e["from"].replace("/", "__") + ".zip")
                try:
                    zip_entry(dst, e["from"], z)
                except OSError:
                    os.rename(dst, src)
                    raise
                e["archivedIn"] = rel(root, z)
                zip_manifest["entries"].append({**{k: e[k] for k in ("from", "type", "size", "files", "sha256", "reason")}, "zip": z.name, "state": "archived"})
                write_json(zips / "manifest.json", zip_manifest)
            moved.append(e)
        except OSError as exc:
            e["state"] = "SKIPPED_LOCKED" if is_locked(exc) else "failed"
            skipped.append(f"{e['from']}: {'SKIPPED_LOCKED, đang bị chương trình khác giữ' if is_locked(exc) else 'không di chuyển được'} ({exc})")
        write_json(manifest_path, manifest)
    return manifest_path, moved, skipped


def unzip_entry(archive: Path, e: dict, into: Path) -> Path:
    with zipfile.ZipFile(archive) as z:
        names = z.namelist()
        if any(".." in PurePosixPath(n).parts or not (n == e["from"] or n.startswith(e["from"] + "/")) for n in names):
            raise ValueError(f"{archive.name}: có đường dẫn lạ trong ZIP")
        z.extractall(into)
    return into / e["from"]


def restore(root: Path, manifest_path: Path) -> tuple[list[str], list[str]]:
    """Puts entries back from quarantine, or out of the ZIPs for a manifest in the archive folder."""
    rules = load_rules(root)
    store = manifest_path.resolve().parent
    quarantine, archive = (d.resolve() for d in storage_dirs(root))
    if store.parent not in (quarantine, archive) or not DATED_DIR.match(store.name):
        raise ValueError(f"manifest phải nằm trong {rel(root, storage_dirs(root)[0])}/<ngày>/ hoặc {rel(root, storage_dirs(root)[1])}/<ngày>/")
    from_zip = store.parent == archive
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    done, problems = [], []
    for e in manifest["entries"]:
        if e["state"] == "restored":
            continue
        dst = safe_target(root, rules, e["from"])
        src = store / (PurePosixPath(e["zip"]).name if from_zip else e["from"])
        if not src.exists():
            if e["state"] in ("moved", "archived"):
                problems.append(f"{e['from']}: không thấy bản lưu {src.name}")
            continue
        if dst.exists():
            problems.append(f"{e['from']}: chỗ cũ đã có file khác, không ghi đè")
            continue
        tmp = Path(tempfile.mkdtemp(prefix=".restore_", dir=store)) if from_zip else None
        try:
            if tmp:
                src = unzip_entry(src, e, tmp)
            if digest(src) != e["sha256"]:
                problems.append(f"{e['from']}: bản lưu đã bị sửa (SHA-256 khác manifest)")
                continue
            dst.parent.mkdir(parents=True, exist_ok=True)
            os.rename(src, dst)
        except OSError as exc:
            problems.append(f"{e['from']}: {'SKIPPED_LOCKED' if is_locked(exc) else 'không khôi phục được'} ({exc})")
            continue
        finally:
            if tmp:
                shutil.rmtree(tmp, ignore_errors=True)  # only the copy extracted just now
        e["state"] = "restored"
        done.append(e["from"])
        write_json(manifest_path, manifest)
    for d in sorted((p for p in store.rglob("*") if p.is_dir()), key=lambda p: -len(p.parts)):
        if not any(d.iterdir()):
            d.rmdir()
    return done, problems


def purgeable(root: Path, days: int) -> list[Path]:
    """Dated quarantine folders created by this tool, at least `days` full days old."""
    base = sp.get_quarantine_dir(root)
    out = []
    for p in sorted(base.iterdir()) if base.is_dir() else []:
        m = DATED_DIR.match(p.name)
        if m and p.is_dir() and not is_link(p) and (p / "manifest.json").is_file() and (dt.date.today() - dt.date.fromisoformat(m.group(1))).days >= days:
            out.append(p)
    return out


# ----------------------------------------------------------------------------- budget


def check_budget(root: Path = ROOT, scopes: list[str] | None = None, channel: str | None = None) -> list[str]:
    """Fast checks (no hashing, no reference scan). Returns warnings; used by validate_workspace.py."""
    rules = load_rules(root)
    check_filter(rules, scopes, channel)
    entries = select(collect(root, rules), scopes, channel)
    warns = []
    runs = rel(root, sp.get_runs_dir(root))
    for t in rules.targets:
        mine = [e for e in entries if e.target.id == t.id]
        if t.class_rules:
            loose = [(e, *classify(e, {})) for e in mine if not e.is_dir]
            unknown = [PurePosixPath(e.path).name for e, _, why in loose if why.startswith("chưa có quy tắc")]
            old = sum(cls != "KEEP_ACTIVE" for _, cls, _ in loose) - len(unknown)
            if unknown:
                warns.append(f"{t.id}: file rời mới ở {t.root}/ (chuyển vào {runs}/, xem scripts/studio_paths.py): {', '.join(unknown[:8])}{' …' if len(unknown) > 8 else ''}")
            if old:
                warns.append(f"{t.id}: {old} file cũ còn nằm phẳng ở {t.root}/ (xem: pnpm clean:scan)")
        if t.keep_last_runs is not None:
            bad = [PurePosixPath(e.path).name for e in mine if not sp.RUN_NAME.match(PurePosixPath(e.path).name)]
            if bad:
                warns.append(f"{t.id}: tên không theo <YYYY-MM-DD>_<kênh|global>_<task>: {', '.join(bad[:5])}")
        if t.max_items is not None and len(mine) > t.max_items:
            warns.append(f"{t.id}: {len(mine)} mục (cho phép {t.max_items}): {', '.join(e.path for e in mine[:8])}")
        for ch in (None, *rules.per_channel):
            limit = rules.effective(t, ch).max_total_mb
            size = sum(e.size for e in mine if ch is None or e.channel == ch)
            if limit is not None and size > limit * MB:
                warns.append(f"{t.id}{f' ({ch})' if ch else ''}: {fmt_size(size)} vượt ngưỡng {limit} MB")
    if not scopes and channel is None:
        q = sp.get_quarantine_dir(root)
        size = sum(f.stat().st_size for f in files_of(q)) if q.is_dir() else 0
        if size > rules.quarantine_max_mb * MB:
            warns.append(f"{rel(root, q)}/ {fmt_size(size)} vượt ngưỡng {rules.quarantine_max_mb} MB")
    return warns


# ----------------------------------------------------------------------------- CLI


def cmd_scan(a) -> int:
    plan = scan(ROOT, scopes=a.scope, channel=a.channel, keep_runs=a.keep_runs, include_tracked=a.include_tracked)
    out = Path(a.out).resolve() if a.out else sp.get_reports_dir(ROOT) / "cleanup_plan_latest.json"
    write_json(out, plan)
    if a.json:
        print(json.dumps(plan, ensure_ascii=False, indent=2))
    else:
        print_plan(plan)
        print(f"\nPlan: {rel(ROOT, out) if out.is_relative_to(ROOT) else out} (chưa di chuyển gì)")
    return 0


def cmd_purge(a) -> int:
    if a.plan or a.keep_runs is not None or a.scope or a.channel:
        print("Chạy purge riêng, không kèm --plan/--keep-runs/--scope/--channel.", file=sys.stderr)
        return 2
    if a.purge_quarantine_older_than < 0:
        print("--purge-quarantine-older-than phải ≥ 0", file=sys.stderr)
        return 2
    dirs = purgeable(ROOT, a.purge_quarantine_older_than)
    failed = 0
    for d in dirs:
        print(f"{'XÓA VĨNH VIỄN' if a.confirm else 'sẽ xóa'} {rel(ROOT, d)} ({fmt_size(sum(f.stat().st_size for f in files_of(d)))})")
        if a.confirm:
            try:
                shutil.rmtree(d)
            except OSError as exc:
                failed += 1
                print(f"  {'SKIPPED_LOCKED' if is_locked(exc) else 'LỖI'}: chưa xóa hết ({exc})")
    if not dirs:
        print("Không có thư mục cách ly nào đủ cũ.")
    elif not a.confirm:
        print("Chưa xóa gì: cần thêm --confirm.")
    return 1 if failed else 0


def cmd_apply(a) -> int:
    if a.purge_quarantine_older_than is not None:
        return cmd_purge(a)
    if a.confirm:
        print("--confirm chỉ đi cùng --purge-quarantine-older-than", file=sys.stderr)
        return 2
    if not a.plan:
        print("Thiếu --plan (chạy scan trước)", file=sys.stderr)
        return 2
    plan = json.loads(Path(a.plan).read_text(encoding="utf-8"))
    manifest, moved, skipped = apply_plan(ROOT, plan, a.mode, scopes=a.scope, channel=a.channel, keep_runs=a.keep_runs, include_tracked=a.include_tracked, dry_run=a.dry_run)
    for e in moved:
        where = f" → {e['archivedIn']}" if e.get("archivedIn") else ""
        print(f"{'sẽ chuyển' if a.dry_run else 'đã chuyển'} {e.get('from') or e['path']} ({fmt_size(e['size'])}){where}")
    for s in skipped:
        print(f"bỏ qua {s}")
    print(f"{len(moved)} mục, {fmt_size(sum(e['size'] for e in moved))}; bỏ qua {len(skipped)}")
    if manifest:
        print(f"Khôi phục: python scripts/cleanup_workspace.py restore --manifest {rel(ROOT, manifest)}")
    return 1 if any("không di chuyển được" in s for s in skipped) else 0


def cmd_restore(a) -> int:
    done, problems = restore(ROOT, Path(a.manifest))
    print(f"Đã khôi phục {len(done)} mục")
    for p in problems:
        print(f"  LỖI {p}")
    return 1 if problems else 0


def cmd_budget(a) -> int:
    warns = check_budget(ROOT, a.scope, a.channel)
    for w in warns:
        print(f"WARN [hygiene] {w}")
    if not warns:
        print("OK: trong ngưỡng vệ sinh")
    return 1 if warns and a.strict else 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd")
    filters = argparse.ArgumentParser(add_help=False)
    filters.add_argument("--scope", type=lambda s: [x for x in s.split(",") if x], default=None, metavar="ID,…", help="chỉ các target id này")
    filters.add_argument("--channel", default=None, help="chỉ mục của một kênh (projects/, content/, audit/runs/)")
    moving = argparse.ArgumentParser(add_help=False)
    moving.add_argument("--keep-runs", type=int, default=None, metavar="N", help="thay keep_last_runs trong cấu hình")
    moving.add_argument("--include-tracked", action="store_true", help="cho phép chuyển cả file đang được Git track")
    p = sub.add_parser("scan", parents=[filters, moving], help="phân loại, tìm tham chiếu, ghi plan (không di chuyển gì)")
    p.add_argument("--dry-run", action="store_true", help="mặc định; scan không bao giờ di chuyển file")
    p.add_argument("--json", action="store_true")
    p.add_argument("--out", default=None)
    p.set_defaults(fn=cmd_scan)
    p = sub.add_parser("apply", parents=[filters, moving], help="di chuyển đúng các mục trong plan")
    p.add_argument("--plan")
    p.add_argument("--mode", choices=("quarantine", "archive_zip"), default="quarantine")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--purge-quarantine-older-than", type=int, default=None, metavar="DAYS")
    p.add_argument("--confirm", action="store_true")
    p.set_defaults(fn=cmd_apply)
    p = sub.add_parser("restore", help="đưa file về chỗ cũ theo manifest")
    p.add_argument("--manifest", required=True)
    p.set_defaults(fn=cmd_restore)
    p = sub.add_parser("check-budget", parents=[filters], help="kiểm tra ngưỡng vệ sinh (WARN)")
    p.add_argument("--strict", action="store_true", help="exit 1 khi có cảnh báo")
    p.set_defaults(fn=cmd_budget)
    a = ap.parse_args(argv or sys.argv[1:] or ["scan"])
    try:
        return a.fn(a)
    except (ValueError, OSError, json.JSONDecodeError) as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())

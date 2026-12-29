"""channel_ctl — Blueprints + Knowledge + Channel Manifest (link / extend / fork) + path-scoped context.

Mỗi kênh có `channel.manifest.json` khai báo 7 part (coreSkills, categorySkills, visualTheme, packs, voice,
audioPalette, qaRules) và danh sách kho tri thức mount (`knowledge[]`, access ro|rw). Mỗi part chọn độc lập:

  link    đọc thẳng nguồn (blueprint:<id> hoặc channel:<id>); nguồn đổi → kênh đổi theo khi sync
  extend  nguồn + override của kênh (channel/overrides/<part>.json; list hỗ trợ $append/$remove/$replace)
  fork    chép payload (+ file framework được tham chiếu) về channel/forks/, tách khỏi nguồn

`origin.lock.json` lưu sha256 nguồn/override/fork/knowledge để `diff` và `sync` phát hiện thay đổi. File này tách
hoàn toàn khỏi `skills-lock.json` (do `npx skills` quản lý); không bao giờ sao chép thư mục skill.

Lệnh:
  python scripts/channel_ctl.py new   --id <slug> --blueprint <bp> [--knowledge kb[:ro|rw],...] [--category <cat>]
  python scripts/channel_ctl.py clone --from <src> --to <dst> --parts part:mode[@source],... [--knowledge ...]
  python scripts/channel_ctl.py adopt --id <slug> --blueprint <bp> [--archived] ...   # gắn manifest cho kênh có sẵn
  python scripts/channel_ctl.py sync  --channel <slug> [--accept-ro] [--force]
  python scripts/channel_ctl.py diff  --channel <slug>
  python scripts/channel_ctl.py load-context --channel <slug> --task <research|script|visual|audio|qa|3d> [--json]
  python scripts/channel_ctl.py doctor [--json]
  python scripts/channel_ctl.py list  [--json]
  python scripts/channel_ctl.py remove --channel <slug> --yes          # chỉ kênh status=draft
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path
from typing import Any, Iterable

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")

BLUEPRINTS_DIR = ROOT / "blueprints"
KNOWLEDGE_DIR = ROOT / "knowledge"
PROJECTS_DIR = ROOT / "projects"
ARCHIVED_DIR = ROOT / "channels" / "_archived"
CONTENT_DIR = ROOT / "content"
REGISTRY_PATH = BLUEPRINTS_DIR / "_shared" / "context-registry.json"
CATEGORIES_PATH = ROOT / "config" / "categories.json"
AGENTS_SKILLS_DIR = ROOT / ".agents" / "skills"
SKILLS_LOCK_PATH = ROOT / "skills-lock.json"
RULES_DIR = ROOT / ".claude" / "rules"

MANIFEST_NAME = "channel.manifest.json"
LOCK_NAME = "origin.lock.json"
RESOLVED_REL = "channel/resolved.json"
PART_NAMES = ("coreSkills", "categorySkills", "visualTheme", "packs", "voice", "audioPalette", "qaRules")
PART_MODES = ("link", "extend", "fork")
TASKS = ("research", "script", "visual", "audio", "qa", "3d")
CONTENT_STAGES = ("01_inbox", "02_research", "03_scripts", "04_ready")
SLUG_RE = re.compile(r"^[a-z0-9_-]+$")
SOURCE_RE = re.compile(r"^(blueprint|channel):([a-z0-9_-]+)$")
FILE_REF_RE = re.compile(r"^[A-Za-z0-9_.\-]+(?:/[A-Za-z0-9_.\-]+)+\.(?:md|json|ts|tsx|py)$")
PROJECT_REF_RE = re.compile(r"projects/([A-Za-z0-9_-]+)/")
FORKABLE_PREFIXES = ("blueprints/", "knowledge/", "channels/", "projects/")
LOCK_NOTE = (
    "Provenance link/extend/fork của kênh (scripts/channel_ctl.py). Tách biệt hoàn toàn với skills-lock.json "
    "(npx skills); không chứa hash của skill cài ngoài."
)
SKILL_MAX_LINES = 500
SKILL_MAX_DESC = 1024


class CtlError(Exception):
    """User-facing error: printed without traceback, exit code 1."""


# ----------------------------------------------------------------------------- utils


def rel(path: Path) -> str:
    return path.resolve().relative_to(ROOT.resolve()).as_posix()


def read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise CtlError(f"Không tìm thấy file: {rel(path) if path.is_absolute() else path}") from exc
    except json.JSONDecodeError as exc:
        raise CtlError(f"JSON hỏng ở {rel(path)}: {exc}") from exc


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sha_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha_file(path: Path) -> str:
    """Text is hashed with LF endings: Git may check the same file out with CRLF on Windows."""
    data = path.read_bytes()
    return sha_bytes(data if b"\0" in data else data.replace(b"\r\n", b"\n"))


def sha_payload(obj: Any) -> str:
    return sha_bytes(json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8"))


def file_hashes(directory: Path) -> dict[str, str]:
    if not directory.is_dir():
        return {}
    return {
        p.relative_to(directory).as_posix(): sha_file(p)
        for p in sorted(directory.rglob("*"))
        if p.is_file() and "__pycache__" not in p.parts
    }


def tree_hash(files: dict[str, str]) -> str:
    return sha_bytes("".join(f"{k}\0{v}\n" for k, v in sorted(files.items())).encode("utf-8"))


def walk_strings(obj: Any) -> Iterable[str]:
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for v in obj.values():
            yield from walk_strings(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from walk_strings(v)


def map_strings(obj: Any, fn) -> Any:
    if isinstance(obj, str):
        return fn(obj)
    if isinstance(obj, dict):
        return {k: map_strings(v, fn) for k, v in obj.items()}
    if isinstance(obj, list):
        return [map_strings(v, fn) for v in obj]
    return obj


def referenced_files(payload: Any) -> list[str]:
    """Repo-relative file paths mentioned in a payload (templated paths with '{' are channel-local, skipped)."""
    return sorted({s for s in walk_strings(payload) if "{" not in s and FILE_REF_RE.match(s)})


def deep_merge(base: Any, override: Any) -> Any:
    """Recursive dict merge. A dict with $append/$remove/$replace keys edits a list instead of replacing it."""
    if isinstance(override, dict) and any(k.startswith("$") for k in override):
        current = list(base) if isinstance(base, list) else []
        if "$replace" in override:
            current = list(override["$replace"])
        for item in override.get("$remove", []):
            current = [x for x in current if x != item]
        for item in override.get("$append", []):
            if item not in current:
                current.append(item)
        return current
    if isinstance(override, dict):
        out = copy.deepcopy(base) if isinstance(base, dict) else {}
        for key, value in override.items():
            out[key] = deep_merge(out.get(key), value)
        return out
    return copy.deepcopy(override)


def expand(payload: Any, ctx: dict[str, str]) -> Any:
    def _fn(s: str) -> str:
        for key, value in ctx.items():
            s = s.replace("{" + key + "}", value)
        return s

    return map_strings(payload, _fn)


def require_slug(value: str, label: str) -> str:
    if not value or not SLUG_RE.match(value):
        raise CtlError(f"{label} '{value}' không hợp lệ (chỉ a-z, 0-9, '-', '_').")
    return value


# ----------------------------------------------------------------------------- catalog loaders


def load_registry() -> dict:
    """Registry with every skill entry completed from its pack (pack id + domainKnowledge declared once per pack)."""
    registry = read_json(REGISTRY_PATH)
    skills = registry.setdefault("skills", {})
    for pack_id, pack in registry.setdefault("skillPacks", {}).items():
        for name in pack.get("skills", []):
            spec = skills.get(name)
            if spec is None:
                continue  # reported by doctor_packs()
            spec.setdefault("pack", pack_id)
            if pack.get("domainKnowledge"):
                spec.setdefault("domainKnowledge", pack["domainKnowledge"])
    return registry


def pack_skills(pack_ids: Iterable[str]) -> list[str]:
    """Skills of the given packs, in declaration order, without duplicates."""
    packs = load_registry()["skillPacks"]
    out: list[str] = []
    for pack_id in pack_ids:
        if pack_id not in packs:
            raise CtlError(f"Gói skill '{pack_id}' không có trong {rel(REGISTRY_PATH)} (skillPacks). Có: {', '.join(packs) or '(trống)'}")
        out.extend(s for s in packs[pack_id].get("skills", []) if s not in out)
    return out


def expand_packs(payload: Any) -> Any:
    """Replace `skillPacks` by the skills it stands for; `skills` then adds to them (list) or edits them ($append/$remove)."""
    if not isinstance(payload, dict) or "skillPacks" not in payload:
        return payload
    out = {k: v for k, v in payload.items() if k != "skillPacks"}
    extra = out.get("skills", [])
    out["skills"] = deep_merge(pack_skills(payload["skillPacks"]), {"$append": extra} if isinstance(extra, list) else extra)
    return out


def kb_skills(kb: dict) -> list[str]:
    return expand_packs({"skillPacks": kb.get("skillPacks", []), "skills": kb.get("skills", [])})["skills"]


def list_blueprint_ids() -> list[str]:
    if not BLUEPRINTS_DIR.is_dir():
        return []
    return sorted(p.name for p in BLUEPRINTS_DIR.iterdir() if p.is_dir() and not p.name.startswith("_"))


def load_blueprint(bp_id: str) -> dict:
    path = BLUEPRINTS_DIR / bp_id / "blueprint.json"
    if not path.is_file():
        raise CtlError(f"Blueprint '{bp_id}' không tồn tại (thiếu {rel(path)}). Có: {', '.join(list_blueprint_ids())}")
    return read_json(path)


def list_kb_dirs() -> list[Path]:
    if not KNOWLEDGE_DIR.is_dir():
        return []
    return sorted(p for p in KNOWLEDGE_DIR.iterdir() if p.is_dir())


def load_kb(path_rel: str) -> dict:
    path = ROOT / path_rel / "knowledge.json"
    if not path.is_file():
        raise CtlError(f"Kho tri thức gãy: thiếu {path_rel}/knowledge.json")
    return read_json(path)


def load_categories() -> list[dict]:
    if not CATEGORIES_PATH.is_file():
        return []
    return list(read_json(CATEGORIES_PATH).get("categories", []))


def load_skills_lock() -> dict:
    return read_json(SKILLS_LOCK_PATH) if SKILLS_LOCK_PATH.is_file() else {"skills": {}}


def installed_skills() -> set[str]:
    if not AGENTS_SKILLS_DIR.is_dir():
        return set()
    return {p.name for p in AGENTS_SKILLS_DIR.iterdir() if p.is_dir() and (p / "SKILL.md").is_file()}


# ----------------------------------------------------------------------------- channel location & resolution


def channel_root(cid: str) -> Path | None:
    for base in (PROJECTS_DIR, ARCHIVED_DIR):
        if (base / cid / MANIFEST_NAME).is_file():
            return base / cid
    return None


def list_channel_ids() -> list[str]:
    ids: set[str] = set()
    for base in (PROJECTS_DIR, ARCHIVED_DIR):
        if base.is_dir():
            ids.update(p.parent.name for p in base.glob(f"*/{MANIFEST_NAME}"))
    return sorted(ids)


def load_manifest(cid: str) -> tuple[Path, dict]:
    root = channel_root(cid)
    if root is None:
        raise CtlError(
            f"Kênh '{cid}' chưa có {MANIFEST_NAME} (tìm trong projects/{cid}/ và channels/_archived/{cid}/). "
            f"Kênh hiện có: {', '.join(list_channel_ids()) or '(trống)'}"
        )
    return root, read_json(root / MANIFEST_NAME)


def validate_manifest(manifest: dict) -> None:
    from core.contracts.models import ChannelManifest
    from pydantic import ValidationError

    try:
        ChannelManifest.model_validate(manifest)
    except ValidationError as exc:
        raise CtlError(f"channel.manifest.json không hợp lệ:\n{exc}") from exc


def source_payload(source: str, part: str, stack: tuple[str, ...]) -> dict:
    match = SOURCE_RE.match(source)
    if not match:
        raise CtlError(f"Nguồn '{source}' sai định dạng (cần blueprint:<id> hoặc channel:<id>)")
    kind, ident = match.groups()
    if kind == "blueprint":
        parts = load_blueprint(ident).get("parts", {})
        if part not in parts:
            raise CtlError(f"Blueprint '{ident}' không khai báo part '{part}'")
        return expand_packs(copy.deepcopy(parts[part]))
    if ident in stack:
        raise CtlError(f"Vòng lặp nguồn: {' -> '.join(stack + (ident,))}")
    return effective_part(ident, part, stack)


def effective_part(cid: str, part: str, stack: tuple[str, ...] = ()) -> dict:
    """Unexpanded payload of a part after applying its mode (templates like {channelId} stay unexpanded)."""
    root, manifest = load_manifest(cid)
    spec = manifest["parts"][part]
    mode = spec.get("mode", "link")
    if mode == "fork":
        fork_rel = spec.get("fork") or f"channel/forks/{part}.json"
        return expand_packs(read_json(root / fork_rel))
    base = source_payload(spec["source"], part, stack + (cid,))
    if mode == "extend":
        ov_path = root / (spec.get("override") or f"channel/overrides/{part}.json")
        override = read_json(ov_path) if ov_path.is_file() else {}
        if "skillPacks" in override:  # packs the channel adds; its own `skills` edits apply afterwards
            base = expand_packs({**base, "skillPacks": [], "skills": base.get("skills", []) + pack_skills(override.pop("skillPacks"))})
        return deep_merge(base, override)
    return base


def channel_ctx(cid: str, manifest: dict) -> dict[str, str]:
    return {"channelId": cid, "defaultProfile": manifest.get("defaultProfile", "")}


def resolve_channel(cid: str) -> dict:
    root, manifest = load_manifest(cid)
    ctx = channel_ctx(cid, manifest)
    parts = {p: expand(effective_part(cid, p), ctx) for p in PART_NAMES}
    kbs = []
    for mount in manifest["parts"].get("knowledge", []):
        kb = load_kb(mount["path"]) if (ROOT / mount["path"] / "knowledge.json").is_file() else {}
        kbs.append(
            {
                "id": mount["id"],
                "access": mount.get("access", "ro"),
                "mode": mount.get("mode", "link"),
                "path": mount["path"],
                "kind": kb.get("kind"),
                "index": f"{mount['path']}/{kb.get('index', 'INDEX.md')}",
                "tasks": kb.get("tasks", []),
                "skills": kb_skills(kb),
                "voice": kb.get("voice", {}),
                "broken": not kb,
            }
        )
    skills: set[str] = set()
    for p in PART_NAMES:
        skills.update(parts[p].get("skills", []) if isinstance(parts[p], dict) else [])
    for kb in kbs:
        skills.update(kb["skills"])
    return {
        "channelId": cid,
        "title": manifest.get("title"),
        "status": manifest.get("status", "active"),
        "category": manifest.get("category"),
        "blueprint": manifest.get("extendsBlueprint"),
        "defaultProfile": manifest.get("defaultProfile"),
        "contentRoot": manifest.get("contentRoot"),
        "projectRoot": manifest.get("projectRoot"),
        "channelRoot": rel(root),
        "clonedFrom": manifest.get("clonedFrom"),
        "modes": {p: manifest["parts"][p].get("mode", "link") for p in PART_NAMES},
        "sources": {p: manifest["parts"][p].get("source") for p in PART_NAMES},
        "parts": parts,
        "knowledge": kbs,
        "skills": sorted(skills),
    }


# ----------------------------------------------------------------------------- lock


def part_lock_entry(cid: str, root: Path, manifest: dict, part: str, prev: dict | None) -> dict:
    spec = manifest["parts"][part]
    mode = spec.get("mode", "link")
    upstream = source_payload(spec["source"], part, (cid,))
    entry: dict[str, Any] = {"mode": mode, "source": spec["source"]}
    if mode == "fork" and prev and prev.get("mode") == "fork" and prev.get("source") == spec["source"]:
        # A fork records the upstream state at fork time; it never silently follows upstream.
        entry["sha256"] = prev["sha256"]
        entry["files"] = prev.get("files", {})
        entry["fork"] = prev.get("fork")
        return entry
    entry["sha256"] = sha_payload(upstream)
    entry["files"] = {f: sha_file(ROOT / f) for f in referenced_files(upstream) if (ROOT / f).is_file()}
    if mode == "extend":
        ov_rel = spec.get("override") or f"channel/overrides/{part}.json"
        ov_path = root / ov_rel
        entry["override"] = {"path": ov_rel, "sha256": sha_file(ov_path) if ov_path.is_file() else sha_bytes(b"")}
    if mode == "fork":
        fork_rel = spec.get("fork") or f"channel/forks/{part}.json"
        entry["fork"] = {"path": fork_rel, "sha256": sha_file(root / fork_rel)}
    return entry


def knowledge_lock_entry(mount: dict) -> dict:
    files = file_hashes(ROOT / mount["path"])
    return {
        "access": mount.get("access", "ro"),
        "mode": mount.get("mode", "link"),
        "path": mount["path"],
        "sha256": tree_hash(files),
        "fileCount": len(files),
        "files": files,
    }


def read_lock(root: Path) -> dict | None:
    path = root / LOCK_NAME
    return read_json(path) if path.is_file() else None


# ----------------------------------------------------------------------------- sync


def sync_channel(cid: str, accept_ro: bool = False, force: bool = False, quiet: bool = False) -> list[str]:
    """Re-resolve link/extend parts, write channel/resolved.json and origin.lock.json. Returns change notes."""
    root, manifest = load_manifest(cid)
    validate_manifest(manifest)
    prev = read_lock(root) or {}
    notes: list[str] = []

    resolved_path = root / RESOLVED_REL
    prev_gen = prev.get("generated", {}).get(RESOLVED_REL)
    if resolved_path.is_file() and prev_gen and sha_file(resolved_path) != prev_gen and not force:
        raise CtlError(
            f"[{cid}] {rel(resolved_path)} đã bị sửa tay (khác hash trong {LOCK_NAME}). File này do channel_ctl sinh ra; "
            "sửa override trong channel/overrides/ thay vì sửa resolved.json. Dùng --force để ghi đè."
        )

    blocked: list[str] = []
    for mount in manifest["parts"].get("knowledge", []):
        old = prev.get("knowledge", {}).get(mount["id"])
        if not old or not (ROOT / mount["path"]).is_dir():
            continue
        now = file_hashes(ROOT / mount["path"])
        if tree_hash(now) == old.get("sha256"):
            continue
        before = old.get("files", {})
        changed = sorted({k for k in set(before) | set(now) if before.get(k) != now.get(k)})
        if mount.get("access", "ro") == "ro" and not accept_ro:
            owners = (load_kb(mount["path"]).get("owners") or []) if (ROOT / mount["path"] / "knowledge.json").is_file() else []
            blocked.append(
                f"  - knowledge '{mount['id']}' (ro, {mount['path']}) đã đổi so với lock: {', '.join(changed) or '(cây thư mục)'}"
                f"; kênh có quyền ghi: {', '.join(owners) or '(không ai — chỉ studio)'}"
            )
        else:
            notes.append(f"knowledge '{mount['id']}' ({mount.get('access', 'ro')}) cập nhật: {', '.join(changed)}")
    if blocked:
        raise CtlError(
            f"[{cid}] DỪNG SYNC: file thuộc kho tri thức mount 'ro' bị chỉnh sửa:\n"
            + "\n".join(blocked)
            + "\n  Kiểm tra thay đổi (git diff knowledge/…). Nếu hợp lệ, chạy lại với --accept-ro; nếu không, hoàn tác."
        )

    resolved = resolve_channel(cid)
    write_json(resolved_path, resolved)

    lock: dict[str, Any] = {"lockVersion": 1, "channelId": cid, "note": LOCK_NOTE, "parts": {}, "knowledge": {}, "generated": {}}
    for part in PART_NAMES:
        entry = part_lock_entry(cid, root, manifest, part, prev.get("parts", {}).get(part))
        old = prev.get("parts", {}).get(part)
        if old and old.get("sha256") != entry["sha256"] and entry["mode"] != "fork":
            notes.append(f"part '{part}' ({entry['mode']}) theo nguồn {entry['source']} đã đổi → đã cập nhật")
        lock["parts"][part] = entry
    for mount in manifest["parts"].get("knowledge", []):
        lock["knowledge"][mount["id"]] = knowledge_lock_entry(mount)
    lock["generated"][RESOLVED_REL] = sha_file(resolved_path)

    from core.contracts.models import OriginLock

    OriginLock.model_validate(lock)
    write_json(root / LOCK_NAME, lock)
    if not quiet:
        print(f"[{cid}] sync OK → {rel(resolved_path)}, {rel(root / LOCK_NAME)}")
        for n in notes:
            print(f"  · {n}")
    return notes


# ----------------------------------------------------------------------------- create / clone / adopt


def parse_knowledge_arg(raw: str | None) -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    for item in [x.strip() for x in (raw or "").split(",") if x.strip()]:
        kb_id, _, access = item.partition(":")
        access = access or "ro"
        if access not in ("ro", "rw"):
            raise CtlError(f"--knowledge '{item}': access phải là ro hoặc rw")
        out.append((require_slug(kb_id, "knowledge id"), access))
    return out


def parse_parts_arg(raw: str | None, default_source: str) -> dict[str, tuple[str, str]]:
    out: dict[str, tuple[str, str]] = {}
    for item in [x.strip() for x in (raw or "").split(",") if x.strip()]:
        head, _, source = item.partition("@")
        part, _, mode = head.partition(":")
        if part not in PART_NAMES:
            raise CtlError(f"--parts '{item}': part '{part}' không tồn tại. Hợp lệ: {', '.join(PART_NAMES)}")
        if mode not in PART_MODES:
            raise CtlError(f"--parts '{item}': mode phải là một trong {', '.join(PART_MODES)}")
        source = source or default_source
        if not SOURCE_RE.match(source):
            raise CtlError(f"--parts '{item}': nguồn '{source}' sai định dạng")
        out[part] = (mode, source)
    return out


def parse_overrides_arg(values: list[str] | None) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for item in values or []:
        part, _, raw = item.partition("=")
        if part not in PART_NAMES:
            raise CtlError(f"--override '{item}': part '{part}' không tồn tại")
        try:
            data = json.loads(raw)
        except json.JSONDecodeError as exc:
            raise CtlError(f"--override {part}: JSON không hợp lệ ({exc})") from exc
        if not isinstance(data, dict):
            raise CtlError(f"--override {part}: phải là object JSON")
        out[part] = data
    return out


def build_mounts(cid: str, pairs: list[tuple[str, str]]) -> list[dict]:
    mounts = []
    for kb_id, access in pairs:
        path = f"knowledge/{kb_id}"
        if not (ROOT / path / "knowledge.json").is_file():
            avail = ", ".join(p.name for p in list_kb_dirs())
            raise CtlError(f"Kho tri thức '{kb_id}' không tồn tại ({path}/knowledge.json). Có: {avail}")
        owners = load_kb(path).get("owners") or []
        if access == "rw" and cid not in owners:
            raise CtlError(f"Kênh '{cid}' không có quyền ghi kho '{kb_id}' (owners: {', '.join(owners) or 'không ai'}). Mount 'ro'.")
        mounts.append({"id": kb_id, "access": access, "mode": "link", "path": path})
    return mounts


def fork_part(cid: str, root: Path, part: str, source: str) -> dict:
    payload = source_payload(source, part, (cid,))
    fork_dir = root / "channel" / "forks" / part
    mapping: dict[str, str] = {}
    for ref in referenced_files(payload):
        src = ROOT / ref
        if src.is_file() and ref.startswith(FORKABLE_PREFIXES):
            dst = fork_dir / src.name
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)
            mapping[ref] = rel(dst)
    payload = map_strings(payload, lambda s: mapping.get(s, s))
    fork_rel = f"channel/forks/{part}.json"
    write_json(root / fork_rel, payload)
    return {"mode": "fork", "source": source, "fork": fork_rel}


def build_parts(cid: str, root: Path, defaults: dict[str, tuple[str, str]], overrides: dict[str, dict]) -> dict:
    parts: dict[str, Any] = {}
    for part in PART_NAMES:
        mode, source = defaults[part]
        if mode == "fork":
            parts[part] = fork_part(cid, root, part, source)
        elif mode == "extend":
            ov_rel = f"channel/overrides/{part}.json"
            write_json(root / ov_rel, overrides.get(part, {}))
            parts[part] = {"mode": "extend", "source": source, "override": ov_rel}
        else:
            if part in overrides:
                raise CtlError(f"--override {part} chỉ dùng được khi part ở chế độ extend")
            parts[part] = {"mode": "link", "source": source}
    return parts


def check_category(category: str, blueprint: dict) -> None:
    cats = {c["id"] for c in load_categories()}
    if category not in cats:
        raise CtlError(f"Category '{category}' không có trong config/categories.json")
    if category not in blueprint.get("categories", []):
        raise CtlError(
            f"Category '{category}' không thuộc blueprint '{blueprint['id']}' (categories: {', '.join(blueprint.get('categories', []))})"
        )


def scaffold_content(cid: str) -> Path:
    content_root = CONTENT_DIR / cid
    for stage in CONTENT_STAGES:
        d = content_root / stage
        d.mkdir(parents=True, exist_ok=True)
        keep = d / ".gitkeep"
        if not any(d.iterdir()):
            keep.write_text("", encoding="utf-8")
    return content_root


def scaffold_project(cid: str, title: str, manifest: dict, blueprint: dict) -> None:
    """Minimal project skeleton so Portal and schema checks see the channel (no src/ → not registered in Remotion)."""
    root = PROJECTS_DIR / cid
    resolved = resolve_channel(cid)
    defaults = blueprint.get("defaults", {})
    profiles = list(defaults.get("profiles") or [])
    if manifest["defaultProfile"] not in profiles:
        profiles.insert(0, manifest["defaultProfile"])
    cfg = {
        "schema_version": "1.0",
        "id": cid,
        "title": title,
        "language": defaults.get("language", "vi"),
        "category": manifest["category"],
        "video_type": defaults.get("videoType"),
        "status": "draft",
        "tags": [],
        "theme": resolved["parts"]["visualTheme"].get("theme"),
        "packs": list(resolved["parts"]["packs"].get("packs", [])),
        "default_profile": manifest["defaultProfile"],
        "profiles": profiles,
        "font_subsets": ["vietnamese", "latin", "latin-ext"],
        "intro_sec": 0,
        "outro_sec": 0,
        "episode_ids": [],
        "episode_aliases": {},
        "tts_voice": resolved["parts"]["voice"].get("ttsVoice"),
    }
    from core.contracts.models import ProjectConfig

    ProjectConfig.model_validate(cfg)
    write_json(root / "project.config.json", cfg)
    write_json(root / "data" / "qa_rules.json", {"schema_version": "1.0", "_doc": f"QA rules của kênh {cid} (mặc định lõi)."})
    write_json(root / "data" / "entities.json", {"schema_version": "1.0", "entities": {}})
    write_json(root / "data" / "facts_lock.json", {"schema_version": "1.0", "_doc": "Dữ kiện khóa theo tập; không thêm dữ kiện ngoài nguồn.", "facts": []})
    write_json(root / "data" / "continuity.json", {"schema_version": "1.0", "_doc": "Khóa giá trị payload của một layer giữa các cảnh (core/qa/job_layout_qa.py): {\"<layer id>\": {\"payload\": {...}, \"scenes\": [...]}}.", "entities": {}})
    (root / "episodes").mkdir(parents=True, exist_ok=True)
    (root / "episodes" / ".gitkeep").write_text("", encoding="utf-8")


def create_channel(
    *,
    cid: str,
    blueprint_id: str,
    category: str | None,
    knowledge: list[tuple[str, str]] | None,
    parts_spec: dict[str, tuple[str, str]],
    overrides: dict[str, dict],
    title: str | None,
    archived: bool,
    adopt: bool,
    content_root: str | None,
    cloned_from: str | None = None,
    archived_from: str | None = None,
    inherited_mounts: list[dict] | None = None,
) -> Path:
    require_slug(cid, "channel id")
    blueprint = load_blueprint(blueprint_id)
    category = category or blueprint.get("primaryCategory")
    check_category(category, blueprint)
    if channel_root(cid) is not None:
        raise CtlError(f"Kênh '{cid}' đã có manifest ({rel(channel_root(cid))}). Dùng sync thay vì tạo lại.")
    if archived:
        root = ARCHIVED_DIR / cid
    else:
        root = PROJECTS_DIR / cid
        has_project = (root / "project.config.json").is_file()
        if adopt and not has_project:
            raise CtlError(f"adopt: projects/{cid}/project.config.json không tồn tại (dùng new, hoặc adopt --archived)")
        if not adopt and root.exists():
            raise CtlError(f"projects/{cid}/ đã tồn tại. Dùng adopt để gắn manifest cho project có sẵn.")

    defaults = {p: ("link", f"blueprint:{blueprint_id}") for p in PART_NAMES}
    defaults.update(parts_spec)
    root.mkdir(parents=True, exist_ok=True)
    try:
        if knowledge is not None:
            mounts = build_mounts(cid, knowledge)
        elif inherited_mounts is not None:
            mounts = inherited_mounts
        else:
            mounts = build_mounts(cid, [(k["id"], k.get("access", "ro")) for k in blueprint.get("defaultKnowledge", [])])
        project_cfg = read_json(root / "project.config.json") if adopt and not archived else {}
        manifest = {
            "schemaVersion": "1.0",
            "channelId": cid,
            "title": title or project_cfg.get("title") or cid,
            "status": "archived" if archived else (project_cfg.get("status", "active") if adopt else "draft"),
            "category": category,
            "extendsBlueprint": blueprint_id,
            "defaultProfile": project_cfg.get("default_profile") or blueprint.get("defaults", {}).get("profile", "tiktok_9x16"),
            "contentRoot": content_root or f"content/{cid}",
            "projectRoot": None if archived else f"projects/{cid}",
            "clonedFrom": cloned_from,
            "archivedFrom": archived_from,
            "parts": {},
        }
        manifest["parts"] = build_parts(cid, root, defaults, overrides)
        manifest["parts"]["knowledge"] = mounts
        validate_manifest(manifest)
        write_json(root / MANIFEST_NAME, manifest)
        if not archived and not adopt:
            scaffold_project(cid, manifest["title"], manifest, blueprint)
        if not archived and manifest["contentRoot"] == f"content/{cid}":
            scaffold_content(cid)
        sync_channel(cid, quiet=True)
    except Exception:
        if not adopt and not archived and root.exists() and not (root / MANIFEST_NAME).is_file():
            shutil.rmtree(root, ignore_errors=True)
        raise
    return root


def cmd_new(args: argparse.Namespace) -> int:
    blueprint_src = f"blueprint:{args.blueprint}"
    root = create_channel(
        cid=args.id,
        blueprint_id=args.blueprint,
        category=args.category,
        knowledge=parse_knowledge_arg(args.knowledge) if args.knowledge else None,
        parts_spec=parse_parts_arg(args.parts, blueprint_src),
        overrides=parse_overrides_arg(args.override),
        title=args.title,
        archived=False,
        adopt=False,
        content_root=None,
    )
    print_created(args.id, root)
    return 0


def cmd_adopt(args: argparse.Namespace) -> int:
    root = create_channel(
        cid=args.id,
        blueprint_id=args.blueprint,
        category=args.category,
        knowledge=parse_knowledge_arg(args.knowledge) if args.knowledge else None,
        parts_spec=parse_parts_arg(args.parts, f"blueprint:{args.blueprint}"),
        overrides=parse_overrides_arg(args.override),
        title=args.title,
        archived=args.archived,
        adopt=not args.archived,
        content_root=args.content_root,
        archived_from=args.archived_from,
    )
    print_created(args.id, root)
    return 0


def cmd_clone(args: argparse.Namespace) -> int:
    src, dst = require_slug(args.src, "--from"), require_slug(args.dst, "--to")
    _, src_manifest = load_manifest(src)
    blueprint_id = src_manifest["extendsBlueprint"]
    src_source = f"channel:{src}"
    parts_spec = {p: ("link", src_source) for p in PART_NAMES}
    parts_spec.update(parse_parts_arg(args.parts, src_source))
    inherited: list[dict] | None = None
    if not args.knowledge:
        inherited = []
        for mount in src_manifest["parts"].get("knowledge", []):
            if mount["path"].startswith("projects/"):
                raise CtlError(
                    f"Kênh nguồn mount kho riêng '{mount['path']}'. Kênh đích không được trỏ vào projects/{src}/; "
                    "truyền --knowledge để chọn kho cho kênh đích."
                )
            owners = load_kb(mount["path"]).get("owners") or []
            access = mount.get("access", "ro") if dst in owners else "ro"
            inherited.append({"id": mount["id"], "access": access, "mode": "link", "path": mount["path"]})
    root = create_channel(
        cid=dst,
        blueprint_id=blueprint_id,
        category=args.category,
        knowledge=parse_knowledge_arg(args.knowledge) if args.knowledge else None,
        parts_spec=parts_spec,
        overrides=parse_overrides_arg(args.override),
        title=args.title or f"{dst} (clone từ {src})",
        archived=False,
        adopt=False,
        content_root=None,
        cloned_from=src,
        inherited_mounts=inherited,
    )
    print_created(dst, root)
    return 0


def print_created(cid: str, root: Path) -> None:
    resolved = resolve_channel(cid)
    print(f"Đã tạo kênh '{cid}' tại {rel(root)}/")
    print(f"  blueprint={resolved['blueprint']} category={resolved['category']} status={resolved['status']}")
    print("  parts: " + ", ".join(f"{p}:{resolved['modes'][p]}@{resolved['sources'][p]}" for p in PART_NAMES))
    print("  knowledge: " + (", ".join(f"{k['id']}({k['access']})" for k in resolved["knowledge"]) or "(không)"))
    print(f"  skills hiệu lực: {len(resolved['skills'])}")
    print(f"  content: {resolved['contentRoot']}/  ·  lock: {rel(root / LOCK_NAME)}")


# ----------------------------------------------------------------------------- diff


def diff_channel(cid: str) -> tuple[list[tuple[str, str, str]], int]:
    """Rows (item, mode/access, status). Returns (rows, blocking_count)."""
    root, manifest = load_manifest(cid)
    lock = read_lock(root)
    if lock is None:
        return [("origin.lock.json", "-", "THIẾU — chạy sync")], 1
    rows: list[tuple[str, str, str]] = []
    blocking = 0
    for part in PART_NAMES:
        spec = manifest["parts"][part]
        mode = spec.get("mode", "link")
        old = lock.get("parts", {}).get(part)
        if not old:
            rows.append((f"part {part}", mode, "chưa có trong lock — chạy sync"))
            continue
        statuses = []
        try:
            upstream = source_payload(spec["source"], part, (cid,))
            up_changed = sha_payload(upstream) != old.get("sha256")
            files_changed = [f for f, h in old.get("files", {}).items() if not (ROOT / f).is_file() or sha_file(ROOT / f) != h]
        except CtlError as exc:
            rows.append((f"part {part}", mode, f"LỖI NGUỒN: {exc}"))
            blocking += 1
            continue
        if mode == "fork":
            fork = old.get("fork") or {}
            fork_path = root / fork.get("path", f"channel/forks/{part}.json")
            if fork_path.is_file() and sha_file(fork_path) != fork.get("sha256"):
                statuses.append("bản fork đã chỉnh cục bộ")
            if up_changed or files_changed:
                statuses.append("nguồn đã đổi từ lúc fork (fork không tự theo)")
        else:
            if up_changed:
                statuses.append(f"nguồn {spec['source']} đã đổi → sync sẽ cập nhật")
            if files_changed:
                statuses.append("file tham chiếu đổi: " + ", ".join(files_changed))
            if mode == "extend":
                ov = old.get("override") or {}
                ov_path = root / ov.get("path", f"channel/overrides/{part}.json")
                if ov_path.is_file() and sha_file(ov_path) != ov.get("sha256"):
                    statuses.append("override cục bộ đã sửa → sync sẽ ghép lại")
        rows.append((f"part {part}", f"{mode}@{spec['source']}", "; ".join(statuses) or "khớp lock"))
    for mount in manifest["parts"].get("knowledge", []):
        old = lock.get("knowledge", {}).get(mount["id"])
        now = file_hashes(ROOT / mount["path"])
        if not now:
            rows.append((f"knowledge {mount['id']}", mount.get("access", "ro"), f"GÃY: {mount['path']} không tồn tại"))
            blocking += 1
            continue
        if not old:
            rows.append((f"knowledge {mount['id']}", mount.get("access", "ro"), "chưa có trong lock — chạy sync"))
            continue
        if tree_hash(now) == old.get("sha256"):
            rows.append((f"knowledge {mount['id']}", mount.get("access", "ro"), "khớp lock"))
            continue
        before = old.get("files", {})
        changed = sorted({k for k in set(before) | set(now) if before.get(k) != now.get(k)})
        if mount.get("access", "ro") == "ro":
            blocking += 1
            rows.append((f"knowledge {mount['id']}", "ro", "ĐÃ SỬA (ro) — sync sẽ dừng: " + ", ".join(changed)))
        else:
            rows.append((f"knowledge {mount['id']}", "rw", "đã cập nhật (rw): " + ", ".join(changed)))
    for gen_rel, h in lock.get("generated", {}).items():
        p = root / gen_rel
        if not p.is_file():
            rows.append((gen_rel, "generated", "thiếu — chạy sync"))
        elif sha_file(p) != h:
            blocking += 1
            rows.append((gen_rel, "generated", "BỊ SỬA TAY — sync sẽ dừng (dùng --force để ghi đè)"))
        else:
            rows.append((gen_rel, "generated", "khớp lock"))
    return rows, blocking


def cmd_diff(args: argparse.Namespace) -> int:
    rows, blocking = diff_channel(require_slug(args.channel, "--channel"))
    width = max(len(r[0]) for r in rows)
    width2 = max(len(r[1]) for r in rows)
    print(f"diff {args.channel} (so với {LOCK_NAME})")
    for item, mode, status in rows:
        print(f"  {item.ljust(width)}  {mode.ljust(width2)}  {status}")
    print(f"=> {blocking} mục chặn sync" if blocking else "=> không có mục chặn sync")
    return 1 if blocking else 0


# ----------------------------------------------------------------------------- load-context


def build_context(cid: str, task: str) -> dict:
    if task not in TASKS:
        raise CtlError(f"--task phải là một trong {', '.join(TASKS)}")
    resolved = resolve_channel(cid)
    registry = load_registry()
    reg_skills = registry.get("skills", {})
    packs = {reg_skills.get(s, {}).get("pack") for s in resolved["skills"]}
    mounted = {k["id"] for k in resolved["knowledge"]}

    def applies(spec: dict) -> bool:
        return task in spec.get("tasks", []) and resolved["blueprint"] in spec.get("blueprints", [resolved["blueprint"]])

    skills = [s for s in resolved["skills"] if applies(reg_skills.get(s, {}))]
    modules = {s: [m for m, spec in reg_skills[s]["modules"].items() if applies(spec)] for s in skills if reg_skills[s].get("modules")}
    unregistered = [s for s in resolved["skills"] if s not in reg_skills]

    knowledge = [k["index"] for k in resolved["knowledge"] if task in k["tasks"]]
    voice_docs: list[str] = []
    if task == "script":
        voice = resolved["parts"].get("voice", {})
        if voice.get("dialectSource") == "knowledge":
            for k in resolved["knowledge"]:
                voice_docs.extend(v for v in (k.get("voice") or {}).values() if isinstance(v, str))

    fw_tasks = registry.get("frameworks", {})
    frameworks: list[str] = []
    for part in ("categorySkills", "voice"):
        payload = resolved["parts"].get(part, {})
        refs = list(payload.get("frameworks", [])) + ([payload["framework"]] if payload.get("framework") else [])
        for ref in refs:
            if task in fw_tasks.get(Path(ref).name, []) and ref not in frameworks:
                frameworks.append(ref)
    for s in skills:  # a skill that extends a framework only holds the differences: the framework must be read with it
        for ref in reg_skills[s].get("extends", []):
            if task in fw_tasks.get(Path(ref).name, []) and ref not in frameworks:
                frameworks.append(ref)

    rules = []
    for rule_path, spec in registry.get("rules", {}).items():
        if task not in spec.get("tasks", []):
            continue
        if spec.get("channels") and cid not in spec["channels"]:
            continue
        if spec.get("domainKnowledge") and spec["domainKnowledge"] not in mounted:
            continue
        if spec.get("requiresSkillPack") and spec["requiresSkillPack"] not in packs:
            continue
        rules.append(rule_path)

    roots = {
        "channelRoot": resolved["channelRoot"],
        "projectRoot": resolved["projectRoot"] or "",
        "contentRoot": resolved["contentRoot"] or "",
    }
    data = [f"{resolved['channelRoot']}/{RESOLVED_REL}"]
    for tmpl in registry.get("taskData", {}).get(task, []):
        if "{projectRoot}" in tmpl and not roots["projectRoot"]:
            continue
        path = expand(tmpl, roots)
        if (ROOT / path).exists() and path not in data:
            data.append(path)

    return {
        "channelId": cid,
        "task": task,
        "status": resolved["status"],
        "blueprint": resolved["blueprint"],
        "category": resolved["category"],
        "skillsTotalInstalled": len(installed_skills()),
        "skillsChannel": len(resolved["skills"]),
        "skills": skills,
        "modules": modules,
        "knowledge": knowledge,
        "voiceDocs": voice_docs,
        "frameworks": frameworks,
        "rules": rules,
        "data": data,
        "unregisteredSkills": unregistered,
    }


def cmd_load_context(args: argparse.Namespace) -> int:
    ctx = build_context(require_slug(args.channel, "--channel"), args.task)
    if args.json:
        print(json.dumps(ctx, ensure_ascii=False, indent=2))
        return 0
    print(
        f"# load-context channel={ctx['channelId']} task={ctx['task']} blueprint={ctx['blueprint']} "
        f"category={ctx['category']} status={ctx['status']}"
    )
    if ctx["status"] == "archived":
        print("  (kênh lưu trữ: projects/<id>/ không còn trong working tree; chỉ dùng làm nguồn clone)")
    print(f"skills ({len(ctx['skills'])} cho task / {ctx['skillsChannel']} của kênh / {ctx['skillsTotalInstalled']} đã cài):")
    for s in ctx["skills"]:
        mods = ctx["modules"].get(s)
        print(f"  - {s}" + (f" → đọc <module>/REFERENCE.md: {', '.join(mods)}" if mods else ""))
    for label, key in (("knowledge", "knowledge"), ("voice", "voiceDocs"), ("frameworks", "frameworks"), ("rules", "rules"), ("data", "data")):
        if ctx[key]:
            print(f"{label}:")
            for item in ctx[key]:
                print(f"  - {item}")
    if ctx["unregisteredSkills"]:
        print("CẢNH BÁO skill chưa có trong context-registry: " + ", ".join(ctx["unregisteredSkills"]))
    return 0


# ----------------------------------------------------------------------------- doctor


def extract_frontmatter(skill_md: Path) -> dict[str, str]:
    lines = skill_md.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].strip() != "---":
        return {}
    fields: dict[str, str] = {}
    key: str | None = None
    for line in lines[1:]:
        if line.strip() == "---":
            break
        if not line.strip():
            continue
        if line[0].isspace() and key is not None:
            fields[key] = f"{fields[key]} {line.strip()}".strip()
            continue
        if ":" in line:
            k, v = line.split(":", 1)
            key = k.strip()
            v = v.strip().strip('"').strip("'")
            fields[key] = "" if v in (">", ">-", "|", "|-") else v
    return fields


def doctor_skills(errors: list[str], warnings: list[str]) -> None:
    lock_names = set(load_skills_lock().get("skills", {}))
    registry = load_registry().get("skills", {})
    seen: dict[str, str] = {}
    installed = installed_skills()
    for name in sorted(installed):
        skill_md = AGENTS_SKILLS_DIR / name / "SKILL.md"
        fm = extract_frontmatter(skill_md)
        sk_name = fm.get("name", "")
        external = name in lock_names
        sink = warnings if external else errors
        tag = "skill ngoài (skills-lock)" if external else "custom skill"
        if sk_name in seen:
            errors.append(f"[skills] trùng name '{sk_name}': .agents/skills/{seen[sk_name]} và .agents/skills/{name}")
        seen[sk_name] = name
        n_lines = len(skill_md.read_text(encoding="utf-8").splitlines())
        if n_lines > SKILL_MAX_LINES:
            sink.append(f"[skills] {tag} '{name}': SKILL.md {n_lines} dòng > {SKILL_MAX_LINES}")
        desc = fm.get("description", "")
        if len(desc) > SKILL_MAX_DESC:
            sink.append(f"[skills] {tag} '{name}': description {len(desc)} ký tự > {SKILL_MAX_DESC}")
        if name not in registry:
            errors.append(f"[skills] '{name}' chưa có trong blueprints/_shared/context-registry.json (thêm vào skills và một gói trong skillPacks)")
    for name in sorted(lock_names - installed):
        errors.append(f"[skills] skills-lock.json khóa '{name}' nhưng .agents/skills/{name}/SKILL.md không tồn tại")
    for name in sorted(set(registry) - installed):
        errors.append(f"[registry] skill '{name}' có trong context-registry nhưng chưa cài")


def doctor_packs(errors: list[str], warnings: list[str]) -> None:
    """Every registered skill sits in exactly one pack; `extends` points at a framework the SKILL.md really links to."""
    registry = load_registry()
    skills = registry["skills"]
    owner: dict[str, str] = {}
    for pack_id, pack in registry["skillPacks"].items():
        for name in pack.get("skills", []):
            if name not in skills:
                errors.append(f"[packs] gói '{pack_id}' chứa skill '{name}' không có trong registry")
            if name in owner:
                errors.append(f"[packs] skill '{name}' nằm trong hơn một gói: '{owner[name]}' và '{pack_id}'")
            owner.setdefault(name, pack_id)
    for name, spec in skills.items():
        if name not in owner:
            errors.append(f"[packs] skill '{name}' không thuộc gói nào (thêm vào skillPacks)")
        for module in spec.get("modules", {}):
            if not (AGENTS_SKILLS_DIR / name / module / "REFERENCE.md").is_file():
                errors.append(f"[packs] skill '{name}' module '{module}' thiếu {name}/{module}/REFERENCE.md")
        for ref in spec.get("extends", []):
            if not (ROOT / ref).is_file():
                errors.append(f"[packs] skill '{name}' extends '{ref}' không tồn tại")
                continue
            if Path(ref).name not in registry.get("frameworks", {}):
                errors.append(f"[packs] skill '{name}' extends '{ref}' chưa khai báo tác vụ trong frameworks")
            skill_md = AGENTS_SKILLS_DIR / name / "SKILL.md"
            if skill_md.is_file() and Path(ref).name not in skill_md.read_text(encoding="utf-8"):
                errors.append(f"[packs] skill '{name}' extends '{ref}' nhưng SKILL.md không dẫn tới file đó")
    for rule, spec in registry.get("rules", {}).items():
        if spec.get("requiresSkillPack") and spec["requiresSkillPack"] not in registry["skillPacks"]:
            errors.append(f"[packs] rule '{rule}' cần gói '{spec['requiresSkillPack']}' không tồn tại")


def doctor_registry(errors: list[str], warnings: list[str]) -> None:
    registry = load_registry()
    for rule in registry.get("rules", {}):
        if not (ROOT / rule).is_file():
            errors.append(f"[registry] rule '{rule}' không tồn tại")
    listed = set(registry.get("rules", {}))
    if RULES_DIR.is_dir():
        for p in sorted(RULES_DIR.glob("*.md")):
            if rel(p) not in listed:
                warnings.append(f"[registry] {rel(p)} chưa đăng ký task trong context-registry (load-context không trả về)")
    for kb_id in {s.get("domainKnowledge") for s in registry.get("skills", {}).values() if s.get("domainKnowledge")}:
        if not (KNOWLEDGE_DIR / kb_id / "knowledge.json").is_file():
            errors.append(f"[registry] domainKnowledge '{kb_id}' không tồn tại trong knowledge/")


def doctor_knowledge(errors: list[str], warnings: list[str]) -> None:
    registry = load_registry().get("skills", {})
    channels = set(list_channel_ids())
    for kb_dir in list_kb_dirs():
        kb_rel = rel(kb_dir)
        kj = kb_dir / "knowledge.json"
        if not kj.is_file():
            errors.append(f"[knowledge] {kb_rel}/ thiếu knowledge.json")
            continue
        kb = read_json(kj)
        if kb.get("id") != kb_dir.name:
            errors.append(f"[knowledge] {kb_rel}/knowledge.json id='{kb.get('id')}' khác tên thư mục")
        if not (kb_dir / kb.get("index", "INDEX.md")).is_file():
            errors.append(f"[knowledge] {kb_rel}: thiếu {kb.get('index', 'INDEX.md')}")
        for f in kb.get("files", []):
            if not (kb_dir / f).is_file():
                errors.append(f"[knowledge] {kb_rel}: file khai báo '{f}' không tồn tại")
        for ref in kb.get("externalRefs", []):
            if not (ROOT / ref["path"]).is_file():
                errors.append(f"[knowledge] {kb_rel}: externalRef gãy '{ref['path']}'")
        for key, path in (kb.get("voice") or {}).items():
            if isinstance(path, str) and not (ROOT / path).is_file():
                errors.append(f"[knowledge] {kb_rel}: voice.{key} gãy '{path}'")
        for t in kb.get("tasks", []):
            if t not in TASKS:
                errors.append(f"[knowledge] {kb_rel}: task '{t}' không hợp lệ")
        try:
            provided = kb_skills(kb)
        except CtlError as exc:
            errors.append(f"[knowledge] {kb_rel}: {exc}")
            provided = []
        for s in provided:
            if not (AGENTS_SKILLS_DIR / s / "SKILL.md").is_file():
                errors.append(f"[knowledge] {kb_rel}: cung cấp skill '{s}' nhưng skill chưa cài")
            elif registry.get(s, {}).get("domainKnowledge") != kb["id"]:
                errors.append(f"[knowledge] {kb_rel}: skill '{s}' cần domainKnowledge='{kb['id']}' trong context-registry")
        for owner in kb.get("owners", []):
            if owner not in channels:
                warnings.append(f"[knowledge] {kb_rel}: owner '{owner}' chưa có channel manifest")
        for alias in kb.get("aliases", []):
            if not (ROOT / alias["path"]).is_file():
                errors.append(f"[knowledge] {kb_rel}: alias '{alias['path']}' không tồn tại")
        for prov in kb.get("provenance", []):
            src, dst = ROOT / prov["from"], kb_dir / prov["to"]
            if not src.is_file() or not dst.is_file():
                errors.append(f"[knowledge] {kb_rel}: provenance gãy {prov['from']} → {prov['to']}")
                continue
            if sha_file(src) != prov["sha256"]:
                warnings.append(
                    f"[knowledge] {kb_rel}: bản gốc {prov['from']} (deprecated_alias) đã đổi sau khi chép — đồng bộ lại {prov['to']}"
                )
            if sha_file(dst) != prov["sha256"]:
                warnings.append(f"[knowledge] {kb_rel}: bản canonical {prov['to']} đã sửa so với bản chép (ok nếu chủ ý)")


def doctor_blueprints(errors: list[str], warnings: list[str]) -> None:
    categories = load_categories()
    cat_ids = {c["id"] for c in categories}
    registry = load_registry().get("skills", {})
    bp_ids = list_blueprint_ids()
    used: set[str] = set()
    for cat in categories:
        bpp = cat.get("blueprintPath")
        if not bpp:
            errors.append(f"[categories] '{cat['id']}' thiếu blueprintPath")
            continue
        bp_id = bpp.split("/", 1)[-1]
        if not (ROOT / bpp / "blueprint.json").is_file():
            errors.append(f"[categories] '{cat['id']}' blueprintPath '{bpp}' không tồn tại")
            continue
        used.add(bp_id)
        bp = read_json(ROOT / bpp / "blueprint.json")
        if cat["id"] not in bp.get("categories", []):
            errors.append(f"[categories] '{cat['id']}' trỏ tới {bpp} nhưng blueprint không liệt kê category này")
    for bp_id in bp_ids:
        bp_dir = BLUEPRINTS_DIR / bp_id
        try:
            bp = read_json(bp_dir / "blueprint.json")
        except CtlError as exc:
            errors.append(f"[blueprints] {exc}")
            continue
        if bp.get("id") != bp_id:
            errors.append(f"[blueprints] {bp_id}/blueprint.json id='{bp.get('id')}' khác tên thư mục")
        for c in bp.get("categories", []):
            if c not in cat_ids:
                errors.append(f"[blueprints] {bp_id}: category '{c}' không có trong config/categories.json")
        if bp.get("primaryCategory") not in bp.get("categories", []):
            errors.append(f"[blueprints] {bp_id}: primaryCategory phải nằm trong categories")
        if bp_id not in used:
            warnings.append(f"[blueprints] {bp_id}: không category nào trỏ tới (blueprintPath)")
        parts = bp.get("parts", {})
        for p in PART_NAMES:
            if p not in parts:
                errors.append(f"[blueprints] {bp_id}: thiếu part '{p}'")
        for p, payload in parts.items():
            edits = payload.get("skills") if isinstance(payload, dict) else None
            try:
                payload = expand_packs(payload)
            except CtlError as exc:
                errors.append(f"[blueprints] {bp_id}.{p}: {exc}")
                continue
            if isinstance(edits, dict):
                unused = sorted(set(edits.get("$remove", [])) - set(pack_skills(parts[p].get("skillPacks", []))))
                if unused:
                    errors.append(f"[blueprints] {bp_id}.{p}: $remove skill không nằm trong gói đã chọn: {', '.join(unused)}")
            for s in payload.get("skills", []) if isinstance(payload, dict) else []:
                if s not in registry:
                    errors.append(f"[blueprints] {bp_id}.{p}: skill '{s}' không có trong registry")
                elif registry[s].get("domainKnowledge"):
                    errors.append(
                        f"[blueprints] {bp_id}.{p}: skill domain '{s}' không được đặt trong blueprint "
                        f"(phải đến từ kho {registry[s]['domainKnowledge']})"
                    )
            for f in referenced_files(payload):
                if not (ROOT / f).is_file():
                    errors.append(f"[blueprints] {bp_id}.{p}: file tham chiếu gãy '{f}'")
            for s in walk_strings(payload):
                if PROJECT_REF_RE.search(s) and "{channelId}" not in s:
                    errors.append(f"[blueprints] {bp_id}.{p}: blueprint trỏ cứng vào project '{s}' (dùng projects/{{channelId}}/)")
        if not (bp_dir / bp.get("contentTemplates", "content-templates")).is_dir():
            errors.append(f"[blueprints] {bp_id}: thiếu thư mục content-templates/")
        for k in bp.get("defaultKnowledge", []):
            if not (KNOWLEDGE_DIR / k["id"] / "knowledge.json").is_file():
                errors.append(f"[blueprints] {bp_id}: defaultKnowledge '{k['id']}' không tồn tại")


def doctor_channel(cid: str, errors: list[str], warnings: list[str]) -> None:
    tag = f"[channel {cid}]"
    root, manifest = load_manifest(cid)
    try:
        validate_manifest(manifest)
    except CtlError as exc:
        errors.append(f"{tag} {exc}")
        return
    if manifest["channelId"] != cid:
        errors.append(f"{tag} channelId='{manifest['channelId']}' khác thư mục")
    archived = root.parent.resolve() == ARCHIVED_DIR.resolve()
    if archived != (manifest.get("status") == "archived"):
        errors.append(f"{tag} status='{manifest.get('status')}' không khớp vị trí {rel(root)}")
    cats = {c["id"]: c for c in load_categories()}
    try:
        bp = load_blueprint(manifest["extendsBlueprint"])
    except CtlError as exc:
        errors.append(f"{tag} {exc}")
        return
    if manifest["category"] not in cats:
        errors.append(f"{tag} category '{manifest['category']}' không có trong config/categories.json")
    elif manifest["category"] not in bp.get("categories", []):
        errors.append(f"{tag} category '{manifest['category']}' không thuộc blueprint '{bp['id']}'")
    for part in PART_NAMES:
        spec = manifest["parts"][part]
        if spec["mode"] == "extend" and not (root / (spec.get("override") or "")).is_file():
            errors.append(f"{tag} part {part}: thiếu file override '{spec.get('override')}'")
        if spec["mode"] == "fork" and not (root / (spec.get("fork") or "")).is_file():
            errors.append(f"{tag} part {part}: thiếu file fork '{spec.get('fork')}'")
    for mount in manifest["parts"].get("knowledge", []):
        path = mount["path"]
        m = PROJECT_REF_RE.match(path)
        if m and m.group(1) != cid:
            errors.append(f"{tag} knowledge '{mount['id']}' trỏ nhầm vào kho riêng của kênh khác: {path}")
        if not m and path != f"knowledge/{mount['id']}":
            errors.append(f"{tag} knowledge '{mount['id']}' path phải là knowledge/{mount['id']} hoặc projects/{cid}/knowledge/{mount['id']}")
        if not (ROOT / path / "knowledge.json").is_file():
            errors.append(f"{tag} knowledge '{mount['id']}' gãy: {path}/knowledge.json không tồn tại")
            continue
        owners = load_kb(path).get("owners") or []
        if mount.get("access") == "rw" and not m and cid not in owners:
            errors.append(f"{tag} mount 'rw' kho '{mount['id']}' nhưng không nằm trong owners ({', '.join(owners) or 'không ai'})")
    try:
        resolved = resolve_channel(cid)
    except CtlError as exc:
        errors.append(f"{tag} không resolve được: {exc}")
        return
    registry = load_registry().get("skills", {})
    mounted = {k["id"] for k in resolved["knowledge"]}
    installed = installed_skills()
    for s in resolved["skills"]:
        if s not in installed:
            errors.append(f"{tag} skill '{s}' chưa cài trong .agents/skills/")
        dk = registry.get(s, {}).get("domainKnowledge")
        if dk and dk not in mounted:
            errors.append(f"{tag} TRỘN CHÉO: dùng skill domain '{s}' nhưng không mount kho '{dk}'")
    for part, payload in resolved["parts"].items():
        for s in walk_strings(payload):
            for m in PROJECT_REF_RE.finditer(s):
                if m.group(1) != cid:
                    errors.append(f"{tag} part {part} trỏ vào project kênh khác: '{s}'")
        for f in referenced_files(payload):
            if (ROOT / f).is_file():
                continue
            if f.startswith(f"projects/{cid}/"):
                # Dữ liệu riêng của kênh (qa_rules, facts_lock…): kênh lưu trữ không còn project, kênh mới chưa có.
                if not archived:
                    warnings.append(f"{tag} part {part}: dữ liệu kênh chưa có '{f}'")
            else:
                errors.append(f"{tag} part {part}: file tham chiếu gãy '{f}'")
    if (root / LOCK_NAME).is_file():
        lock = read_json(root / LOCK_NAME)
        missing = [p for p in PART_NAMES if p not in lock.get("parts", {})]
        if missing:
            errors.append(f"{tag} origin.lock.json thiếu part: {', '.join(missing)} — chạy sync")
        _, blocking = diff_channel(cid)
        if blocking:
            warnings.append(f"{tag} {blocking} mục lệch lock sẽ chặn sync (xem: channel_ctl.py diff --channel {cid})")
    else:
        errors.append(f"{tag} thiếu origin.lock.json — chạy: python scripts/channel_ctl.py sync --channel {cid}")
    if not archived:
        cfg_path = root / "project.config.json"
        if not cfg_path.is_file():
            errors.append(f"{tag} thiếu project.config.json")
        else:
            cfg = read_json(cfg_path)
            checks = (
                ("category", cfg.get("category"), manifest["category"]),
                ("default_profile", cfg.get("default_profile"), manifest["defaultProfile"]),
                ("theme", cfg.get("theme"), resolved["parts"]["visualTheme"].get("theme")),
                ("packs", sorted(cfg.get("packs", [])), sorted(resolved["parts"]["packs"].get("packs", []))),
            )
            for field, have, want in checks:
                if have != want:
                    errors.append(f"{tag} project.config.json {field}={have!r} lệch manifest/part ({want!r})")
        if manifest.get("contentRoot") != f"content/{cid}":
            warnings.append(f"{tag} contentRoot='{manifest.get('contentRoot')}' (chuẩn: content/{cid})")


def run_doctor() -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    for fn in (doctor_skills, doctor_packs, doctor_registry, doctor_knowledge, doctor_blueprints):
        try:
            fn(errors, warnings)
        except CtlError as exc:
            errors.append(f"[{fn.__name__}] {exc}")
    for cid in list_channel_ids():
        try:
            doctor_channel(cid, errors, warnings)
        except CtlError as exc:
            errors.append(f"[channel {cid}] {exc}")
    if PROJECTS_DIR.is_dir():
        for cfg in sorted(PROJECTS_DIR.glob("*/project.config.json")):
            if not (cfg.parent / MANIFEST_NAME).is_file():
                warnings.append(f"[channels] projects/{cfg.parent.name}/ chưa có channel.manifest.json (chạy channel_ctl.py adopt)")
    return errors, warnings


def cmd_doctor(args: argparse.Namespace) -> int:
    errors, warnings = run_doctor()
    if args.json:
        print(json.dumps({"errors": errors, "warnings": warnings, "channels": list_channel_ids()}, ensure_ascii=False, indent=2))
        return 1 if errors else 0
    print(f"doctor: {len(list_channel_ids())} kênh ({', '.join(list_channel_ids())}), {len(list_blueprint_ids())} blueprint, {len(list_kb_dirs())} kho tri thức")
    for e in errors:
        print(f"  ERROR {e}")
    for w in warnings:
        print(f"  WARN  {w}")
    print(f"DOCTOR {'FAILED' if errors else 'PASSED'}: {len(errors)} lỗi, {len(warnings)} cảnh báo")
    return 1 if errors else 0


# ----------------------------------------------------------------------------- list / remove / sync / CLI


def cmd_list(args: argparse.Namespace) -> int:
    rows = []
    for cid in list_channel_ids():
        try:
            r = resolve_channel(cid)
            rows.append(
                {
                    "channelId": cid,
                    "status": r["status"],
                    "blueprint": r["blueprint"],
                    "category": r["category"],
                    "modes": r["modes"],
                    "knowledge": [{"id": k["id"], "access": k["access"]} for k in r["knowledge"]],
                    "skills": len(r["skills"]),
                    "root": r["channelRoot"],
                }
            )
        except CtlError as exc:
            rows.append({"channelId": cid, "error": str(exc)})
    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
        return 0
    for r in rows:
        if "error" in r:
            print(f"{r['channelId']}: LỖI {r['error']}")
            continue
        non_link = ", ".join(f"{p}:{m}" for p, m in r["modes"].items() if m != "link") or "all link"
        kbs = ", ".join(f"{k['id']}({k['access']})" for k in r["knowledge"])
        print(f"{r['channelId']:<16} {r['status']:<9} bp={r['blueprint']:<18} cat={r['category']:<17} skills={r['skills']:<3} [{non_link}] kb: {kbs}")
    return 0


def cmd_remove(args: argparse.Namespace) -> int:
    cid = require_slug(args.channel, "--channel")
    root, manifest = load_manifest(cid)
    if manifest.get("status") != "draft":
        raise CtlError(f"Chỉ xóa được kênh status=draft (kênh '{cid}' đang '{manifest.get('status')}').")
    if root.parent.resolve() != PROJECTS_DIR.resolve():
        raise CtlError(f"Kênh '{cid}' không nằm trong projects/.")
    targets = [root]
    content_root = ROOT / (manifest.get("contentRoot") or f"content/{cid}")
    if manifest.get("contentRoot") == f"content/{cid}" and content_root.is_dir():
        targets.append(content_root)
    if not args.yes:
        print("Sẽ xóa: " + ", ".join(rel(t) + "/" for t in targets) + "  (thêm --yes để thực hiện)")
        return 1
    for t in targets:
        shutil.rmtree(t)
        print(f"Đã xóa {rel(t)}/")
    return 0


def cmd_sync(args: argparse.Namespace) -> int:
    ids = list_channel_ids() if args.channel == "all" else [require_slug(args.channel, "--channel")]
    for cid in ids:
        sync_channel(cid, accept_ro=args.accept_ro, force=args.force)
    return 0


def build_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(prog="channel_ctl", description="Quản lý kênh: blueprint + knowledge + link/extend/fork.")
    sub = ap.add_subparsers(dest="cmd", required=True)

    def add_common_create(p: argparse.ArgumentParser) -> None:
        p.add_argument("--knowledge", help="kb[:ro|rw],... (mặc định: defaultKnowledge của blueprint / kho của kênh nguồn)")
        p.add_argument("--category", help="category id (mặc định: primaryCategory của blueprint)")
        p.add_argument("--parts", help="part:mode[@blueprint:<id>|@channel:<id>],...")
        p.add_argument("--override", action="append", help="part=JSON cho part extend (lặp lại được)")
        p.add_argument("--title")

    p = sub.add_parser("new", help="tạo kênh mới từ blueprint")
    p.add_argument("--id", required=True)
    p.add_argument("--blueprint", required=True)
    add_common_create(p)
    p.set_defaults(fn=cmd_new)

    p = sub.add_parser("clone", help="custom clone chọn lọc từng part từ kênh khác")
    p.add_argument("--from", dest="src", required=True)
    p.add_argument("--to", dest="dst", required=True)
    add_common_create(p)
    p.set_defaults(fn=cmd_clone)

    p = sub.add_parser("adopt", help="gắn manifest cho project có sẵn (hoặc kênh lưu trữ với --archived)")
    p.add_argument("--id", required=True)
    p.add_argument("--blueprint", required=True)
    p.add_argument("--archived", action="store_true", help="ghi vào channels/_archived/<id>/ (project không còn trong working tree)")
    p.add_argument("--archived-from", help="ghi chú nguồn lưu trữ, ví dụ git:<sha>:projects/<id>")
    p.add_argument("--content-root", help="contentRoot (mặc định content/<id>)")
    add_common_create(p)
    p.set_defaults(fn=cmd_adopt)

    p = sub.add_parser("sync", help="đồng bộ part link, ghép override extend, cập nhật lock")
    p.add_argument("--channel", required=True, help="slug hoặc 'all'")
    p.add_argument("--accept-ro", action="store_true", help="chấp nhận thay đổi trong kho mount ro")
    p.add_argument("--force", action="store_true", help="ghi đè resolved.json bị sửa tay")
    p.set_defaults(fn=cmd_sync)

    p = sub.add_parser("diff", help="so sánh origin.lock.json với nguồn hiện tại")
    p.add_argument("--channel", required=True)
    p.set_defaults(fn=cmd_diff)

    p = sub.add_parser("load-context", help="liệt kê đúng skills/INDEX/rules/data cho kênh × tác vụ")
    p.add_argument("--channel", required=True)
    p.add_argument("--task", required=True, choices=TASKS)
    p.add_argument("--json", action="store_true")
    p.set_defaults(fn=cmd_load_context)

    p = sub.add_parser("doctor", help="kiểm tra skill, knowledge, blueprint, category, kênh")
    p.add_argument("--json", action="store_true")
    p.set_defaults(fn=cmd_doctor)

    p = sub.add_parser("list", help="liệt kê kênh")
    p.add_argument("--json", action="store_true")
    p.set_defaults(fn=cmd_list)

    p = sub.add_parser("remove", help="xóa kênh draft (projects/<id>/ + content/<id>/)")
    p.add_argument("--channel", required=True)
    p.add_argument("--yes", action="store_true")
    p.set_defaults(fn=cmd_remove)
    return ap


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        return int(args.fn(args) or 0)
    except CtlError as exc:
        print(f"Lỗi: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

"""Scaffold a new content item: content/<channel>/01_inbox/YYYY-MM-DD_<slug>/ from the channel's blueprint templates.

Cách gọi cũ `python scripts/new_content.py --slug <slug>` vẫn chạy: kênh mặc định lấy từ
config/studio.config.json -> "default_project". `--legacy-flat` giữ hành vi cũ (content/01_inbox/ + _template).
"""

from __future__ import annotations

import argparse
from datetime import date
import json
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parent.parent
if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")

TEMPLATE_DIR = ROOT / "content" / "01_inbox" / "_template"
INBOX_DIR = ROOT / "content" / "01_inbox"
STUDIO_CONFIG = ROOT / "config" / "studio.config.json"


def normalize_slug(raw_slug: str) -> str:
    """Convert raw slug input into a clean lowercase hyphenated ASCII slug."""
    cleaned = re.sub(r"[^a-zA-Z0-9-]+", "-", raw_slug.strip().lower()).strip("-")
    return re.sub(r"-{2,}", "-", cleaned)


def default_channel() -> str:
    return json.loads(STUDIO_CONFIG.read_text(encoding="utf-8")).get("default_project", "")


def create_content_folder(slug: str, item_date: str | None = None) -> Path:
    """Legacy: create a dated folder in the flat content/01_inbox/ copied from _template."""
    normalized = normalize_slug(slug)
    if not normalized:
        raise ValueError("Slug khong hop le; hay dung chu cai khong dau va dau gach ngang.")
    if not TEMPLATE_DIR.is_dir():
        raise FileNotFoundError(f"Khong tim thay thu muc mau: {TEMPLATE_DIR}")

    prefix = item_date or date.today().isoformat()
    folder_name = f"{prefix}_{normalized}"
    target = INBOX_DIR / folder_name
    if target.exists():
        raise FileExistsError(f"Thu muc da ton tai: {target}")

    shutil.copytree(TEMPLATE_DIR, target)
    brief_path = target / "brief.md"
    if brief_path.is_file():
        content = brief_path.read_text(encoding="utf-8")
        brief_path.write_text(content.replace("YYYY-MM-DD_<slug>", folder_name), encoding="utf-8")
    return target


def create_channel_item(channel: str, slug: str, item_date: str | None = None) -> Path:
    """Create content/<channel>/01_inbox/<date>_<slug>/ from blueprints/<bp>/content-templates/ + item.json."""
    import channel_ctl as ctl

    normalized = normalize_slug(slug)
    if not normalized:
        raise ValueError("Slug khong hop le; hay dung chu cai khong dau va dau gach ngang.")
    resolved = ctl.resolve_channel(channel)
    if resolved["status"] == "archived":
        raise ValueError(f"Kenh '{channel}' dang luu tru (channels/_archived/); clone sang kenh moi truoc.")
    if not resolved["projectRoot"]:
        raise ValueError(f"Kenh '{channel}' khong co projectRoot.")
    blueprint = ctl.load_blueprint(resolved["blueprint"])
    tmpl_dir = ctl.BLUEPRINTS_DIR / resolved["blueprint"] / blueprint.get("contentTemplates", "content-templates")
    if not tmpl_dir.is_dir():
        raise FileNotFoundError(f"Blueprint '{resolved['blueprint']}' thieu {tmpl_dir.relative_to(ROOT).as_posix()}")

    prefix = item_date or date.today().isoformat()
    item_id = f"{prefix}_{normalized}"
    content_root = ROOT / resolved["contentRoot"]
    target = content_root / "01_inbox" / item_id
    for stage in ctl.CONTENT_STAGES:
        if (content_root / stage / item_id).exists():
            raise FileExistsError(f"Item da ton tai: {(content_root / stage / item_id).relative_to(ROOT).as_posix()}")

    voice = resolved["parts"].get("voice", {})
    pillars = next((k["voice"].get("contentPillars") for k in resolved["knowledge"] if (k.get("voice") or {}).get("contentPillars")), None)
    episodes_dir = f"{resolved['projectRoot']}/episodes/"
    values = {
        "ITEM_ID": item_id,
        "CHANNEL_ID": channel,
        "BLUEPRINT": resolved["blueprint"],
        "PROFILE": resolved["defaultProfile"] or "",
        "TARGET_PROJECT": channel,
        "TARGET_EPISODES_DIR": episodes_dir,
        "VOICE_LEVEL": str(voice.get("level", 2)),
        "PRONOUNS": voice.get("pronouns", "mình – mọi người"),
        "KNOWLEDGE_INDEXES": ", ".join(f"`{k['index']}`" for k in resolved["knowledge"]) or "(không)",
        "CONTENT_PILLARS": pillars or "INDEX.md của kho domain",
    }
    target.mkdir(parents=True)
    for src in sorted(tmpl_dir.rglob("*")):
        if not src.is_file():
            continue
        dst = target / src.relative_to(tmpl_dir)
        dst.parent.mkdir(parents=True, exist_ok=True)
        text = src.read_text(encoding="utf-8")
        for key, val in values.items():
            text = text.replace("{{" + key + "}}", val)
        dst.write_text(text, encoding="utf-8")
    item = {
        "schemaVersion": "1.0",
        "itemId": item_id,
        "channel": channel,
        "blueprint": resolved["blueprint"],
        "stage": "01_inbox",
        "targetProject": channel,
        "targetEpisodesDir": episodes_dir,
        "knowledge": [k["id"] for k in resolved["knowledge"]],
        "createdOn": prefix,
        "_doc": "Di chuyển thư mục qua 02_research → 03_scripts → 04_ready; từ 04_ready dựng tập trong targetEpisodesDir.",
    }
    (target / "item.json").write_text(json.dumps(item, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return target


def main() -> int:
    parser = argparse.ArgumentParser(description="Tao item noi dung moi trong content/<channel>/01_inbox/.")
    parser.add_argument("--slug", required=True, help="Ten slug khong dau, vd: bun-bo-hem-kim-long")
    parser.add_argument("--date", default=None, help="Ngay YYYY-MM-DD (mac dinh: hom nay)")
    parser.add_argument("--channel", default=None, help="Kenh (mac dinh: default_project trong config/studio.config.json)")
    parser.add_argument("--legacy-flat", action="store_true", help="Hanh vi cu: content/01_inbox/ phang + _template")
    args = parser.parse_args()

    try:
        if args.legacy_flat:
            created = create_content_folder(args.slug, args.date)
        else:
            import channel_ctl as ctl

            channel = args.channel or default_channel()
            try:
                created = create_channel_item(channel, args.slug, args.date)
            except ctl.CtlError as exc:
                raise ValueError(str(exc)) from exc
    except (ValueError, FileNotFoundError, FileExistsError) as exc:
        print(f"Loi: {exc}", file=sys.stderr)
        return 1

    print(f"Da tao thu muc moi: {created.relative_to(ROOT).as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Scaffold a new Hue content item folder under content/01_inbox/."""

from __future__ import annotations

import argparse
from datetime import date
from pathlib import Path
import re
import shutil
import sys


ROOT = Path(__file__).resolve().parent.parent
TEMPLATE_DIR = ROOT / "content" / "01_inbox" / "_template"
INBOX_DIR = ROOT / "content" / "01_inbox"


def normalize_slug(raw_slug: str) -> str:
    """Convert raw slug input into a clean lowercase hyphenated ASCII slug."""
    cleaned = re.sub(r"[^a-zA-Z0-9-]+", "-", raw_slug.strip().lower()).strip("-")
    return re.sub(r"-{2,}", "-", cleaned)


def create_content_folder(slug: str, item_date: str | None = None) -> Path:
    """Create a dated inbox folder copied from _template."""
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


def main() -> int:
    parser = argparse.ArgumentParser(description="Tao thu muc du an video moi trong content/01_inbox/.")
    parser.add_argument("--slug", required=True, help="Ten slug khong dau, vd: bun-bo-hem-kim-long")
    parser.add_argument("--date", default=None, help="Ngay YYYY-MM-DD (mac dinh: hom nay)")
    args = parser.parse_args()

    try:
        created = create_content_folder(args.slug, args.date)
    except (ValueError, FileNotFoundError, FileExistsError) as exc:
        print(f"Loi: {exc}", file=sys.stderr)
        return 1

    print(f"Da tao thu muc moi: {created.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Ghép các PNG 9:16 thành lưới thumbnail (contact sheet) để soi nhanh độ đồng bộ màu sắc / mật độ.

Ví dụ:
  python -I render_contact_sheet.py --input renders/ep01 --out audit/contact_sheet_AFTER_ep01.png --title "Tập 1 · AFTER"
  python -I render_contact_sheet.py --input renders/_before --recursive --group-by-folder --out audit/contact_sheet_BEFORE.png
  python -I render_contact_sheet.py --pairs audit/before_after_pairs.json --out audit/before_after_comparison.png

--pairs: JSON [{"label": "ep01 cover", "before": "path|null", "after": "path"}] → mỗi hàng là một cặp CŨ | MỚI.
--status: audit_matrix.json để in nhãn PASS/WARN/FAIL dưới từng ô.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from PIL import Image, ImageDraw, ImageFont

PAPER = (245, 239, 230)
INK = (30, 30, 30)
STATUS_COLORS = {"PASS": (46, 125, 70), "WARN": (200, 155, 60), "FAIL": (158, 51, 35), "MISSING": (120, 120, 120)}


def load_font(size: int) -> ImageFont.ImageFont:
    for name in ("arialbd.ttf", "Arial Bold.ttf", "DejaVuSans-Bold.ttf", "segoeuib.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def thumb(path: Path | None, w: int, h: int) -> Image.Image:
    tile = Image.new("RGB", (w, h), (225, 218, 205))
    if path is None or not path.is_file():
        d = ImageDraw.Draw(tile)
        d.rectangle([0, 0, w - 1, h - 1], outline=INK, width=3)
        d.line([0, 0, w, h], fill=(160, 150, 140), width=3)
        d.line([w, 0, 0, h], fill=(160, 150, 140), width=3)
        d.text((12, h // 2 - 12), "CHƯA CÓ ẢNH", font=load_font(20), fill=INK)
        return tile
    img = Image.open(path).convert("RGB")
    img.thumbnail((w, h), Image.LANCZOS)
    tile.paste(img, ((w - img.width) // 2, (h - img.height) // 2))
    ImageDraw.Draw(tile).rectangle([0, 0, w - 1, h - 1], outline=INK, width=3)
    return tile


def load_status(matrix_path: Path | None) -> dict[str, str]:
    if not matrix_path or not matrix_path.is_file():
        return {}
    data = json.loads(matrix_path.read_text(encoding="utf-8"))
    out: dict[str, str] = {}
    for item in data.get("items", []):
        if item.get("file"):
            out[Path(item["file"]).name] = item.get("overall", "")
    return out


def grid_sheet(groups: list[tuple[str, list[Path]]], out: Path, title: str, cols: int, tw: int, status: dict[str, str]) -> None:
    th = int(tw * 16 / 9)
    label_h = 54
    pad = 24
    font_title = load_font(44)
    font_group = load_font(30)
    font_label = load_font(18)
    rows_total = sum(max(1, -(-len(files) // cols)) for _, files in groups)
    width = pad + cols * (tw + pad)
    height = 100 + len(groups) * 56 + rows_total * (th + label_h + pad) + pad
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((pad, 28), title, font=font_title, fill=INK)
    y = 100
    for group_name, files in groups:
        d.text((pad, y), group_name, font=font_group, fill=(43, 45, 66))
        y += 56
        for idx, f in enumerate(files):
            r, c = divmod(idx, cols)
            x0 = pad + c * (tw + pad)
            y0 = y + r * (th + label_h + pad)
            sheet.paste(thumb(f, tw, th), (x0, y0))
            d.text((x0, y0 + th + 6), "(thiếu)" if f.name.startswith("__missing") else f.stem[:34], font=font_label, fill=INK)
            st = "MISSING" if f.name.startswith("__missing") else status.get(f.name)
            if st:
                d.rectangle([x0, y0 + th + 28, x0 + 90, y0 + th + 50], fill=STATUS_COLORS.get(st, INK))
                d.text((x0 + 8, y0 + th + 29), st, font=font_label, fill=(255, 255, 255))
        y += max(1, -(-len(files) // cols)) * (th + label_h + pad)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, optimize=True)
    print(f"Wrote {out} ({width}x{height}, {sum(len(f) for _, f in groups)} ảnh)")


def pairs_sheet(pairs: list[dict], out: Path, title: str, tw: int) -> None:
    th = int(tw * 16 / 9)
    pad = 24
    label_w = 230
    font_title = load_font(44)
    font = load_font(24)
    width = pad + label_w + 2 * (tw + pad)
    height = 150 + len(pairs) * (th + pad) + pad
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((pad, 24), title, font=font_title, fill=INK)
    d.text((pad + label_w, 100), "CŨ (archive)", font=font, fill=(158, 51, 35))
    d.text((pad + label_w + tw + pad, 100), "MỚI (rebuild)", font=font, fill=(46, 125, 70))
    y = 150
    for p in pairs:
        d.text((pad, y + th // 2 - 14), p["label"][:18], font=font, fill=INK)
        before = Path(p["before"]) if p.get("before") else None
        after = Path(p["after"]) if p.get("after") else None
        sheet.paste(thumb(before, tw, th), (pad + label_w, y))
        sheet.paste(thumb(after, tw, th), (pad + label_w + tw + pad, y))
        y += th + pad
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, optimize=True)
    print(f"Wrote {out} ({len(pairs)} cặp)")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", type=Path, help="Thư mục chứa PNG")
    ap.add_argument("--recursive", action="store_true")
    ap.add_argument("--group-by-folder", action="store_true", help="Mỗi thư mục con (epXX) thành một nhóm hàng")
    ap.add_argument("--pairs", type=Path, help="JSON cặp before/after")
    ap.add_argument("--groups", type=Path, help='JSON {"ep01": ["a.png", null, ...]} (null = ô CHƯA CÓ ẢNH)')
    ap.add_argument("--status", type=Path, help="audit_matrix.json để in nhãn PASS/WARN/FAIL")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--title", default="Contact sheet")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--thumb-width", type=int, default=270)
    a = ap.parse_args()

    if a.pairs:
        pairs_sheet(json.loads(a.pairs.read_text(encoding="utf-8")), a.out, a.title, a.thumb_width)
        return 0
    if a.groups:
        spec = json.loads(a.groups.read_text(encoding="utf-8"))
        grouped = [(k, [Path(p) if p else Path(f"__missing_{k}_{i}.png") for i, p in enumerate(v)]) for k, v in spec.items()]
        grid_sheet(grouped, a.out, a.title, a.cols, a.thumb_width, load_status(a.status))
        return 0
    if not a.input:
        ap.error("Cần --input, --groups hoặc --pairs")
    files = sorted(a.input.rglob("*.png") if a.recursive else a.input.glob("*.png"))
    if a.group_by_folder:
        groups: dict[str, list[Path]] = {}
        for f in files:
            groups.setdefault(f.parent.name, []).append(f)
        grouped = sorted(groups.items())
    else:
        grouped = [(a.input.name, files)]
    grid_sheet(grouped, a.out, a.title, a.cols, a.thumb_width, load_status(a.status))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

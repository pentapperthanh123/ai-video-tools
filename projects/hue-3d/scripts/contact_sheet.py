"""Tile PNG frames of a folder into one contact sheet (labels = file stems). Usage: contact_sheet.py <dir> <out.png> [cols] [thumb_w]"""
from __future__ import annotations

import sys
from pathlib import Path
from PIL import Image, ImageDraw

d, out = Path(sys.argv[1]), Path(sys.argv[2])
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 300
files = sorted(d.glob("*.png"), key=lambda p: int("".join(c for c in p.stem if c.isdigit()) or 0))
ims = [Image.open(f).convert("RGB") for f in files]
th = int(tw * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 22)), "white")
dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * tw, (i // cols) * (th + 22)
    sheet.paste(im.resize((tw, th)), (x, y + 22))
    dr.text((x + 4, y + 4), f.stem, fill="black")
out.parent.mkdir(parents=True, exist_ok=True)
sheet.save(out)
print(out)

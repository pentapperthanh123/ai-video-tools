#!/usr/bin/env python3
"""Turn an archival photo into a palette-matched comic card (PNG).

Pipeline: centre-crop to aspect -> grayscale -> duotone (ink #1E1E1E -> paper #F5EFE6,
optional sepia/river tint) -> halftone dot overlay -> white polaroid border + ink outline
+ hard drop shadow (bottom-right). No text is drawn: captions/credits are rendered by the
Remotion layer (Polaroid component) so Vietnamese diacritics stay crisp.

Usage:
  python -I stylize_photo_card.py IN.jpg OUT.png [--width 900] [--aspect 4:3]
         [--tone sepia|river|neutral] [--dot 7] [--no-frame]
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps

INK = (30, 30, 30)
PAPER = (245, 239, 230)
TONES = {
    "neutral": (INK, PAPER),
    "sepia": ((52, 36, 26), (238, 222, 190)),
    "river": ((24, 44, 52), (214, 230, 232)),
}


def centre_crop(img: Image.Image, aspect: float) -> Image.Image:
    w, h = img.size
    if w / h > aspect:
        nw = int(h * aspect)
        x = (w - nw) // 2
        return img.crop((x, 0, x + nw, h))
    nh = int(w / aspect)
    y = (h - nh) // 2
    return img.crop((0, y, w, y + nh))


def halftone(gray: Image.Image, dot: int) -> Image.Image:
    """Return an L-mode mask (255 = ink dot) of a classic halftone screen."""
    w, h = gray.size
    small = gray.resize((max(1, w // dot), max(1, h // dot)), Image.BILINEAR)
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    for j in range(small.height):
        for i in range(small.width):
            v = small.getpixel((i, j))
            r = (1 - v / 255) * dot * 0.62
            if r > 0.4:
                cx, cy = i * dot + dot / 2, j * dot + dot / 2
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    return mask


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src", type=Path)
    ap.add_argument("dst", type=Path)
    ap.add_argument("--width", type=int, default=900)
    ap.add_argument("--aspect", default="4:3")
    ap.add_argument("--tone", choices=sorted(TONES), default="sepia")
    ap.add_argument("--dot", type=int, default=7, help="halftone cell in px (0 = off)")
    ap.add_argument("--no-frame", action="store_true")
    a = ap.parse_args()

    num, den = (float(x) for x in a.aspect.split(":"))
    img = Image.open(a.src).convert("RGB")
    img = centre_crop(img, num / den)
    img = img.resize((a.width, int(a.width * den / num)), Image.LANCZOS)

    gray = ImageOps.autocontrast(ImageOps.grayscale(img), cutoff=1)
    dark, light = TONES[a.tone]
    toned = ImageOps.colorize(gray, black=dark, white=light)

    if a.dot > 0:
        mask = halftone(gray, a.dot)
        ink_layer = Image.new("RGB", toned.size, dark)
        dots = Image.composite(ink_layer, toned, mask)
        toned = Image.blend(toned, dots, 0.28)

    # light paper grain via multiply of a noise-free vignette
    vignette = Image.radial_gradient("L").resize(toned.size).point(lambda v: 255 - int(v * 0.18))
    toned = ImageChops.multiply(toned, Image.merge("RGB", (vignette,) * 3))

    if a.no_frame:
        out = toned
    else:
        pad, bottom, line, shadow = 28, 96, 6, 14
        cw, ch = toned.width + pad * 2, toned.height + pad + bottom
        out = Image.new("RGBA", (cw + shadow, ch + shadow), (0, 0, 0, 0))
        d = ImageDraw.Draw(out)
        d.rounded_rectangle((shadow, shadow, cw + shadow - 1, ch + shadow - 1), radius=10, fill=INK + (255,))
        d.rounded_rectangle((0, 0, cw - 1, ch - 1), radius=10, fill=(255, 253, 247, 255), outline=INK + (255,), width=line)
        out.paste(toned, (pad, pad))
        d.rectangle((pad - 3, pad - 3, pad + toned.width + 2, pad + toned.height + 2), outline=INK + (255,), width=4)

    a.dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(a.dst)
    print(f"OK {a.src.name} -> {a.dst} ({out.width}x{out.height}, tone={a.tone})")
    return 0


if __name__ == "__main__":
    sys.exit(main())

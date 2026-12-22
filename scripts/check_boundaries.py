"""Enforce strict unidirectional dependency boundaries and forbid domain/path hardcodes in core/ & packs/."""

from __future__ import annotations

import pathlib
import re
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = pathlib.Path(__file__).resolve().parent.parent

FORBIDDEN_IMPORT_RE = {
    "core": re.compile(r"""(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"](?:@?(?:themes|packs|projects)(?:/|\\)|(?:\.\./)+(?:themes|packs|projects)(?:/|\\))""", re.M),
    "themes": re.compile(r"""(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"](?:@?(?:packs|projects)(?:/|\\)|(?:\.\./)+(?:packs|projects)(?:/|\\)|react|remotion)""", re.M),
    "packs": re.compile(r"""(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"](?:@?projects(?:/|\\)|(?:\.\./)+projects(?:/|\\))""", re.M),
}

DOMAIN_HARDCODE_RE = re.compile(
    r"(Huế|Trường Tiền|Tràng Tiền|Thiên Mụ|Phước Duyên|Hương Giang|Phú Xuân|Nguyễn Hoàng|Thảo Long|Bạch Hổ|Dã Viên|Mèo Mệ|Eiffel|Gia Long|Minh Mạng|Tự Đức|Khải Định|Bảo Đại|hue-history|huecuatui|C:\\\\|D:\\\\|F:\\\\|f:/huecuatui)",
    re.I,
)
# Canvas-size literals in core/packs = pixel hardcode (positions must be 0..1 ratios of the container).
PIXEL_RE = re.compile(r"(?<![\w.#])(1080|1920|984|1280)(?![\w.])")
ABS_PATH_RE = re.compile(r"(C:\\\\|D:\\\\|F:\\\\|[A-Za-z]:/huecuatui)", re.I)

SCAN_EXTS = {".ts", ".tsx", ".js", ".mjs", ".py", ".json"}


def scan_layer(layer: str, check_domain: bool = False) -> list[str]:
    base = ROOT / layer
    if not base.is_dir():
        return []
    violations: list[str] = []
    imp_pat = FORBIDDEN_IMPORT_RE.get(layer)

    for p in sorted(base.rglob("*")):
        if not p.is_file() or p.suffix.lower() not in SCAN_EXTS:
            continue
        if "__pycache__" in p.parts or "node_modules" in p.parts:
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        rel = p.relative_to(ROOT).as_posix()

        if imp_pat:
            for m in imp_pat.finditer(txt):
                line = txt[: m.start()].count("\n") + 1
                violations.append(f"[IMPORT_BOUNDARY] {rel}:{line} -> forbidden import `{m.group(0).strip()}`")

        # Never hardcode drive paths anywhere in core, themes, packs
        for m in ABS_PATH_RE.finditer(txt):
            line = txt[: m.start()].count("\n") + 1
            violations.append(f"[ABS_PATH] {rel}:{line} -> `{m.group(0)}`")

        if layer in ("core", "packs") and p.suffix in (".ts", ".tsx") and "schema" not in p.parts:
            for m in PIXEL_RE.finditer(txt):
                line = txt[: m.start()].count("\n") + 1
                violations.append(f"[PIXEL_HARDCODE] {rel}:{line} -> `{m.group(0)}`")

        if check_domain:
            for m in DOMAIN_HARDCODE_RE.finditer(txt):
                line = txt[: m.start()].count("\n") + 1
                violations.append(f"[DOMAIN_HARDCODE] {rel}:{line} -> `{m.group(0)}`")
    return violations


def main() -> int:
    all_v: list[str] = []
    all_v.extend(scan_layer("core", check_domain=True))
    all_v.extend(scan_layer("themes", check_domain=True))
    all_v.extend(scan_layer("packs", check_domain=True))

    if all_v:
        print(f"BOUNDARY CHECK FAILED ({len(all_v)} violation(s)):")
        for v in all_v:
            print(" ", v)
        return 1
    print("BOUNDARY CHECK PASSED: core/, themes/, packs/ have 0 reverse imports, 0 domain hardcodes, 0 drive paths, 0 canvas-pixel literals.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())


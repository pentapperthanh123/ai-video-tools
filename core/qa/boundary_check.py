"""One-way dependencies and deterministic rendering, checked on parsed code instead of raw text.

  Python (AST)      core/ must not import themes, packs, projects, apps, scripts; no drive-absolute path literals;
                    no unseeded random in core/
  TS/TSX/JS         core/ → themes|packs|projects, themes/ → packs|projects, packs/ → projects are forbidden, for
                    static, dynamic and re-export imports; no Math.random() / Date.now() / useFrame() in render code

Comments are ignored. Complements scripts/check_boundaries.py (channel facts and canvas pixels).
Usage: python core/qa/boundary_check.py      exit 1 when something is found
"""

from __future__ import annotations

import ast
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FORBIDDEN = {"core": ("themes", "packs", "projects", "apps", "scripts"), "themes": ("packs", "projects", "apps"), "packs": ("projects", "apps")}
TS_EXT = {".ts", ".tsx", ".js", ".mjs"}
SKIP = {"node_modules", "__pycache__", "generated", "schema"}
DRIVE_PATH = re.compile(r"^[A-Za-z]:[\\/]+[\w .-]{2}")  # two characters: a regex like I:\s+ is not a path
TS_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(["'])([^"'\n]+)\1""")
TS_STRING = re.compile(r"""(["'`])([A-Za-z]:[\\/][^"'`\n]*)\1""")
NON_DETERMINISTIC = {"Math.random()": re.compile(r"\bMath\s*\.\s*random\s*\("), "Date.now()": re.compile(r"\bDate\s*\.\s*now\s*\("), "useFrame()": re.compile(r"\buseFrame\s*\(")}
#: string literals are matched first, so "//" inside a URL is not taken for a comment
TS_COMMENT = re.compile(r"""("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|/\*.*?\*/|//[^\n]*""", re.S)
RANDOM_CALLS = {"random", "randint", "uniform", "choice", "shuffle", "sample", "gauss"}


def strip_ts_comments(src: str) -> str:
    """Blanks comments but keeps line numbers."""
    return TS_COMMENT.sub(lambda m: m.group(1) or "\n" * m.group(0).count("\n"), src)


def check_python(src: str, layer: str) -> list[tuple[int, str]]:
    out: list[tuple[int, str]] = []
    for n in ast.walk(ast.parse(src)):
        names = [a.name for a in n.names] if isinstance(n, ast.Import) else [n.module or ""] if isinstance(n, ast.ImportFrom) and n.level == 0 else []
        out += [(n.lineno, f"import ngược `{m}`") for m in names if m.split(".")[0] in FORBIDDEN[layer]]
        if isinstance(n, ast.Constant) and isinstance(n.value, str) and DRIVE_PATH.match(n.value):
            out.append((n.lineno, f"đường dẫn tuyệt đối {n.value[:40]!r}"))
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and isinstance(n.func.value, ast.Name) and n.func.value.id == "random" and n.func.attr in RANDOM_CALLS:
            out.append((n.lineno, f"random.{n.func.attr}() không có seed"))
    return out


def ts_target(spec: str, file_dir: tuple[str, ...]) -> str | None:
    """First folder (from the studio root) an import points to; None for npm packages and the same layer."""
    if spec.startswith("."):
        parts = list(file_dir)
        for seg in spec.split("/"):
            if seg == "..":
                parts = parts[:-1]
            elif seg not in (".", ""):
                parts.append(seg)
        return parts[0] if parts else None
    m = re.match(r"@(themes|packs|projects|core)(?:/|$)", spec)
    return m.group(1) if m else None


def check_ts(src: str, layer: str, file_dir: tuple[str, ...]) -> list[tuple[int, str]]:
    code = strip_ts_comments(src)
    line = lambda pos: code.count("\n", 0, pos) + 1  # noqa: E731
    out = [(line(m.start()), f"import ngược `{m.group(2)}`") for m in TS_IMPORT.finditer(code) if ts_target(m.group(2), file_dir) in FORBIDDEN[layer]]
    out += [(line(m.start()), f"đường dẫn tuyệt đối {m.group(2)[:40]!r}") for m in TS_STRING.finditer(code)]
    for name, rx in NON_DETERMINISTIC.items():
        out += [(line(m.start()), f"{name} làm khung hình khác nhau giữa các lần render") for m in rx.finditer(code)]
    return out


def check_tree(root: Path = ROOT) -> list[str]:
    found = []
    for layer in FORBIDDEN:
        for p in sorted((root / layer).rglob("*")):
            r = p.relative_to(root)
            if not p.is_file() or SKIP & set(r.parts):
                continue
            if p.suffix == ".py":
                hits = check_python(p.read_text(encoding="utf-8"), layer)
            elif p.suffix in TS_EXT:
                hits = check_ts(p.read_text(encoding="utf-8"), layer, r.parts[:-1])
            else:
                continue
            found += [f"{r.as_posix()}:{ln}: {msg}" for ln, msg in sorted(hits)]
    return found


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    found = check_tree()
    for f in found:
        print(f"  {f}")
    print(f"boundary_check: {'KHÔNG ĐẠT, ' + str(len(found)) + ' vi phạm' if found else 'ĐẠT'}")
    return 1 if found else 0


if __name__ == "__main__":
    raise SystemExit(main())

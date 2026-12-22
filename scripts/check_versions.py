"""Gate: remotion + every @remotion/* dependency pinned EXACTLY (no ^/~) to one identical version, matching node_modules.

Usage: python scripts/check_versions.py
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "video"


def main() -> int:
    pkg = json.loads((ENGINE / "package.json").read_text(encoding="utf-8"))
    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    fam = {k: v for k, v in deps.items() if k == "remotion" or k.startswith("@remotion/")}
    problems = []
    for name, spec in sorted(fam.items()):
        installed = json.loads((ENGINE / "node_modules" / name / "package.json").read_text(encoding="utf-8"))["version"]
        exact = bool(re.fullmatch(r"\d+\.\d+\.\d+", spec))
        print(f"  {name:32s} spec={spec:10s} installed={installed:10s} {'OK' if exact and spec == installed else 'FAIL'}")
        if not exact:
            problems.append(f"{name}: range spec {spec}")
        elif spec != installed:
            problems.append(f"{name}: spec {spec} != installed {installed}")
    versions = set(fam.values())
    if len(versions) != 1:
        problems.append(f"remotion family has {len(versions)} different versions: {sorted(versions)}")
    loose = {k: v for k, v in deps.items() if not re.fullmatch(r"\d+\.\d+\.\d+", v)}
    if loose:
        print(f"  (info) non-exact specs outside the remotion family: {loose}")
    if problems:
        print("VERSION CHECK FAILED:\n  " + "\n  ".join(problems))
        return 1
    print(f"VERSION CHECK PASSED: {len(fam)} packages, all exactly {versions.pop()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

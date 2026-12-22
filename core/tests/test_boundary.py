"""core/qa/boundary_check.py on small sources. Run: python -m unittest core.tests.test_boundary"""

from __future__ import annotations

import unittest

from core.qa.boundary_check import check_python, check_tree, check_ts

DRIVE = "E" + ":/work/out"
# Samples write `~` for "@" and `^` for "../../", so scripts/check_boundaries.py does not read them as real imports.
expand = lambda s: s.replace("~", "@").replace("^", "../../")  # noqa: E731


class BoundaryTests(unittest.TestCase):
    def ts(self, src: str, layer: str = "core", d: tuple[str, ...] = ("core", "engine")) -> int:
        return len(check_ts(expand(src), layer, d))

    def test_ts_imports(self) -> None:
        bad = ('import x from "~packs/a";', 'export * from "^projects/b/src";', 'const x = import("~themes/index");', 'import "^packs/p";', 'import {\n  a,\n} from "^themes";')
        self.assertEqual([self.ts(s) for s in bad], [1] * len(bad))
        good = ('import x from "../layout/qa";', 'import r from "remotion";', '// import x from "~packs/a";', '/* from "~projects/a" */', 'const u = "https://x.y/packs/";', 'import t from "../contracts/theme";')
        self.assertEqual([self.ts(s) for s in good], [0] * len(good))
        self.assertEqual(self.ts('import { q } from "^core/layout/qa";', "packs", ("packs", "p")), 0)
        self.assertEqual(self.ts('import x from "~projects/a";', "packs", ("packs", "p")), 1)

    def test_ts_determinism_and_paths(self) -> None:
        self.assertEqual(self.ts("const a = Math.random(); // ok"), 1)
        self.assertEqual(self.ts("// never use Math.random() here"), 0)
        self.assertEqual(self.ts("useFrame(() => {});"), 1)
        self.assertEqual(self.ts(f'const p = "{DRIVE}";'), 1)

    def test_python(self) -> None:
        n = lambda s: len(check_python(s, "core"))  # noqa: E731
        self.assertEqual([n(s) for s in ("import packs.a", "from projects.x import y", f"P = '{DRIVE}'", "import random\nrandom.random()")], [1, 1, 1, 1])
        self.assertEqual([n(s) for s in ("from core.io import a", "'from packs import a'", r"R = r'I:\s*x'", "from . import b")], [0, 0, 0, 0])

    def test_repository_is_clean(self) -> None:
        self.assertEqual(check_tree(), [])


if __name__ == "__main__":
    unittest.main()

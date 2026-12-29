"""Root layout and documentation link checks of scripts/validate_workspace.py."""

from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import validate_workspace as vw


class WorkspaceDocsTest(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "docs").mkdir()
        (self.root / "docs" / "a.md").write_text("# A\n\n## Đặt file ở đâu\n\n```text\n# không phải đề mục\n```\n", encoding="utf-8")

    def readme(self, text: str) -> list[str]:
        (self.root / "README.md").write_text(text, encoding="utf-8")
        return vw.check_doc_links(self.root)

    def test_valid_links_pass(self) -> None:
        self.assertEqual(self.readme("[a](docs/a.md) [b](docs/a.md#đặt-file-ở-đâu) [c](https://example.com/x) [d](docs/)"), [])

    def test_missing_file_is_reported(self) -> None:
        self.assertEqual(len(self.readme("[a](docs/none.md)")), 1)

    def test_missing_anchor_is_reported(self) -> None:
        self.assertEqual(len(self.readme("[a](docs/a.md#không-phải-đề-mục)")), 1)

    def test_links_inside_code_are_ignored(self) -> None:
        self.assertEqual(self.readme("`[a](x.md)`\n\n```md\n[b](y.md)\n```\n"), [])

    def test_unknown_root_entry_warns(self) -> None:
        (self.root / "tmp_check").mkdir()
        self.assertEqual(len(vw.check_root_entries(self.root)), 1)


if __name__ == "__main__":
    unittest.main()

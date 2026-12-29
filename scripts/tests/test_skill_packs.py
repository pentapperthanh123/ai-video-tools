"""Tests for skillPacks / extends in scripts/channel_ctl.py. Run: python -m unittest scripts.tests.test_skill_packs"""

from __future__ import annotations

import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import channel_ctl as ctl  # noqa: E402

RAW = json.loads(ctl.REGISTRY_PATH.read_text(encoding="utf-8"))


class SkillPackTests(unittest.TestCase):
    def with_registry(self, edit) -> None:
        """Point channel_ctl at an edited copy of the real registry."""
        reg = copy.deepcopy(RAW)
        edit(reg)
        tmp = tempfile.TemporaryDirectory(dir=ctl.ROOT / "scripts" / "tests")  # rel() needs a path inside the repo
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / "registry.json"
        path.write_text(json.dumps(reg, ensure_ascii=False), encoding="utf-8")
        patch = mock.patch.object(ctl, "REGISTRY_PATH", path)
        patch.start()
        self.addCleanup(patch.stop)

    def pack_errors(self) -> str:
        errors: list[str] = []
        ctl.doctor_packs(errors, [])
        return "\n".join(errors)

    def test_repo_registry_is_clean(self) -> None:
        self.assertEqual(self.pack_errors(), "")

    def test_list_adds_and_dict_edits(self) -> None:
        core = RAW["skillPacks"]["core"]["skills"]
        self.assertEqual(ctl.expand_packs({"skillPacks": ["core"], "skills": ["x", core[0]]})["skills"], [*core, "x"])
        self.assertEqual(ctl.expand_packs({"skillPacks": ["core"], "skills": {"$remove": [core[0]]}})["skills"], core[1:])
        self.assertEqual(ctl.expand_packs({"skills": ["x"]}), {"skills": ["x"]})

    def test_unknown_pack(self) -> None:
        with self.assertRaises(ctl.CtlError):
            ctl.expand_packs({"skillPacks": ["nope"]})

    def test_channel_override_adds_a_pack_then_edits_it(self) -> None:
        root, manifest = ctl.load_manifest("hue-3d")
        manifest = copy.deepcopy(manifest)
        with tempfile.TemporaryDirectory() as tmp:
            override = Path(tmp) / "categorySkills.json"
            override.write_text('{"skillPacks": ["workspace"], "skills": {"$remove": ["repo-hygiene"]}}', encoding="utf-8")
            manifest["parts"]["categorySkills"] = {"mode": "extend", "source": "blueprint:3d-showcase", "override": str(override)}
            with mock.patch.object(ctl, "load_manifest", return_value=(root, manifest)):
                part = ctl.effective_part("hue-3d", "categorySkills")
        self.assertIn("watch", part["skills"])
        self.assertIn("threejs", part["skills"])
        self.assertNotIn("repo-hygiene", part["skills"])
        self.assertNotIn("skillPacks", part)

    def test_extended_framework_is_returned_with_the_skill(self) -> None:
        ctx = ctl.build_context("hue-3d", "script")
        self.assertIn("hue-reup-adapter", ctx["skills"])
        self.assertIn("blueprints/heritage-reup/skills/reup-adapter.framework.md", ctx["frameworks"])

    def test_router_modules_follow_the_task(self) -> None:
        self.assertEqual(ctl.build_context("hue-3d", "qa")["modules"]["threejs"], ["threejs-performance"])
        self.assertNotIn("remotion-maps", ctl.build_context("hue-3d", "visual")["modules"]["remotion-best-practices"])

    def test_doctor_reports_missing_module(self) -> None:
        self.with_registry(lambda r: r["skills"]["threejs"]["modules"].update({"threejs-none": {"tasks": ["3d"]}}))
        self.assertIn("module 'threejs-none' thiếu", self.pack_errors())

    def test_doctor_reports_skill_without_pack(self) -> None:
        self.with_registry(lambda r: r["skillPacks"]["workspace"]["skills"].remove("watch"))
        self.assertIn("'watch' không thuộc gói nào", self.pack_errors())

    def test_doctor_reports_skill_in_two_packs(self) -> None:
        self.with_registry(lambda r: r["skillPacks"]["core"]["skills"].append("watch"))
        self.assertIn("nằm trong hơn một gói", self.pack_errors())

    def test_doctor_reports_broken_extends(self) -> None:
        self.with_registry(lambda r: r["skills"]["hue-3d-short"].update(extends=["blueprints/none.framework.md"]))
        self.assertIn("không tồn tại", self.pack_errors())

    def test_doctor_reports_unknown_pack_in_blueprint(self) -> None:
        self.with_registry(lambda r: r["skillPacks"].pop("remotion"))
        errors: list[str] = []
        ctl.doctor_blueprints(errors, [])
        self.assertIn("Gói skill 'remotion' không có", "\n".join(errors))


if __name__ == "__main__":
    unittest.main()

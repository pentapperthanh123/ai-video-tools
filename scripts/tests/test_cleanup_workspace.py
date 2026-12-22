"""Tests for scripts/cleanup_workspace.py on a throw-away workspace. Run: python -m unittest scripts.tests.test_cleanup_workspace"""

from __future__ import annotations

import datetime as dt
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import cleanup_workspace as cw  # noqa: E402
import studio_paths as sp  # noqa: E402

REPO = Path(__file__).resolve().parents[2]


class CleanupTests(unittest.TestCase):
    def setUp(self) -> None:
        self.root = Path(tempfile.mkdtemp(prefix="hygiene_"))
        self.addCleanup(shutil.rmtree, self.root, ignore_errors=True)
        old = cw.ROOT
        cw.ROOT = self.root
        self.addCleanup(setattr, cw, "ROOT", old)
        self.put("config/hygiene_rules.json", (REPO / "config/hygiene_rules.json").read_text(encoding="utf-8"))
        self.put("audit/a.log", "orphan")
        self.put("audit/used.log", "still used")
        self.put("audit/before_shots/x.png", "x")
        self.put("audit/dom_geometry_ep01.json", "{}")
        self.put("audit/mystery.bin", "?")
        self.put("scripts/tool.py", 'OUT = "audit/used.log"\nq = f"dom_geometry_{ep}.json"\n')

    def put(self, rel: str, text: str) -> Path:
        p = self.root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        return p

    def items(self) -> dict:
        return {i["path"]: i for i in cw.scan(self.root)["items"]}

    def override(self, where: str, *targets: dict, **extra: object) -> None:
        self.put(f"{where}/hygiene.override.json", json.dumps({"schemaVersion": "1.0", "targets": list(targets), **extra}))

    def cli(self, *args: str) -> tuple[int, str]:
        buf = StringIO()
        with redirect_stdout(buf), redirect_stderr(buf):
            code = cw.main(list(args))
        return code, buf.getvalue()

    def test_scan_classifies_and_moves_nothing(self) -> None:
        i = self.items()
        self.assertEqual((i["audit/a.log"]["status"], i["audit/a.log"]["action"]), ("ORPHAN", "quarantine"))
        self.assertEqual((i["audit/used.log"]["status"], i["audit/used.log"]["action"]), ("REFERENCED", "none"))
        self.assertEqual(i["audit/dom_geometry_ep01.json"]["references"][0]["kind"], "pattern")
        self.assertEqual(i["audit/mystery.bin"]["class"], "MANUAL_REVIEW")
        self.assertTrue((self.root / "audit/a.log").is_file())

    def test_quarantine_then_restore_round_trip(self) -> None:
        manifest, moved, _ = cw.apply_plan(self.root, cw.scan(self.root))
        self.assertEqual({e["from"] for e in moved}, {"audit/a.log", "audit/before_shots"})
        store = self.root / "audit/_quarantine" / dt.date.today().isoformat()
        self.assertEqual((store / "audit/before_shots/x.png").read_text(encoding="utf-8"), "x")
        self.assertFalse((self.root / "audit/a.log").exists())
        self.assertTrue((self.root / "audit/used.log").exists())
        done, problems = cw.restore(self.root, manifest)
        self.assertEqual((sorted(done), problems), (["audit/a.log", "audit/before_shots"], []))
        self.assertEqual((self.root / "audit/a.log").read_text(encoding="utf-8"), "orphan")
        self.assertEqual(cw.restore(self.root, manifest), ([], []), "second restore is a no-op")

    def test_second_apply_same_day_keeps_first_batch(self) -> None:
        first, _, _ = cw.apply_plan(self.root, cw.scan(self.root))
        self.put("audit/a.log", "new content")
        second, _, _ = cw.apply_plan(self.root, cw.scan(self.root))
        self.assertNotEqual(first, second)
        self.assertEqual((first.parent / "audit/a.log").read_text(encoding="utf-8"), "orphan")

    def test_apply_skips_entries_changed_since_plan(self) -> None:
        plan = cw.scan(self.root)
        self.put("audit/a.log", "edited after scan")
        self.put("scripts/late.py", 'p = root / "audit" / "before_shots"\n')
        manifest, moved, skipped = cw.apply_plan(self.root, plan)
        self.assertEqual((manifest, moved), (None, []))
        self.assertTrue(any("nội dung đã đổi" in s for s in skipped) and any("REFERENCED" in s for s in skipped), skipped)

    def test_plan_paths_are_checked(self) -> None:
        unsafe = ("../x", "audit/../core", "audit", "C:/x", "audit\\..\\core", "audit/_quarantine/2026-01-01", ".git/config", ".", "knowledge/kb", "skills-lock.json", "a/node_modules/b")
        for bad in (*unsafe, "content/ep", "audit/used.log"):
            plan = cw.scan(self.root)
            plan["items"] = [{"path": bad, "scope": "audit_flat", "action": "quarantine", "sha256": None}]
            if bad in unsafe:
                with self.assertRaises(ValueError, msg=bad):
                    cw.apply_plan(self.root, plan)
            else:  # well-formed, but no target offers it
                self.assertEqual(cw.apply_plan(self.root, plan)[:2], (None, []), bad)

    def test_restore_never_overwrites_and_checks_hash(self) -> None:
        manifest, _, _ = cw.apply_plan(self.root, cw.scan(self.root))
        self.put("audit/a.log", "someone made a new one")
        (manifest.parent / "audit/before_shots/x.png").write_text("tampered", encoding="utf-8")
        done, problems = cw.restore(self.root, manifest)
        self.assertEqual((done, len(problems)), ([], 2))
        self.assertEqual((self.root / "audit/a.log").read_text(encoding="utf-8"), "someone made a new one")

    def test_purge_needs_confirm_and_age(self) -> None:
        manifest, _, _ = cw.apply_plan(self.root, cw.scan(self.root))
        old = manifest.parent.with_name((dt.date.today() - dt.timedelta(days=10)).isoformat())
        manifest.parent.rename(old)
        foreign = self.put("audit/_quarantine/keep_me/notes.txt", "not ours").parent
        self.cli("apply", "--purge-quarantine-older-than", "30", "--confirm")
        self.cli("apply", "--purge-quarantine-older-than", "7")
        self.assertTrue(old.is_dir())
        self.assertEqual(self.cli("apply", "--plan", "x.json", "--confirm")[0], 2)
        self.cli("apply", "--purge-quarantine-older-than", "7", "--confirm")
        self.assertFalse(old.exists())
        self.assertTrue(foreign.is_dir())

    def test_runs_keep_newest_per_channel_and_zip_older(self) -> None:
        self.put("projects/ch/x.txt", "")
        for d in ("2026-01-01_global_a", "2026-01-02_global_b", "2026-01-03_global_c", "2026-01-04_global_d", "2026-01-01_ch_qa", "2026-01-02_ch_qa", "not-a-run"):
            self.put(f"audit/runs/{d}/r.json", d)
        plan = cw.scan(self.root, scopes=["audit_runs"], keep_runs=2)
        manifest, moved, skipped = cw.apply_plan(self.root, plan, mode="archive_zip", keep_runs=2)
        gone = {"audit/runs/2026-01-01_global_a", "audit/runs/2026-01-02_global_b"}
        self.assertEqual(({e["from"] for e in moved}, skipped), (gone, []))
        self.assertTrue((self.root / "audit/runs/not-a-run").is_dir())
        shutil.rmtree(manifest.parent)  # quarantine purged: the ZIP alone must bring the run back
        zips = next((self.root / "audit/archive").iterdir())
        done, problems = cw.restore(self.root, zips / "manifest.json")
        self.assertEqual((set(done), problems), (gone, []))
        self.assertEqual((self.root / "audit/runs/2026-01-01_global_a/r.json").read_text(encoding="utf-8"), "2026-01-01_global_a")

    def test_keep_file_pins_folder_and_everything_below(self) -> None:
        self.put("audit/before_shots/.keep", "")
        self.put("projects/ch/audit/.keep", "")
        self.put("projects/ch/audit/deep/x.log", "x")
        self.put("projects/ch/y.log", "y")
        i = self.items()
        self.assertEqual([i[p]["status"] for p in ("audit/before_shots", "projects/ch/audit/deep/x.log", "projects/ch/y.log")], ["PINNED", "PINNED", "ORPHAN"])
        self.assertEqual({e["from"] for e in cw.apply_plan(self.root, cw.scan(self.root))[1]}, {"audit/a.log", "projects/ch/y.log"})

    def test_git_tracked_needs_include_tracked(self) -> None:
        subprocess.run(["git", "init", "-q"], cwd=self.root, check=True)
        subprocess.run(["git", "add", "-f", "audit/a.log"], cwd=self.root, check=True)
        i = self.items()
        self.assertEqual((i["audit/a.log"]["git_tracked"], i["audit/a.log"]["status"], i["audit/a.log"]["action"]), (True, "GIT_TRACKED", "none"))
        self.assertFalse(i["audit/before_shots"]["git_tracked"])
        plan = cw.scan(self.root, include_tracked=True)
        _, moved, skipped = cw.apply_plan(self.root, plan)  # the flag must be repeated on apply
        self.assertEqual([e["from"] for e in moved], ["audit/before_shots"])
        self.assertTrue(any("--include-tracked" in s for s in skipped), skipped)
        _, moved, _ = cw.apply_plan(self.root, plan, include_tracked=True)
        self.assertEqual([e["from"] for e in moved], ["audit/a.log"])
        (self.root / ".git/index").write_bytes(b"broken")
        with self.assertRaises(ValueError):
            cw.scan(self.root)

    @unittest.skipUnless(sys.platform == "win32", "Windows file locks")
    def test_locked_file_is_skipped_and_the_rest_moves(self) -> None:
        plan = cw.scan(self.root)
        with (self.root / "audit/a.log").open("rb"):
            manifest, moved, skipped = cw.apply_plan(self.root, plan)
        self.assertEqual([e["from"] for e in moved], ["audit/before_shots"])
        self.assertIn("SKIPPED_LOCKED", skipped[0])
        self.assertEqual({e["from"]: e["state"] for e in json.loads(manifest.read_text(encoding="utf-8"))["entries"]}["audit/a.log"], "SKIPPED_LOCKED")
        self.assertTrue((self.root / "audit/a.log").is_file())

    def test_scope_and_channel_filters(self) -> None:
        self.put("projects/ch/a1.log", "1")
        self.put("projects/other/b1.log", "2")
        self.put("scripts/__pycache__/m.pyc", "3")
        paths = lambda **kw: {i["path"] for i in cw.scan(self.root, **kw)["items"]}  # noqa: E731
        self.assertEqual(paths(channel="ch"), {"projects/ch/a1.log"})
        self.assertEqual(paths(scopes=["python_cache"]), {"scripts/__pycache__"})
        _, moved, _ = cw.apply_plan(self.root, cw.scan(self.root), scopes=["temp_logs"], channel="other")
        self.assertEqual([e["from"] for e in moved], ["projects/other/b1.log"])
        self.assertEqual((self.cli("scan", "--scope", "nope")[0], self.cli("scan", "--channel", "nope")[0]), (2, 2))

    def test_override_adds_patterns_only_inside_the_channel(self) -> None:
        self.put("projects/ch/channel.manifest.json", json.dumps({"extendsBlueprint": "bp"}))
        self.override("blueprints/bp", {"id": "temp_logs", "globs": ["audit/dump_*.txt"]})
        self.override("projects/ch", {"id": "temp_logs", "exclude_globs": ["audit/dump_keep.txt"]}, protected=["precious/**"])
        for n in ("audit/dump_1.txt", "audit/dump_keep.txt", "audit/dump_used.txt", "precious/p.log"):
            self.put(f"projects/ch/{n}", n)
        self.put("projects/other/audit/dump_1.txt", "not this channel")
        self.put("scripts/uses.py", 'X = "dump_used.txt"\n')
        i = self.items()
        got = {p: (x["status"], x["action"]) for p, x in i.items() if x["scope"] == "temp_logs"}
        self.assertEqual(got, {"projects/ch/audit/dump_1.txt": ("ORPHAN", "quarantine"), "projects/ch/audit/dump_used.txt": ("REFERENCED", "none"), "projects/ch/precious/p.log": ("PROTECTED", "none")})

    def test_override_cannot_loosen_guards(self) -> None:
        bad = (
            {"id": "temp_logs", "require_orphan_check": False},
            {"id": "research_raw", "action": "quarantine"},
            {"id": "audit_runs", "keep_last_runs": 0},
            {"id": "temp_logs", "max_total_mb": 9999},
            {"id": "temp_logs", "globs": ["../other/*.log"]},
            {"id": "temp_logs", "globs": ["**/*"]},
            {"id": "temp_logs", "include_tracked": True},
            {"id": "new_scope", "globs": ["x*.log"]},
        )
        for o in bad:
            self.override("projects/ch", o)
            with self.assertRaises(ValueError, msg=str(o)):
                cw.load_rules(self.root)
        self.override("projects/ch", {"id": "audit_runs", "keep_last_runs": 9, "action": "report_only", "max_total_mb": 1})
        t = cw.load_rules(self.root).per_channel["ch"]["audit_runs"]
        self.assertEqual((t.keep_last_runs, t.action, t.max_total_mb), (9, "report_only", 1))

    def test_run_dir_names(self) -> None:
        day = dt.date(2026, 1, 2)
        self.assertEqual(sp.get_run_dir("layout-qa", "_box", root=self.root, day=day), self.root / "audit/runs/2026-01-02__box_layout-qa")
        out = sp.get_run_dir("typecheck", root=self.root, day=day)
        self.assertEqual((out.name, out.is_dir()), ("2026-01-02_global_typecheck", True))
        for task, channel in (("../x", None), ("Báo cáo", None), ("qa", "../x"), ("", None)):
            with self.assertRaises(ValueError):
                sp.get_run_dir(task, channel, root=self.root)

    def test_dry_run_and_budget(self) -> None:
        plan_file = self.root / "audit/reports/cleanup_plan_latest.json"
        self.assertEqual(self.cli("scan")[0], 0)
        self.assertEqual(self.cli("apply", "--plan", str(plan_file), "--dry-run")[0], 0)
        self.assertTrue((self.root / "audit/a.log").is_file())
        self.put("projects/_test_x/f.txt", "")
        warns = " | ".join(cw.check_budget(self.root))
        self.assertIn("mystery.bin", warns)
        self.assertIn("projects/_test_x", warns)
        self.assertEqual((self.cli("check-budget")[0], self.cli("check-budget", "--strict")[0]), (0, 1))
        self.assertEqual(json.loads(plan_file.read_text(encoding="utf-8"))["schemaVersion"], cw.PLAN_VERSION)


if __name__ == "__main__":
    unittest.main()

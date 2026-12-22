"""RenderJob pipeline without a browser: build, preflight, TS validation, audio stage, geometry QA, mono check.

Run: python -m unittest core.tests.test_jobs   (needs node and ffmpeg)
"""

from __future__ import annotations

import copy
import tempfile
import unittest
from pathlib import Path

import numpy as np
import soundfile as sf

from core.audio.audio_qa_check import check_file, mono_compatibility
from core.audio.job_audio import provider_capabilities, run_audio_stage
from core.audio.tts_adapter import ChannelSecrets
from core.io.atomic_store import read_json, write_json
from core.jobs.build import deep_merge, load_job, preflight
from core.jobs.pipeline import validate
from core.qa.job_layout_qa import check_geometry

THEME = {
    "id": "t",
    "palette": {"canvas": "#fff", "ink": "#000"},
    "typography": {"displayFont": "Inter", "bodyFont": "Inter", "displayWeights": ["800"], "bodyWeights": ["500"], "subsets": ["vietnamese"]},
    "stroke": {"main": 2, "thin": 1},
    "shadow": {"mode": "none", "offsetX": 0, "offsetY": 0, "blur": 0, "color": "#000"},
    "radius": {"card": 0, "chip": 0},
    "motionPreset": {"enterDamping": 10, "enterStiffness": 100, "cameraEaseSec": 0},
}


def job(**over: object) -> dict:
    base = {
        "id": "j",
        "profile": {"ref": "square_1x1", "fps": 30},
        "theme": THEME,
        "scenes": [{"id": "s1", "durationMs": 1500, "layers": [{"id": "a", "kind": "text", "plane": "chrome", "rect": {"x": 0, "y": 0, "w": 1, "h": 0.2}, "payload": {"text": "A"}}], "turns": [{"text": "TS. An nói một hai ba"}]}],
        "audio": {"cues": [{"id": "bed", "bus": "bgm", "asset": "dsp:pad?dur=2", "atMs": 0, "loop": True, "gainDb": -8}, {"id": "late", "bus": "ui_sfx", "asset": "dsp:click", "atMs": 99999}]},
    }
    return deep_merge(copy.deepcopy(base), over)


class JobTests(unittest.TestCase):
    def setUp(self) -> None:
        t = tempfile.TemporaryDirectory(prefix="job_test_", ignore_cleanup_errors=True)
        self.addCleanup(t.cleanup)
        self.dir = Path(t.name)

    def load(self, j: dict) -> dict:
        write_json(self.dir / "j.json", j)
        return load_job(self.dir / "j.json")

    def codes(self, j: dict, **kw: object) -> list[str]:
        return [f"{i['level']}:{i['code']}" for i in validate(self.load(j), **kw)["issues"]]

    def test_extends_and_profile_ref_are_fully_expanded(self) -> None:
        write_json(self.dir / "base.json", job(audio={"exportStems": True}))
        write_json(self.dir / "child.json", {"extends": "base.json", "id": "child", "profile": {"ref": "youtube_16x9", "safeZone": {"top": 0.2}}, "scenes": [{"id": "only"}]})
        j = load_job(self.dir / "child.json")
        p = j["profile"]
        self.assertEqual((j["id"], [s["id"] for s in j["scenes"]], j["audio"]["exportStems"]), ("child", ["only"], True))
        self.assertGreater(p["width"], p["height"])
        self.assertEqual((p["fps"], p["safeZone"]["top"], p["safeZone"]["left"], "ref" in p, "extends" in j), (30, 0.2, 0.03, False, False))
        write_json(self.dir / "base.json", {"extends": "child.json"})
        with self.assertRaises(ValueError):
            load_job(self.dir / "child.json")
        with self.assertRaises(ValueError):
            self.load(job(profile={"ref": "nope"}))

    def test_validation_blocks_bad_jobs(self) -> None:
        self.assertEqual(self.codes(job()), [])
        layer = lambda **o: job(scenes=[{"id": "s", "layers": [{"id": "x", "kind": "text", "payload": {"text": "x"}, "plane": "chrome", **o}]}])  # noqa: E731
        self.assertEqual(self.codes(layer(kind="mock_external_plate")), ["warn:unknown_kind"])
        self.assertEqual(self.codes({**layer(kind="mock_external_plate"), "strict": True}), ["error:unknown_kind"])
        self.assertEqual(self.codes(layer(rect={"x": 0.5, "y": 0, "w": 0.8, "h": 0.1})), ["error:safe_zone_overflow"])
        self.assertEqual(self.codes(layer(payload={})), ["error:payload"])
        self.assertEqual(self.codes(job(scenes=[])), ["error:schema"])
        self.assertEqual(self.codes(layer(payload={"text": "Giá [CẦN XÁC MINH: vé]"})), ["error:unverified_fact"])
        self.assertEqual(self.codes(job(assets=[{"id": "i", "uri": "public:x.png"}])), ["error:missing_license"])
        two = job(scenes=[{"id": "s", "turns": [{"speakerId": "a", "text": "x"}, {"speakerId": "b", "text": "y"}]}])
        self.assertEqual(self.codes(two), ["error:capability"])
        caps = provider_capabilities(self.load(two), "tone", ChannelSecrets(None))
        self.assertEqual(self.codes(two, provide=caps), [])

    def test_audio_stage_times_turns_and_exports_stems(self) -> None:
        raw = self.load(job(scenes=[{"id": "s1", "durationMs": 1000, "turns": [{"text": "TS. An nói một hai ba bốn"}, {"text": "năm sáu bảy", "overlapMs": 200}]}, {"id": "s2"}]))
        normal = self.dir / "normal.json"
        dic = {"entries": [{"display": "TS.", "spoken": "tiến sĩ"}]}
        self.assertTrue(validate(raw, pronunciation=dic, out=normal)["ok"])
        out, rep = run_audio_stage(read_json(normal), self.dir, self.dir / "cache", self.dir / "out", mock="tone", stems=True)
        a, b = out["scenes"][0]["turns"]
        self.assertEqual((a["displayText"], a["spokenText"]), ("TS. An nói một hai ba bốn", "tiến sĩ An nói một hai ba bốn"))
        self.assertEqual(b["startMs"], a["endMs"] - 200)
        self.assertEqual(out["scenes"][0]["durationMs"], b["endMs"] + 400)
        self.assertEqual(rep["durationMs"], out["scenes"][0]["durationMs"] + 3000)
        self.assertEqual(len(rep["warnings"]), 2, rep["warnings"])  # scene stretched, late cue dropped
        qa = check_file(self.dir / "out/master.wav", {"lufs": -14.0, "tp": -1.5}, self.dir / "out/stems")
        self.assertEqual(qa["status"], "PASS", qa)
        self.assertEqual(rep["tts"]["cached"], 0)
        self.assertEqual(run_audio_stage(read_json(normal), self.dir, self.dir / "cache", self.dir / "out", mock="tone")[1]["tts"]["cached"], 2)

    def test_silent_master_is_blocked_not_passed(self) -> None:
        sf.write(self.dir / "s.wav", np.zeros((48000, 2)), 48000)
        self.assertEqual(check_file(self.dir / "s.wav", {"lufs": -14, "tp": -1.5})["status"], "BLOCKED")

    def test_mono_compatibility(self) -> None:
        t = np.sin(np.linspace(0, 2000, 48000))
        noise = np.random.default_rng(1).normal(size=(48000, 2))
        self.assertEqual([mono_compatibility(x)["ok"] for x in (np.stack([t, t], 1), noise, np.stack([t, -t], 1), np.zeros((9, 2)))], [True, True, False, True])


def node(id_: str, box: tuple, **o: object) -> dict:
    b = dict(zip("xywh", box))
    return {"id": id_, "layerType": "shape", "parentId": None, "anchorMode": None, "waterlineY": None, "plane": "stage", "error": None, "textOverflow": False, "text": "", "opaque": True, "box": b, "textBox": None, **o}


class GeometryTests(unittest.TestCase):
    def codes(self, *nodes: dict, continuity: dict | None = None) -> tuple[str, list[str], list[str]]:
        f = {"frame": 0, "width": 1000, "height": 1000, "safeZone": {"top": 0.1, "bottom": 0.1, "left": 0.1, "right": 0.1}, "nodes": list(nodes)}
        j = {"scenes": [{"id": "s", "layers": [{"id": "hat", "payload": {"fill": "red"}}]}]}
        r = check_geometry([f], j, continuity)
        return r["status"], [i["code"] for i in r["issues"]], [m["code"] for m in r["manual_review"]]

    def text(self, id_: str, box: tuple, **o: object) -> dict:
        return node(id_, box, textBox=dict(zip("xywh", box)), layerType="text", plane="chrome", **o)

    def test_rules(self) -> None:
        good = self.text("t", (200, 200, 300, 100))
        self.assertEqual(self.codes(good), ("PASS", [], []))
        self.assertEqual(self.codes(node("x", (0, 0, 9, 9), error="kind lạ"))[1], ["layer_error"])
        self.assertEqual(self.codes(self.text("t", (50, 200, 300, 100)))[1], ["safe_zone"])
        self.assertEqual(self.codes({**good, "textOverflow": True})[1], ["text_overflow"])
        self.assertEqual(self.codes({**good, "textBox": {"x": 200, "y": 200, "w": 320, "h": 100}})[1], ["text_clipped"])
        self.assertEqual(self.codes(good, self.text("u", (400, 250, 300, 100)))[1], ["text_overlap"])
        self.assertEqual(self.codes({**good, "opaque": False}, node("img", (400, 0, 400, 900)))[2], ["text_straddle"])
        self.assertEqual(self.codes(node("w", (0, 0, 9, 9), waterlineY="0.5"))[2], ["reflection"])

    def test_support_contact(self) -> None:
        table = node("table", (100, 700, 800, 50))
        on = lambda y, x=300: node("cup", (x, y, 100, 100), parentId="table", anchorMode="ground")  # noqa: E731
        self.assertEqual([self.codes(table, n)[1] for n in (on(600), on(500), on(600, 950))], [[], ["no_contact"], ["no_contact"]])
        self.assertEqual(self.codes(on(600))[1], ["support_missing"])

    def test_continuity_and_no_frames(self) -> None:
        lock = {"entities": {"hat": {"payload": {"fill": "blue"}}}}
        self.assertEqual(self.codes(continuity=lock)[1], ["continuity"])
        self.assertEqual(self.codes(continuity={"entities": {"hat": {"payload": {"fill": "blue"}, "scenes": ["other"]}}})[1], [])
        self.assertEqual(check_geometry([], {"scenes": []})["status"], "BLOCKED")


if __name__ == "__main__":
    unittest.main()

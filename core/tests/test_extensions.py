"""Unit tests for core/contracts/extensions.py (Python mirror of the TS seams).

Run: python -m unittest core.tests.test_extensions -v
"""

from __future__ import annotations

import copy
import unittest

from pydantic import BaseModel, Field

from core.contracts.extensions import (
    CONTRACT_SCHEMA_VERSION,
    DEFAULT_NARRATOR_ID,
    Capabilities,
    CapabilityError,
    ExtensionEntry,
    ExtensionRegistry,
    LoggingStageHooks,
    StageContext,
    assert_capabilities,
    normalize_cue_sheet,
    normalize_episode_script,
    normalize_layer,
    normalize_scene,
    required_capabilities,
)

LEGACY_VO = {
    "ep": "ep07",
    "engine": "edge-tts",
    "voice": "vi-VN-HoaiMyNeural",
    "tempo": 1.1,
    "scenes": [{"id": "ep07-s01", "text": "  Một câu  mở đầu. "}, {"id": "ep07-s02", "vo": "Trường vo cũ."}],
}


class MockPlate(BaseModel):
    assetId: str = Field(min_length=1)
    rect: list[float] = Field(min_length=4, max_length=4)


class NormalizeTests(unittest.TestCase):
    def test_legacy_scene_single_vo_to_one_turn(self) -> None:
        r = normalize_scene({"id": "s1", "vo": "Xin chào   các bạn"})
        self.assertTrue(r.upgraded)
        self.assertEqual([t.model_dump(exclude_none=True) for t in r.value.turns], [{"speakerId": DEFAULT_NARRATOR_ID, "displayText": "Xin chào các bạn", "spokenText": "Xin chào các bạn"}])
        r = normalize_scene({"id": "s", "text": "TS. An, UNESCOX"}, pronunciation={"entries": [{"display": "TS.", "spoken": "tiến sĩ"}, {"display": "UNESCO", "spoken": "u nét cô"}]})
        self.assertEqual((r.value.turns[0].displayText, r.value.turns[0].spokenText), ("TS. An, UNESCOX", "tiến sĩ An, UNESCOX"))

    def test_legacy_vo_json(self) -> None:
        before = copy.deepcopy(LEGACY_VO)
        r = normalize_episode_script(LEGACY_VO)
        self.assertEqual(LEGACY_VO, before, "input must not be mutated")
        self.assertEqual(r.value.schemaVersion, CONTRACT_SCHEMA_VERSION)
        self.assertEqual(r.value.cast[0].voice.voiceId, "vi-VN-HoaiMyNeural")
        self.assertEqual([len(s.turns) for s in r.value.scenes], [1, 1])
        self.assertEqual(r.value.legacy["tempo"], 1.1)
        self.assertEqual(required_capabilities(r.value), [Capabilities.SINGLE_VOICE])
        again = normalize_episode_script(r.value.model_dump(exclude_none=True))
        self.assertFalse(again.upgraded, "idempotent")

    def test_layer_and_cue_sheet(self) -> None:
        env = normalize_layer({"type": "actor", "id": "a1", "x": 0.4}).value
        self.assertEqual((env.kind, env.payload, env.id), ("actor", {"x": 0.4}, "a1"))
        sheet = normalize_cue_sheet({"episode_id": "ep01", "bus1_vo": {"asset": "a.wav"}}).value
        self.assertEqual((sheet.episode, sheet.title, sheet.total_duration_s, sheet.schemaVersion), ("ep01", "ep01", "auto", CONTRACT_SCHEMA_VERSION))


class RegistryTests(unittest.TestCase):
    def test_mock_external_plate_test_only(self) -> None:
        reg = ExtensionRegistry().register(
            "layers", ExtensionEntry(id="mock_external_plate", layer_kind="mock_external_plate", capabilities=[Capabilities.EXTERNAL_MEDIA], payload_model=MockPlate)
        )
        self.assertIn(Capabilities.EXTERNAL_MEDIA, reg.capabilities())
        self.assertEqual(reg.validate_layer({"kind": "mock_external_plate", "payload": {"assetId": "c1", "rect": [0, 0, 1, 1]}}), (True, None))
        ok, err = reg.validate_layer({"kind": "mock_external_plate", "payload": {"assetId": "", "rect": [0]}})
        self.assertFalse(ok)
        self.assertIn("assetId", err)
        with self.assertRaises(ValueError):
            reg.register("layers", ExtensionEntry(id="x", layer_kind="mock_external_plate"))
        self.assertFalse(ExtensionRegistry().has("layers", "mock_external_plate"))

    def test_assert_capabilities_blocks_multi_voice(self) -> None:
        with self.assertRaises(CapabilityError) as cm:
            assert_capabilities([Capabilities.MULTI_VOICE], [Capabilities.SINGLE_VOICE], "job ep09")
        self.assertEqual(cm.exception.missing, ["multi_voice"])
        assert_capabilities([Capabilities.MULTI_VOICE], [Capabilities.MULTI_VOICE])

    def test_stage_hooks(self) -> None:
        log: list[str] = []
        reg = ExtensionRegistry().add_hooks(LoggingStageHooks(log.append))
        self.assertEqual(reg.run_stage(StageContext(stage="vo", project="demo", ep="ep01"), lambda: 7), 7)
        with self.assertRaises(RuntimeError):
            reg.run_stage(StageContext(stage="mix"), lambda: (_ for _ in ()).throw(RuntimeError("boom")))
        self.assertTrue(log[0].startswith("[stage] ▶ vo demo/ep01") and "✔ vo" in log[1] and "✖ mix" in log[3], log)
        calls: list[int] = []
        for _ in range(2):
            reg.run_stage(StageContext(stage="tts", idempotency_key="k1"), lambda: calls.append(1))
        self.assertEqual(len(calls), 1, "same idempotency key runs once")


if __name__ == "__main__":
    unittest.main()

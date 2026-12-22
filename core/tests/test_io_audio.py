"""atomic_store, budget ledger, TTS/SFX seams and the mixer. Run: python -m unittest core.tests.test_io_audio"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
import soundfile as sf

from core.audio import dsp
from core.audio.budget_ledger import BudgetExceeded, BudgetLedger
from core.audio.mixer import Clip, MixSettings, mix
from core.audio.sfx_adapter import pitch_ratio, resolve_sfx
from core.audio.tts_adapter import ChannelSecrets, TtsProvider, TtsRequest, get_provider, synthesize
from core.io.atomic_store import LeaseStore, LockTimeout, locked, read_json, update_json, write_json

ROOT = Path(__file__).resolve().parents[2]

WRITER = """
import sys
from core.io.atomic_store import update_json
path, me, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
for i in range(n):
    update_json(path, lambda s: s["rows"].append([me, i]) or None, default={"rows": []})
"""


class Tmp(unittest.TestCase):
    def setUp(self) -> None:
        t = tempfile.TemporaryDirectory(prefix="core_test_", ignore_cleanup_errors=True)
        self.addCleanup(t.cleanup)
        self.dir = Path(t.name)


class AtomicStoreTests(Tmp):
    def test_concurrent_processes_lose_nothing_and_readers_never_see_half_a_file(self) -> None:
        path, workers, n = self.dir / "state.json", 6, 25
        write_json(path, {"rows": []})
        procs = [subprocess.Popen([sys.executable, "-c", WRITER, str(path), str(w), str(n)], cwd=ROOT) for w in range(workers)]
        reads = 0
        while any(p.poll() is None for p in procs):
            json.dumps(read_json(path)["rows"])  # raises when the JSON is broken
            reads += 1
        self.assertEqual([p.wait() for p in procs], [0] * workers)
        rows = read_json(path)["rows"]
        self.assertEqual((len(rows), len({tuple(r) for r in rows})), (workers * n, workers * n))
        self.assertGreater(reads, 5)
        self.assertEqual([p.name for p in self.dir.iterdir() if p.suffix == ".tmp"], [])

    def test_failed_write_keeps_old_content(self) -> None:
        path = self.dir / "a.json"
        write_json(path, {"v": 1})
        with self.assertRaises(TypeError):
            write_json(path, {"v": object()})
        with self.assertRaises(RuntimeError):
            update_json(path, lambda s: (_ for _ in ()).throw(RuntimeError("boom")))
        self.assertEqual(read_json(path), {"v": 1})
        with locked(path), self.assertRaises(LockTimeout):
            update_json(path, lambda s: s, timeout=0.05)

    def test_leases(self) -> None:
        now = [100.0]
        q = LeaseStore(self.dir / "q.json", now=lambda: now[0])
        self.assertEqual((q.add("a", {"x": 1}), q.add("a")), (True, False))
        first = q.claim("w1", ttl_s=10)
        self.assertEqual((first["id"], first["payload"], q.claim("w2")), ("a", {"x": 1}, None))
        now[0] += 11  # w1 died: the lease expires and w2 takes over
        second = q.claim("w2", ttl_s=10)
        self.assertEqual(second["attempts"], 2)
        self.assertFalse(q.complete("a", first["token"]), "a worker that lost its lease cannot finish the item")
        self.assertTrue(q.heartbeat("a", second["token"]) and q.complete("a", second["token"], {"out": 1}))
        self.assertEqual((q.items()["a"]["status"], q.claim("w3")), ("done", None))


class ProviderTests(Tmp):
    def test_ledger_limits_and_idempotency(self) -> None:
        led = BudgetLedger(self.dir / "ledger.json", limit_usd=1.0)
        self.assertFalse(led.reserve("k1", "p", 0.6)["repeat"])
        led.commit("k1", 0.5, {"file": "x"})
        self.assertEqual(led.reserve("k1", "p", 0.6)["result"], {"file": "x"})
        with self.assertRaises(BudgetExceeded):
            led.reserve("k2", "p", 0.6)
        led.reserve("k3", "p", 0.5)
        led.cancel("k3")
        self.assertEqual(led.spent_usd(), 0.5)

    def test_tts_cache_and_word_timing(self) -> None:
        p, req = get_provider("silent_mock"), TtsRequest("Một hai ba, bốn năm.")
        a, b = synthesize(p, req, self.dir), synthesize(p, req, self.dir)
        self.assertEqual((a.cached, b.cached, a.wav, a.words), (False, True, b.wav, b.words))
        self.assertEqual([w["w"] for w in a.words], ["Một", "hai", "ba,", "bốn", "năm."])
        self.assertTrue(all(0 <= w["startMs"] < w["endMs"] <= a.duration_ms for w in a.words))
        fast = synthesize(p, TtsRequest(req.spoken_text, tempo=1.25), self.dir)
        self.assertAlmostEqual(fast.duration_ms * 1.25, a.duration_ms, delta=60)
        with self.assertRaises(ValueError):
            synthesize(p, TtsRequest("  "), self.dir)
        with self.assertRaises(KeyError):
            get_provider("nope")

    def test_plugin_gets_channel_secrets_and_never_leaks_them(self) -> None:
        (self.dir / ".env").write_text('# comment\nMY_KEY="s3cret"\n', encoding="utf-8")
        secrets = ChannelSecrets(self.dir)
        p = get_provider("plugin:core.tests.test_io_audio:PluginTts", secrets)
        res = synthesize(p, TtsRequest("xin chào", voice="v"), self.dir / "cache")
        self.assertGreater(res.duration_ms, 0)
        self.assertNotIn("s3cret", repr(secrets) + "".join(f.read_text(encoding="utf-8") for f in (self.dir / "cache").glob("*.json")))
        with self.assertRaises(TypeError):
            get_provider("plugin:pathlib:Path")
        os.environ.pop("MISSING_KEY_X", None)
        with self.assertRaises(RuntimeError):
            secrets.require("MISSING_KEY_X")

    def test_sfx_recipes(self) -> None:
        for r in ("click", "whoosh", "hit", "pad?dur=2", "air?dur=2"):
            wav = resolve_sfx(f"dsp:{r}", self.dir, self.dir / "c")
            self.assertEqual(wav, resolve_sfx(f"dsp:{r}", self.dir, self.dir / "c"))
            data, sr = sf.read(wav, always_2d=True)
            self.assertEqual((sr, data.shape[1]), (48000, 2), r)
            self.assertGreater(np.abs(data).max(), 0.01, r)
        for bad, err in (("dsp:nope", KeyError), ("dsp:hit?dur=999", ValueError), ("missing.wav", FileNotFoundError)):
            with self.assertRaises(err):
                resolve_sfx(bad, self.dir, self.dir / "c")
        self.assertEqual(pitch_ratio("a", 1, 0.3), pitch_ratio("a", 1, 0.3))
        self.assertNotEqual(pitch_ratio("a", 1, 0.3), pitch_ratio("b", 1, 0.3))
        self.assertEqual(pitch_ratio("a", 1, 0), 1.0)


class PluginTts(TtsProvider):
    id = "plugin_test"

    def synthesize(self, req: TtsRequest, out_dir: Path):
        assert self.secrets.require("MY_KEY") == "s3cret"
        out = out_dir / "raw.wav"
        dsp.write(out, dsp.voice_proxy(0.5, 1))
        return out, None


def rms_db(x: np.ndarray) -> float:
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-12)


class MixerTests(Tmp):
    S = MixSettings(lufs=-16.0, tp=-1.5)

    def clips(self) -> list[Clip]:
        vo = synthesize(get_provider("tone_mock"), TtsRequest("một hai ba bốn năm sáu bảy tám"), self.dir / "tts")
        sfx = lambda a: resolve_sfx(a, self.dir, self.dir / "sfx")  # noqa: E731
        return [
            Clip("vo", vo.wav, 2500, vo.duration_ms),
            Clip("hero_sfx", sfx("dsp:hit"), 5500, gain_db=-3, bgm_drop_before_ms=300),
            Clip("ui_sfx", sfx("dsp:click"), 1000, pan=-0.5, pitch_ratio=1.02),
            Clip("ambience", sfx("dsp:air?dur=2"), 0, gain_db=-16, loop=True),
            Clip("bgm", sfx("dsp:pad?dur=3"), 0, gain_db=-8, loop=True),
        ]

    def test_loudness_ducking_and_stems(self) -> None:
        out = self.dir / "out"
        rep = mix(self.clips(), 7000, self.S, out, export_stems=True)
        self.assertEqual(rep["loudnorm"]["type"], "linear")
        self.assertAlmostEqual(float(rep["loudnorm"]["output_i"]), -16.0, delta=0.5)
        self.assertLessEqual(float(rep["loudnorm"]["output_tp"]), -1.4)
        self.assertEqual(sorted(p.name for p in (out / "stems").iterdir()), ["bgm.wav", "me_no_vo.wav", "sfx_amb.wav", "vo.wav"])
        a = {k: sf.read(out / f"{k}.wav", always_2d=True) for k in ("master", "stems/vo", "stems/sfx_amb", "stems/bgm", "stems/me_no_vo")}
        self.assertEqual({(sr, d.shape) for d, sr in a.values()}, {(48000, (7 * 48000, 2))})
        d = {k: v[0] for k, v in a.items()}
        self.assertLess(rms_db(d["stems/me_no_vo"] - d["stems/sfx_amb"] - d["stems/bgm"]), -80)
        if not rep["limiter"]:
            self.assertLess(rms_db(d["master"] - d["stems/vo"] - d["stems/me_no_vo"]), -60)
        self.assertGreater(rms_db(d["stems/bgm"][48000:96000]) - rms_db(d["stems/bgm"][3 * 48000 : 4 * 48000]), 3, "bgm is ducked under the voice")
        self.assertFalse((out / "_work").exists())

    def test_silent_mix_and_bad_clips(self) -> None:
        vo = synthesize(get_provider("silent_mock"), TtsRequest("một hai ba"), self.dir / "tts")
        rep = mix([Clip("vo", vo.wav, 0)], 2000, self.S, self.dir / "s", export_stems=True)
        self.assertTrue(rep["silent"])
        self.assertEqual(sf.info(self.dir / "s/master.wav").frames, 96000)
        for bad in (Clip("nope", vo.wav, 0), Clip("vo", vo.wav, 2000)):
            with self.assertRaises(ValueError):
                mix([bad], 2000, self.S, self.dir / "b")


if __name__ == "__main__":
    unittest.main()

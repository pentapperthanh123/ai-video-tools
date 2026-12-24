"""Voice engine seam: word timing from pauses, the VieNeu client, cache keys. Run: python -m unittest core.tests.test_voice"""

import http.server
import io
import json
import os
import tempfile
import threading
import unittest
import wave
from pathlib import Path
from unittest import mock

import numpy as np

from core.audio import vieneu_client as vc
from core.audio.make_episode_vo import align, edge_cache_source, edge_prosody, infer_engine, proportional_words
from core.audio.tts_adapter import TtsRequest, get_provider, synthesize
from core.audio.word_align import estimate_words, tokens

SR = 24000


def reading(parts: list[tuple[float, float]]) -> np.ndarray:
    """[(speech sec, pause sec)] → signal."""
    out = []
    for speech, pause in parts:
        t = np.arange(int(speech * SR)) / SR
        out += [0.3 * np.sin(2 * np.pi * 180 * t), np.zeros(int(pause * SR))]
    return np.concatenate(out).astype(np.float32)


class LineDelivery(unittest.TestCase):
    def test_line_beats_scene_beats_episode(self):
        t = vc.line_tuning({"temperature": 0.6, "top_k": None}, {"top_k": 18}, {"temperature": 0.9, "top_k": 40, "audio_profile": "warm", "use_ref_codes": False})
        self.assertEqual((t["temperature"], t["top_k"], t["audio_profile"], t["use_ref_codes"], t["pause_scale"]), (0.6, 18, "warm", False, 1.0))
        self.assertEqual(vc.cache_source("v", "s", 0, "một", **vc.line_tuning({})), "vieneu|v|s|0|một")  # defaults keep old cache keys

    def test_edge_prosody(self):
        self.assertEqual(edge_cache_source("v", "một", edge_prosody({})), "v|một")
        self.assertEqual(edge_cache_source("v", "một", edge_prosody({"rate": -6, "pitch": 10})), "v|một|-6%|+10Hz|+0%")


class WordAlign(unittest.TestCase):
    def test_words_restart_after_each_pause(self):
        text = "Một hai ba. Bốn năm sáu bảy tám chín mười."
        x = reading([(1.5, 0.8), (1.5, 0.0)])  # first sentence read slowly, second twice as fast
        got = {w["w"]: w["t"] for w in estimate_words(text, x, SR)}
        self.assertAlmostEqual(got["Bốn"], 2.3, delta=0.03)
        naive = {w["w"]: w["t"] for w in proportional_words(text, len(x) / SR)}
        self.assertGreater(abs(naive["Bốn"] - 2.3), 0.5)

    def test_every_token_is_timed_in_order(self):
        text = "Hỏi thử: xi-măng, năm 1904 — mấy vài? [cười] Sáu!"
        ws = estimate_words(text, reading([(0.5, 0.2), (0.6, 0.15), (1.4, 0.3), (0.5, 0.4), (0.3, 0.1)]), SR)
        self.assertEqual([w["w"] for w in ws], tokens(text))
        self.assertNotIn("[cười]", tokens(text))
        starts = [w["t"] for w in ws]
        self.assertEqual(starts, sorted(starts))
        self.assertTrue(all(w["d"] > 0 for w in ws))
        self.assertEqual(len(align(text, ws)), len(text.split()))

    def test_degenerate_audio(self):
        self.assertEqual(estimate_words("", np.zeros(SR), SR), [])
        self.assertEqual(len(estimate_words("một hai", np.zeros(SR, dtype=np.float32), SR)), 2)
        self.assertEqual(len(estimate_words("một", reading([(0.2, 0.3), (0.2, 0.3), (0.2, 0)]), SR)), 1)


class FakeVoiceServer(http.server.BaseHTTPRequestHandler):
    sig, calls = "aaa", []

    def log_message(self, *a):
        pass

    def _send(self, body: bytes, status=200, kind="application/json"):
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.endswith("/khong-co"):
            return self._send(json.dumps({"error": "Không có giọng"}).encode(), 404)
        self._send(json.dumps({"id": "quang-son", "sig": self.sig}).encode())

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.calls.append(body)
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(48000)
            w.writeframes((reading([(1.0, 0.0)]).repeat(2) * 32767).astype("<i2").tobytes())
        self._send(buf.getvalue(), kind="audio/wav")


class VieneuClient(unittest.TestCase):
    def setUp(self):
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), FakeVoiceServer)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        FakeVoiceServer.calls, FakeVoiceServer.sig = [], "aaa"
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        env = mock.patch.dict(os.environ, {"VIENEU_URL": f"http://127.0.0.1:{self.srv.server_port}", "VIENEU_WAIT_SEC": "0"})
        env.start()
        self.addCleanup(env.stop)
        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(self.close)

    def close(self):
        self.srv.shutdown()
        self.srv.server_close()

    def test_provider_caches_until_the_voice_changes(self):
        def say(**settings):
            return synthesize(get_provider("vieneu"), TtsRequest("Xin chào", "quang-son", settings=settings), self.dir)

        self.assertFalse(say().cached)
        self.assertTrue(say().cached)
        self.assertFalse(say(seed=2).cached)
        FakeVoiceServer.sig = "bbb"  # same id, recorded again
        self.assertFalse(say().cached)
        self.assertEqual([c["seed"] for c in FakeVoiceServer.calls], [0, 2, 0])

    def test_provider_forwards_tuning_params_and_separates_cache(self):
        def say(**settings):
            return synthesize(get_provider("vieneu"), TtsRequest("Xin chào", "quang-son", settings=settings), self.dir)

        self.assertFalse(say().cached)
        self.assertFalse(say(temperature=0.6, top_k=18, top_p=0.9, repetition_penalty=1.25, use_ref_codes=False, audio_profile="studio", pause_scale=0.85).cached)
        self.assertTrue(say(temperature=0.6, top_k=18, top_p=0.9, repetition_penalty=1.25, use_ref_codes=False, audio_profile="studio", pause_scale=0.85).cached)
        self.assertEqual(FakeVoiceServer.calls[1]["temperature"], 0.6)
        self.assertEqual(FakeVoiceServer.calls[1]["top_k"], 18)
        self.assertEqual(FakeVoiceServer.calls[1]["use_ref_codes"], False)
        self.assertEqual(FakeVoiceServer.calls[1]["audio_profile"], "studio")
        self.assertEqual(FakeVoiceServer.calls[1]["pause_scale"], 0.85)

    def test_offline_uses_last_known_voice_and_explains_otherwise(self):
        self.assertEqual(vc.voice_sig("quang-son", self.dir), "aaa")
        self.close()
        self.assertEqual(vc.voice_sig("quang-son", self.dir), "aaa")
        with self.assertRaisesRegex(vc.VoiceServerDown, "pnpm voice"):
            vc.voice_sig("ngoc-tran", self.dir)

    def test_server_message_reaches_the_user(self):
        with self.assertRaisesRegex(RuntimeError, "Không có giọng"):
            vc.voice_info("khong-co")

    def test_engine_from_voice_id(self):
        got = [infer_engine(v) for v in ("vi-VN-HoaiMyNeural", "vi-adam-cam-xuc", "quang-son", "clone-vi-du")]
        self.assertEqual(got, ["edge-tts", "saydi", "vieneu", "vieneu"])


if __name__ == "__main__":
    unittest.main()

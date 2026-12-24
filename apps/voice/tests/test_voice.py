"""Test thư viện giọng và API với mô hình giả (không tải mô hình thật). Chạy: pnpm voice:test"""

import io
import json
import os
import sys
import tempfile
import time
import unittest
import wave
from pathlib import Path

TMP = tempfile.TemporaryDirectory()
os.environ["STUDIO_VOICE_DATA"] = TMP.name
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import numpy as np  # noqa: E402

import vocal_chain as vc  # noqa: E402
import voice_library as vl  # noqa: E402
import voice_server as vs  # noqa: E402

PRESETS = {
    "Quang Sơn": {"description": "Nam · Trung · Phong cách tự nhiên", "featured": 1, "aliases": [], "speaker_emb": np.ones(192), "codes": np.ones((3, 16))},
    "Hải Đăng": {"description": "Nam · Bắc", "featured": 2, "aliases": ["Minh Quân Pro"], "speaker_emb": np.zeros(192), "codes": None},
}


def speech(sec: float, amp: float = 0.4, sr: int = 24000) -> bytes:
    t = np.arange(int(sec * sr)) / sr
    x = amp * np.sin(2 * np.pi * 180 * t) * (np.sin(2 * np.pi * 2 * t) > -0.8)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(sr)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    return buf.getvalue()


class FakeEngine(vs.Engine):
    def load(self):
        self.engine_id, self.default_voice = "fake", "quang-son"
        self.library = vl.VoiceLibrary(vs.DATA, PRESETS, "fake")
        self.tts = self
        self.calls = 0
        self.state = "ready"
        self.save_index()
        self.ready.set()

    def infer(self, text, voice, temperature, apply_watermark, **kwargs):
        self.calls += 1
        self.last_infer = {"text": text, "temperature": temperature, **kwargs}
        return np.random.random(4800).astype(np.float32)

    def encode_reference(self, path, denoise):
        return np.arange(192, dtype=np.float32), np.ones((4, 16), dtype=np.int64)


class LibraryTest(unittest.TestCase):
    def test_slug_and_description(self):
        self.assertEqual(vl.slugify("Đức Trí  (bản 2)"), "duc-tri-ban-2")
        self.assertEqual(vl.parse_description("Nam · Nam · Phong cách tin tức"), {"gender": "nam", "region": "nam", "style": "tin tức"})
        self.assertEqual(vl.parse_description("giọng thử"), {"gender": "", "region": "", "style": "giọng thử"})

    def test_reference_checks(self):
        t = np.arange(48000 * 6) / 48000
        ok = 0.3 * np.sin(2 * np.pi * 200 * t).astype(np.float32)
        ok[:24000] = 0.0001
        self.assertEqual(vl.check_reference(ok)["warnings"], [])
        with self.assertRaisesRegex(vl.LibraryError, "im lặng"):
            vl.check_reference(np.zeros(48000 * 5, dtype=np.float32))
        with self.assertRaisesRegex(vl.LibraryError, "giây tiếng nói"):
            vl.check_reference(ok[24000:24000 + 48000])


class ApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from starlette.testclient import TestClient

        cls.engine = FakeEngine("fp32", 0)
        cls.ctx = TestClient(vs.create_app(cls.engine), base_url="http://127.0.0.1")
        cls.c = cls.ctx.__enter__()
        cls.engine.ready.wait(5)

    @classmethod
    def tearDownClass(cls):
        cls.ctx.__exit__(None, None, None)

    def clone(self, name, data=None, **form):
        return self.c.post("/v1/voices", files={"file": ("a.wav", data or speech(6))}, data={"name": name, "consent": "self", **form})

    def test_resolve_by_id_name_alias(self):
        for ref, vid in (("quang-son", "quang-son"), ("Quang Sơn", "quang-son"), ("Minh Quân Pro", "hai-dang")):
            self.assertEqual(self.c.get(f"/v1/voices/{ref}").json()["id"], vid)
        self.assertEqual(self.c.get("/v1/voices/khong-co").status_code, 404)

    def test_seed_and_cache(self):
        def say(seed):
            r = self.c.post("/v1/audio/speech", json={"input": "Xin  chào", "voice": "quang-son", "seed": seed})
            return r.content, r.headers["x-cached"]

        a, hit = say(1)
        self.assertEqual(hit, "0")
        self.assertEqual(say(1), (a, "1"))
        self.assertNotEqual(say(2)[0], a)

    def test_tuning_params_and_newline_preserved(self):
        r1 = self.c.post("/v1/audio/speech", json={"input": "Đoạn 1.\nĐoạn 2.", "voice": "quang-son", "temperature": 0.6, "top_k": 18, "top_p": 0.9, "repetition_penalty": 1.25, "use_ref_codes": False})
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(self.engine.last_infer, {"text": "Đoạn 1.\nĐoạn 2.", "temperature": 0.6, "top_k": 18, "top_p": 0.9, "repetition_penalty": 1.25, "use_ref_codes": False})
        r2 = self.c.post("/v1/audio/speech", json={"input": "Đoạn 1.\nĐoạn 2.", "voice": "quang-son", "temperature": 0.95})
        self.assertEqual(r2.headers["x-cached"], "0")
        r3 = self.c.post("/v1/audio/speech", json={"input": "Đoạn 1.\nĐoạn 2.", "voice": "quang-son", "temperature": 0.95, "audio_profile": "studio", "pause_scale": 0.8})
        self.assertEqual(r3.status_code, 200)
        self.assertEqual(r3.headers["x-cached"], "0")
        self.assertNotEqual(r3.content, r2.content)

    def test_clone_lifecycle(self):
        r = self.clone("Giọng Tôi", gender="nu", region="trung")
        self.assertEqual(r.status_code, 201, r.text)
        v = r.json()
        self.assertEqual((v["id"], v["description"], v["consent"]["type"]), ("clone-giong-toi", "Nữ · Trung", "self"))
        self.assertAlmostEqual(v["similarity"], 1.0, places=3)
        folder = vs.DATA / "voices" / v["id"]
        self.assertEqual({p.name for p in folder.iterdir()}, {"voice.json", "profile.json", "ref.wav", "demo.wav"})
        self.assertEqual(self.clone("giong toi").status_code, 409)
        # mở lại thư viện: giọng còn nguyên và cùng dấu
        again = vl.VoiceLibrary(vs.DATA, PRESETS, "fake").resolve("clone-giong-toi")
        self.assertEqual(again["sig"], v["sig"])
        # đổi tên giữ id
        r = self.c.patch(f"/v1/voices/{v['id']}", json={"name": "Giọng kể Huế"}).json()
        self.assertEqual((r["id"], r["name"], r["sig"]), (v["id"], "Giọng kể Huế", v["sig"]))
        self.c.post("/v1/audio/speech", json={"input": "Bản đọc bằng giọng clone", "voice": v["id"]})
        self.assertEqual(self.c.delete(f"/v1/voices/{v['id']}").json(), {"deleted": v["id"]})
        self.assertFalse(folder.exists())
        self.assertFalse((vs.DATA / "cache").exists())  # không giữ bản đọc của giọng đã xóa
        self.assertNotIn(v["id"], (vs.DATA / "voices_index.json").read_text(encoding="utf-8"))

    def test_clone_refusals(self):
        for form, msg in (({"consent": ""}, "xác nhận"), ({"consent": "granted"}, "Ghi rõ ai"), ({"name": "Quang Son"}, "Đã có giọng")):
            r = self.clone(**{"name": "Thử", **form})
            self.assertIn(msg, r.json()["error"])
        self.assertIn("Không đọc được", self.clone("Thử", data=b"not audio").json()["error"])
        self.assertIn("name", self.c.post("/v1/voices", files={"file": ("a.wav", b"x")}).json()["error"])
        self.assertEqual(list((vs.DATA / "voices").glob("*thu*")) if (vs.DATA / "voices").exists() else [], [])
        self.assertEqual(self.c.delete("/v1/voices/quang-son").status_code, 400)

    def test_broken_clone_does_not_block_library(self):
        bad = vs.DATA / "voices" / "clone-hong"
        bad.mkdir(parents=True)
        (bad / "voice.json").write_text(json.dumps({"name": "Hỏng"}), encoding="utf-8")
        lib = vl.VoiceLibrary(vs.DATA, PRESETS)
        self.assertEqual((len(lib.problems), len(lib.list())), (1, 2))
        (bad / "voice.json").unlink()
        bad.rmdir()

    def test_only_local_callers(self):
        self.assertEqual(self.c.get("/health", headers={"Origin": "https://evil.example"}).status_code, 403)
        self.assertEqual(self.c.get("/health", headers={"Host": "evil.example"}).status_code, 403)
        self.assertEqual(self.c.get("/health", headers={"Origin": "http://127.0.0.1:4173"}).status_code, 200)

    def test_idle_exit(self):
        from starlette.testclient import TestClient

        stopped = []
        engine = FakeEngine("fp32", 0)
        engine.last_used = time.monotonic() - 3600
        with TestClient(vs.create_app(engine, 1, lambda: stopped.append(1)), base_url="http://127.0.0.1"):
            time.sleep(0.3)
        self.assertEqual(stopped, [1])


class VocalChainTest(unittest.TestCase):
    def test_studio_profiles_preserve_range_and_scale_pauses(self):
        sr = 48000
        t_seg = np.arange(int(0.4 * sr)) / sr
        tone = (0.3 * np.sin(2 * np.pi * 200 * t_seg)).astype(np.float32)
        wav = np.concatenate([np.zeros(int(0.5 * sr), dtype=np.float32), tone, np.zeros(int(0.5 * sr), dtype=np.float32), tone, np.zeros(int(0.5 * sr), dtype=np.float32)])
        for prof in vc.AUDIO_PROFILES:
            out = vc.apply_vocal_chain(wav, sr, audio_profile=prof, pause_scale=0.6 if prof != "raw" else 1.0)
            self.assertEqual(out.dtype, np.float32)
            self.assertTrue(np.all(np.abs(out) <= 1.0))
            if prof != "raw":
                self.assertLess(len(out), len(wav))


if __name__ == "__main__":
    unittest.main()

"""Máy chủ giọng đọc của studio (chỉ nghe trên máy này).

    pnpm voice                       # từ gốc repo; lần đầu tự cài môi trường và tải mô hình
    GET    /health
    GET    /v1/voices                danh sách giọng (có sẵn + clone)
    GET    /v1/voices/{id}           một giọng, kèm `sig`
    GET    /v1/voices/{id}/demo      câu nghe thử (WAV)
    GET    /v1/voices/{id}/reference đoạn mẫu của giọng clone
    POST   /v1/voices                clone giọng (multipart)
    PATCH  /v1/voices/{id}           đổi tên / mô tả giọng clone
    DELETE /v1/voices/{id}           xóa hẳn giọng clone
    POST   /v1/audio/speech          đọc văn bản → WAV 48 kHz (kiểu OpenAI, thêm `seed`)
    POST   /shutdown
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import os
import re
import shutil
import socket
import tempfile
import threading
import time
import wave
from contextlib import asynccontextmanager
from pathlib import Path
from urllib.parse import quote, urlsplit

HERE = Path(__file__).resolve().parent
DATA = Path(os.environ.get("STUDIO_VOICE_DATA") or HERE / "data").resolve()
# Mô hình (~600 MB) nằm cạnh module, không đổ vào thư mục người dùng. Phải đặt trước khi import vieneu.
os.environ.setdefault("HF_HOME", str(DATA / "hf"))
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

import numpy as np  # noqa: E402
from fastapi import FastAPI, File, Form, Request, UploadFile  # noqa: E402
from fastapi.exceptions import RequestValidationError  # noqa: E402
from fastapi.responses import FileResponse, JSONResponse, Response  # noqa: E402
from pydantic import BaseModel, Field  # noqa: E402

from typing import Literal

from vocal_chain import AUDIO_PROFILES, apply_vocal_chain  # noqa: E402
from voice_library import MAX_UPLOAD_BYTES, SR, LibraryError, VoiceLibrary, prepare_reference  # noqa: E402

DEFAULT_PORT = 8310
MAX_TEXT = 3000
CACHE_FILES = 400
DEMO_TEXT = "Chào mọi người! Hôm nay mình kể một câu chuyện nhỏ, vừa đủ để nghe hết trong vài phút."
LOCAL_HOSTS = {"127.0.0.1", "localhost", "[::1]", "::1"}
log = logging.getLogger("studio-voice")


def wav_bytes(x: np.ndarray) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    return buf.getvalue()


class Engine:
    """Nạp mô hình ở luồng nền; mỗi lúc chỉ đọc một câu (mô hình đã dùng hết nhân CPU)."""

    def __init__(self, precision: str, threads: int):
        self.precision, self.threads = precision, threads
        self.state, self.error = "loading", None
        self.tts = None
        self.library: VoiceLibrary | None = None
        self.engine_id = ""
        self.default_voice = ""
        self.gen = threading.Lock()
        self.ready = threading.Event()
        self.last_used = time.monotonic()

    def load(self) -> None:
        try:
            from importlib.metadata import version

            from vieneu import Vieneu

            self.engine_id = f"vieneu-{version('vieneu')}-v3turbo-{self.precision}"
            tts = Vieneu(mode="v3turbo", backend="onnx", precision=self.precision, threads=self.threads)
            lib = VoiceLibrary(DATA, tts._preset_voices, self.engine_id)
            for p in lib.problems:
                log.warning("bỏ qua giọng hỏng: %s", p)
            self.tts, self.library = tts, lib
            self.default_voice = lib.resolve(tts._default_voice)["id"]
            self.state = "ready"
            self.save_index()
        except Exception as exc:  # noqa: BLE001 - phải báo được lý do lên giao diện
            log.exception("không nạp được mô hình")
            self.state, self.error = "error", f"{type(exc).__name__}: {exc}"
        finally:
            self.ready.set()

    def wait(self, timeout: float = 600) -> VoiceLibrary:
        self.ready.wait(timeout)
        if self.state != "ready" or self.library is None:
            raise LibraryError(self.error or "Mô hình giọng đọc chưa nạp xong, thử lại sau ít phút.", 503)
        self.last_used = time.monotonic()
        return self.library

    def save_index(self) -> None:
        """Danh sách giọng cho Portal xem khi máy chủ tắt."""
        DATA.mkdir(parents=True, exist_ok=True)
        tmp = DATA / f".voices_index.{os.getpid()}.tmp"
        tmp.write_text(json.dumps({"engine": self.engine_id, "default": self.default_voice, "voices": self.library.list()}, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, DATA / "voices_index.json")

    def speak(
        self,
        voice: dict,
        text: str,
        seed: int,
        temperature: float,
        top_k: int = 25,
        top_p: float = 0.95,
        repetition_penalty: float = 1.2,
        use_ref_codes: bool = True,
        audio_profile: str = "raw",
        pause_scale: float = 1.0,
    ) -> tuple[bytes, bool]:
        lib = self.wait()
        profile = audio_profile if audio_profile in AUDIO_PROFILES else "raw"
        pause = round(max(0.5, min(1.4, float(pause_scale))), 2)
        key_parts: list = [voice["sig"], text, seed, round(temperature, 3)]
        if top_k != 25 or round(top_p, 3) != 0.95 or round(repetition_penalty, 3) != 1.2 or not use_ref_codes or profile != "raw" or pause != 1.0:
            key_parts.extend([top_k, round(top_p, 3), round(repetition_penalty, 3), bool(use_ref_codes), profile, pause])
        key = hashlib.sha256(json.dumps(key_parts, ensure_ascii=False).encode()).hexdigest()[:24]
        path = DATA / "cache" / f"{key}.wav"
        if path.is_file():
            os.utime(path)
            return path.read_bytes(), True
        kwargs: dict = {}
        if top_k != 25:
            kwargs["top_k"] = top_k
        if round(top_p, 3) != 0.95:
            kwargs["top_p"] = top_p
        if round(repetition_penalty, 3) != 1.2:
            kwargs["repetition_penalty"] = repetition_penalty
        if not use_ref_codes:
            kwargs["use_ref_codes"] = False
        with self.gen:
            np.random.seed(seed)  # bộ lấy mẫu của VieNeu dùng np.random: cùng seed → cùng bản đọc
            x = self.tts.infer(text, voice=lib.profile(voice["id"]), temperature=temperature, apply_watermark=False, **kwargs)
        self.last_used = time.monotonic()
        if len(x) == 0:
            raise LibraryError("Không có gì để đọc trong đoạn văn bản này.")
        wav = apply_vocal_chain(np.asarray(x, dtype=np.float32), SR, audio_profile=profile, pause_scale=pause)
        data = wav_bytes(wav)
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(f".{threading.get_ident()}.tmp")
        tmp.write_bytes(data)
        os.replace(tmp, path)
        old = sorted(path.parent.glob("*.wav"), key=lambda p: p.stat().st_mtime)[:-CACHE_FILES]
        for p in old:
            p.unlink(missing_ok=True)
        return data, False

    def drop_cache(self) -> None:
        """Sau khi xóa một giọng clone: không giữ lại bản đọc nào bằng giọng đó."""
        shutil.rmtree(DATA / "cache", ignore_errors=True)

    def enroll(self, wav: Path, denoise: bool):
        self.wait()
        with self.gen:
            return self.tts.encode_reference(str(wav), denoise=denoise)


class SpeechIn(BaseModel):
    input: str = Field(min_length=1, max_length=MAX_TEXT)
    voice: str = ""
    model: str = ""
    response_format: str = "wav"
    seed: int = Field(default=0, ge=0, le=2**31 - 1)
    temperature: float = Field(default=0.8, ge=0.1, le=1.5)
    top_k: int = Field(default=25, ge=1, le=100)
    top_p: float = Field(default=0.95, ge=0.1, le=1.0)
    repetition_penalty: float = Field(default=1.2, ge=1.0, le=2.0)
    use_ref_codes: bool = True
    audio_profile: Literal["raw", "studio", "warm", "intimate", "crisp"] = "raw"
    pause_scale: float = Field(default=1.0, ge=0.5, le=1.4)


class VoicePatch(BaseModel):
    name: str | None = Field(default=None, max_length=80)
    gender: str | None = None
    region: str | None = None
    style: str | None = Field(default=None, max_length=200)


def create_app(engine: Engine, idle_exit_min: float = 0, on_exit=None) -> FastAPI:
    def stop() -> None:
        if on_exit:
            on_exit()

    def watch_idle() -> None:
        while time.monotonic() - engine.last_used < idle_exit_min * 60:
            time.sleep(5)
        log.info("nghỉ quá %s phút, tự tắt để trả bộ nhớ", idle_exit_min)
        stop()

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        threading.Thread(target=engine.load, daemon=True).start()
        if idle_exit_min > 0:
            threading.Thread(target=watch_idle, daemon=True).start()
        yield

    app = FastAPI(title="Studio Voice", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)

    @app.middleware("http")
    async def local_only(req: Request, call_next):
        """Chặn trang web lạ gọi vào máy chủ này qua trình duyệt (Origin lạ, DNS rebinding)."""
        host = (req.headers.get("host") or "").rsplit(":", 1)[0]
        origin = req.headers.get("origin")
        if host not in LOCAL_HOSTS or (origin and urlsplit(origin).hostname not in LOCAL_HOSTS):
            return JSONResponse({"error": "Chỉ nhận yêu cầu từ máy này."}, status_code=403)
        return await call_next(req)

    @app.exception_handler(LibraryError)
    async def on_library_error(_req: Request, exc: LibraryError):
        return JSONResponse({"error": str(exc)}, status_code=exc.status)

    @app.exception_handler(RequestValidationError)
    async def on_bad_input(_req: Request, exc: RequestValidationError):
        fields = ", ".join(str(e["loc"][-1]) for e in exc.errors())
        return JSONResponse({"error": f"Dữ liệu chưa hợp lệ: {fields}"}, status_code=422)

    @app.get("/health")
    def health():
        lib = engine.library
        return {"ok": engine.state == "ready", "state": engine.state, "error": engine.error, "engine": engine.engine_id,
                "precision": engine.precision, "voices": len(lib.list()) if lib else 0, "pid": os.getpid(), "service": "studio-voice"}

    @app.get("/v1/voices")
    def voices():
        lib = engine.wait()
        return {"engine": engine.engine_id, "default": engine.default_voice, "demoText": DEMO_TEXT, "voices": lib.list()}

    @app.get("/v1/voices/{vid}")
    def voice(vid: str):
        return engine.wait().resolve(vid)

    def audio(data: bytes, v: dict, cached: bool) -> Response:
        return Response(data, media_type="audio/wav", headers={
            "X-Voice-Id": v["id"], "X-Voice-Sig": v["sig"], "X-Cached": "1" if cached else "0", "Cache-Control": "no-store",
            "Content-Disposition": f"inline; filename*=UTF-8''{quote(v['id'])}.wav"})

    @app.get("/v1/voices/{vid}/demo")
    def demo(vid: str):
        v = engine.wait().resolve(vid)
        return audio(*(lambda r: (r[0], v, r[1]))(engine.speak(v, DEMO_TEXT, 0, 0.8)))

    @app.get("/v1/voices/{vid}/reference")
    def reference(vid: str):
        return FileResponse(engine.wait().ref_wav(vid), media_type="audio/wav", headers={"Cache-Control": "no-store"})

    @app.post("/v1/audio/speech")
    def speech(body: SpeechIn):
        if body.response_format != "wav":
            raise LibraryError("Chỉ hỗ trợ response_format = wav.")
        lib = engine.wait()
        v = lib.resolve(body.voice or engine.default_voice)
        # Giữ ngắt dòng để VieNeu chèn khoảng nghỉ giữa các đoạn văn bản.
        text = "\n".join(" ".join(line.split()) for line in body.input.splitlines() if line.strip())
        if not re.search(r"\w", text):
            raise LibraryError("Văn bản trống.")
        data, cached = engine.speak(
            v,
            text,
            body.seed,
            body.temperature,
            top_k=body.top_k,
            top_p=body.top_p,
            repetition_penalty=body.repetition_penalty,
            use_ref_codes=body.use_ref_codes,
            audio_profile=body.audio_profile,
            pause_scale=body.pause_scale,
        )
        return audio(data, v, cached)

    @app.post("/v1/voices", status_code=201)
    def clone(file: UploadFile = File(...), name: str = Form(...), consent: str = Form(""), consent_note: str = Form(""),
              gender: str = Form(""), region: str = Form(""), style: str = Form(""), denoise: bool = Form(True),
              start: float = Form(0.0), length: float = Form(8.0)):
        lib = engine.wait()
        name, _ = lib.check_new_name(name)
        if consent not in ("self", "granted"):
            raise LibraryError("Cần xác nhận đây là giọng của bạn hoặc chủ giọng đã đồng ý.")
        if consent == "granted" and not consent_note.strip():
            raise LibraryError("Ghi rõ ai đã đồng ý và đồng ý khi nào.")
        with tempfile.TemporaryDirectory(prefix="studio-voice-", dir=_tmp_root()) as tmp:
            raw, ref = Path(tmp) / "upload.bin", Path(tmp) / "ref.wav"
            size = 0
            with raw.open("wb") as f:
                while chunk := file.file.read(1 << 20):
                    size += len(chunk)
                    if size > MAX_UPLOAD_BYTES:
                        raise LibraryError("File quá 20 MB. Chỉ cần một đoạn 6–8 giây.", 413)
                    f.write(chunk)
            quality = prepare_reference(raw, ref, start, length)
            emb, codes = engine.enroll(ref, denoise)
            v = lib.add_clone(name=name, emb=emb, codes=codes, ref=ref, quality=quality, consent=consent, consent_note=consent_note,
                              gender=gender, region=region, style=style, denoise=denoise)
            # Đọc thử rồi so dấu giọng của bản đọc với mẫu: con số khách quan để biết clone có bám giọng không.
            try:
                data, _ = engine.speak(v, DEMO_TEXT, 0, 0.8)
                out = lib.demo_path(v["id"])  # Portal phát bản này khi máy chủ tắt; xóa giọng là xóa luôn
                out.write_bytes(data)
                got, _ = engine.enroll(out, False)
                a, b = np.asarray(emb).reshape(-1), np.asarray(got).reshape(-1)
                v = lib.update_clone(v["id"], {"similarity": float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))})
            except Exception:  # noqa: BLE001 - giọng đã lưu xong, chỉ thiếu điểm so sánh
                log.exception("không chấm được độ giống")
        engine.save_index()
        return v

    @app.patch("/v1/voices/{vid}")
    def rename(vid: str, body: VoicePatch):
        v = engine.wait().update_clone(vid, body.model_dump(exclude_none=True))
        engine.save_index()
        return v

    @app.delete("/v1/voices/{vid}")
    def delete(vid: str):
        lib = engine.wait()
        v = lib.delete_clone(vid)
        with engine.gen:
            engine.drop_cache()
        engine.save_index()
        return {"deleted": v["id"]}

    @app.post("/shutdown")
    def shutdown():
        threading.Timer(0.2, stop).start()
        return {"stopping": True}

    return app


def _tmp_root() -> str:
    d = DATA / "tmp"
    d.mkdir(parents=True, exist_ok=True)
    return str(d)


def main() -> int:
    import uvicorn

    ap = argparse.ArgumentParser(description="Máy chủ giọng đọc VieNeu-TTS của studio")
    ap.add_argument("--port", type=int, default=int(os.environ.get("STUDIO_VOICE_PORT") or DEFAULT_PORT))
    ap.add_argument("--precision", choices=("fp32", "int8"), default=os.environ.get("STUDIO_VOICE_PRECISION") or "fp32",
                    help="fp32: chất lượng cao nhất; int8: nhanh hơn, nhẹ hơn")
    ap.add_argument("--threads", type=int, default=0, help="số luồng CPU, 0 = để mô hình tự chọn")
    ap.add_argument("--idle-exit", type=float, default=0, metavar="PHÚT", help="tự tắt sau chừng này phút không dùng (0 = không tắt)")
    a = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(message)s", datefmt="%H:%M:%S")
    with socket.socket() as probe:
        if probe.connect_ex(("127.0.0.1", a.port)) == 0:
            print(f"Cổng {a.port} đang có chương trình khác dùng. Đóng chương trình đó, hoặc chạy với --port khác và đặt VIENEU_URL trong .env.", flush=True)
            return 2
    shutil.rmtree(DATA / "tmp", ignore_errors=True)
    engine = Engine(a.precision, a.threads)
    holder: dict = {}

    def stop() -> None:
        holder["server"].should_exit = True

    app = create_app(engine, a.idle_exit, stop)
    holder["server"] = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=a.port, log_level="warning"))
    print(f"Máy chủ giọng đọc: http://127.0.0.1:{a.port} (đang nạp mô hình, lần đầu tải khoảng 600 MB)", flush=True)
    holder["server"].run()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Thư viện giọng đọc: giọng có sẵn của VieNeu + giọng clone do người dùng lưu.

Mỗi giọng clone là một thư mục data/voices/<id>/:
    voice.json   tên, mô tả, xác nhận quyền dùng giọng, chất lượng mẫu
    profile.json dấu giọng (speaker_emb + codes) mà mô hình dùng để đọc
    ref.wav      đoạn mẫu đã cắt (48 kHz mono)

data/ nằm trong .gitignore: đoạn mẫu là dữ liệu cá nhân, không commit.
File này không import vieneu, nên test chạy được mà không cần tải mô hình.
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import threading
import unicodedata
import wave
from pathlib import Path
from typing import Any

import numpy as np

CLONE_PREFIX = "clone-"
SR = 48000
MIN_REF_SEC, MAX_REF_SEC = 3.0, 8.0
MAX_UPLOAD_BYTES = 20 * 1024 * 1024
ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
REGIONS = {"bac": "Bắc", "trung": "Trung", "nam": "Nam"}
GENDERS = {"nam": "Nam", "nu": "Nữ"}


class LibraryError(ValueError):
    """Lỗi do dữ liệu người dùng đưa vào; thông báo hiện thẳng trên giao diện."""

    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


def slugify(name: str) -> str:
    s = unicodedata.normalize("NFD", name.replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def profile_sig(emb: Any, codes: Any, extra: str = "") -> str:
    """Đổi khi giọng đổi (clone lại, đổi mô hình): khóa cache của tầng trên dựa vào đây."""
    h = hashlib.sha256(extra.encode())
    h.update(np.round(np.asarray(emb, dtype=np.float64).reshape(-1), 5).astype(np.float32).tobytes())
    if codes is not None:
        h.update(np.asarray(codes, dtype=np.int64).tobytes())
    return h.hexdigest()[:12]


def parse_description(desc: str) -> dict[str, str]:
    """"Nữ · Trung · Phong cách kể chuyện" → gender / region / style."""
    parts = [p.strip() for p in re.split(r"[·|•]", desc or "") if p.strip()]
    out = {"gender": "", "region": "", "style": ""}
    rest = []
    for i, p in enumerate(parts):
        low = p.lower()
        if i == 0 and low in ("nam", "nữ"):
            out["gender"] = "nam" if low == "nam" else "nu"
        elif not out["region"] and i <= 1 and low.removeprefix("miền ") in ("bắc", "trung", "nam"):
            out["region"] = {"bắc": "bac", "trung": "trung", "nam": "nam"}[low.removeprefix("miền ")]
        else:
            rest.append(re.sub(r"^(?:phong cách|giọng đọc)\s+", "", p, flags=re.IGNORECASE))
    out["style"] = " · ".join(rest)
    return out


def _write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.{os.getpid()}.tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768


def prepare_reference(src: Path, dst: Path, start: float = 0.0, length: float = MAX_REF_SEC) -> dict:
    """Cắt đoạn mẫu từ file người dùng gửi (wav/mp3/m4a/webm…) và chấm chất lượng thô."""
    length = min(max(float(length), MIN_REF_SEC), MAX_REF_SEC)
    try:
        r = subprocess.run(
            ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-protocol_whitelist", "file", "-ss", f"{max(0.0, float(start)):.3f}",
             "-i", str(src), "-t", f"{length:.3f}", "-vn", "-map", "0:a:0", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(dst)],
            capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60,
        )
    except FileNotFoundError as exc:
        raise LibraryError("Không tìm thấy FFmpeg trong PATH, chưa đọc được file âm thanh.", 500) from exc
    except subprocess.TimeoutExpired as exc:
        raise LibraryError("File âm thanh xử lý quá lâu, hãy cắt ngắn rồi thử lại.") from exc
    if r.returncode != 0 or not dst.is_file():
        raise LibraryError("Không đọc được âm thanh trong file này. Hãy thử WAV, MP3, M4A hoặc WebM.")
    return check_reference(read_wav(dst))


def check_reference(x: np.ndarray) -> dict:
    dur = len(x) / SR
    hop = SR // 50
    n = len(x) // hop
    if n == 0:
        raise LibraryError("Đoạn mẫu không có tiếng.")
    db = 10 * np.log10((x[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12)
    speech, noise = float(np.percentile(db, 90)), float(np.percentile(db, 5))
    if speech < -55:
        raise LibraryError("Đoạn mẫu gần như im lặng. Kiểm tra micro hoặc chọn đoạn khác.")
    voiced = float((db > max(speech - 30, -60)).mean() * dur)
    if voiced < MIN_REF_SEC - 0.5:
        raise LibraryError(f"Chỉ có {voiced:.1f} giây tiếng nói; cần ít nhất {MIN_REF_SEC:.0f} giây nói liền mạch.")
    clipped = float((np.abs(x) > 0.995).mean())
    warnings = []
    if speech - noise < 20:
        warnings.append("Nền còn ồn hoặc có nhạc; mẫu thu trong phòng yên tĩnh sẽ giống hơn.")
    if clipped > 0.0005:
        warnings.append("Tiếng bị vỡ do thu quá to; hãy thu nhỏ hơn hoặc lùi xa micro.")
    if speech < -38:
        warnings.append("Tiếng thu khá nhỏ; hãy lại gần micro hơn.")
    if voiced < 5:
        warnings.append("Mẫu hơi ngắn; 6–8 giây nói liền mạch cho kết quả ổn định hơn.")
    return {"durationSec": round(dur, 2), "voicedSec": round(voiced, 2), "speechDb": round(speech, 1),
            "snrDb": round(speech - noise, 1), "clipped": clipped > 0.0005, "warnings": warnings}


class VoiceLibrary:
    """presets: {tên: {description, gender, featured, aliases, speaker_emb, codes}} lấy từ SDK."""

    def __init__(self, root: Path, presets: dict[str, dict], engine_id: str = ""):
        self.root = Path(root)
        self.engine_id = engine_id
        self.lock = threading.RLock()
        self._voices: dict[str, dict] = {}
        self._profiles: dict[str, dict] = {}
        for name, v in presets.items():
            if v.get("speaker_emb") is None:
                continue
            vid = slugify(name)
            info = parse_description(v.get("description", ""))
            self._voices[vid] = {
                "id": vid, "name": name, "kind": "preset", "description": v.get("description", ""), **info,
                "featured": v.get("featured"), "aliases": [slugify(a) for a in v.get("aliases") or []],
                "sig": profile_sig(v["speaker_emb"], v.get("codes"), engine_id), "createdAt": None,
            }
            self._profiles[vid] = {"speaker_emb": v["speaker_emb"], "codes": v.get("codes")}
        self.problems: list[str] = []
        for meta in sorted((self.root / "voices").glob(f"{CLONE_PREFIX}*/voice.json")):
            try:
                self._load_clone(meta.parent)
            except (OSError, ValueError, KeyError) as exc:
                self.problems.append(f"{meta.parent.name}: {exc}")  # một giọng hỏng không chặn các giọng khác

    def _load_clone(self, folder: Path) -> None:
        meta = json.loads((folder / "voice.json").read_text(encoding="utf-8"))
        prof = json.loads((folder / "profile.json").read_text(encoding="utf-8"))
        emb = np.asarray(prof["speaker_emb"], dtype=np.float32)
        codes = None if prof.get("codes") is None else np.asarray(prof["codes"], dtype=np.int64)
        vid = folder.name
        self._profiles[vid] = {"speaker_emb": emb, "codes": codes}
        self._voices[vid] = {**meta, "id": vid, "kind": "clone", "featured": None, "aliases": [], "sig": profile_sig(emb, codes, self.engine_id)}

    # ---- đọc
    def list(self) -> list[dict]:
        with self.lock:
            order = {"clone": 0, "preset": 1}
            return sorted(self._voices.values(), key=lambda v: (order[v["kind"]], v["featured"] or 999, v["name"].lower()))

    def resolve(self, ref: str) -> dict:
        """Nhận id, tên hoặc bí danh cũ."""
        key = slugify(str(ref or ""))
        with self.lock:
            if key in self._voices:
                return self._voices[key]
            for v in self._voices.values():
                if key and (key in v["aliases"] or key == slugify(v["name"])):
                    return v
        raise LibraryError(f"Không có giọng '{ref}' trong thư viện.", 404)

    def profile(self, vid: str) -> dict:
        with self.lock:
            return self._profiles[vid]

    def ref_wav(self, vid: str) -> Path:
        v = self.resolve(vid)
        path = self.root / "voices" / v["id"] / "ref.wav"
        if v["kind"] != "clone" or not path.is_file():
            raise LibraryError("Giọng này không có đoạn mẫu.", 404)
        return path

    def demo_path(self, vid: str) -> Path:
        """Bản đọc mẫu của giọng clone, nằm cùng thư mục giọng nên bị xóa theo giọng."""
        return self.root / "voices" / vid / "demo.wav"

    # ---- ghi
    def check_new_name(self, name: str) -> tuple[str, str]:
        name = unicodedata.normalize("NFC", " ".join(str(name or "").split()))
        if not name:
            raise LibraryError("Hãy đặt tên cho giọng.")
        if len(name) > 40:
            raise LibraryError("Tên giọng tối đa 40 ký tự.")
        slug = slugify(name)
        if not slug:
            raise LibraryError("Tên giọng cần có chữ hoặc số.")
        with self.lock:
            if any(slugify(v["name"]) == slug or slug in v["aliases"] for v in self._voices.values()):
                raise LibraryError(f"Đã có giọng tên '{name}'. Hãy chọn tên khác.", 409)
        return name, CLONE_PREFIX + slug

    def add_clone(self, *, name: str, emb: Any, codes: Any, ref: Path, quality: dict, consent: str, consent_note: str = "",
                  gender: str = "", region: str = "", style: str = "", denoise: bool = True) -> dict:
        if consent not in ("self", "granted"):
            raise LibraryError("Cần xác nhận đây là giọng của bạn hoặc chủ giọng đã đồng ý.")
        consent_note = " ".join(str(consent_note or "").split())[:300]
        if consent == "granted" and not consent_note:
            raise LibraryError("Ghi rõ ai đã đồng ý và đồng ý khi nào.")
        with self.lock:
            name, vid = self.check_new_name(name)
            folder = self.root / "voices" / vid
            if folder.exists():
                raise LibraryError(f"Thư mục {vid} đã tồn tại.", 409)
            gender, region = gender if gender in GENDERS else "", region if region in REGIONS else ""
            style = " ".join(str(style or "").split())[:80]
            desc = " · ".join(p for p in (GENDERS.get(gender), REGIONS.get(region), style) if p)
            now = dt.datetime.now().astimezone().isoformat(timespec="seconds")
            tmp = folder.with_name(f".{vid}.tmp")
            shutil.rmtree(tmp, ignore_errors=True)
            tmp.mkdir(parents=True)
            try:
                shutil.copyfile(ref, tmp / "ref.wav")
                _write_json(tmp / "profile.json", {
                    "engine": self.engine_id,
                    "speaker_emb": [round(float(x), 6) for x in np.asarray(emb, dtype=np.float32).reshape(-1)],
                    "codes": None if codes is None else np.asarray(codes, dtype=np.int64).tolist(),
                })
                _write_json(tmp / "voice.json", {
                    "name": name, "description": desc, "gender": gender, "region": region, "style": style, "createdAt": now,
                    "denoise": bool(denoise), "quality": quality, "consent": {"type": consent, "note": consent_note, "at": now},
                })
                os.replace(tmp, folder)
            except BaseException:
                shutil.rmtree(tmp, ignore_errors=True)
                raise
            self._load_clone(folder)
            return self._voices[vid]

    def update_clone(self, ref: str, patch: dict) -> dict:
        """Đổi tên hiển thị, mô tả. id giữ nguyên để các tập đang dùng không bị gãy."""
        with self.lock:
            v = self.resolve(ref)
            if v["kind"] != "clone":
                raise LibraryError("Giọng có sẵn của VieNeu không sửa được.")
            path = self.root / "voices" / v["id"] / "voice.json"
            meta = json.loads(path.read_text(encoding="utf-8"))
            if patch.get("name") is not None and slugify(patch["name"]) != slugify(meta["name"]):
                meta["name"], _ = self.check_new_name(patch["name"])
            elif patch.get("name"):
                meta["name"] = " ".join(str(patch["name"]).split())[:40]
            if patch.get("gender") is not None:
                meta["gender"] = patch["gender"] if patch["gender"] in GENDERS else ""
            if patch.get("region") is not None:
                meta["region"] = patch["region"] if patch["region"] in REGIONS else ""
            if patch.get("style") is not None:
                meta["style"] = " ".join(str(patch["style"]).split())[:80]
            if patch.get("similarity") is not None:
                meta["similarity"] = round(float(patch["similarity"]), 3)
            meta["description"] = " · ".join(p for p in (GENDERS.get(meta["gender"]), REGIONS.get(meta["region"]), meta["style"]) if p)
            _write_json(path, meta)
            self._load_clone(path.parent)
            return self._voices[v["id"]]

    def delete_clone(self, ref: str) -> dict:
        """Xóa hẳn cả đoạn mẫu lẫn dấu giọng: chủ giọng rút lại đồng ý thì không được giữ bản nào."""
        with self.lock:
            v = self.resolve(ref)
            if v["kind"] != "clone" or not v["id"].startswith(CLONE_PREFIX) or not ID_RE.match(v["id"]):
                raise LibraryError("Chỉ xóa được giọng clone.")
            shutil.rmtree(self.root / "voices" / v["id"])
            self._voices.pop(v["id"], None)
            self._profiles.pop(v["id"], None)
            return v

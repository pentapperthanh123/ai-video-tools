"""Tạo mẫu nghe tĩnh cho các giọng có sẵn: mọi giọng đọc cùng một câu, Portal phát được khi máy chủ giọng đọc tắt.

    pnpm voice:samples                    chỉ tạo mẫu còn thiếu
    pnpm voice:samples --force            tạo lại tất cả
    pnpm voice:samples --only quang-son   tạo lại một giọng (lặp cờ này để chọn nhiều giọng)

Giọng VieNeu cần máy chủ đang bật (`pnpm voice`); giọng Edge cần mạng.
Giọng clone là dữ liệu cá nhân nên không tạo ở đây: mẫu của chúng nằm trong apps/voice/data/ (không lên Git).
"""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from core.audio.make_episode_vo import synth  # noqa: E402
from core.audio.vieneu_client import list_voices, synth_vieneu  # noqa: E402

OUT = ROOT / "apps" / "portal" / "src" / "assets" / "voices"
# Khớp ONLINE_VOICE_OPTIONS trong apps/portal/src/constants/studio.ts.
EDGE_VOICES = {"vi-VN-HoaiMyNeural": "vi", "vi-VN-NamMinhNeural": "vi", "en-US-JennyNeural": "en", "en-US-GuyNeural": "en"}
# Cùng độ to thì so giọng mới công bằng.
ENCODE = ["-af", "loudnorm=I=-18:TP=-2:LRA=11", "-ar", "48000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "80k", "-map_metadata", "-1"]


def encode(src: Path, dst: Path) -> None:
    tmp = dst.with_suffix(".tmp.mp3")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", str(src), *ENCODE, str(tmp)], check=True)
    tmp.replace(dst)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--force", action="store_true", help="tạo lại cả mẫu đã có")
    ap.add_argument("--only", action="append", default=[], metavar="MÃ_GIỌNG", help="chỉ tạo giọng này")
    a = ap.parse_args()
    text = json.loads((OUT / "sample.json").read_text(encoding="utf-8"))

    def wanted(vid: str) -> bool:
        if a.only:
            return vid in a.only
        return a.force or not (OUT / f"{vid}.mp3").is_file()

    failed: list[str] = []
    presets: list[str] = []
    try:
        if not a.only or not set(a.only) <= set(EDGE_VOICES):  # chỉ cần giọng Edge thì khỏi bật máy chủ
            presets = [v["id"] for v in list_voices() if v["kind"] == "preset"]
    except RuntimeError as exc:
        print(f"Bỏ qua giọng VieNeu: {exc}")
        failed.append("vieneu")
    unknown = [v for v in a.only if v not in EDGE_VOICES and v not in presets]
    if unknown:
        print(f"Không có giọng: {', '.join(unknown)}")
        return 1
    with tempfile.TemporaryDirectory() as tmp:
        for vid in [v for v in (*presets, *EDGE_VOICES) if wanted(v)]:
            try:
                if vid in EDGE_VOICES:
                    raw = Path(tmp) / "raw.mp3"
                    asyncio.run(synth(text[EDGE_VOICES[vid]], vid, raw))
                else:
                    raw = Path(tmp) / "raw.wav"
                    synth_vieneu(text["vi"], vid, raw)
                encode(raw, OUT / f"{vid}.mp3")
                print(f"  {vid}", flush=True)
            except Exception as exc:  # noqa: BLE001 - một giọng hỏng không chặn các giọng còn lại
                failed.append(vid)
                print(f"  {vid}: LỖI {type(exc).__name__}: {exc}", flush=True)
    if presets:
        for p in sorted(OUT.glob("*.mp3")):
            if p.stem not in presets and p.stem not in EDGE_VOICES:
                print(f"Mẫu thừa, không còn giọng này: {p.name}")
    print(f"{len(list(OUT.glob('*.mp3')))} mẫu trong {OUT.relative_to(ROOT).as_posix()}" + (f"; lỗi: {', '.join(failed)}" if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Generate Episode 1 voiceover audio (per-scene via edge-tts, viet-tts, or gtts) and exact synced SRT."""

from __future__ import annotations

import argparse
import asyncio
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import urllib.request

import edge_tts

import sys as _sys
_sys.path.insert(0, str(Path(__file__).resolve().parents[4]))
from core.audio.tts_common import load_dotenv, speak_saydi

ROOT = Path(__file__).resolve().parents[4]  # studio root (legacy long-form tool, kept for reference)
EPISODE_DIR = ROOT / "content" / "04_ready" / "2026-12-17_tap-1-cau-truong-tien"
DISPLAY_SRT = EPISODE_DIR / "tap-1-cau-truong-tien.srt"
TTS_SRT = EPISODE_DIR / "tap-1-cau-truong-tien-viet-tts.srt"
PUBLIC_SRT = ROOT / "projects" / "hue-history" / "assets" / "public" / "subtitles" / "tap-1-cau-truong-tien.srt"
OUT_AUDIO = ROOT / "projects" / "hue-history" / "assets" / "public" / "audio" / "tap-1-voiceover.mp3"
OUT_TIMING_JSON = EPISODE_DIR / "timing.json"

# (scene_id, label, tts_cue_range, display_cue_range)
SCENE_RANGES = [
    ("hook", "Mở đầu (Hook)", (1, 4), (1, 4)),
    ("act1", "Hồi 1: Đấu thầu 1897", (5, 10), (5, 15)),
    ("act2", "Hồi 2: Schneider & Letellier", (11, 17), (16, 27)),
    ("act3", "Hồi 3: Eiffel rớt thầu", (18, 24), (28, 39)),
    ("act4", "Hồi 4: Đại trùng tu 1937-1939", (25, 34), (40, 57)),
    ("act5", "Hồi 5: Tái thiết 1953 & 2026", (35, 37), (58, 65)),
    ("outro", "Chốt & mồi Tập 2", (38, 40), (66, 70)),
]

SRT_BLOCK_RE = re.compile(
    r"(\d+)\s*\r?\n(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})\s*\r?\n([\s\S]*?)(?=\r?\n\r?\n|\Z)"
)


def parse_srt_blocks(path: Path) -> list[dict]:
    """Parse SRT file into ordered cue dictionaries."""
    content = path.read_text(encoding="utf-8").strip()
    blocks: list[dict] = []
    for match in SRT_BLOCK_RE.finditer(content):
        idx = int(match.group(1))
        text = " ".join(line.strip() for line in match.group(4).splitlines() if line.strip())
        blocks.append({"index": idx, "text": text, "raw": match.group(4).strip()})
    return blocks


def format_srt_ts(ms: int) -> str:
    """Format milliseconds into HH:MM:SS,mmm."""
    hours = ms // 3_600_000
    ms %= 3_600_000
    minutes = ms // 60_000
    ms %= 60_000
    seconds = ms // 1_000
    millis = ms % 1_000
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{millis:03d}"


def get_duration_ms(audio_path: Path) -> int:
    """Measure exact audio duration in milliseconds via ffprobe."""
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return int(round(float(res.stdout.strip()) * 1000))


def make_silence_wav(duration_ms: int, out_path: Path) -> None:
    """Create mono 44.1kHz silence WAV clip."""
    sec = duration_ms / 1000.0
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=44100:cl=mono",
            "-t",
            f"{sec:.3f}",
            str(out_path),
        ],
        capture_output=True,
        check=True,
    )


def convert_to_clean_wav(src_path: Path, dst_wav: Path, speed: float = 1.0) -> None:
    """Convert audio clip to 44.1kHz mono WAV trimming only leading/trailing silence."""
    af_filters = [
        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    ]
    if abs(speed - 1.0) > 0.01:
        af_filters.append(f"atempo={speed:.2f}")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(src_path),
            "-af",
            ",".join(af_filters),
            "-ar",
            "44100",
            "-ac",
            "1",
            str(dst_wav),
        ],
        capture_output=True,
        check=True,
    )


def synth_gtts_scene(text: str, out_mp3: Path) -> None:
    """Synthesize one scene paragraph with gTTS (Vietnamese)."""
    from gtts import gTTS

    if out_mp3.is_file() and out_mp3.stat().st_size > 0:
        return
    tts = gTTS(text=text, lang="vi", slow=False)
    tts.save(str(out_mp3))


async def synth_edge_tts_scene(text: str, voice: str, out_mp3: Path, meta_json: Path) -> list[dict]:
    """Synthesize one scene paragraph with edge-tts, capturing boundary timings with backoff."""
    if out_mp3.is_file() and out_mp3.stat().st_size > 0 and meta_json.is_file():
        return json.loads(meta_json.read_text(encoding="utf-8"))

    last_err: Exception | None = None
    for attempt in range(8):
        boundary = "WordBoundary" if attempt < 4 else "SentenceBoundary"
        try:
            comm = edge_tts.Communicate(text, voice, boundary=boundary)
            audio_chunks: list[bytes] = []
            boundaries: list[dict] = []
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio_chunks.append(chunk["data"])
                elif chunk["type"] in ("SentenceBoundary", "WordBoundary"):
                    boundaries.append(
                        {
                            "startMs": int(round(chunk["offset"] / 10_000)),
                            "durationMs": int(round(chunk["duration"] / 10_000)),
                            "text": chunk["text"],
                        }
                    )
            if audio_chunks:
                tmp_mp3 = out_mp3.with_suffix(".tmp.mp3")
                tmp_mp3.write_bytes(b"".join(audio_chunks))
                tmp_mp3.replace(out_mp3)
                meta_json.write_text(json.dumps(boundaries, ensure_ascii=False), encoding="utf-8")
                return boundaries
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            wait_s = min(30.0, 5.0 + attempt * 5.0)
            print(f"  Retry {attempt + 1}/8 ({boundary}) after {wait_s:.0f}s: {exc}", flush=True)
            await asyncio.sleep(wait_s)
    raise RuntimeError(f"edge-tts failed for '{text[:40]}...': {last_err}")


def synth_viettel_tts_scene(text: str, voice: str, out_wav: Path, token: str, speed: float = 1.0) -> None:
    """Synthesize one scene paragraph using Viettel AI TTS API."""
    if not token:
        raise RuntimeError("Thieu VIETTEL_TTS_TOKEN trong .env hoac bien moi truong.")
    payload = json.dumps(
        {
            "text": text,
            "voice": voice,
            "speed": speed,
            "tts_return_option": 2,
            "without_filter": False,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://viettelai.vn/tts/speech",
        data=payload,
        headers={"Content-Type": "application/json", "token": token},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        out_wav.write_bytes(resp.read())


def synth_viet_tts_scene(text: str, voice: str, out_wav: Path, url: str) -> None:
    """Synthesize one scene paragraph using local VietTTS HTTP API."""
    endpoint = f"{url.rstrip('/')}/v1/audio/speech"
    payload = json.dumps(
        {
            "model": "tts-1",
            "input": text,
            "voice": voice,
            "response_format": "wav",
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={"Content-Type": "application/json", "Connection": "close"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=300) as resp:
        out_wav.write_bytes(resp.read())


def distribute_cues_proportionally(
    cues: list[dict],
    scene_start_ms: int,
    scene_dur_ms: int,
) -> list[dict]:
    """Allocate cue start/end timings proportionally by visible character length."""
    weights = [max(1, len(re.sub(r"\s+", "", c["text"]))) for c in cues]
    total_w = sum(weights)
    allocated: list[dict] = []
    cursor = scene_start_ms
    for idx, (cue, weight) in enumerate(zip(cues, weights)):
        if idx == len(cues) - 1:
            end_ms = scene_start_ms + scene_dur_ms
        else:
            slice_ms = int(round((weight / total_w) * scene_dur_ms))
            end_ms = cursor + max(350, slice_ms)
        allocated.append(
            {
                "index": cue["index"],
                "startMs": cursor,
                "endMs": end_ms,
                "raw": cue["raw"],
            }
        )
        cursor = end_ms
    return allocated


async def generate_all(engine: str, voice: str, viet_tts_url: str, fps: int, speed: float) -> None:
    display_map = {c["index"]: c for c in parse_srt_blocks(DISPLAY_SRT)}
    tts_map = {c["index"]: c for c in parse_srt_blocks(TTS_SRT)}

    OUT_AUDIO.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC_SRT.parent.mkdir(parents=True, exist_ok=True)
    cache_dir = EPISODE_DIR / ".tts_cache"
    cache_dir.mkdir(parents=True, exist_ok=True)

    concat_files: list[Path] = []
    synced_cues: list[dict] = []
    scenes_meta: list[dict] = []
    cursor_ms = 0
    prev_end_frame = 0

    for scene_idx, (scene_id, label, (t_start, t_end), (d_start, d_end)) in enumerate(SCENE_RANGES):
        tts_cues = [tts_map[i] for i in range(t_start, t_end + 1)]
        disp_cues = [display_map[i] for i in range(d_start, d_end + 1)]
        scene_text = " ".join(c["text"] for c in tts_cues)

        voice_tag = re.sub(r"[^a-zA-Z0-9_-]+", "_", voice)
        raw_audio = cache_dir / f"{scene_id}_{voice_tag}.mp3"
        meta_json = cache_dir / f"{scene_id}_{voice_tag}.json"
        clean_wav = cache_dir / f"{scene_id}_{voice_tag}_clean.wav"

        if engine == "viet-tts":
            raw_audio = cache_dir / f"{scene_id}.wav"
            if not raw_audio.is_file():
                synth_viet_tts_scene(scene_text, voice, raw_audio, viet_tts_url)
        elif engine == "saydi":
            raw_audio = cache_dir / f"{scene_id}_saydi.wav"
            if not raw_audio.is_file():
                raw_audio.write_bytes(speak_saydi(scene_text, voice, root=ROOT, model="tts-1", response_format="wav"))
        elif engine == "viettel":
            raw_audio = cache_dir / f"{scene_id}_viettel.wav"
            if not raw_audio.is_file():
                synth_viettel_tts_scene(
                    scene_text,
                    voice,
                    raw_audio,
                    os.getenv("VIETTEL_TTS_TOKEN", "").strip(),
                    speed=1.0,
                )
        elif engine == "gtts":
            raw_audio = cache_dir / f"{scene_id}_gtts.mp3"
            synth_gtts_scene(scene_text, raw_audio)
        else:
            await synth_edge_tts_scene(scene_text, voice, raw_audio, meta_json)
            if scene_idx < len(SCENE_RANGES) - 1:
                await asyncio.sleep(2.0)

        convert_to_clean_wav(raw_audio, clean_wav, speed=speed)
        scene_dur_ms = get_duration_ms(clean_wav)
        scene_start_ms = cursor_ms

        synced_cues.extend(
            distribute_cues_proportionally(disp_cues, scene_start_ms, scene_dur_ms)
        )
        concat_files.append(clean_wav)
        cursor_ms += scene_dur_ms

        gap_ms = 260 if scene_idx < len(SCENE_RANGES) - 1 else 350
        gap_wav = cache_dir / f"{scene_id}_gap.wav"
        make_silence_wav(gap_ms, gap_wav)
        concat_files.append(gap_wav)
        cursor_ms += gap_ms

        end_frame = max(prev_end_frame + 1, int(round((cursor_ms / 1000.0) * fps)))
        scenes_meta.append(
            {
                "id": scene_id,
                "label": label,
                "fromFrame": prev_end_frame,
                "durationInFrames": end_frame - prev_end_frame,
                "startMs": scene_start_ms,
                "durationMs": scene_dur_ms + gap_ms,
            }
        )
        prev_end_frame = end_frame
        print(f"[{scene_id}] {scene_dur_ms} ms (+{gap_ms} ms gap) -> {scenes_meta[-1]['durationInFrames']} frames")

    list_file = cache_dir / "concat.txt"
    list_file.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in concat_files),
        encoding="utf-8",
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(OUT_AUDIO),
        ],
        capture_output=True,
        check=True,
    )

    srt_lines = [
        f"{c['index']}\n{format_srt_ts(c['startMs'])} --> {format_srt_ts(c['endMs'])}\n{c['raw']}"
        for c in synced_cues
    ]
    srt_text = "\n\n".join(srt_lines) + "\n"
    DISPLAY_SRT.write_text(srt_text, encoding="utf-8")
    PUBLIC_SRT.write_text(srt_text, encoding="utf-8")

    total_ms = get_duration_ms(OUT_AUDIO)
    summary = {
        "engine": engine,
        "voice": voice,
        "speed": speed,
        "fps": fps,
        "totalDurationMs": total_ms,
        "totalFrames": prev_end_frame,
        "scenes": scenes_meta,
    }
    OUT_TIMING_JSON.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    shutil.rmtree(cache_dir, ignore_errors=True)
    print(f"\nHoan tat: {OUT_AUDIO.relative_to(ROOT)} ({total_ms} ms, {prev_end_frame} frames)")


def main() -> int:
    load_dotenv(ROOT)
    parser = argparse.ArgumentParser(description="Sinh voiceover Tap 1 va dong bo SRT.")
    parser.add_argument("--engine", choices=("edge-tts", "saydi", "viet-tts", "viettel", "gtts"), default="gtts")
    parser.add_argument("--voice", default="vi-adam-cam-xuc", help="Ten/ID giong (saydi: vi-adam-cam-xuc, edge-tts, viet-tts, hoac viettel)")
    parser.add_argument("--viet-tts-url", default=os.getenv("VIET_TTS_URL", "http://127.0.0.1:8298"))
    parser.add_argument("--speed", type=float, default=1.0, help="Toc do doc (atempo, mac dinh 1.0)")
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()

    asyncio.run(generate_all(args.engine, args.voice, args.viet_tts_url, args.fps, args.speed))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""AI sound effects (ElevenLabs Sound Generation) with a content-hash cache and a DSP fallback.

API (https://elevenlabs.io/docs — "Create sound effect"):
  POST https://api.elevenlabs.io/v1/sound-generation
  headers: xi-api-key: $ELEVENLABS_API_KEY   (read from the environment / .env — never hard-code it)
  body:    {"text", "model_id", "duration_seconds" (0.5–30), "prompt_influence" (0–1, default 0.3), "loop"}
  models:  eleven_text_to_sound_v3 (default) · eleven_text_to_sound_v2 when "loop": true (seamless loops)

Prompt files (JSON list or {"prompts": [...]}) — one item per sound:
  {"id": "sluice_gate_rush", "prompt": "...", "duration_seconds": 2.5, "prompt_influence": 0.3,
   "loop": false, "used_in_scene": "ep07/s03", "fallback": "shared/audio/ui_sfx/cross_section_whoosh.wav",
   "out": "shared/audio/impact_sfx/sluice_gate_rush.wav"}

Cache: assets/audio/cache/<id>_<sha16>.wav where sha16 = hash(model, prompt, duration, influence, loop).
Same request → no API call. Without a key (or on an API error) the item's `fallback` DSP file is copied
instead and recorded as source_type "dsp_fallback", so the mix never breaks.
Provenance goes to assets/audio/sources_audio.json.

Usage:
  python scripts/generate_ai_sfx.py                          # built-in recommended prompts
  python scripts/generate_ai_sfx.py --prompts episodes/ep07/ai_sfx.json
  python scripts/generate_ai_sfx.py --prompts x.json --dry-run   # show requests + cache hits only
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

from dotenv import load_dotenv

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project  # noqa: E402

# Data paths are PROJECT-relative: ROOT becomes projects/<slug>/ in main() (--project or studio default).
ROOT = STUDIO_ROOT
PROJ = None
CACHE_DIR = SOURCES_JSON = PROMPTS_JSON = None  # bound to the project in main()


def _bind(project) -> None:
    global ROOT, PROJ, CACHE_DIR, SOURCES_JSON, PROMPTS_JSON
    PROJ, ROOT = project, project.root
    meta = project.path("audio_meta")
    CACHE_DIR, SOURCES_JSON, PROMPTS_JSON = meta / "cache", project.path("sources_audio"), meta / "ai_sfx_prompts.json"
ENDPOINT = "https://api.elevenlabs.io/v1/sound-generation"
MODEL_ONESHOT = "eleven_text_to_sound_v3"
MODEL_LOOP = "eleven_text_to_sound_v2"
DEFAULT_INFLUENCE = 0.3

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")



def norm_item(item: dict) -> dict:
    it = dict(item)
    it["duration_seconds"] = min(30.0, max(0.5, float(it.get("duration_seconds", 1.0))))
    it["prompt_influence"] = min(1.0, max(0.0, float(it.get("prompt_influence", DEFAULT_INFLUENCE))))
    it["loop"] = bool(it.get("loop", False))
    it["model_id"] = it.get("model_id") or (MODEL_LOOP if it["loop"] else MODEL_ONESHOT)
    return it


def prompt_hash(it: dict) -> str:
    canonical = json.dumps(
        {k: it[k] for k in ("model_id", "prompt", "duration_seconds", "prompt_influence", "loop")},
        sort_keys=True,
        ensure_ascii=False,
    )
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]


def to_wav48(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", str(dst)], check=True)


def call_elevenlabs(api_key: str, it: dict, out_wav: Path) -> None:
    body = {
        "text": it["prompt"],
        "model_id": it["model_id"],
        "duration_seconds": it["duration_seconds"],
        "prompt_influence": it["prompt_influence"],
    }
    if it["loop"]:
        body["loop"] = True
    req = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(body).encode("utf-8"),
        headers={"xi-api-key": api_key, "Content-Type": "application/json", "Accept": "audio/mpeg"},
        method="POST",
    )
    tmp = out_wav.with_suffix(".mp3")
    with urllib.request.urlopen(req, timeout=120) as resp:
        tmp.write_bytes(resp.read())
    try:
        to_wav48(tmp, out_wav)
    finally:
        tmp.unlink(missing_ok=True)


def load_prompts(path: Path | None) -> list[dict]:
    if path is None:  # project default list: <project>/assets/audio/ai_sfx_recommended.json
        path = PROJ.path("audio_meta") / "ai_sfx_recommended.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    return data["prompts"] if isinstance(data, dict) else data


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--prompts", type=Path, help="JSON prompt list (default: built-in recommended prompts)")
    ap.add_argument("--dry-run", action="store_true", help="print requests and cache status, call nothing")
    add_project_arg(ap)
    args = ap.parse_args()
    _bind(load_project(args.project))

    load_dotenv(STUDIO_ROOT / ".env")  # keys only from the studio-root .env
    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    items = [norm_item(i) for i in load_prompts(args.prompts)]
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    PROMPTS_JSON.write_text(json.dumps({"endpoint": ENDPOINT, "prompts": items}, ensure_ascii=False, indent=2), encoding="utf-8")

    sources = {}
    if SOURCES_JSON.is_file():
        sources = {r["id"]: r for r in json.loads(SOURCES_JSON.read_text(encoding="utf-8")).get("assets", [])}

    if not api_key:
        print("ELEVENLABS_API_KEY chưa có trong môi trường/.env → dùng bản DSP fallback cho mọi mục.")
    made = 0
    for it in items:
        h = prompt_hash(it)
        cached = CACHE_DIR / f"{it['id']}_{h}.wav"
        out = ROOT / it["out"] if it.get("out") else None
        status, source_type = "", "elevenlabs_sfx"
        if cached.is_file():
            status = "CACHE HIT"
        elif args.dry_run:
            status = "WOULD CALL" if api_key else "WOULD FALLBACK"
        elif api_key:
            try:
                call_elevenlabs(api_key, it, cached)
                status = "GENERATED"
                made += 1
            except (urllib.error.URLError, subprocess.CalledProcessError, TimeoutError) as e:
                status = f"API ERROR ({e}) → fallback"
        if not cached.is_file() and not args.dry_run:
            fb = ROOT / it["fallback"] if it.get("fallback") else None
            if not fb or not fb.is_file():
                print(f"[SKIP] {it['id']}: không có bản fallback")
                continue
            source_type = "dsp_fallback"
            target = out or (CACHE_DIR / f"{it['id']}_fallback.wav")
            to_wav48(fb, target)
            status = status or "FALLBACK"
            sources[it["id"]] = {
                "id": it["id"], "path": str(target.relative_to(ROOT)).replace("\\", "/"), "category": "ai_sfx",
                "source_type": source_type, "author": "project DSP library (fallback)",
                "license": "Project Original DSP (CC0-equivalent)", "url": f"local://{it['fallback']}",
                "sample_rate": 48000, "channels": 2, "duration_s": it["duration_seconds"], "used_in_scene": it.get("used_in_scene", ""),
            }
            print(f"[{status}] {it['id']} → {sources[it['id']]['path']}")
            continue
        if args.dry_run:
            print(f"[{status}] {it['id']} model={it['model_id']} dur={it['duration_seconds']} infl={it['prompt_influence']} loop={it['loop']}")
            continue
        if out:
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(cached, out)
        sources[it["id"]] = {
            "id": it["id"], "path": str((out or cached).relative_to(ROOT)).replace("\\", "/"), "category": "ai_sfx",
            "source_type": source_type, "author": "ElevenLabs Sound Generation", "model_id": it["model_id"],
            "license": "Generated asset — check the ElevenLabs plan's commercial terms", "url": ENDPOINT,
            "prompt": it["prompt"], "cache": str(cached.relative_to(ROOT)).replace("\\", "/"),
            "sample_rate": 48000, "channels": 2, "duration_s": it["duration_seconds"], "used_in_scene": it.get("used_in_scene", ""),
        }
        print(f"[{status}] {it['id']} → {sources[it['id']]['path']}")

    if not args.dry_run:
        SOURCES_JSON.parent.mkdir(parents=True, exist_ok=True)
        SOURCES_JSON.write_text(json.dumps({"assets": list(sources.values())}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Xong: {made} file sinh mới, {len(items)} mục.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

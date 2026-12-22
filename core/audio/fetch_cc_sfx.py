"""Fetch CC0 Foley, Ambience & BGM from Freesound (APIv2 or zero-key CC0 public pages), or register Mixkit files.

Freesound (CC0 only):
  - If FREESOUND_API_KEY is in .env -> uses Freesound APIv2 (`license:"Creative Commons 0"`).
  - Without FREESOUND_API_KEY -> resolves verified public Freesound CC0 pages (`url` or CC0 search),
    downloads HQ MP3 previews into `<project>/assets/audio/cache/`, trims/shapes via FFmpeg to 48 kHz stereo WAV,
    and writes full provenance to `sources_audio.json`.
  python scripts/fetch_cc_sfx.py --project <slug>
  python scripts/fetch_cc_sfx.py --project <slug> --queries <path.json>
  python scripts/fetch_cc_sfx.py --project <slug> --dry-run

Mixkit (download by hand, then register):
  python scripts/fetch_cc_sfx.py mixkit --project <slug> --id <id> --file <path> --url <mixkit_url> --used-in "..."
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from dotenv import load_dotenv

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project  # noqa: E402

ROOT = STUDIO_ROOT
PROJ = None
CC0_DIR = MIXKIT_DIR = CACHE_DIR = SOURCES_JSON = MANIFEST_JSON = None
HTTP_HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) studio-audio/1.0"}


def _bind(project) -> None:
    global ROOT, PROJ, CC0_DIR, MIXKIT_DIR, CACHE_DIR, SOURCES_JSON, MANIFEST_JSON
    PROJ, ROOT = project, project.root
    meta = project.path("audio_meta")
    CC0_DIR, MIXKIT_DIR, CACHE_DIR = meta / "cc0", meta / "mixkit", meta / "cache"
    SOURCES_JSON, MANIFEST_JSON = project.path("sources_audio"), meta / "cc0_manifest.json"


def default_queries() -> list[dict]:
    """Project data: <project>/assets/audio/cc0_queries.json ({"queries": [...]})."""
    p = PROJ.path("audio_meta") / "cc0_queries.json"
    return json.loads(p.read_text(encoding="utf-8"))["queries"] if p.is_file() else []


def load_sources() -> list[dict]:
    if not SOURCES_JSON.is_file():
        return []
    return json.loads(SOURCES_JSON.read_text(encoding="utf-8")).get("assets", [])


def save_sources(assets: list[dict]) -> None:
    SOURCES_JSON.parent.mkdir(parents=True, exist_ok=True)
    SOURCES_JSON.write_text(json.dumps({"assets": assets}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _http_text(url: str) -> str:
    req = urllib.request.Request(url, headers=HTTP_HDR)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def _download_cached(url: str, cache_name: str) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
    cached = CACHE_DIR / f"{cache_name}_{digest}.mp3"
    if cached.is_file() and cached.stat().st_size > 512:
        return cached
    req = urllib.request.Request(url, headers=HTTP_HDR)
    with urllib.request.urlopen(req, timeout=30) as resp:
        cached.write_bytes(resp.read())
    return cached


def _probe_duration(wav_path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav_path)],
        capture_output=True,
        text=True,
    ).stdout.strip()
    return round(float(out or 0.0), 3)


def _process_to_wav(src_audio: Path, out_wav: Path, item: dict) -> float:
    """Convert raw CC0 download to shaped, clean 48 kHz 24-bit stereo WAV."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    filters: list[str] = []

    if item.get("strip_leading_silence", False):
        thresh = item.get("silence_threshold_db", -42)
        filters.append(f"silenceremove=start_periods=1:start_duration=0:start_threshold={thresh}dB")

    trim_start = float(item.get("trim_start_s", 0.0) or 0.0)
    max_dur = item.get("max_duration_s")
    if trim_start > 0 or max_dur is not None:
        parts = [f"start={trim_start:.3f}"]
        if max_dur is not None:
            parts.append(f"duration={float(max_dur):.3f}")
        filters.append("atrim=" + ":".join(parts) + ",asetpts=PTS-STARTPTS")

    if item.get("highpass_hz"):
        filters.append(f"highpass=f={int(item['highpass_hz'])}")
    if item.get("lowpass_hz"):
        filters.append(f"lowpass=f={int(item['lowpass_hz'])}")

    pitch_st = float(item.get("pitch_semitones", 0.0) or 0.0)
    if abs(pitch_st) > 1e-3:
        ratio = 2.0 ** (pitch_st / 12.0)
        filters.append(f"asetrate=48000*{ratio:.6f},aresample=48000")

    # Apply target peak or bed loudness before fades
    if item.get("target_lufs") is not None:
        filters.append(f"loudnorm=I={float(item['target_lufs']):.1f}:TP=-2.0:LRA=9")
    elif item.get("gain_adjust_db") is not None:
        filters.append(f"volume={float(item['gain_adjust_db']):+.2f}dB")

    fade_in = float(item.get("fade_in_s", 0.0) or 0.0)
    if fade_in > 0:
        filters.append(f"afade=t=in:st=0:d={fade_in:.3f}")

    # First pass without fade_out so we know exact trimmed length
    tmp_wav = out_wav.with_suffix(".tmp.wav")
    cmd1 = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src_audio)]
    if filters:
        cmd1 += ["-af", ",".join(filters)]
    cmd1 += ["-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", str(tmp_wav)]
    subprocess.run(cmd1, check=True)

    dur = _probe_duration(tmp_wav)
    post_filters: list[str] = []

    # Optional peak normalization for crisp one-shot SFX
    peak_target = item.get("peak_dbfs")
    if peak_target is not None:
        probe = subprocess.run(
            ["ffmpeg", "-i", str(tmp_wav), "-af", "volumedetect", "-f", "null", "-"],
            capture_output=True,
            text=True,
        ).stderr
        m = re.search(r"max_volume:\s*(-?[0-9.]+)\s*dB", probe)
        if m:
            cur_max = float(m.group(1))
            adj = float(peak_target) - cur_max
            adj = max(-18.0, min(18.0, adj))
            post_filters.append(f"volume={adj:+.2f}dB")

    fade_out = float(item.get("fade_out_s", 0.0) or 0.0)
    if fade_out > 0 and dur > fade_out + 0.02:
        post_filters.append(f"afade=t=out:st={dur - fade_out:.3f}:d={fade_out:.3f}")

    if post_filters:
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp_wav), "-af", ",".join(post_filters), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", str(out_wav)],
            check=True,
        )
        tmp_wav.unlink(missing_ok=True)
    else:
        tmp_wav.replace(out_wav)

    return _probe_duration(out_wav)


def _resolve_target_path(item: dict) -> tuple[Path, str]:
    rel = item.get("target_path") or f"assets/audio/cc0/{item['id']}.wav"
    return ROOT / rel, rel.replace("\\", "/")


def download_freesound_cc0(api_key: str, item: dict) -> dict | None:
    """Query Freesound APIv2 filtering strictly for Creative Commons 0 and download HQ preview."""
    params = urllib.parse.urlencode(
        {
            "query": item["query"],
            "filter": 'license:"Creative Commons 0"',
            "fields": "id,name,username,license,url,duration,previews",
            "page_size": 3,
        }
    )
    req = urllib.request.Request(
        f"https://freesound.org/apiv2/search/text/?{params}",
        headers={"Authorization": f"Token {api_key}"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    results = [
        r
        for r in data.get("results", [])
        if "creativecommons.org/publicdomain/zero" in str(r.get("license", ""))
        or "Creative Commons 0" in str(r.get("license", ""))
    ]
    if not results:
        return None
    pick = results[0]
    preview_url = pick.get("previews", {}).get("preview-hq-mp3") or pick.get("previews", {}).get("preview-lq-mp3")
    if not preview_url:
        return None

    cached = _download_cached(preview_url, item["id"])
    out_wav, rel_path = _resolve_target_path(item)
    dur = _process_to_wav(cached, out_wav, item)
    return {
        "id": item["id"],
        "path": rel_path,
        "category": item.get("category", "cc0_foley"),
        "source_type": "freesound_apiv2",
        "author": pick.get("username", "unknown"),
        "license": pick.get("license", "Creative Commons 0"),
        "url": pick.get("url", ""),
        "sample_rate": 48000,
        "channels": 2,
        "duration_s": dur,
        "used_in_scene": item.get("used_in_scene", ""),
    }


def _resolve_public_freesound_page(page_url: str) -> tuple[str, str, str] | None:
    """Verify CC0 badge on a Freesound sound page and return (mp3_url, author, sound_page_url)."""
    html = _http_text(page_url)
    if not re.search(r"creativecommons\.org/publicdomain/zero", html, re.I):
        return None
    mp3_m = re.search(r"https://cdn\.freesound\.org/previews/[^\"'\s<>]+-hq\.mp3", html)
    if not mp3_m:
        return None
    author_m = re.search(r"/people/([^/]+)/sounds/", page_url)
    return mp3_m.group(0), (author_m.group(1) if author_m else "unknown"), page_url


def download_freesound_public_cc0(item: dict) -> dict | None:
    """Zero-key fallback: download CC0 preview from explicit Freesound page/preview or public CC0 search."""
    mp3_url = item.get("preview_mp3", "")
    author = item.get("author", "")
    page_url = item.get("sound_url", "")

    if page_url and not mp3_url:
        resolved = _resolve_public_freesound_page(page_url)
        if not resolved:
            return None
        mp3_url, author, page_url = resolved
    elif page_url and mp3_url:
        # Still confirm page license when not cached locally yet
        if not CACHE_DIR.joinpath(f"{item['id']}_{hashlib.sha1(mp3_url.encode('utf-8')).hexdigest()[:10]}.mp3").is_file():
            resolved = _resolve_public_freesound_page(page_url)
            if not resolved:
                return None
            mp3_url, author, page_url = resolved
    else:
        search_url = "https://freesound.org/search/?" + urllib.parse.urlencode({"q": item["query"], "f": 'license:"Creative Commons 0"'})
        search_html = _http_text(search_url)
        for rel in list(dict.fromkeys(re.findall(r"/people/[^/]+/sounds/\d+/", search_html)))[:3]:
            resolved = _resolve_public_freesound_page("https://freesound.org" + rel)
            if resolved:
                mp3_url, author, page_url = resolved
                break

    if not mp3_url:
        return None

    cached = _download_cached(mp3_url, item["id"])
    out_wav, rel_path = _resolve_target_path(item)
    dur = _process_to_wav(cached, out_wav, item)
    return {
        "id": item["id"],
        "path": rel_path,
        "category": item.get("category", "cc0_foley"),
        "source_type": "freesound_cc0_public",
        "author": author or "unknown",
        "license": "Creative Commons 0 (CC0 1.0)",
        "url": page_url,
        "sample_rate": 48000,
        "channels": 2,
        "duration_s": dur,
        "used_in_scene": item.get("used_in_scene", ""),
    }


def register_mixkit(args: argparse.Namespace) -> int:
    src = Path(args.file)
    if not src.is_file():
        print(f"Khong thay file {src}")
        return 1
    MIXKIT_DIR.mkdir(parents=True, exist_ok=True)
    out_wav = MIXKIT_DIR / f"{args.id}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", str(out_wav)], check=True)
    dur = _probe_duration(out_wav)
    existing = {a["id"]: a for a in load_sources()}
    existing[args.id] = {
        "id": args.id,
        "path": f"assets/audio/mixkit/{args.id}.wav",
        "category": "mixkit_sfx",
        "source_type": "mixkit_manual",
        "author": "Mixkit",
        "license": "Mixkit Sound Effects Free License (commercial use OK, no attribution required, no raw-file redistribution)",
        "url": args.url,
        "sample_rate": 48000,
        "channels": 2,
        "duration_s": dur,
        "used_in_scene": args.used_in,
    }
    save_sources(list(existing.values()))
    print(f"[MIXKIT] Da ghi {out_wav.relative_to(ROOT)} + nguon vao {SOURCES_JSON.relative_to(ROOT)}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true", help="Chi xuat manifest truy van khong tai")
    parser.add_argument("--queries", type=Path, help='JSON [{"id","query","used_in_scene"}]')
    sub = parser.add_subparsers(dest="cmd")
    mk = sub.add_parser("mixkit", help="dang ky 1 file Mixkit da tai tay")
    mk.add_argument("--id", required=True)
    mk.add_argument("--file", required=True)
    mk.add_argument("--url", required=True, help="trang Mixkit cua am thanh")
    mk.add_argument("--used-in", default="")
    add_project_arg(parser)
    args = parser.parse_args()
    _bind(load_project(args.project))
    if args.cmd == "mixkit":
        return register_mixkit(args)

    load_dotenv(STUDIO_ROOT / ".env")
    queries = json.loads(args.queries.read_text(encoding="utf-8")) if args.queries else default_queries()
    MANIFEST_JSON.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_JSON.write_text(json.dumps({"queries": queries}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if args.dry_run:
        print(f"[DRY-RUN] Da xuat {len(queries)} queries tai {MANIFEST_JSON.relative_to(ROOT)}")
        return 0

    api_key = os.getenv("FREESOUND_API_KEY", "").strip()
    mode = "APIv2" if api_key else "zero-key CC0 public"
    print(f"[CC0] Fetching {len(queries)} audio assets via Freesound ({mode})...")

    existing = {a["id"]: a for a in load_sources()}
    downloaded = 0
    for item in queries:
        try:
            record = download_freesound_cc0(api_key, item) if (api_key and not item.get("sound_url")) else download_freesound_public_cc0(item)
            if record:
                existing[record["id"]] = record
                downloaded += 1
                print(f"  OK  {record['id']:30s} {record['duration_s']:6.2f}s  ({record['author']}) -> {record['path']}", flush=True)
            else:
                print(f"  WARN {item['id']} not resolved", flush=True)
        except Exception as exc:
            print(f"  ERR  {item['id']}: {exc}", flush=True)

    save_sources(list(existing.values()))
    print(f"Da cap nhat {downloaded}/{len(queries)} file CC0 vao {SOURCES_JSON.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

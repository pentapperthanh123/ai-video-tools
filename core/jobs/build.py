"""Job source (projects/<slug>/jobs/*.json) → one complete RenderJob, before anything is rendered.

A source may use two shortcuts; the file handed to Remotion with --props never contains them, because Remotion merges
--props over defaultProps shallowly:
  "extends": "<relative>.json"               deep-merged under this file (objects merge, arrays and scalars replace)
  "profile": {"ref": "<qa profile>", …}      size, safe zone and loudness from config/qa_profiles.json, other keys win

preflight() blocks what must not be published: unverified facts and assets without a licence. Schema and semantic
checks belong to scripts/validate_job.mjs, which runs the renderer's own TypeScript code.
"""

from __future__ import annotations

import json
from pathlib import Path

from core.paths import CONFIG_DIR, STUDIO_ROOT, profile as qa_profile, read_json

UNVERIFIED = "[CẦN XÁC MINH"
QA_ACCEPT_KEY = "core.qaAccept"  # job.extensions: video QA categories this job accepts on purpose


def deep_merge(base: object, over: object) -> object:
    if isinstance(base, dict) and isinstance(over, dict):
        return {**base, **{k: deep_merge(base[k], v) if k in base else v for k, v in over.items()}}
    return over


def expand_profile(p: dict) -> dict:
    if "ref" not in p:
        return p
    known = read_json(CONFIG_DIR / "qa_profiles.json")
    if p["ref"] not in known["profiles"] and p["ref"] not in known["aliases"]:
        raise ValueError(f"profile.ref '{p['ref']}' không có trong config/qa_profiles.json ({', '.join(known['profiles'])})")
    q = qa_profile(p["ref"])
    z, a = q["safe_zones_ratio"], q["audio"]
    base = {
        "id": q["id"],
        "width": q["min_resolution"][0],
        "height": q["min_resolution"][1],
        "fps": q["target_fps"][0],
        "safeZone": {
            "top": z["top_chrome"][3],
            "bottom": round(1 - z["bottom_caption_bar"][1], 6),
            "left": z["left_edge_guard"][2],
            "right": round(1 - z["right_action_rail"][0], 6),
        },
        "audio": {"lufs": a["integrated_lufs_target"], "tp": a["max_true_peak_dbtp"], "sampleRate": a["sample_rate_hz"]},
        "maxDurationSec": q["duration_sec"]["max"],
    }
    return deep_merge(base, {k: v for k, v in p.items() if k != "ref"})


def load_job(path: Path, _seen: tuple[Path, ...] = ()) -> dict:
    path = Path(path).resolve()
    if path in _seen:
        raise ValueError(f"extends lặp vòng: {' → '.join(p.name for p in (*_seen, path))}")
    raw = json.loads(path.read_text(encoding="utf-8"))
    parent = raw.pop("extends", None)
    if parent:
        raw = deep_merge(load_job(path.parent / parent, (*_seen, path)), raw)
    if not _seen:
        raw["profile"] = expand_profile(raw.get("profile") or {})
    return raw


def channel_pronunciation(channel_root: Path) -> dict:
    """Entries of every knowledge base the channel mounts (channel/resolved.json); an earlier mount wins."""
    entries: dict[str, dict] = {}
    resolved = channel_root / "channel" / "resolved.json"
    for kb in read_json(resolved).get("knowledge", []) if resolved.is_file() else []:
        f = STUDIO_ROOT / kb["path"] / "pronunciation_dict.json"
        for e in read_json(f)["entries"] if f.is_file() else []:
            entries.setdefault(e["display"], e)
    return {"entries": list(entries.values())}


def _strings(node: object, at: str = ""):
    if isinstance(node, dict):
        for k, v in node.items():
            yield from _strings(v, f"{at}.{k}" if at else k)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from _strings(v, f"{at}[{i}]")
    elif isinstance(node, str):
        yield at, node


def preflight(job: dict) -> list[dict]:
    issues = [{"level": "error", "code": "unverified_fact", "at": at, "message": f"còn dấu {UNVERIFIED}…]"} for at, s in _strings(job) if UNVERIFIED in s]
    issues += [{"level": "error", "code": "missing_license", "at": f"assets/{a.get('id')}", "message": "asset chưa ghi license"} for a in job.get("assets", []) if not a.get("license")]
    return issues

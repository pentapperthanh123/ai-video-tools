#!/usr/bin/env python3
"""Build a VO-synced beat sheet: when is each phrase spoken?

The SRT only gives cue-level timing. For every beat we look up the cue that contains
`phrase` and interpolate the phrase start by character position inside that cue
(Vietnamese TTS/VO reads at a near-constant syllable rate, so error is ~±0.3 s).

Exact mode (micro episodes): pass --timing projects/hue-history/episodes/<ep>/out/vo_timing.json (from scripts/make_episode_vo.py).
Every word then has its real start time, the phrase is matched word by word inside its scene, and scene
windows come from the same file (no --srt/--scenes needed).

Spec (JSON list):
  [{"key": "s00_stamp", "phrase": "trật lất", "scene": "ep01-s00-hook", "what": "Mộc TRẬT LẤT! đập xuống",
    "after": 7.0, "shift": 0.0}]
  - after: only search cues/words starting at/after this time (disambiguates repeated words)
  - shift: seconds added to the estimate (e.g. -0.2 to lead the word)
  - t: fixed absolute time instead of a phrase · rel: time relative to the scene start (e.g. 0.2)

Outputs
  --json  beats with t (s), frame, cue text, scene-relative time
  --ts    TypeScript module `export const BEATS = {key: seconds, ...} as const;`
  --md    markdown table for review

Usage:
  python -I beat_sheet_from_srt.py --srt projects/hue-history/assets/public/subtitles/tap-1-cau-truong-tien.srt \
      --spec projects/hue-history/episodes/tap_1/beats_spec.json --scenes projects/hue-history/src/_replaced_by_core/compositions/EpisodeVideo.tsx --ep ep01 \
      --ts projects/hue-history/src/episodes/ep01/beats.ts --md audit/ep01_beat_sheet.md --json projects/hue-history/episodes/tap_1/beats.json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

FPS = 30


def ts(s: str) -> float:
    h, m, rest = s.strip().split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest.replace(",", "."))


def load_srt(p: Path) -> list[dict]:
    text = p.read_text(encoding="utf-8-sig")
    cues = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = block.strip().splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        a, b = lines[1].split("-->")
        cues.append({"start": ts(a), "end": ts(b), "text": " ".join(lines[2:]).strip()})
    return cues


def norm(s: str) -> str:
    return unicodedata.normalize("NFC", s).lower()


def scene_windows(path: Path | None, ep: str) -> list[tuple[str, float, float]]:
    """Parse `{ id: "epXX-…", from: N, dur: M }` rows of the episode from EpisodeVideo.tsx."""
    if not path or not path.is_file():
        return []
    rows = re.findall(r'id:\s*"(' + re.escape(ep) + r'-[^"]+)",\s*from:\s*(\d+),\s*dur:\s*(\d+)', path.read_text(encoding="utf-8"))
    return [(i, int(f) / FPS, (int(f) + int(d)) / FPS) for i, f, d in rows]


def wnorm(s: str) -> str:
    return re.sub(r"[^\w]+", "", unicodedata.normalize("NFC", s).lower())


def find_words(words: list[dict], b: dict) -> tuple[float | None, str | None]:
    """Start time of the first word sequence matching b['phrase'] (inside b['scene'] if given, after b['after'])."""
    ph = [wnorm(x) for x in b["phrase"].split() if wnorm(x)]
    after = float(b.get("after", -1))
    pool = [w for w in words if (not b.get("scene") or w["scene"] == b["scene"])] or words
    norms = [wnorm(w["w"]) for w in pool]
    for i in range(len(pool) - len(ph) + 1):
        if pool[i]["s"] + 1e-6 < after:
            continue
        if norms[i : i + len(ph)] == ph:
            ctx = " ".join(w["w"] for w in pool[max(0, i - 3) : i + len(ph) + 4])
            return pool[i]["s"], ctx
    return None, None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--srt", type=Path)
    ap.add_argument("--timing", type=Path, help="vo_timing.json with word times (exact mode)")
    ap.add_argument("--spec", type=Path, required=True)
    ap.add_argument("--scenes", type=Path, help="EpisodeVideo.tsx (to check each beat falls inside its scene)")
    ap.add_argument("--ep", default="ep01")
    ap.add_argument("--json", type=Path)
    ap.add_argument("--ts", type=Path)
    ap.add_argument("--md", type=Path)
    a = ap.parse_args()

    timing = json.loads(a.timing.read_text(encoding="utf-8")) if a.timing else None
    if not timing and not a.srt:
        ap.error("--srt or --timing is required")
    cues = load_srt(a.srt) if a.srt else []
    spec = json.loads(a.spec.read_text(encoding="utf-8"))
    if timing:
        wins = {s["id"]: (s["start"], s["end"]) for s in timing["scenes"]}
    else:
        wins = {i: (s, e) for i, s, e in scene_windows(a.scenes, a.ep)}
    out, errors = [], []
    for b in spec:
        if "t" in b:  # fixed time (no phrase), e.g. scene start
            t, cue = float(b["t"]), None
        elif "rel" in b:
            if b.get("scene") not in wins:
                errors.append(f"{b['key']}: rel needs a known scene")
                continue
            t, cue = wins[b["scene"]][0] + float(b["rel"]), None
        elif timing:
            t, cue = find_words(timing["words"], b)
            if t is None:
                errors.append(f"{b['key']}: phrase not found in words: {b['phrase']!r}")
                continue
        else:
            ph = norm(b["phrase"])
            cand = [c for c in cues if c["start"] >= float(b.get("after", -1)) - 1e-6 and ph in norm(c["text"])]
            if not cand:
                errors.append(f"{b['key']}: phrase not found: {b['phrase']!r}")
                continue
            cue = cand[0]
            idx = norm(cue["text"]).index(ph)
            t = cue["start"] + (idx / max(1, len(cue["text"]))) * (cue["end"] - cue["start"])
        t = round(t + float(b.get("shift", 0.0)), 2)
        rec = {**b, "t": t, "frame": round(t * FPS), "cue": (cue if isinstance(cue, str) else cue["text"]) if cue else None}
        sc = b.get("scene")
        if sc in wins:
            s, e = wins[sc]
            rec["t_rel"] = round(t - s, 2)
            if not (s - 0.05 <= t <= e):
                errors.append(f"{b['key']}: t={t} outside scene {sc} [{s:.2f}, {e:.2f}]")
        out.append(rec)

    if a.json:
        a.json.parent.mkdir(parents=True, exist_ok=True)
        a.json.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if a.ts:
        body = "\n".join(f"  {r['key']}: {r['t']}, // {r.get('what', '')}" for r in out)
        a.ts.write_text(
            "// AUTO-GENERATED by beat_sheet_from_srt.py — do not edit by hand; edit the spec and re-run.\n"
            "/** Absolute episode time (s) at which each visual beat lands, synced to the VO. */\n"
            f"export const BEATS = {{\n{body}\n}} as const;\n",
            encoding="utf-8",
        )
    if a.md:
        lines = ["| Cảnh | Beat | t (s) | t trong cảnh | Hình xuất hiện | Lời đọc lúc đó |", "| :--- | :--- | ---: | ---: | :--- | :--- |"]
        for r in out:
            lines.append(f"| {r.get('scene', '')} | `{r['key']}` | {r['t']:.2f} | {r.get('t_rel', '')} | {r.get('what', '')} | {(r.get('cue') or '—')} |")
        a.md.parent.mkdir(parents=True, exist_ok=True)
        a.md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    for e in errors:
        print("ERR", e)
    print(f"{len(out)} beats, {len(errors)} errors")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())

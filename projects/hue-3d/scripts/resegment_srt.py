"""Re-cut an episode SRT into natural phrases using the VO word timings (no text is changed).

Input : projects/hue-history/episodes/<ep>/out/vo_timing.json (word timings of the recorded VO)
        projects/hue-3d/episodes/<ep>/captions.json  {"phrases": ["Ai cũng thuộc câu:", ...]}
Output: projects/hue-3d/assets/public/subtitles/<ep>.3d.srt
Each phrase must match the VO words in order (compared without case/punctuation) or the script stops: captions
can only re-group what is actually said. Cue = first word start → last word end (+ hold up to 0.35 s, never
overlapping the next cue). Usage: python projects/hue-3d/scripts/resegment_srt.py ep01
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HIST = ROOT.parent / "hue-history"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFC", s.lower())
    return re.sub(r"[^\w]", "", s).replace("_", "")


def ts(x: float) -> str:
    ms = int(round(x * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main() -> None:
    ep = sys.argv[1]
    cfg = json.loads((ROOT / "project.config.json").read_text(encoding="utf-8"))
    ep_dir = next((d for d in cfg["episode_ids"] if cfg.get("episode_aliases", {}).get(d, d) == ep), ep)
    words = json.loads((HIST / "episodes" / ep_dir / "out" / "vo_timing.json").read_text(encoding="utf-8"))["words"]
    phrases = json.loads((ROOT / "episodes" / ep_dir / "captions.json").read_text(encoding="utf-8"))["phrases"]
    cues, i = [], 0
    for ph in phrases:
        target, got, j = norm(ph), "", i
        while j < len(words) and len(got) < len(target):
            got += norm(words[j]["w"])
            j += 1
        if got != target:
            raise SystemExit(f"phrase does not match the VO at word {i}: {ph!r} vs {' '.join(w['w'] for w in words[i:j])!r}")
        cues.append([words[i]["s"], words[j - 1]["e"], ph])
        i = j
    if i != len(words):
        raise SystemExit(f"{len(words) - i} VO words not covered by captions.json: {' '.join(w['w'] for w in words[i:])}")
    for k, c in enumerate(cues):
        nxt = cues[k + 1][0] if k + 1 < len(cues) else c[1] + 1.0
        c[1] = min(c[1] + 0.35, nxt - 0.04)
    out = ROOT / "assets" / "public" / "subtitles" / f"{ep}.3d.srt"
    out.write_text("".join(f"{k + 1}\n{ts(s)} --> {ts(e)}\n{t}\n\n" for k, (s, e, t) in enumerate(cues)), encoding="utf-8")
    short = [(t, round(e - s, 2)) for s, e, t in cues if e - s < 0.8]
    print(f"{len(cues)} cues -> {out}" + (f"  (short cues: {short})" if short else ""))


if __name__ == "__main__":
    main()

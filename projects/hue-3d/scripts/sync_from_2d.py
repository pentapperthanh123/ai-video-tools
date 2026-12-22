"""Copy the shared VO masters + SRT captions from hue-history into hue-3d's public dir.

The 3D remake keeps the exact narration of the 2D release (same timing, same beats). An episode WITHOUT its own
3D cue sheet reuses the 2D master as-is. An episode WITH `episodes/<ep>/audio_cue_sheet.json` gets its own 3D mix
(`studio.py mix --project hue-3d --ep <ep>`): its master is NOT copied (the mixer writes it), but beats.json and
out/vo_timing.json are copied so the mixer can resolve beat cues. Re-run after hue-history re-mixes an episode. Writes assets/public/sync_manifest.json
(sha256 of every copied file). Windows-safe: pathlib + UTF-8.
"""
from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT.parent / "hue-history" / "assets" / "public"
DST = ROOT / "assets" / "public"


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> None:
    cfg = json.loads((ROOT / "project.config.json").read_text(encoding="utf-8"))
    aliases = cfg.get("episode_aliases", {})
    shorts = [aliases.get(e, e) for e in cfg["episode_ids"]]
    manifest = {"source": "projects/hue-history/assets/public", "files": {}}
    extra = ["subtitles/tap-1-cau-truong-tien.srt"]  # captions of the released bonus long cut
    own_mix = [ep for ep in cfg["episode_ids"] if (ROOT / "episodes" / ep / "audio_cue_sheet.json").is_file()]
    for ep in own_mix:  # timing data the 3D mixer needs, copied from the 2D episode folder
        for rel in ("beats.json", "out/vo_timing.json"):
            s, d = ROOT.parent / "hue-history" / "episodes" / ep / rel, ROOT / "episodes" / ep / rel
            d.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(s, d)
            manifest["files"][f"episodes/{ep}/{rel}"] = sha(d)
    skip = {f"audio/{aliases.get(e, e)}-master.mp3" for e in own_mix}
    rels = [r for ep in shorts for r in (f"audio/{ep}-master.mp3", f"subtitles/{ep}.srt")] + extra
    manifest["own_3d_mix"] = own_mix
    for rel in rels:
        if rel in skip:
            continue
        if True:
            s, d = SRC / rel, DST / rel
            if not s.is_file():
                raise SystemExit(f"missing in hue-history: {s}")
            d.parent.mkdir(parents=True, exist_ok=True)
            if not d.is_file() or sha(d) != sha(s):
                shutil.copy2(s, d)
            manifest["files"][rel] = sha(d)
    (DST / "sync_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"synced {len(manifest['files'])} files -> {DST}")


if __name__ == "__main__":
    main()

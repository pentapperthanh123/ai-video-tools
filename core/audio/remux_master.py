"""Put the lossless master mix back into a rendered episode video.

The renderer encodes AAC from the mp3 master, and that second lossy pass overshoots the true-peak ceiling of the profile.
This keeps the picture untouched and encodes AAC once from out/<episode>_master.wav, behind an oversampled limiter that
leaves headroom for the codec. `studio.py render` runs it after every episode render; run it by hand for other renders:
    python core/audio/remux_master.py [--project <slug>] --ep ep01 [ep02 ...] [--video <file.mp4>] [--profile <id>]
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.audio.audio_qa_check import measure_ebur128  # noqa: E402
from core.paths import add_project_arg, load_project, profile as qa_profile  # noqa: E402

SR = 48000


def swap(tmp: Path, dst: Path) -> None:
    """Windows keeps a file that is being previewed locked for a moment: wait, then replace."""
    for wait in (0.5, 1, 2, 4, 8, 0):
        try:
            os.replace(tmp, dst)
            return
        except PermissionError:
            if not wait:
                raise
            time.sleep(wait)


def remux(video: Path, master: Path, max_tp: float) -> tuple[float, float]:
    """Replace the audio of `video` in place; returns the measured (LUFS, dBTP) of the encoded file."""
    tmp = video.with_suffix(".remux.mp4")
    for room in (0.5, 1.0, 1.5):  # dB kept free for the AAC encoder
        limit = 10 ** ((max_tp - room) / 20)
        af = f"aresample={SR * 4},alimiter=limit={limit:.4f}:attack=2:release=60:level=disabled,aresample={SR}"
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-i", str(master), "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "0", "-c:v", "copy",
               "-af", af, "-c:a", "aac", "-b:a", "256k", "-ar", str(SR), "-movflags", "+faststart", str(tmp)]
        subprocess.run(cmd, check=True)
        lufs, _, tp = measure_ebur128(tmp)
        if tp <= max_tp:
            break
    swap(tmp, video)
    return lufs, tp


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    add_project_arg(ap)
    ap.add_argument("--ep", nargs="+", required=True)
    ap.add_argument("--video", help="rendered file, when it is not out/<ep>_final_candidate.mp4 (one episode only)")
    ap.add_argument("--profile")
    a = ap.parse_args()
    proj = load_project(a.project)
    if a.video and len(a.ep) > 1:
        ap.error("--video goes with one --ep")
    for ep in a.ep:
        folder = proj.episode_dir_name(ep)
        out = proj.ep_dir(ep) / "out"
        video, master = Path(a.video) if a.video else out / f"{proj.short_name(folder)}_final_candidate.mp4", out / f"{folder}_master.wav"
        if not master.is_file():
            print(f"{ep}: no {proj.rel(master)}, the audio stays as rendered")
            continue
        max_tp = qa_profile(a.profile or proj.qa_profile_id(ep))["audio"]["max_true_peak_dbtp"]
        lufs, tp = remux(video, master, max_tp)
        print(f"{ep}: audio re-encoded from the master, {lufs:.1f} LUFS, {tp:.1f} dBTP (ceiling {max_tp})")
        if tp > max_tp:
            return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

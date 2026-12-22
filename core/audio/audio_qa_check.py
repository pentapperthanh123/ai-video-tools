"""Automated Audio QA check for LUFS, True Peak, dead air, loud SFX collision, and VO-to-BGM ratio.

Targets come from config/qa_profiles.json (--profile, else project default profile; legacy --platform youtube = youtube_16x9).
Usage: python scripts/audio_qa_check.py [--project <slug>] --episode ep01
"""

from __future__ import annotations

import argparse
from collections import defaultdict
import json
from pathlib import Path
import sys
import re
import subprocess
import numpy as np
import soundfile as sf

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project, profile as qa_profile  # noqa: E402

# Data paths are PROJECT-relative: ROOT becomes projects/<slug>/ in main() (--project or studio default).
ROOT = STUDIO_ROOT
PROJ = None


def measure_ebur128(audio_path: Path) -> tuple[float, float, float]:
    """Measure Integrated LUFS, LRA, and True Peak dBTP via FFmpeg ebur128."""
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(audio_path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    # Match summary block at the end of stderr
    summary = res.stderr[-1500:]
    i_match = re.findall(r"I:\s*([-\d.]+)\s*LUFS", summary)
    lra_match = re.findall(r"LRA:\s*([-\d.]+)\s*LU", summary)
    tp_match = re.findall(r"Peak:\s*([-\d.]+)\s*dBFS", summary)
    return (
        float(i_match[-1]) if i_match else -99.0,
        float(lra_match[-1]) if lra_match else 0.0,
        float(tp_match[-1]) if tp_match else 0.0,
    )


def find_dead_air(master: np.ndarray, sr: int, min_gap_s: float = 1.2, thresh_db: float = -55.0) -> list[dict]:
    """Detect unintended silent spans > min_gap_s where both VO and ambience/BGM drop out."""
    win = int(0.1 * sr)
    n_wins = len(master) // win
    dead_spans: list[dict] = []
    run_start: int | None = None
    thresh_lin = 10.0 ** (thresh_db / 20.0)

    for idx in range(n_wins):
        chunk = master[idx * win : (idx + 1) * win]
        rms = float(np.sqrt(np.mean(chunk**2)))
        if rms < thresh_lin:
            if run_start is None:
                run_start = idx
        else:
            if run_start is not None:
                dur = (idx - run_start) * 0.1
                if dur > min_gap_s:
                    dead_spans.append({"start_s": round(run_start * 0.1, 2), "duration_s": round(dur, 2)})
                run_start = None
    if run_start is not None:
        dur = (n_wins - run_start) * 0.1
        # Allow tail fade in last 0.8s, flag only > min_gap_s
        if dur > min_gap_s:
            dead_spans.append({"start_s": round(run_start * 0.1, 2), "duration_s": round(dur, 2)})
    return dead_spans


def check_loud_sfx_collisions(cue_sheet: dict, sr: int) -> list[dict]:
    """Check whether two independent SFX cues > -12 dBFS peak overlap within 60ms."""
    loud_events: list[dict] = []
    for bus_name in ("bus2_hero_sfx", "bus3_ui_sfx"):
        for cue in cue_sheet.get(bus_name, []):
            asset = ROOT / cue["asset"]
            if not asset.is_file():
                continue
            data, _ = sf.read(str(asset), dtype="float32", always_2d=True)
            peak_db = 20.0 * np.log10(float(np.max(np.abs(data))) + 1e-8) + float(cue.get("gain_db", 0.0))
            if peak_db > -12.0:
                loud_events.append(
                    {
                        "bus": bus_name,
                        "asset": cue["asset"],
                        "time_s": float(cue["time_s"]),
                        "group": cue.get("group", cue["asset"] + f"@{cue['time_s']}"),
                        "peak_db": round(peak_db, 2),
                    }
                )

    loud_events.sort(key=lambda x: x["time_s"])
    collisions: list[dict] = []
    for i in range(len(loud_events) - 1):
        a = loud_events[i]
        for j in range(i + 1, len(loud_events)):
            b = loud_events[j]
            if b["time_s"] - a["time_s"] > 0.06:
                break
            if a["group"] != b["group"]:
                collisions.append({"cue_a": a, "cue_b": b, "delta_ms": round((b["time_s"] - a["time_s"]) * 1000, 1)})
    return collisions


def measure_vo_to_bgm_ratio(stems_dir: Path) -> dict:
    """Measure average VO-to-(ducked BGM+Amb) ratio in dB across active VO frames."""
    vo, sr = sf.read(str(stems_dir / "bus1_vo.wav"), dtype="float32", always_2d=True)
    ducked_path = stems_dir / "_ducked_music_amb.wav"
    if ducked_path.is_file():
        bed, _ = sf.read(str(ducked_path), dtype="float32", always_2d=True)
    else:
        amb, _ = sf.read(str(stems_dir / "bus4_amb.wav"), dtype="float32", always_2d=True)
        bgm, _ = sf.read(str(stems_dir / "bus5_bgm.wav"), dtype="float32", always_2d=True)
        bed = amb + bgm

    win = int(0.1 * sr)
    n = min(len(vo), len(bed)) // win
    ratios: list[float] = []
    vo_levels: list[float] = []
    bed_levels: list[float] = []
    for idx in range(n):
        v_chunk = vo[idx * win : (idx + 1) * win]
        b_chunk = bed[idx * win : (idx + 1) * win]
        v_rms = float(np.sqrt(np.mean(v_chunk**2)))
        if v_rms > 0.02:  # Active VO speech (~ -34 dBFS+)
            b_rms = float(np.sqrt(np.mean(b_chunk**2))) + 1e-8
            v_db = 20.0 * np.log10(v_rms)
            b_db = 20.0 * np.log10(b_rms)
            vo_levels.append(v_db)
            bed_levels.append(b_db)
            ratios.append(v_db - b_db)

    return {
        "active_vo_windows": len(ratios),
        "avg_vo_rms_dbfs": round(float(np.mean(vo_levels)), 2) if vo_levels else -99.0,
        "avg_ducked_bed_rms_dbfs": round(float(np.mean(bed_levels)), 2) if bed_levels else -99.0,
        "avg_vo_to_bed_db": round(float(np.mean(ratios)), 2) if ratios else 0.0,
        "min_vo_to_bed_db": round(float(np.min(ratios)), 2) if ratios else 0.0,
    }


def loud_stacks(cue_sheet: dict, window_s: float = 0.06) -> list[dict]:
    """Moments where more than 2 loud SFX (> -12 dBFS peak, different groups) start within `window_s`."""
    ev = []
    for bus_name in ("bus2_hero_sfx", "bus3_ui_sfx"):
        for cue in cue_sheet.get(bus_name, []):
            asset = ROOT / cue["asset"]
            if not asset.is_file():
                continue
            data, _ = sf.read(str(asset), dtype="float32", always_2d=True)
            peak_db = 20.0 * np.log10(float(np.max(np.abs(data))) + 1e-8) + float(cue.get("gain_db", 0.0))
            if peak_db > -12.0:
                ev.append((float(cue["time_s"]), cue.get("group", cue.get("id", cue["asset"]))))
    ev.sort()
    out = []
    for i, (t, _) in enumerate(ev):
        groups = {g for (u, g) in ev if t <= u <= t + window_s}
        if len(groups) > 2:
            out.append({"time_s": round(t, 3), "groups": sorted(groups)})
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="Chay hau kiem Audio QA tu dong.")
    parser.add_argument("--episode", required=True)
    parser.add_argument("--profile", default=None, help="QA profile id/alias from config/qa_profiles.json (default: project default_profile)")
    parser.add_argument("--platform", choices=("tiktok", "youtube"), default=None, help="legacy alias: youtube -> youtube_16x9")
    add_project_arg(parser)
    args = parser.parse_args()
    global ROOT, PROJ
    PROJ = load_project(args.project)
    ROOT = PROJ.root

    ep_dir = PROJ.ep_dir(args.episode)
    master_wav = ep_dir / "out" / f"{args.episode}_master.wav"
    resolved = ep_dir / "out" / f"{args.episode}_cues_resolved.json"
    cue_sheet = json.loads((resolved if resolved.is_file() else ep_dir / PROJ.cue_sheet_name(args.episode)).read_text(encoding="utf-8"))
    stems_dir = ep_dir / "stems"

    lufs_i, lra, true_peak = measure_ebur128(master_wav)
    master_data, sr = sf.read(str(master_wav), dtype="float32", always_2d=True)
    dead_air = find_dead_air(master_data, sr)
    collisions = check_loud_sfx_collisions(cue_sheet, sr)
    vo_bgm = measure_vo_to_bgm_ratio(stems_dir)
    clipped = int(np.sum(np.abs(master_data) >= 0.999))
    stacks = loud_stacks(cue_sheet)
    dur_s = len(master_data) / sr
    expected = float(cue_sheet.get("total_duration_s", dur_s))
    n_cues = len(cue_sheet.get("bus2_hero_sfx", [])) + len(cue_sheet.get("bus3_ui_sfx", []))

    prof_id = args.profile or ("youtube_16x9" if args.platform == "youtube" else PROJ.qa_profile_id(args.episode))
    prof = qa_profile(prof_id)
    max_tp = float(prof["audio"]["max_true_peak_dbtp"])
    tgt, tol = float(prof["audio"]["integrated_lufs_target"]), float(prof["audio"]["lufs_tolerance"])
    lufs_min, lufs_max = tgt - tol, tgt + tol
    checks = {
        "lufs_in_target_range": lufs_min <= lufs_i <= lufs_max,
        "true_peak_safe": true_peak <= max_tp,
        "no_unintended_dead_air": len(dead_air) == 0,
        "no_loud_sfx_collisions": len(collisions) == 0,
        "vo_to_bgm_ducking_ok": vo_bgm["avg_vo_to_bed_db"] >= 12.0,
        "no_clipping": clipped == 0,
        "max_2_loud_sfx_stacked": len(stacks) == 0,
        "duration_matches_video": abs(dur_s - expected) <= 0.15,
        "micro_length_ok": (dur_s <= 75.0) if args.episode.startswith("ep") else True,
    }

    report = {
        "episode": args.episode,
        "platform": args.platform,
        "project": PROJ.slug,
        "profile": prof["id"],
        "master_file": str(master_wav.relative_to(ROOT)),
        "measurements": {
            "integrated_lufs": lufs_i,
            "lra_lu": lra,
            "true_peak_dbtp": true_peak,
            "dead_air_spans": dead_air,
            "loud_sfx_collisions": collisions,
            "vo_to_bgm_ratio": vo_bgm,
            "clipped_samples": clipped,
            "loud_sfx_stacks_over_2": stacks,
            "duration_s": round(dur_s, 2),
            "expected_duration_s": round(expected, 2),
            "sfx_cue_count": n_cues,
        },
        "checks": checks,
        "passed": all(checks.values()),
    }
    per_ep = ep_dir / "out" / "audio_qa_report.json"
    per_ep.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())


"""5-bus modular audio mixer with pan, micro-silence drop, FFmpeg sidechain ducking, and 2-pass loudnorm.

Micro-episode layout (project.config.json intro_sec/outro_sec): master = [intro sting] + [VO + SFX + beds] + [outro tail].
Cue times:
  - "beat": "<key>" (+ "offset_s") → time from <project>/episodes/<ep>/beats.json (VO-relative, exact word timing)
  - or "time_s" (VO-relative); "anchor": "intro" | "vo" (default) | "outro" picks the segment.
  - "assets": [a, b, c] instead of "asset" → round-robin per list (organic repeats).
Series intro/outro cues come from <project>/assets/audio/intro_outro_cues.json (set "intro_outro": "none" to skip).
Beds (bus 4/5) with "end_s": "auto" run to the end of the outro.
Optional "ducking": {"threshold", "ratio", "attack_ms", "release_ms"} tunes the sidechain that lowers bus 4/5 under the voice.
The resolved cue sheet is written to episodes/<ep>/out/<ep>_cues_resolved.json (used by audio_qa_check.py)
and the master is copied to <project public>/audio/<short>-master.mp3. All asset paths are project-relative.
Usage: python scripts/build_audio_mix.py [--project <slug>] --episode ep01
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys
import re
import shutil
import subprocess
import numpy as np
from scipy import signal
import soundfile as sf

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project, profile as qa_profile  # noqa: E402

# Data paths are PROJECT-relative: ROOT becomes projects/<slug>/ in main() (--project or studio default).
ROOT = STUDIO_ROOT
PROJ = None
SR = 48000
DUCKING = {"threshold": 0.03, "ratio": 6, "attack_ms": 15, "release_ms": 550}
SFX_TAIL_S = 0.25  # an effect still ringing when the video ends fades out instead of being cut


def db_to_linear(db: float) -> float:
    return float(10.0 ** (db / 20.0))


def load_audio_48k_stereo(path: Path) -> np.ndarray:
    """Load WAV or MP3 as float32 stereo at 48000 Hz."""
    if path.suffix.lower() == ".wav":
        data, sr = sf.read(str(path), dtype="float32", always_2d=True)
        if sr != SR:
            num = int(round(len(data) * SR / sr))
            data = signal.resample(data, num, axis=0).astype(np.float32)
        if data.shape[1] == 1:
            data = np.repeat(data, 2, axis=1)
        elif data.shape[1] > 2:
            data = data[:, :2]
        return data

    # Decode compressed audio via FFmpeg to temp float WAV in memory/pipe
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(path),
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "-ar",
        str(SR),
        "-ac",
        "2",
        "pipe:1",
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    audio = np.frombuffer(res.stdout, dtype=np.float32)
    return audio.reshape(-1, 2).copy()


def apply_pan_and_gain(stereo: np.ndarray, x_px: float | None, gain_db: float) -> np.ndarray:
    """Apply equal-power stereo pan from 1080px x-coordinate and linear gain."""
    gain = db_to_linear(gain_db)
    if x_px is None:
        return stereo * gain
    pan = float(np.clip((x_px / 540.0) - 1.0, -0.75, 0.75))
    mono = 0.5 * (stereo[:, 0] + stereo[:, 1])
    angle = (pan + 1.0) * (np.pi / 4.0)
    out = np.empty_like(stereo)
    out[:, 0] = mono * np.cos(angle) * gain * 1.4142
    out[:, 1] = mono * np.sin(angle) * gain * 1.4142
    return out


def apply_pitch_jitter(stereo: np.ndarray, semitones: float) -> np.ndarray:
    """Subtle resampling pitch shift for organic round-robin variation."""
    if abs(semitones) < 1e-4:
        return stereo
    ratio = 2.0 ** (semitones / 12.0)
    new_len = max(16, int(round(len(stereo) / ratio)))
    return signal.resample(stereo, new_len, axis=0).astype(np.float32)


def place_clip(bus: np.ndarray, clip: np.ndarray, time_s: float) -> None:
    """Mix clip into bus buffer at sample offset corresponding to time_s."""
    start = max(0, int(round(time_s * SR)))
    if start >= len(bus):
        return
    end = min(len(bus), start + len(clip))
    bus[start:end] += clip[: end - start]


def fade_tail(bus: np.ndarray, sec: float) -> None:
    n = min(len(bus), int(round(sec * SR)))
    bus[len(bus) - n :] *= np.cos(np.linspace(0.0, np.pi / 2, n, dtype=np.float32))[:, None]


def build_looped_bed(regions: list[dict], total_samples: int, cache: dict[Path, np.ndarray]) -> np.ndarray:
    """Render looped ambience or BGM regions with smooth fade in/out."""
    bus = np.zeros((total_samples, 2), dtype=np.float32)
    for reg in regions:
        asset_path = ROOT / reg["asset"]
        if asset_path not in cache:
            cache[asset_path] = load_audio_48k_stereo(asset_path)
        src = cache[asset_path]
        start_s = float(reg["start_s"])
        end_s = float(reg["end_s"])
        start_idx = max(0, int(round(start_s * SR)))
        end_idx = min(total_samples, int(round(end_s * SR)))
        length = end_idx - start_idx
        if length <= 0 or len(src) == 0:
            continue

        repeats = int(np.ceil(length / len(src)))
        tiled = np.tile(src, (repeats, 1))[:length].copy()
        tiled *= db_to_linear(float(reg.get("gain_db", 0.0)))

        fade_in = min(length // 2, int(round(float(reg.get("fade_in_s", 0.8)) * SR)))
        fade_out = min(length // 2, int(round(float(reg.get("fade_out_s", 1.0)) * SR)))
        if fade_in > 0:
            tiled[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)[:, None]
        if fade_out > 0:
            tiled[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)[:, None]

        bus[start_idx:end_idx] += tiled
    return bus


def apply_bgm_micro_drops(bus_bgm: np.ndarray, hero_cues: list[dict]) -> None:
    """Carve short 150-250ms micro-silence drop in BGM right before big Hero impacts."""
    for cue in hero_cues:
        drop_ms = float(cue.get("bgm_drop_before_ms", 0))
        if drop_ms <= 0:
            continue
        drop_samples = int(round((drop_ms / 1000.0) * SR))
        impact_idx = int(round(float(cue["time_s"]) * SR))
        start_idx = max(0, impact_idx - drop_samples)
        if start_idx >= impact_idx or start_idx >= len(bus_bgm):
            continue

        drop_gain = db_to_linear(float(cue.get("bgm_drop_db", -22.0)))
        ramp = min(int(0.04 * SR), (impact_idx - start_idx) // 3)
        recover = min(int(0.18 * SR), len(bus_bgm) - impact_idx)

        env = np.ones(impact_idx - start_idx, dtype=np.float32) * drop_gain
        if ramp > 0:
            env[:ramp] = np.linspace(1.0, drop_gain, ramp, dtype=np.float32)
        bus_bgm[start_idx:impact_idx] *= env[:, None]

        if recover > 0:
            rec_env = np.linspace(drop_gain, 1.0, recover, dtype=np.float32)
            bus_bgm[impact_idx : impact_idx + recover] *= rec_env[:, None]


def run_ffmpeg_duck_and_master(
    stems_dir: Path,
    out_wav: Path,
    out_mp3: Path,
    target_lufs: float,
    target_tp: float,
    ducking: dict | None = None,
) -> dict:
    """Run FFmpeg 5-bus sidechain ducking + 2-pass loudnorm mastering."""
    pre_master = stems_dir / "_pre_master.wav"
    af_norm = "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo"
    d = {**DUCKING, **{k: v for k, v in (ducking or {}).items() if v is not None}}
    duck = f"sidechaincompress=threshold={d['threshold']}:ratio={d['ratio']}:attack={d['attack_ms']}:release={d['release_ms']}:makeup=1"
    filter_complex = (
        f"[0:a]{af_norm},highpass=f=80,"
        "acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120:makeup=2dB,"
        "asplit=2[sc][vox];"
        f"[1:a]{af_norm}[hero];"
        f"[2:a]{af_norm}[ui];"
        f"[3:a]{af_norm}[amb];"
        f"[4:a]{af_norm}[bgm];"
        "[amb][bgm]amix=inputs=2:duration=first:normalize=0,"
        "equalizer=f=2200:t=q:w=1.2:g=-2.0[music_amb];"
        f"[music_amb][sc]{duck}[ducked];"
        "[vox][ducked][hero][ui]amix=inputs=4:duration=first:normalize=0[out]"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(stems_dir / "bus1_vo.wav"),
            "-i",
            str(stems_dir / "bus2_hero.wav"),
            "-i",
            str(stems_dir / "bus3_ui.wav"),
            "-i",
            str(stems_dir / "bus4_amb.wav"),
            "-i",
            str(stems_dir / "bus5_bgm.wav"),
            "-filter_complex",
            filter_complex,
            "-map",
            "[out]",
            "-c:a",
            "pcm_f32le",
            str(pre_master),
        ],
        capture_output=True,
        check=True,
    )

    # Save ducked music+ambience stem too for Audio QA VO-to-BGM ratio measurement
    ducked_check = stems_dir / "_ducked_music_amb.wav"
    duck_only_filter = (
        f"[0:a]{af_norm},highpass=f=80,"
        "acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120:makeup=2dB[sc];"
        f"[1:a]{af_norm}[amb];"
        f"[2:a]{af_norm}[bgm];"
        "[amb][bgm]amix=inputs=2:duration=first:normalize=0,"
        "equalizer=f=2200:t=q:w=1.2:g=-2.0[music_amb];"
        f"[music_amb][sc]{duck}[ducked]"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(stems_dir / "bus1_vo.wav"),
            "-i",
            str(stems_dir / "bus4_amb.wav"),
            "-i",
            str(stems_dir / "bus5_bgm.wav"),
            "-filter_complex",
            duck_only_filter,
            "-map",
            "[ducked]",
            "-c:a",
            "pcm_f32le",
            str(ducked_check),
        ],
        capture_output=True,
        check=True,
    )

    # Pass 1 loudnorm measurement
    pass1 = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(pre_master),
            "-af",
            f"loudnorm=I={target_lufs}:TP={target_tp}:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    json_match = re.search(r"\{[\s\S]*\"input_i\"[\s\S]*?\}", pass1.stderr)
    if not json_match:
        raise RuntimeError(f"Khong doc duoc JSON loudnorm pass 1:\n{pass1.stderr[-500:]}")
    stats = json.loads(json_match.group(0))

    # Pass 2 linear loudnorm mastering
    pass2_filter = (
        f"loudnorm=I={target_lufs}:TP={target_tp}:LRA=11:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=json"
    )
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    pass2 = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(pre_master),
            "-af",
            pass2_filter,
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-c:a",
            "pcm_s24le",
            str(out_wav),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    out_match = re.search(r"\{[\s\S]*\"output_i\"[\s\S]*?\}", pass2.stderr)
    out_stats = json.loads(out_match.group(0)) if out_match else {}

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(out_wav),
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(out_mp3),
        ],
        capture_output=True,
        check=True,
    )
    pre_master.unlink(missing_ok=True)
    return out_stats


def resolve_cue_sheet(cues: dict, ep_dir: Path, episode: str, use_vo_timing: bool = True) -> dict:
    """Turn beat/anchor cues into absolute time_s on the intro+VO+outro timeline; write the resolved sheet."""
    series = {"intro_sec": PROJ.intro_sec, "outro_sec": PROJ.outro_sec}
    use_io = cues.get("intro_outro", "series") != "none"
    layout = cues.get("layout", {})
    intro = float(layout.get("intro_sec", series["intro_sec"])) if use_io else 0.0
    outro = float(layout.get("outro_sec", series["outro_sec"])) if use_io else 0.0
    timing_path = ep_dir / "out" / "vo_timing.json"
    if timing_path.is_file() and use_vo_timing:
        vo_len = float(json.loads(timing_path.read_text(encoding="utf-8"))["durationSec"])
    else:  # legacy / custom long sheet: total_duration_s is the VO length
        vo_len = float(cues.get("vo_duration_s", cues["total_duration_s"]))
    beats_path = ep_dir / "beats.json"
    beats = {b["key"]: float(b["t"]) for b in json.loads(beats_path.read_text(encoding="utf-8"))} if beats_path.is_file() else {}
    total = intro + vo_len + outro
    base = {"intro": 0.0, "vo": intro, "outro": intro + vo_len}

    out = json.loads(json.dumps(cues))
    out["vo_duration_s"] = round(vo_len, 3)
    out["total_duration_s"] = round(total, 3)
    out["layout"] = {"intro_sec": intro, "outro_sec": outro}
    out["bus1_vo"] = {**out["bus1_vo"], "start_s": intro + float(cues["bus1_vo"].get("start_s", 0.0))}
    extra = json.loads((PROJ.path("audio_meta") / "intro_outro_cues.json").read_text(encoding="utf-8")) if use_io else {}
    rr: dict[tuple, int] = {}
    errors = []
    for bus in ("bus2_hero_sfx", "bus3_ui_sfx"):
        resolved = []
        for cue in list(out.get(bus, [])) + list(extra.get(bus, [])):
            c = dict(cue)
            if "beat" in c:
                if c["beat"] not in beats:
                    errors.append(f"{bus}:{c.get('id')}: beat '{c['beat']}' not in beats.json")
                    continue
                t = beats[c["beat"]] + float(c.get("offset_s", 0.0))
            else:
                t = float(c["time_s"])
            c["time_s"] = round(base[c.get("anchor", "vo")] + t, 3)
            if "assets" in c and "asset" not in c:
                key = tuple(c["assets"])
                c["asset"] = c["assets"][rr.get(key, 0) % len(c["assets"])]
                rr[key] = rr.get(key, 0) + 1
            if not (ROOT / c["asset"]).is_file():
                errors.append(f"{bus}:{c.get('id')}: missing asset {c['asset']}")
                continue
            resolved.append(c)
        out[bus] = sorted(resolved, key=lambda x: x["time_s"])
    for bus in ("bus4_ambience", "bus5_bgm"):
        for reg in out.get(bus, []):
            shift = intro if reg.get("anchor") == "vo" else 0.0  # default: absolute on the full timeline
            if reg.get("end_s") == "auto" or float(reg.get("end_s", 0)) >= vo_len - 0.01:
                reg["end_s"] = total
            else:
                reg["end_s"] = float(reg["end_s"]) + shift
            reg["start_s"] = float(reg.get("start_s", 0.0)) + (shift if float(reg.get("start_s", 0.0)) > 0 else 0.0)
    if errors:
        raise SystemExit("Cue sheet errors:\n  " + "\n  ".join(errors))
    (ep_dir / "out").mkdir(parents=True, exist_ok=True)
    (ep_dir / "out" / f"{episode}_cues_resolved.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="Tron 5 bus am thanh va mastering 2-pass loudnorm.")
    parser.add_argument("--episode", required=True, help="Episode data folder under the project episodes/ (or its short alias)")
    parser.add_argument("--profile", default=None, help="QA profile id/alias from config/qa_profiles.json (default: project default_profile)")
    parser.add_argument("--platform", choices=("tiktok", "youtube"), default=None, help="legacy alias: youtube -> youtube_16x9")
    parser.add_argument("--cue-sheet", default=None, help="Cue sheet filename or path (mac dinh: episode_overrides.cue_sheet hoac audio_cue_sheet.json)")
    parser.add_argument("--preview-seconds", type=float, default=0.0, help="Xuat ban nghe thu N giay dau (0 = bo qua)")
    parser.add_argument("--preview-out", default="")
    add_project_arg(parser)
    args = parser.parse_args()
    global ROOT, PROJ
    PROJ = load_project(args.project)
    ROOT = PROJ.root

    ep_dir = PROJ.ep_dir(args.episode)
    cue_arg = Path(args.cue_sheet or PROJ.cue_sheet_name(args.episode))
    cue_path = cue_arg if cue_arg.is_absolute() else (ep_dir / cue_arg)
    cues = json.loads(cue_path.read_text(encoding="utf-8"))
    use_vo_timing = (cue_path.name == "audio_cue_sheet.json")

    cues = resolve_cue_sheet(cues, ep_dir, args.episode, use_vo_timing=use_vo_timing)
    total_duration_s = float(cues["total_duration_s"])
    total_samples = int(round(total_duration_s * SR))
    rng = np.random.default_rng(1897)
    cache: dict[Path, np.ndarray] = {}

    # Bus 1: VO
    vo_cfg = cues["bus1_vo"]
    vo_raw = load_audio_48k_stereo(ROOT / vo_cfg["asset"])
    bus_vo = np.zeros((total_samples, 2), dtype=np.float32)
    vo_gain = db_to_linear(float(vo_cfg.get("gain_db", 0.0)))
    place_clip(bus_vo, vo_raw * vo_gain, float(vo_cfg.get("start_s", 0.0)))

    # Bus 2: Hero Impact SFX
    bus_hero = np.zeros((total_samples, 2), dtype=np.float32)
    for cue in cues.get("bus2_hero_sfx", []):
        p = ROOT / cue["asset"]
        if p not in cache:
            cache[p] = load_audio_48k_stereo(p)
        clip = apply_pan_and_gain(cache[p], cue.get("x"), float(cue.get("gain_db", 0.0)))
        place_clip(bus_hero, clip, float(cue["time_s"]))

    # Bus 3: Micro-SFX & UI Foley (with subtle organic pitch/gain jitter)
    bus_ui = np.zeros((total_samples, 2), dtype=np.float32)
    for cue in cues.get("bus3_ui_sfx", []):
        p = ROOT / cue["asset"]
        if p not in cache:
            cache[p] = load_audio_48k_stereo(p)
        raw_clip = cache[p]
        pitch_jit = float(cue.get("pitch_jitter", 0.0))
        if pitch_jit > 0:
            raw_clip = apply_pitch_jitter(raw_clip, float(rng.uniform(-pitch_jit, pitch_jit)))
        gain_jit = float(cue.get("gain_jitter_db", 0.0))
        gain_db = float(cue.get("gain_db", 0.0)) + (float(rng.uniform(-gain_jit, gain_jit)) if gain_jit > 0 else 0.0)
        clip = apply_pan_and_gain(raw_clip, cue.get("x"), gain_db)
        place_clip(bus_ui, clip, float(cue["time_s"]))

    fade_tail(bus_hero, SFX_TAIL_S)
    fade_tail(bus_ui, SFX_TAIL_S)

    # Bus 4: Ambience
    bus_amb = build_looped_bed(cues.get("bus4_ambience", []), total_samples, cache)

    # Bus 5: BGM + micro-silence drop before Hero impacts
    bus_bgm = build_looped_bed(cues.get("bus5_bgm", []), total_samples, cache)
    apply_bgm_micro_drops(bus_bgm, cues.get("bus2_hero_sfx", []))

    stems_dir = ep_dir / "stems"
    stems_dir.mkdir(parents=True, exist_ok=True)
    sf.write(str(stems_dir / "bus1_vo.wav"), bus_vo, SR, subtype="PCM_24")
    sf.write(str(stems_dir / "bus2_hero.wav"), bus_hero, SR, subtype="PCM_24")
    sf.write(str(stems_dir / "bus3_ui.wav"), bus_ui, SR, subtype="PCM_24")
    sf.write(str(stems_dir / "bus4_amb.wav"), bus_amb, SR, subtype="PCM_24")
    sf.write(str(stems_dir / "bus5_bgm.wav"), bus_bgm, SR, subtype="PCM_24")

    prof_id = args.profile or ("youtube_16x9" if args.platform == "youtube" else PROJ.qa_profile_id(args.episode))
    prof = qa_profile(prof_id)
    target_tp = float(prof["audio"]["max_true_peak_dbtp"])
    target_lufs = float(prof["audio"]["integrated_lufs_target"])
    out_wav = ep_dir / "out" / f"{args.episode}_master.wav"
    out_mp3 = ep_dir / "out" / f"{args.episode}_master.mp3"
    stats = run_ffmpeg_duck_and_master(stems_dir, out_wav, out_mp3, target_lufs, target_tp, cues.get("ducking"))

    if args.preview_seconds > 0 and args.preview_out:
        prev_path = ROOT / args.preview_out
        prev_path.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(out_wav),
                "-t",
                f"{args.preview_seconds:.2f}",
                "-c:a",
                "pcm_s24le",
                str(prev_path),
            ],
            capture_output=True,
            check=True,
        )

    public_name = PROJ.short_name(PROJ.episode_dir_name(args.episode))
    remotion_audio = PROJ.public / "audio" / f"{public_name}-master.mp3"
    remotion_audio.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(out_mp3, remotion_audio)

    print(
        f"Da mix xong {args.episode} (profile {prof_id}): "
        f"LUFS={stats.get('output_i', '?')}, TP={stats.get('output_tp', '?')} dBTP -> {out_wav.relative_to(ROOT)}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())


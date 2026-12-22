"""AudioSpec → one FFmpeg graph: 5 buses, sidechain ducking, 2-pass linear loudnorm, optional stems.

Graph:  clips → bus (vo, hero_sfx, ui_sfx, ambience, bgm) → vo is split into the mix and the sidechain keys →
ambience and bgm are ducked separately by the SAME key and settings (gain is identical, so each stays its own stem) →
pre-master → loudnorm measure → loudnorm linear=true. If the needed gain would push the true peak over the target,
a limiter runs first, because loudnorm silently falls back to dynamic mode otherwise.

Stems get the master's gain, so vo + sfx_amb + bgm rebuilds the master (exactly, unless the limiter was needed).
me_no_vo.wav (music & effects) is the bed for dubbing another language.
Used by the job pipeline; core/audio/build_audio_mix.py (episode pipeline) is unchanged.
"""

from __future__ import annotations

import json
import math
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path

SR = 48000
BUSES = ("vo", "hero_sfx", "ui_sfx", "ambience", "bgm")
BED_BUSES = ("ambience", "bgm")
STEMS = ("vo", "sfx_amb", "bgm", "me_no_vo")
AFORMAT = f"aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo"
SILENCE_LUFS = -69.0  # ebur128 reports -70 for silence
FADE_IN_S, FADE_OUT_S = 0.6, 0.8


@dataclass(frozen=True)
class Clip:
    bus: str
    path: Path
    at_ms: int
    duration_ms: int | None = None  # None: to the end of the file (loop: to the end of the mix)
    gain_db: float = 0.0
    pan: float = 0.0
    pitch_ratio: float = 1.0
    loop: bool = False
    bgm_drop_before_ms: int = 0
    bgm_drop_db: float = -18.0


@dataclass(frozen=True)
class MixSettings:
    lufs: float
    tp: float
    lra: float = 11.0
    threshold: float = 0.05
    ratio: float = 8.0
    attack_ms: float = 20.0
    release_ms: float = 350.0


def _run(args: list[str]) -> str:
    res = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-y", *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg lỗi ({res.returncode}): {res.stderr[-1500:]}")
    return res.stderr


def _clip_chain(i: int, c: Clip, total_s: float) -> str:
    at = c.at_ms / 1000
    dur = min(c.duration_ms / 1000 if c.duration_ms else math.inf, total_s - at)
    f = [AFORMAT]
    if abs(c.pitch_ratio - 1) > 1e-4:
        f += [f"asetrate={round(SR * c.pitch_ratio)}", f"aresample={SR}"]
    f += [f"atrim=duration={dur:.6f}", "asetpts=PTS-STARTPTS"]
    if c.bus in BED_BUSES:
        fi, fo = min(FADE_IN_S, dur / 2), min(FADE_OUT_S, dur / 2)
        f.append(f"afade=t=in:d={fi:.4f}")
        if c.loop or c.duration_ms:  # length known: fade the end too
            f.append(f"afade=t=out:st={dur - fo:.4f}:d={fo:.4f}")
    if c.gain_db:
        f.append(f"volume={c.gain_db:.3f}dB")
    if c.pan:
        f.append(f"pan=stereo|c0={min(1.0, 1 - c.pan):.4f}*c0|c1={min(1.0, 1 + c.pan):.4f}*c1")
    if c.at_ms:
        f.append(f"adelay={c.at_ms}:all=1")
    return f"[{i}:a]{','.join(f)}[c{i}]"


def _drop_expr(clips: list[Clip]) -> str | None:
    """BGM dip just before hero hits: 40 ms down, hold, 180 ms recovery after the hit."""
    parts = []
    for c in clips:
        if c.bgm_drop_before_ms > 0:
            hit = c.at_ms / 1000
            a = max(0.0, hit - c.bgm_drop_before_ms / 1000)
            g = 10 ** (c.bgm_drop_db / 20)
            parts.append(f"(1-{1 - g:.5f}*clip(min((t-{a:.4f})/0.04,({hit + 0.18:.4f}-t)/0.18),0,1))")
    return "*".join(parts) or None


def build_graph(clips: list[Clip], total_s: float, s: MixSettings) -> str:
    """Filter graph with outputs [pre][st_vo][st_sfx_amb][st_bgm] (inputs = clips in order)."""
    for c in clips:
        if c.bus not in BUSES:
            raise ValueError(f"mixer: bus '{c.bus}' không hợp lệ ({', '.join(BUSES)})")
        if c.at_ms / 1000 >= total_s:
            raise ValueError(f"mixer: clip {c.path.name} bắt đầu ở {c.at_ms} ms, sau khi mix kết thúc ({total_s:.2f} s)")
    out = [_clip_chain(i, c, total_s) for i, c in enumerate(clips)]
    fit = f"apad=whole_dur={total_s:.6f},atrim=duration={total_s:.6f},asetpts=PTS-STARTPTS"
    for bus in BUSES:
        ids = [i for i, c in enumerate(clips) if c.bus == bus]
        if not ids:
            out.append(f"anullsrc=r={SR}:cl=stereo,{AFORMAT},atrim=duration={total_s:.6f}[{bus}]")
            continue
        mix = f"amix=inputs={len(ids)}:duration=longest:normalize=0," if len(ids) > 1 else ""
        out.append(f"{''.join(f'[c{i}]' for i in ids)}{mix}{fit}[{bus}]")
    drop = _drop_expr(clips)
    bgm = "bgm"
    if drop:
        out.append(f"[bgm]asetnsamples=n=256,volume=volume='{drop}':eval=frame[bgm_d]")
        bgm = "bgm_d"
    duck = f"sidechaincompress=threshold={s.threshold}:ratio={s.ratio}:attack={s.attack_ms}:release={s.release_ms}"
    out += [
        f"[vo]highpass=f=80,{AFORMAT},asplit=4[sc_amb][sc_bgm][vox][st_vo]",
        f"[ambience][sc_amb]{duck},{AFORMAT}[amb]",
        f"[{bgm}][sc_bgm]{duck},{AFORMAT},asplit=2[bgm_mix][st_bgm]",
        "[hero_sfx][ui_sfx][amb]amix=inputs=3:duration=first:normalize=0,asplit=2[sfx_mix][st_sfx_amb]",
        "[vox][sfx_mix][bgm_mix]amix=inputs=3:duration=first:normalize=0[pre]",
    ]
    return ";\n".join(out)


def _loudnorm(src: Path, s: MixSettings, measured: dict | None = None, out: Path | None = None) -> dict:
    lra = min(50.0, max(s.lra, math.ceil(float(measured["input_lra"])))) if measured else s.lra
    f = f"loudnorm=I={s.lufs}:TP={s.tp}:LRA={lra}"
    if measured:
        f += "".join(f":measured_{k}={measured[v]}" for k, v in (("I", "input_i"), ("TP", "input_tp"), ("LRA", "input_lra"), ("thresh", "input_thresh")))
        f += f":offset={measured['target_offset']}:linear=true"
    f += ":print_format=json"
    sink = ["-ar", str(SR), "-ac", "2", "-c:a", "pcm_s24le", str(out)] if out else ["-f", "null", "-"]
    err = _run(["-i", str(src), "-af", f, *sink])
    m = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", err)
    if not m:
        raise RuntimeError(f"không đọc được JSON loudnorm: {err[-500:]}")
    return json.loads(m[-1])


def _ebur128(src: Path) -> tuple[float, float]:
    """(integrated LUFS, true peak dBTP) by the EBU R128 meter; (-inf, -inf) for silence."""
    err = _run(["-i", str(src), "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"])
    tail = err[err.rfind("Summary:") :]
    i, tp = re.search(r"I:\s*(-?[\d.]+|-?inf|nan)\s*LUFS", tail), re.search(r"Peak:\s*(-?[\d.]+|-?inf)\s*dBFS", tail)
    if not i or not tp:
        raise RuntimeError(f"không đọc được ebur128: {err[-500:]}")
    lufs = float(i.group(1))
    return (-math.inf if math.isnan(lufs) or lufs <= SILENCE_LUFS else lufs), float(tp.group(1))


def _measure(src: Path, s: MixSettings) -> dict:
    """loudnorm pass 1 with I and TP replaced by the R128 meter.

    loudnorm counts its own look-ahead padding into input_i: on mixes of a few seconds it reads up to 2 LU low, and the
    linear pass then lands that far from the target.
    """
    m = _loudnorm(src, s)
    lufs, tp = _ebur128(src)
    return {**m, "loudnorm_input_i": m["input_i"], "input_i": f"{lufs:.2f}", "input_tp": f"{tp:.2f}"}


def mix(clips: list[Clip], total_ms: int, settings: MixSettings, out_dir: Path, export_stems: bool = False) -> dict:
    """Writes out_dir/master.wav (+ stems/*.wav) and mix_report.json; returns the report."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    work = out_dir / "_work"
    work.mkdir(exist_ok=True)
    total_s = total_ms / 1000
    graph = out_dir / "mix.filtergraph.txt"
    graph.write_text(build_graph(clips, total_s, settings), encoding="utf-8")
    inputs: list[str] = []
    for c in clips:
        inputs += [*(["-stream_loop", "-1"] if c.loop else []), "-i", str(c.path)]
    raw = {k: work / f"{k}.wav" for k in ("pre", "st_vo", "st_sfx_amb", "st_bgm")}
    maps: list[str] = []
    for k, p in raw.items():
        maps += ["-map", f"[{k}]", "-ar", str(SR), "-c:a", "pcm_f32le", str(p)]
    _run([*inputs, "-/filter_complex", str(graph), *maps])

    master = out_dir / "master.wav"
    pre, limited = raw["pre"], False
    m = _measure(pre, settings)
    silent = math.isinf(float(m["input_i"]))
    if silent:
        _run(["-i", str(pre), "-ar", str(SR), "-c:a", "pcm_s24le", str(master)])
        gain, norm, final = 0.0, {}, (None, None)
    else:
        for i in range(4):
            gain = settings.lufs - float(m["input_i"])
            if float(m["input_tp"]) + gain <= settings.tp - 0.05:
                break
            # ceiling in pre-gain dB; oversampled so it holds for true peaks; tighter on every retry
            ceil_db = settings.tp - gain - 0.4 * (i + 1)
            if ceil_db < -24:
                raise RuntimeError(f"mix quá động: cần giới hạn đỉnh ở {ceil_db:.1f} dBFS để đạt {settings.lufs} LUFS — chỉnh gain các bus")
            nxt = work / f"limited_{i}.wav"
            _run(["-i", str(raw["pre"]), "-af", f"aresample={SR * 4},alimiter=limit={10 ** (ceil_db / 20):.6f}:level=false:attack=2:release=60,aresample={SR}", "-c:a", "pcm_f32le", str(nxt)])
            pre, limited = nxt, True
            m = _measure(pre, settings)
        gain = settings.lufs - float(m["input_i"])
        norm = _loudnorm(pre, settings, m, master)
        final = _ebur128(master)

    report = {
        "master": "master.wav",
        "durationMs": total_ms,
        "target": {"lufs": settings.lufs, "tp": settings.tp},
        "silent": silent,
        "gainDb": round(gain, 3),
        "limiter": limited,
        "loudnorm": {"type": norm.get("normalization_type"), "output_i": final[0], "output_tp": final[1], "measured": m},
        "clips": len(clips),
        "stems": [],
    }
    if export_stems:
        stems = out_dir / "stems"
        stems.mkdir(exist_ok=True)
        enc = ["-ar", str(SR), "-ac", "2", "-c:a", "pcm_s24le"]
        for name in ("vo", "sfx_amb", "bgm"):
            _run(["-i", str(raw[f"st_{name}"]), "-af", f"volume={gain:.4f}dB", *enc, str(stems / f"{name}.wav")])
        _run(["-i", str(raw["st_sfx_amb"]), "-i", str(raw["st_bgm"]), "-filter_complex", f"[0:a][1:a]amix=inputs=2:duration=first:normalize=0,volume={gain:.4f}dB[o]", "-map", "[o]", *enc, str(stems / "me_no_vo.wav")])
        report["stems"] = [f"stems/{s}.wav" for s in STEMS]
    for p in work.glob("*"):
        p.unlink()
    work.rmdir()
    (out_dir / "mix_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return report

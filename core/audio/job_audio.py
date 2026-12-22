"""Audio stage of a RenderJob: TTS per dialogue turn → timeline → SFX → mix → job with timings and masterSrc.

Elastic timing: a scene lasts at least scene.durationMs and grows when its voice-over is longer (other languages,
other voices). Turns get startMs/endMs/wordTimingsMs relative to the scene. Cue times are absolute on the final timeline.
"""

from __future__ import annotations

import copy
from pathlib import Path

from core.audio.mixer import Clip, MixSettings, mix
from core.audio.sfx_adapter import pitch_ratio, resolve_sfx
from core.audio.tts_adapter import ChannelSecrets, TtsRequest, get_provider, synthesize

LEAD_MS, GAP_MS, TAIL_MS = 200, 180, 400
DEFAULT_SCENE_MS = 3000  # = DEFAULT_SCENE_MS in core/contracts/render.ts
MOCK_PROVIDERS = {"silent": "silent_mock", "tone": "tone_mock"}


def provider_for(job: dict, speaker_id: str, mock: str | None) -> tuple[str, dict]:
    """(provider id, voice spec) of a speaker: --mock-tts > cast voice.provider > audio.ttsProvider."""
    voice = next((c.get("voice") or {} for c in job.get("cast", []) if c["id"] == speaker_id), {})
    own = voice.get("provider")
    default = (job.get("audio") or {}).get("ttsProvider", "silent_mock")
    return (MOCK_PROVIDERS[mock] if mock else default if own in (None, "default") else own), voice


def provider_capabilities(job: dict, mock: str | None, secrets: ChannelSecrets) -> list[str]:
    """What the voice providers this job uses can do together (needed by the job validator)."""
    speakers = {t.get("speakerId", "narrator") for s in job.get("scenes", []) for t in s.get("turns", []) or []} or {"narrator"}
    caps = [set(get_provider(provider_for(job, s, mock)[0], secrets).capabilities) for s in speakers]
    return sorted(set.intersection(*caps))


def run_audio_stage(job: dict, channel_root: Path, cache_dir: Path, out_dir: Path, *, mock: str | None = None, stems: bool | None = None) -> tuple[dict, dict]:
    """`job` is a validated RenderJob 1.0. Returns (job with timings, mix report). Paths in out_dir."""
    job = copy.deepcopy(job)
    audio = job.setdefault("audio", {})
    secrets = ChannelSecrets(channel_root)
    clips: list[Clip] = []
    warnings: list[str] = []
    cached = synthesized = 0
    t0 = 0
    for scene in job["scenes"]:
        end = 0
        for turn in scene.get("turns") or []:
            pid, voice = provider_for(job, turn["speakerId"], mock)
            res = synthesize(get_provider(pid, secrets), TtsRequest(turn["spokenText"], voice.get("voiceId", ""), float(voice.get("tempo", 1.0))), cache_dir / "tts")
            cached += res.cached
            synthesized += not res.cached
            start = max(0, end - turn["overlapMs"]) if end and turn.get("overlapMs") else (end + GAP_MS if end else LEAD_MS)
            turn.update(startMs=start, endMs=start + res.duration_ms, wordTimingsMs=[{"w": w["w"], "startMs": start + w["startMs"], "endMs": start + w["endMs"]} for w in res.words])
            clips.append(Clip("vo", res.wav, t0 + start, res.duration_ms))
            end = max(end, turn["endMs"])
        need = end + TAIL_MS if end else 0
        wanted = scene.get("durationMs")
        if wanted and need > wanted:
            warnings.append(f"scene {scene['id']}: lời đọc dài {need} ms > durationMs {wanted} → kéo dài cảnh")
        scene["durationMs"] = max(need, wanted or (0 if end else DEFAULT_SCENE_MS))
        t0 += scene["durationMs"]
    total = t0

    for cue in audio.get("cues", []):
        if cue["atMs"] >= total:
            warnings.append(f"cue {cue['id']}: atMs {cue['atMs']} nằm sau cuối video ({total} ms) → bỏ")
            continue
        clips.append(
            Clip(
                bus=cue["bus"],
                path=resolve_sfx(cue["asset"], channel_root, cache_dir / "sfx"),
                at_ms=cue["atMs"],
                duration_ms=cue.get("durationMs"),
                gain_db=cue.get("gainDb", 0.0),
                pan=cue.get("pan", 0.0),
                pitch_ratio=pitch_ratio(cue["id"], job.get("seed", "studio"), cue.get("pitchJitter") or 0.0),
                loop=bool(cue.get("loop")),
                bgm_drop_before_ms=cue.get("bgmDropBeforeMs") or 0,
                bgm_drop_db=cue.get("bgmDropDb") if cue.get("bgmDropDb") is not None else -18.0,
            )
        )
    target, duck = job["profile"]["audio"], audio.get("ducking") or {}
    settings = MixSettings(
        lufs=target["lufs"], tp=target["tp"], lra=target.get("lra", 11.0),
        threshold=duck.get("threshold", 0.05), ratio=duck.get("ratio", 8), attack_ms=duck.get("attackMs", 20), release_ms=duck.get("releaseMs", 350),
    )
    report = mix(clips, total, settings, out_dir, export_stems=bool(audio.get("exportStems")) if stems is None else stems)
    report.update(warnings=warnings, tts={"cached": cached, "synthesized": synthesized, "mock": mock})
    return job, report

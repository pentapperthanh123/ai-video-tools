"""Extension seams, Python mirror of core/contracts/extensions.ts + normalize.ts + core/engine/registry.ts.

Not wired into the current pipeline (scripts/studio.py, core/audio/*): nothing here changes existing behaviour.
A future stage wrapper calls `registry.run_stage(ctx, fn)` and the normalizers below, so legacy project files
(vo.json with one voice, cue sheets with `episode_id`, layers with `type`) keep working without edits.
"""

from __future__ import annotations

import re
import time
from dataclasses import dataclass, field
from typing import Any, Callable, Iterable, Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field

CONTRACT_SCHEMA_VERSION = "1.0"
LEGACY_SCHEMA_VERSION = "0.x"
DEFAULT_NARRATOR_ID = "narrator"


class Capabilities:
    SINGLE_VOICE = "single_voice"
    MULTI_VOICE = "multi_voice"
    WORD_TIMING = "word_timing"
    LIPSYNC = "lipsync"
    EXTERNAL_MEDIA = "external_media"
    THREE_D = "three_d"
    CAPTIONS = "captions"
    SPATIAL_AUDIO = "spatial_audio"
    STEMS = "stems"


# ----------------------------------------------------------------------------- contracts


class _Open(BaseModel):
    """Unknown keys are kept (forward compatible); `extensions` is the documented place for them."""

    model_config = ConfigDict(extra="allow")


class RatioRect(_Open):
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    w: float = Field(gt=0, le=1)
    h: float = Field(gt=0, le=1)


class FocalPoint(_Open):
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)


class AssetRef(_Open):
    id: str = Field(min_length=1)
    uri: str = Field(min_length=1)
    sha256: str | None = Field(default=None, pattern=r"^[0-9a-f]{64}$")
    license: str | None = None
    credit: str | None = None
    mime: str | None = None
    focalPoint: FocalPoint | None = None
    extensions: dict[str, Any] | None = None


class VoiceSpec(_Open):
    provider: str = Field(min_length=1)
    voiceId: str | None = None
    tempo: float | None = Field(default=None, gt=0)
    refAudioAssetId: str | None = None


class CastMember(_Open):
    id: str = Field(min_length=1)
    displayName: str | None = None
    role: str | None = None
    voice: VoiceSpec | None = None
    avatarAssetId: str | None = None
    extensions: dict[str, Any] | None = None


class MouthCue(_Open):
    startMs: int = Field(ge=0)
    endMs: int = Field(gt=0)
    shape: str = Field(min_length=1)


class WordTiming(_Open):
    w: str
    startMs: int = Field(ge=0)
    endMs: int = Field(ge=0)


class DialogueTurn(_Open):
    id: str | None = None
    speakerId: str = Field(min_length=1)
    displayText: str
    spokenText: str
    captionBreaks: list[int] | None = None
    wordTimingsMs: list[WordTiming] | None = None
    startMs: int | None = Field(default=None, ge=0)
    endMs: int | None = Field(default=None, gt=0)
    overlapMs: int | None = Field(default=None, ge=0)
    emotion: str | None = None
    gestureTag: str | None = None
    mouthCues: list[MouthCue] | None = None
    audioAssetId: str | None = None
    extensions: dict[str, Any] | None = None


class CameraIntent(_Open):
    shotSize: str | None = None
    angle: str | None = None
    move: str | None = None
    targetId: str | None = None
    axisGroup: str | None = None
    lightingMood: str | None = None


class StoryBeat(_Open):
    beatRole: str | None = None
    tension: float | None = Field(default=None, ge=0, le=1)
    visualAction: str | None = None
    standalone: bool | None = None
    chapterTitle: str | None = None
    extractableHook: bool | None = None


class LayerEnvelope(_Open):
    id: str = Field(min_length=1)
    kind: str = Field(min_length=1)
    startMs: int = Field(default=0, ge=0)
    durationMs: int | None = Field(default=None, gt=0)
    zLayer: int = 0
    plane: Literal["chrome", "stage"] = "stage"
    parentId: str | None = None
    anchorMode: str | None = None
    rect: RatioRect | None = None
    payload: dict[str, Any] = Field(default_factory=dict)
    requires: list[str] | None = None
    extensions: dict[str, Any] | None = None


class SceneSpec(_Open):
    schemaVersion: str | None = None
    id: str = Field(min_length=1)
    label: str | None = None
    durationMs: int | None = Field(default=None, gt=0)
    background: str | None = None
    beat: StoryBeat | None = None
    cameraIntent: CameraIntent | None = None
    turns: list[DialogueTurn] = Field(default_factory=list)
    layers: list[LayerEnvelope] = Field(default_factory=list)
    orientationVariants: dict[str, Any] | None = None
    extensions: dict[str, Any] | None = None


class EpisodeSpec(_Open):
    schemaVersion: str
    ep: str = Field(min_length=1)
    title: str | None = None
    cast: list[CastMember]
    scenes: list[SceneSpec]
    assets: list[AssetRef] | None = None
    requires: list[str] | None = None
    legacy: dict[str, Any] | None = None
    extensions: dict[str, Any] | None = None


def required_capabilities(ep: EpisodeSpec) -> list[str]:
    req = set(ep.requires or [])
    speakers = {t.speakerId for s in ep.scenes for t in s.turns}
    if speakers:
        req.add(Capabilities.MULTI_VOICE if len(speakers) > 1 else Capabilities.SINGLE_VOICE)
    for s in ep.scenes:
        if any(t.mouthCues for t in s.turns):
            req.add(Capabilities.LIPSYNC)
        for layer in s.layers or []:
            req.update(layer.requires or [])
    return sorted(req)


# ----------------------------------------------------------------------------- pronunciation


def apply_pronunciation(text: str, dictionary: dict | None) -> str:
    """displayText → spokenText: whole-token replacement, longest entries first (same rule as normalize.ts)."""
    entries = sorted((dictionary or {}).get("entries", []), key=lambda e: -len(e["display"]))
    for e in entries:
        flags = re.IGNORECASE if e.get("caseSensitive") is False else 0
        text = re.sub(rf"(?<![^\W_]){re.escape(e['display'])}(?![^\W_])", lambda _m, r=e["spoken"]: r, text, flags=flags)
    return text


# ----------------------------------------------------------------------------- normalizers (pure, no I/O)

VO_LEGACY_KEYS = ("engine", "voice", "tempo", "gap_sec", "lead_in_sec", "tail_sec", "seed", "temperature", "top_k", "top_p", "repetition_penalty", "use_ref_codes", "audio_profile", "pause_scale", "ref_audio", "viet_tts_url")


@dataclass(frozen=True)
class NormalizeResult:
    value: Any
    upgraded: bool
    from_version: str
    warnings: tuple[str, ...] = ()


def _legacy_text(scene: dict) -> str | None:
    if isinstance(scene.get("text"), str):
        return scene["text"]
    vo = scene.get("vo")
    if isinstance(vo, str):
        return vo
    if isinstance(vo, dict) and isinstance(vo.get("text"), str):
        return vo["text"]
    return None


_LAYER_FIELDS = ("startMs", "durationMs", "zLayer", "plane", "parentId", "anchorMode", "rect", "requires", "extensions")


def normalize_layer(raw: dict, index: int = 0) -> NormalizeResult:
    """Legacy `{type|layer, ...props}` or an envelope → LayerEnvelope with defaults applied."""
    if not isinstance(raw, dict):
        raise ValueError("normalize_layer: layer must be an object")
    if isinstance(raw.get("kind"), str) and isinstance(raw.get("payload", {}), dict):
        return NormalizeResult(LayerEnvelope.model_validate({"id": f"layer-{index}", **raw}), False, CONTRACT_SCHEMA_VERSION)
    kind = raw.get("type") or raw.get("layer")
    if not isinstance(kind, str) or not kind:
        raise ValueError("normalize_layer: layer needs `kind`, `type` or `layer`")
    reserved = {"type", "layer", "id", *_LAYER_FIELDS}
    env = {"id": raw.get("id") or f"layer-{index}", "kind": kind, "payload": {k: v for k, v in raw.items() if k not in reserved}}
    env.update({k: raw[k] for k in _LAYER_FIELDS if raw.get(k) is not None})
    return NormalizeResult(LayerEnvelope.model_validate(env), True, LEGACY_SCHEMA_VERSION)


def _normalize_turn(t: dict, narrator_id: str, pronunciation: dict | None) -> dict:
    display = " ".join(str(t.get("displayText", t.get("text", ""))).split())
    spoken = " ".join(t["spokenText"].split()) if isinstance(t.get("spokenText"), str) else apply_pronunciation(display, pronunciation)
    rest = {k: v for k, v in t.items() if k != "text"}
    return {**rest, "speakerId": t.get("speakerId") or narrator_id, "displayText": display, "spokenText": spoken}


def normalize_scene(raw: dict, narrator_id: str = DEFAULT_NARRATOR_ID, pronunciation: dict | None = None) -> NormalizeResult:
    if not isinstance(raw, dict) or not raw.get("id"):
        raise ValueError("normalize_scene: scene must be an object with `id`")
    warnings: list[str] = []
    from_v = raw.get("schemaVersion") or LEGACY_SCHEMA_VERSION
    upgraded = False
    if isinstance(raw.get("turns"), list):
        src = [t for t in raw["turns"] if isinstance(t, dict)]
        upgraded = any("displayText" not in t or "spokenText" not in t for t in src)
    else:
        upgraded = True
        text = _legacy_text(raw)
        src = []
        if text is not None:
            src = [{"text": text, "speakerId": raw["vo"].get("speakerId") if isinstance(raw.get("vo"), dict) else None}]
        elif not isinstance(raw.get("layers"), list):
            warnings.append(f"scene {raw['id']}: không có text/vo/turns → 0 turn")
    layers = [normalize_layer(layer, i) for i, layer in enumerate(raw.get("layers") or [])]
    scene = {k: v for k, v in raw.items() if k not in ("text", "vo", "durationSec", "turns", "layers", "schemaVersion")}
    scene.update(
        schemaVersion=CONTRACT_SCHEMA_VERSION,
        turns=[_normalize_turn(t, narrator_id, pronunciation) for t in src],
        layers=[r.value.model_dump(exclude_none=True) for r in layers],
    )
    if scene.get("durationMs") is None and isinstance(raw.get("durationSec"), (int, float)):
        scene["durationMs"] = round(raw["durationSec"] * 1000)
    upgraded = upgraded or any(r.upgraded for r in layers) or from_v != CONTRACT_SCHEMA_VERSION
    return NormalizeResult(SceneSpec.model_validate(scene), upgraded, from_v, tuple(warnings))


def normalize_episode_script(raw: dict, ep: str | None = None, pronunciation: dict | None = None) -> NormalizeResult:
    """Legacy vo.json (one global voice, scenes[{id,text}]) or extended episode → EpisodeSpec."""
    if not isinstance(raw, dict):
        raise ValueError("normalize_episode_script: input must be an object")
    ep_id = raw.get("ep") or ep
    if not ep_id:
        raise ValueError("normalize_episode_script: `ep` missing")
    from_v = raw.get("schemaVersion") or LEGACY_SCHEMA_VERSION
    warnings: list[str] = []
    upgraded = False
    if isinstance(raw.get("cast"), list) and raw["cast"]:
        cast = [dict(c) for c in raw["cast"] if isinstance(c, dict)]
    else:
        upgraded = True
        voice: dict[str, Any] = {"provider": raw.get("engine") or "default"}
        if raw.get("voice"):
            voice["voiceId"] = raw["voice"]
        if isinstance(raw.get("tempo"), (int, float)):
            voice["tempo"] = raw["tempo"]
        cast = [{"id": DEFAULT_NARRATOR_ID, "role": "narrator", "voice": voice}]
    narrator = next((c["id"] for c in cast if c.get("role") == "narrator"), cast[0]["id"] if cast else DEFAULT_NARRATOR_ID)
    scenes = []
    for s in raw.get("scenes") or []:
        r = normalize_scene(s, narrator, pronunciation)
        upgraded = upgraded or r.upgraded
        warnings.extend(r.warnings)
        scenes.append(r.value.model_dump(exclude_none=True))
    known = {c["id"] for c in cast}
    for s in scenes:
        for t in s["turns"]:
            if t["speakerId"] not in known:
                warnings.append(f"scene {s['id']}: speaker '{t['speakerId']}' chưa có trong cast → thêm placeholder")
                cast.append({"id": t["speakerId"]})
                known.add(t["speakerId"])
    out: dict[str, Any] = {"schemaVersion": CONTRACT_SCHEMA_VERSION, "ep": ep_id, "cast": cast, "scenes": scenes}
    legacy = {k: raw[k] for k in VO_LEGACY_KEYS if k in raw}
    if legacy:
        out["legacy"] = legacy
    if not legacy and isinstance(raw.get("legacy"), dict):
        out["legacy"] = raw["legacy"]
    for k in ("title", "assets", "requires", "extensions"):
        if raw.get(k) is not None:
            out[k] = raw[k]
    return NormalizeResult(EpisodeSpec.model_validate(out), upgraded or from_v != CONTRACT_SCHEMA_VERSION, from_v, tuple(warnings))


def normalize_cue_sheet(raw: dict) -> NormalizeResult:
    """Audio cue sheet: accepts the `episode_id` alias; result validates as AudioCueSheetModel."""
    from core.contracts.models import AudioCueSheetModel

    if not isinstance(raw, dict):
        raise ValueError("normalize_cue_sheet: input must be an object")
    warnings: list[str] = []
    episode = raw.get("episode") or raw.get("episode_id")
    if not episode:
        raise ValueError("normalize_cue_sheet: `episode` (or `episode_id`) is required")
    if not raw.get("episode") and raw.get("episode_id"):
        warnings.append("episode_id → episode")
    out = {
        **raw,
        "schemaVersion": CONTRACT_SCHEMA_VERSION,
        "episode": episode,
        "title": raw.get("title") or episode,
        "total_duration_s": raw.get("total_duration_s", "auto"),
    }
    from_v = raw.get("schemaVersion") or LEGACY_SCHEMA_VERSION
    return NormalizeResult(AudioCueSheetModel.model_validate(out), from_v != CONTRACT_SCHEMA_VERSION, from_v, tuple(warnings))


# ----------------------------------------------------------------------------- capabilities


class CapabilityError(RuntimeError):
    def __init__(self, missing: list[str], context: str = "assert_capabilities"):
        self.missing = missing
        super().__init__(f"{context}: thiếu capability {', '.join(repr(m) for m in missing)} — đăng ký pack/provider cung cấp chúng trước khi chạy.")


def missing_capabilities(required: Iterable[str], available: Iterable[str]) -> list[str]:
    have = set(available)
    return sorted({c for c in required if c not in have})


def assert_capabilities(required: Iterable[str], available: Iterable[str], context: str = "assert_capabilities") -> None:
    missing = missing_capabilities(required, available)
    if missing:
        raise CapabilityError(missing, context)


# ----------------------------------------------------------------------------- registry + stage hooks

ExtensionKind = Literal["layers", "themes", "transitions", "ttsProviders", "sfxProviders", "assetStores", "stages", "renderTargets"]
EXTENSION_KINDS: tuple[str, ...] = ("layers", "themes", "transitions", "ttsProviders", "sfxProviders", "assetStores", "stages", "renderTargets")


@dataclass
class ExtensionEntry:
    id: str
    capabilities: list[str] = field(default_factory=list)
    requires: list[str] = field(default_factory=list)
    version: str | None = None
    description: str | None = None
    layer_kind: str | None = None  # layers only
    payload_model: type[BaseModel] | None = None  # layers only: validates LayerEnvelope.payload
    impl: Any = None  # provider object / callable (tts, sfx, asset store, stage runner)


@dataclass(frozen=True)
class StageContext:
    stage: str
    project: str | None = None
    ep: str | None = None
    input_hash: str | None = None  # reserved for a future skip-if-unchanged cache
    idempotency_key: str | None = None  # same key = same side effect; a repeat returns the first result
    meta: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class StageOutcome:
    ok: bool
    duration_ms: int
    result: Any = None
    error: BaseException | None = None
    skipped: bool = False


class StageHooks(Protocol):
    id: str

    def before_stage(self, ctx: StageContext) -> None: ...

    def after_stage(self, ctx: StageContext, outcome: StageOutcome) -> None: ...


class LoggingStageHooks:
    """Default hook: prints stage start/end; nothing else."""

    id = "core.log"

    def __init__(self, log: Callable[[str], None] = print):
        self._log = log

    def before_stage(self, ctx: StageContext) -> None:
        self._log(f"[stage] ▶ {ctx.stage}" + (f" {ctx.project}" if ctx.project else "") + (f"/{ctx.ep}" if ctx.ep else ""))

    def after_stage(self, ctx: StageContext, outcome: StageOutcome) -> None:
        self._log(f"[stage] {'↷' if outcome.skipped else '✔' if outcome.ok else '✖'} {ctx.stage} ({outcome.duration_ms} ms)")


class ExtensionRegistry:
    def __init__(self) -> None:
        self._entries: dict[str, dict[str, ExtensionEntry]] = {k: {} for k in EXTENSION_KINDS}
        self._hooks: list[StageHooks] = []
        self._done: dict[str, Any] = {}
        self._base: set[str] = set()

    def provide(self, *caps: str) -> "ExtensionRegistry":
        self._base.update(caps)
        return self

    def register(self, kind: str, entry: ExtensionEntry) -> "ExtensionRegistry":
        if kind not in self._entries:
            raise ValueError(f"ExtensionRegistry: unknown kind '{kind}' ({', '.join(EXTENSION_KINDS)})")
        key = entry.layer_kind if kind == "layers" else entry.id
        if not key:
            raise ValueError(f"ExtensionRegistry: {kind} entry needs an id" + (" and layer_kind" if kind == "layers" else ""))
        if key in self._entries[kind]:
            raise ValueError(f"ExtensionRegistry: duplicate {kind} '{key}'")
        self._entries[kind][key] = entry
        return self

    def has(self, kind: str, key: str) -> bool:
        return key in self._entries.get(kind, {})

    def get(self, kind: str, key: str) -> ExtensionEntry:
        try:
            return self._entries[kind][key]
        except KeyError:
            raise KeyError(f"ExtensionRegistry: unknown {kind} '{key}' (registered: {', '.join(self._entries.get(kind, {})) or 'none'})") from None

    def list(self, kind: str) -> list[ExtensionEntry]:
        return list(self._entries[kind].values())

    def capabilities(self) -> list[str]:
        caps = set(self._base)
        for kind in EXTENSION_KINDS:
            for e in self._entries[kind].values():
                caps.update(e.capabilities)
        caps.update(f"layer:{k}" for k in self._entries["layers"])
        return sorted(caps)

    def assert_capabilities(self, required: Iterable[str], context: str = "registry") -> None:
        assert_capabilities(required, self.capabilities(), context)

    def check(self) -> None:
        have = self.capabilities()
        for kind in EXTENSION_KINDS:
            for e in self._entries[kind].values():
                assert_capabilities(e.requires, have, f"{kind} '{e.id}'")

    def validate_layer(self, layer: LayerEnvelope | dict) -> tuple[bool, str | None]:
        env = layer if isinstance(layer, LayerEnvelope) else normalize_layer(layer).value
        entry = self._entries["layers"].get(env.kind)
        if entry is None:
            return False, f"layer kind '{env.kind}' chưa đăng ký"
        missing = missing_capabilities(env.requires or [], self.capabilities())
        if missing:
            return False, f"layer '{env.kind}' thiếu capability: {', '.join(missing)}"
        if entry.payload_model is not None:
            try:
                entry.payload_model.model_validate(env.payload)
            except Exception as exc:  # pydantic.ValidationError
                return False, f"payload '{env.kind}' sai: {exc}"
        return True, None

    def add_hooks(self, hooks: StageHooks) -> "ExtensionRegistry":
        if any(h.id == hooks.id for h in self._hooks):
            raise ValueError(f"ExtensionRegistry: duplicate hooks '{hooks.id}'")
        self._hooks.append(hooks)
        return self

    def run_stage(self, ctx: StageContext, fn: Callable[[], Any]) -> Any:
        for h in self._hooks:
            getattr(h, "before_stage", lambda _c: None)(ctx)
        t0 = time.perf_counter()
        if ctx.idempotency_key and ctx.idempotency_key in self._done:
            result = self._done[ctx.idempotency_key]
            for h in self._hooks:
                getattr(h, "after_stage", lambda _c, _o: None)(ctx, StageOutcome(True, 0, result=result, skipped=True))
            return result
        try:
            result = fn()
        except BaseException as exc:
            outcome = StageOutcome(False, int((time.perf_counter() - t0) * 1000), error=exc)
            for h in self._hooks:
                getattr(h, "after_stage", lambda _c, _o: None)(ctx, outcome)
            raise
        if ctx.idempotency_key:
            self._done[ctx.idempotency_key] = result
        outcome = StageOutcome(True, int((time.perf_counter() - t0) * 1000), result=result)
        for h in self._hooks:
            getattr(h, "after_stage", lambda _c, _o: None)(ctx, outcome)
        return result

"""Pydantic contract between analysis (deconstruct_ref.py) and duplication (promote_ref.py).

`ref_blueprint.template.json` (status="template") is produced by the analyzer with measured data filled and
semantic fields empty. The agent/user fills the semantic fields after looking at contact_sheet_ref.png +
transcript_timed.json and saves `ref_blueprint.json` with status="complete". promote_ref.py only accepts
complete blueprints that also pass the clean-room check.

Export the JSON Schema:  python -m core.analyzer.ref_models --export
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

SCHEMA_PATH = Path(__file__).resolve().parent / "schemas" / "ref_blueprint.schema.json"

BEAT_ROLES = ("hook", "setup", "context", "reveal", "proof", "turn", "escalation", "payoff", "cta", "outro")
CAMERA_MOVES = ("static", "push-in", "pull-out", "pan", "tilt", "orbit", "dolly", "handheld", "zoom-cut", "unknown")
TEXT_KINDS = ("none", "caption", "title", "label", "list", "number", "quote-card")
PACING_TRENDS = ("accelerating", "decelerating", "steady", "wave", "unknown")


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class RefSource(_Strict):
    kind: Literal["file", "url"]
    label: str = Field(description="Opaque label; never the creator's handle in reusable outputs")
    sha256: str | None = Field(default=None, pattern=r"^[0-9a-f]{64}$")
    rawPath: str | None = Field(default=None, description="Relative path inside the ref dir (raw/ is gitignored)")
    usage: Literal["own", "licensed", "reference-only"] = "reference-only"
    channel: str | None = None


class RefFormat(_Strict):
    width: int = Field(gt=0)
    height: int = Field(gt=0)
    aspectRatio: str
    fps: float = Field(gt=0)
    durationMs: int = Field(gt=0)
    profileGuess: str | None = None


class RefShot(_Strict):
    index: int = Field(ge=1)
    startMs: int = Field(ge=0)
    endMs: int = Field(gt=0)
    durMs: int = Field(gt=0)


class RefTimeline(_Strict):
    shots: list[RefShot] = Field(min_length=1)
    cutsPerMin: float = Field(ge=0)
    medianShotMs: int = Field(ge=0)
    hookWindowCuts: int = Field(ge=0, description="cuts inside the first 3 s")
    pacingTrend: Literal["accelerating", "decelerating", "steady", "wave", "unknown"] = "unknown"


class RefAudio(_Strict):
    integratedLufs: float | None = None
    truePeakDbtp: float | None = None
    lraLu: float | None = None
    silencesBeforeCutsMs: list[int] = Field(default_factory=list, description="cut times (ms) preceded by a micro-silence")
    onsetsMs: list[int] = Field(default_factory=list)
    beatsMs: list[int] = Field(default_factory=list)
    bpm: float | None = None


class HookPattern(_Strict):
    type: str = Field(description="e.g. question-paradox, counter-expectation, number-promise, cold-open-action")
    visual_verb: str = Field(description="what the image DOES in 0-3 s: reveal, count, zoom-in, compare…")
    text_on_screen: str = Field(description="pattern only, e.g. '[CON SỐ] + dấu hỏi' — never the source wording")
    first_cut_ms: int | None = Field(default=None, ge=0)
    promise: str = Field(description="what the viewer is promised to learn/see")


class BeatRole(_Strict):
    role: Literal["hook", "setup", "context", "reveal", "proof", "turn", "escalation", "payoff", "cta", "outro"]
    startMs: int = Field(ge=0)
    endMs: int = Field(gt=0)
    shotIndexes: list[int] = Field(default_factory=list)
    note: str = ""


class ShotArchetype(_Strict):
    shotIndex: int = Field(ge=1)
    archetype: str | None = Field(default=None, description="wide-establish, close-detail, text-card, diagram, reaction, b-roll…")
    camera: Literal["static", "push-in", "pull-out", "pan", "tilt", "orbit", "dolly", "handheld", "zoom-cut", "unknown"] = "unknown"
    visual_verb: str | None = None
    text: Literal["none", "caption", "title", "label", "list", "number", "quote-card"] = "none"
    motion: float | None = Field(default=None, ge=0, description="measured 0..1 mean motion")
    palette: list[str] = Field(default_factory=list)


class LayoutZones(_Strict):
    title: list[float] | None = Field(default=None, min_length=4, max_length=4, description="[x0,y0,x1,y1] ratios")
    caption: list[float] | None = Field(default=None, min_length=4, max_length=4)
    subject: list[float] | None = Field(default=None, min_length=4, max_length=4)
    safeZoneProfile: str | None = None


class TextDensity(_Strict):
    wordsPerSecond: float | None = Field(default=None, ge=0)
    onScreenTextShare: float | None = Field(default=None, ge=0, le=1)
    notes: str = ""


class AudioDynamics(_Strict):
    voDucking: bool | None = None
    microSilencesBeforeCuts: int | None = Field(default=None, ge=0)
    musicDropMs: list[int] = Field(default_factory=list)
    sfxPerMin: float | None = Field(default=None, ge=0)
    notes: str = ""


class RetentionSpan(_Strict):
    startMs: int = Field(ge=0)
    endMs: int = Field(gt=0)
    why: str


class Retention(_Strict):
    strong: list[RetentionSpan] = Field(default_factory=list)
    weak: list[RetentionSpan] = Field(default_factory=list)


class CleanRoom(_Strict):
    forbiddenTerms: list[str] = Field(default_factory=list, description="creator/channel names, brands, people, places of the SOURCE")
    verbatimRemoved: bool = False
    properNounsRemoved: bool = False
    noSourceMedia: bool = False
    reviewedBy: str | None = None


class SuggestedThemeTokens(_Strict):
    palette: list[str] = Field(default_factory=list)
    notes: str = ""


class RefBlueprint(_Strict):
    """content/<channel>/02_research/<ref_id>/ref_blueprint(.template).json"""

    schemaVersion: Literal["1.0"] = "1.0"
    refId: str = Field(pattern=r"^[a-z0-9_-]+$")
    status: Literal["template", "complete"] = "template"
    analyzer: dict = Field(default_factory=dict, description="tool versions / fallbacks used")
    source: RefSource
    format: RefFormat
    timeline: RefTimeline
    audio: RefAudio
    hook_pattern: HookPattern | None = None
    beat_roles: list[BeatRole] = Field(default_factory=list)
    shot_archetypes: list[ShotArchetype] = Field(default_factory=list)
    layout_zones: LayoutZones = Field(default_factory=LayoutZones)
    text_density: TextDensity = Field(default_factory=TextDensity)
    audio_dynamics: AudioDynamics = Field(default_factory=AudioDynamics)
    suggested_packs: list[str] = Field(default_factory=list)
    suggested_theme_tokens: SuggestedThemeTokens = Field(default_factory=SuggestedThemeTokens)
    suggested_blueprint: str | None = None
    derived_rules: list[str] = Field(default_factory=list)
    retention: Retention = Field(default_factory=Retention)
    cleanRoom: CleanRoom = Field(default_factory=CleanRoom)

    @model_validator(mode="after")
    def _complete_requires_semantics(self) -> "RefBlueprint":
        if self.status != "complete":
            return self
        missing = []
        if self.hook_pattern is None:
            missing.append("hook_pattern")
        if not self.beat_roles:
            missing.append("beat_roles[]")
        shot_ids = {s.index for s in self.timeline.shots}
        labeled = {a.shotIndex for a in self.shot_archetypes if a.archetype}
        if shot_ids - labeled:
            missing.append(f"shot_archetypes[].archetype cho shot {sorted(shot_ids - labeled)}")
        if not self.derived_rules:
            missing.append("derived_rules[]")
        cr = self.cleanRoom
        if not (cr.verbatimRemoved and cr.properNounsRemoved and cr.noSourceMedia):
            missing.append("cleanRoom.{verbatimRemoved,properNounsRemoved,noSourceMedia}=true")
        dur = self.format.durationMs
        for b in self.beat_roles:
            if b.endMs <= b.startMs or b.endMs > dur + 50:
                missing.append(f"beat_roles '{b.role}' {b.startMs}-{b.endMs} ngoài 0..{dur}")
        if missing:
            raise ValueError("status=complete nhưng còn thiếu/sai: " + "; ".join(missing))
        return self


def _schema_text() -> str:
    schema = RefBlueprint.model_json_schema()
    schema["$schema"] = "https://json-schema.org/draft/2020-12/schema"
    schema["$id"] = "core/analyzer/schemas/ref_blueprint.schema.json"
    return json.dumps(schema, ensure_ascii=False, indent=2) + "\n"


def export_schema() -> Path:
    SCHEMA_PATH.parent.mkdir(parents=True, exist_ok=True)
    SCHEMA_PATH.write_text(_schema_text(), encoding="utf-8")
    return SCHEMA_PATH


def main_check_stale() -> bool:
    """True when the committed schema file differs from the model."""
    return (SCHEMA_PATH.read_text(encoding="utf-8") if SCHEMA_PATH.is_file() else "") != _schema_text()


def main() -> int:
    ap = argparse.ArgumentParser(description="Export / check the ref_blueprint JSON Schema.")
    ap.add_argument("--export", action="store_true")
    ap.add_argument("--check", action="store_true", help="fail if the schema file is stale")
    a = ap.parse_args()
    if a.export:
        print(f"wrote {export_schema()}")
    if a.check:
        if main_check_stale():
            print("STALE: chạy python -m core.analyzer.ref_models --export")
            return 1
        print("OK ref_blueprint.schema.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Pydantic v2 models mirroring core/contracts/*.ts for Python CLI & QA validation."""

from __future__ import annotations

from typing import Any, Literal, Union
from pydantic import BaseModel, ConfigDict, Field


class RelativeRect(BaseModel):
    x: float = Field(ge=0.0, le=1.0)
    y: float = Field(ge=0.0, le=1.0)
    w: float = Field(gt=0.0, le=1.0)
    h: float = Field(gt=0.0, le=1.0)


class ProjectIntroOutroConfig(BaseModel):
    introSec: float = Field(ge=0.0)
    outroSec: float = Field(ge=0.0)
    seriesTitle: str
    channelTitle: str


class ProjectManifest(BaseModel):
    id: str = Field(pattern=r"^[a-z0-9_-]+$")
    title: str
    theme: str
    packs: list[str]
    defaultProfile: str
    fontSubsets: list[str] = Field(default_factory=lambda: ["vietnamese", "latin"])
    introOutro: ProjectIntroOutroConfig
    episodeIds: list[str]
    rulesPath: str | None = None


class EntityRecord(BaseModel):
    id: str
    full_name: str
    role_subtitle: str
    is_living: bool
    era: str
    role_group: str
    avatar_type: Literal["archival_portrait", "role_icon"]
    avatar_path: str
    source_url: str = ""
    license: str
    attribution: str


class SafeZonesRatio(BaseModel):
    top_chrome: tuple[float, float, float, float]
    right_action_rail: tuple[float, float, float, float]
    bottom_caption_bar: tuple[float, float, float, float]
    left_edge_guard: tuple[float, float, float, float]


class AudioProfileSpec(BaseModel):
    required: bool = True
    codec: str = "aac"
    channels: int = 2
    sample_rate_hz: int = 48000
    min_bitrate_kbps: int = 128
    integrated_lufs_target: float = -16.0
    lufs_tolerance: float = 1.0
    max_true_peak_dbtp: float = -1.5


class PlatformProfileSpec(BaseModel):
    label: str
    container: str = "mp4"
    aspect_ratio: tuple[int, int]
    aspect_tolerance: float = 0.015
    min_resolution: tuple[int, int]
    video_codec: str = "h264"
    target_fps: list[int]
    allow_vfr: bool = False
    duration_sec: dict[str, float]
    max_file_size_mb: float = 500.0
    audio: AudioProfileSpec
    safe_zones_ratio: SafeZonesRatio


class AudioCueModel(BaseModel):
    id: str
    asset: str | None = None
    assets: list[str] | None = None
    beat: str | None = None
    offset_s: float = 0.0
    time_s: float | None = None
    anchor: Literal["intro", "vo", "outro"] = "vo"
    x: float | None = None
    gain_db: float = 0.0
    bgm_drop_before_ms: int | None = None
    bgm_drop_db: float | None = None
    group: str | None = None
    extensions: dict[str, Any] | None = Field(default=None, description="Extension seam: provider/pack data, ignored by the mixer")


class DuckingSpec(BaseModel):
    """Sidechain that lowers music and ambience under the voice (bus 4 + 5). Missing keys keep the mixer defaults."""

    threshold: float | None = Field(default=None, gt=0.0, le=1.0)
    ratio: float | None = Field(default=None, ge=1.0, le=20.0)
    attack_ms: float | None = Field(default=None, gt=0.0)
    release_ms: float | None = Field(default=None, gt=0.0)


class AudioCueSheetModel(BaseModel):
    schemaVersion: str | None = None
    episode: str
    title: str
    total_duration_s: Union[float, Literal["auto"]]
    intro_outro: Literal["series", "none"] = "series"
    ducking: DuckingSpec | None = None
    bus1_vo: dict
    bus2_hero_sfx: list[AudioCueModel] = Field(default_factory=list)
    bus3_ui_sfx: list[AudioCueModel] = Field(default_factory=list)
    bus4_ambience: list[dict] = Field(default_factory=list)
    bus5_bgm: list[dict] = Field(default_factory=list)
    extensions: dict[str, Any] | None = None



# ---------------------------------------------------------------------------
# Project / QA-rule / studio config models (P1). Paths are project-relative.
# ---------------------------------------------------------------------------


class ProjectPathsSpec(BaseModel):
    src: str = "src"
    episodes: str = "episodes"
    dist: str = "dist_final"
    public: str = "assets/public"
    audio_library: str = "assets/audio/library"
    audio_meta: str = "assets/audio"
    sources_images: str = "assets/sources.json"
    sources_audio: str = "assets/audio/sources_audio.json"
    entities: str = "data/entities.json"
    facts_lock: str = "data/facts_lock.json"
    qa_rules: str = "data/qa_rules.json"
    audit: str = "audit"


class WatermarkSpec(BaseModel):
    """Channel mark over the whole video. Every key is optional: default -> channel -> episode (core/watermark/schema.ts)."""

    enabled: bool | None = None
    kind: Literal["text", "image"] | None = None
    text: str | None = Field(default=None, max_length=60)
    image: str | None = Field(default=None, pattern=r"^(brand/[A-Za-z0-9_-]+\.(png|jpg|webp))?$", description="Logo under the project public dir")
    x: float | None = Field(default=None, ge=0, le=1, description="Centre, ratio of the frame width")
    y: float | None = Field(default=None, ge=0, le=1, description="Centre, ratio of the frame height")
    scale: float | None = Field(default=None, ge=0.5, le=4)
    opacity: float | None = Field(default=None, ge=0.1, le=1)
    color: str | None = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")


class EpisodeOverride(BaseModel):
    """Per-episode exception, e.g. a long cut living inside a micro series."""

    cue_sheet: str | None = Field(default=None, description="cue sheet filename in the episode folder")
    qa_profile: str | None = Field(default=None, description="QA profile id/alias used for audio/video QA")
    tts_voice: str | None = Field(default=None, description="Optional TTS voice override for this episode")
    show_subtitles: bool | None = Field(default=None, description="Optional subtitle toggle override for this episode")
    audio_enabled: bool | None = Field(default=None, description="Optional audio track toggle override for this episode")
    subtitle: dict | None = Field(default=None, description="Optional subtitle style override for this episode")
    watermark: WatermarkSpec | None = Field(default=None, description="Optional watermark override for this episode; {\"enabled\": false} hides it")
    note: str | None = None


class ProjectConfig(BaseModel):
    """projects/<slug>/project.config.json"""

    schema_version: str = "1.0"
    id: str = Field(pattern=r"^[a-z0-9_-]+$")
    title: str
    series_title: str | None = None
    channel_title: str | None = None
    language: str = "vi"
    category: str | None = Field(default=None, description="Category id from config/categories.json")
    video_type: str | None = Field(default=None, description="Video generator archetype (e.g. comic-2d, cartoon-3d, data-charts)")
    status: Literal["active", "draft", "archived", "template"] = "active"
    tags: list[str] = Field(default_factory=list)
    theme: str
    packs: list[str]
    default_profile: str
    profiles: list[str]
    font_subsets: list[str] = Field(default_factory=lambda: ["vietnamese", "latin"])
    intro_sec: float = Field(ge=0.0, default=0.0)
    outro_sec: float = Field(ge=0.0, default=0.0)
    end_fade_sec: float = Field(ge=0.0, default=0.0, description="Picture fade-out at the end of every video; 0 = none")
    episode_ids: list[str]
    # episode data folder name -> composition/public short name (e.g. long slug -> "bonus")
    episode_aliases: dict[str, str] = Field(default_factory=dict)
    tts_voice: str | None = None
    watermark: WatermarkSpec | None = Field(default=None, description="Channel watermark, applied to every episode")
    # episode data folder name -> exceptions (cue sheet name, QA profile)
    episode_overrides: dict[str, EpisodeOverride] = Field(default_factory=dict)
    paths: ProjectPathsSpec = Field(default_factory=ProjectPathsSpec)
    # Extension seams (optional, ignored by the current pipeline): capabilities the project needs, namespaced data.
    requires: list[str] = Field(default_factory=list)
    extensions: dict[str, Any] = Field(default_factory=dict)


class VideoCategorySpec(BaseModel):
    """One category entry in config/categories.json (supports recursive tree via parent_id)."""

    id: str = Field(pattern=r"^[a-z0-9_-]+$")
    parent_id: str | None = Field(default=None, pattern=r"^[a-z0-9_-]+$")
    label: str
    description: str = ""
    color: str = "#64748b"
    icon: str = "folder"
    default_profile: str = "tiktok_9x16"
    default_theme: str = "editorial-light"
    default_packs: list[str] = Field(default_factory=list)
    default_tts_voice: str | None = None
    default_subtitle: dict | None = None
    order: int = 0
    blueprintPath: str | None = Field(default=None, pattern=r"^blueprints/[a-z0-9_-]+$", description="Default blueprint for channels of this category")


class CategoriesFile(BaseModel):
    schema_version: str = "1.0"
    categories: list[VideoCategorySpec] = Field(default_factory=list)


class QaRuleSet(BaseModel):
    """projects/<slug>/data/qa_rules.json — domain rules as DATA (core QA stays generic)."""

    schema_version: str = "1.0"
    span_min_height_ratio: float = Field(gt=0.0, le=1.0, default=0.28)
    max_empty_ratio: float = Field(gt=0.0, le=1.0, default=0.15)
    caption_safe_zone_ratio: float = Field(ge=0.0, le=0.5, default=0.10)
    caption_box_ratio: list[float] | None = None
    card_peek_tuck_ratio: float = Field(ge=0.0, le=0.2, default=0.025)
    boundary_tol_ratio: float = Field(ge=0.0, le=0.1, default=0.012)
    allowed_license_regex: str = "(public domain|pd|cc0|cc[- ]by|series original)"
    plain_citation_hint_regex: str | None = None
    excluded_landmark_rules: list[dict] = Field(default_factory=list)
    era_rules_path: str | None = None
    background_rgb: list[int] = Field(default_factory=lambda: [255, 255, 255])
    layer_aliases: dict[str, str] = Field(default_factory=dict)
    water_fallback_to_horizon: bool = False


class StudioConfig(BaseModel):
    schema_version: str
    studio_name: str
    render_engine: Literal["remotion"]
    engine_root: str
    default_project: str
    default_fps: int
    default_concurrency: int
    font_fallbacks: dict[str, str]
    paths: dict[str, str]


class QaProfilesFile(BaseModel):
    schema_version: str
    default_profile: str
    aliases: dict[str, str]
    profiles: dict[str, PlatformProfileSpec]


# --- Channel layer (blueprints/ + knowledge/ + channel manifest). Generic: no channel or region names here.

PartMode = Literal["link", "extend", "fork"]
CHANNEL_PART_NAMES = ("coreSkills", "categorySkills", "visualTheme", "packs", "voice", "audioPalette", "qaRules")
_SLUG = r"^[a-z0-9_-]+$"


class ChannelPartSpec(BaseModel):
    """One clonable part of a channel: where its payload comes from and how it is bound."""

    model_config = ConfigDict(extra="forbid")
    mode: PartMode = "link"
    source: str = Field(pattern=r"^(blueprint|channel):[a-z0-9_-]+$", description="blueprint:<id> or channel:<id>")
    override: str | None = Field(default=None, description="extend: override JSON, relative to the channel root")
    fork: str | None = Field(default=None, description="fork: forked payload JSON, relative to the channel root")
    note: str | None = None


class KnowledgeMount(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str = Field(pattern=_SLUG)
    access: Literal["ro", "rw"] = "ro"
    mode: Literal["link", "fork"] = "link"
    path: str = Field(description="knowledge/<id> (shared) or projects/<this-channel>/knowledge/<id> (private)")


class ChannelParts(BaseModel):
    model_config = ConfigDict(extra="forbid")
    coreSkills: ChannelPartSpec
    categorySkills: ChannelPartSpec
    visualTheme: ChannelPartSpec
    packs: ChannelPartSpec
    voice: ChannelPartSpec
    audioPalette: ChannelPartSpec
    qaRules: ChannelPartSpec
    knowledge: list[KnowledgeMount] = Field(default_factory=list)


class ChannelManifest(BaseModel):
    """projects/<id>/channel.manifest.json (or channels/_archived/<id>/channel.manifest.json)."""

    model_config = ConfigDict(extra="forbid")
    schemaVersion: str = "1.0"
    channelId: str = Field(pattern=_SLUG)
    title: str | None = None
    status: Literal["active", "draft", "archived", "template"] = "active"
    category: str = Field(pattern=_SLUG)
    extendsBlueprint: str = Field(pattern=_SLUG)
    defaultProfile: str
    contentRoot: str
    projectRoot: str | None = Field(default=None, description="projects/<id>; null for archived channels")
    clonedFrom: str | None = None
    archivedFrom: str | None = None
    parts: ChannelParts


class LockedFile(BaseModel):
    model_config = ConfigDict(extra="forbid")
    path: str
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")


class OriginLockPart(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: PartMode
    source: str
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$", description="canonical JSON hash of the source payload at last sync")
    files: dict[str, str] = Field(default_factory=dict, description="referenced file -> sha256")
    override: LockedFile | None = None
    fork: LockedFile | None = None


class OriginLockKnowledge(BaseModel):
    model_config = ConfigDict(extra="forbid")
    access: Literal["ro", "rw"]
    mode: Literal["link", "fork"]
    path: str
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$", description="tree hash of every file in the mount")
    fileCount: int = Field(ge=0)
    files: dict[str, str] = Field(default_factory=dict, description="file (relative to mount) -> sha256")


class OriginLock(BaseModel):
    """projects/<id>/origin.lock.json — provenance of clone/link parts. Independent of skills-lock.json."""

    model_config = ConfigDict(extra="forbid")
    lockVersion: Literal[1] = 1
    channelId: str = Field(pattern=_SLUG)
    note: str | None = None
    parts: dict[str, OriginLockPart] = Field(default_factory=dict)
    knowledge: dict[str, OriginLockKnowledge] = Field(default_factory=dict)
    generated: dict[str, str] = Field(default_factory=dict, description="generated file -> sha256 (hand edits are detected)")

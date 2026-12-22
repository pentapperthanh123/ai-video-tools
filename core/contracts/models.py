"""Pydantic v2 models mirroring core/contracts/*.ts for Python CLI & QA validation."""

from __future__ import annotations

from typing import Literal, Union
from pydantic import BaseModel, Field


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


class AudioCueSheetModel(BaseModel):
    episode: str
    title: str
    total_duration_s: Union[float, Literal["auto"]]
    intro_outro: Literal["series", "none"] = "series"
    bus1_vo: dict
    bus2_hero_sfx: list[AudioCueModel] = Field(default_factory=list)
    bus3_ui_sfx: list[AudioCueModel] = Field(default_factory=list)
    bus4_ambience: list[dict] = Field(default_factory=list)
    bus5_bgm: list[dict] = Field(default_factory=list)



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


class EpisodeOverride(BaseModel):
    """Per-episode exception, e.g. a long cut living inside a micro series."""

    cue_sheet: str | None = Field(default=None, description="cue sheet filename in the episode folder")
    qa_profile: str | None = Field(default=None, description="QA profile id/alias used for audio/video QA")
    note: str | None = None


class ProjectConfig(BaseModel):
    """projects/<slug>/project.config.json"""

    schema_version: str = "1.0"
    id: str = Field(pattern=r"^[a-z0-9_-]+$")
    title: str
    series_title: str | None = None
    channel_title: str | None = None
    language: str = "vi"
    theme: str
    packs: list[str]
    default_profile: str
    profiles: list[str]
    font_subsets: list[str] = Field(default_factory=lambda: ["vietnamese", "latin"])
    intro_sec: float = Field(ge=0.0, default=0.0)
    outro_sec: float = Field(ge=0.0, default=0.0)
    episode_ids: list[str]
    # episode data folder name -> composition/public short name (e.g. long slug -> "bonus")
    episode_aliases: dict[str, str] = Field(default_factory=dict)
    tts_voice: str | None = None
    # episode data folder name -> exceptions (cue sheet name, QA profile)
    episode_overrides: dict[str, EpisodeOverride] = Field(default_factory=dict)
    paths: ProjectPathsSpec = Field(default_factory=ProjectPathsSpec)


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

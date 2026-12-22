"""Single path resolver for every Python tool (audio, QA, packaging, CLI).

Nothing in core/ knows a project by name: the project slug comes from --project or
config/studio.config.json ("default_project"); its layout from projects/<slug>/project.config.json.
All paths are pathlib.Path; all JSON is read as UTF-8.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

STUDIO_ROOT = Path(__file__).resolve().parents[1]
CONFIG_DIR = STUDIO_ROOT / "config"
ENGINE_ROOT = STUDIO_ROOT / "video"
AUDIT_ROOT = STUDIO_ROOT / "audit"

DEFAULT_PATHS = {
    "src": "src",
    "episodes": "episodes",
    "dist": "dist_final",
    "public": "assets/public",
    "audio_library": "assets/audio/library",
    "audio_meta": "assets/audio",
    "sources_images": "assets/sources.json",
    "sources_audio": "assets/audio/sources_audio.json",
    "entities": "data/entities.json",
    "facts_lock": "data/facts_lock.json",
    "qa_rules": "data/qa_rules.json",
    "audit": "audit",
}


def read_json(path: Path) -> Any:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def write_json(path: Path, data: Any) -> None:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


@lru_cache(maxsize=1)
def studio_config() -> dict:
    return read_json(CONFIG_DIR / "studio.config.json")


@lru_cache(maxsize=1)
def qa_profiles() -> dict:
    return read_json(CONFIG_DIR / "qa_profiles.json")


def profile(profile_id: str | None = None) -> dict:
    data = qa_profiles()
    key = data["aliases"].get(profile_id or "", profile_id) or data["default_profile"]
    if key not in data["profiles"]:
        raise SystemExit(f"Unknown profile '{profile_id}'. Known: {', '.join(data['profiles'])}")
    return {"id": key, **data["profiles"][key]}


def default_project() -> str:
    return studio_config()["default_project"]


def list_projects() -> list[str]:
    base = STUDIO_ROOT / studio_config()["paths"].get("projects", "projects")
    return sorted(p.parent.name for p in base.glob("*/project.config.json"))


@dataclass(frozen=True)
class Project:
    slug: str
    root: Path
    config: dict

    def path(self, key: str) -> Path:
        rel = self.config.get("paths", {}).get(key, DEFAULT_PATHS.get(key))
        if rel is None:
            raise KeyError(f"unknown project path key '{key}'")
        return self.root / rel

    # --- common locations -------------------------------------------------
    @property
    def episodes(self) -> Path:
        return self.path("episodes")

    @property
    def public(self) -> Path:
        return self.path("public")

    @property
    def audit(self) -> Path:
        return self.path("audit")

    @property
    def src(self) -> Path:
        return self.path("src")

    @property
    def dist(self) -> Path:
        return self.path("dist")

    @property
    def intro_sec(self) -> float:
        return float(self.config.get("intro_sec", 0.0))

    @property
    def outro_sec(self) -> float:
        return float(self.config.get("outro_sec", 0.0))

    @property
    def episode_ids(self) -> list[str]:
        return list(self.config.get("episode_ids", []))

    def short_name(self, episode_dir: str) -> str:
        """Episode data folder -> composition/public short name (aliases from project.config.json)."""
        return self.config.get("episode_aliases", {}).get(episode_dir, episode_dir)

    def episode_dir_name(self, short_or_dir: str) -> str:
        for d, short in self.config.get("episode_aliases", {}).items():
            if short == short_or_dir:
                return d
        return short_or_dir

    def episode_override(self, episode: str) -> dict:
        """Per-episode exceptions from project.config.json `episode_overrides` (e.g. a long cut in a micro series)."""
        return dict(self.config.get("episode_overrides", {}).get(self.episode_dir_name(episode), {}))

    def cue_sheet_name(self, episode: str) -> str:
        return self.episode_override(episode).get("cue_sheet", "audio_cue_sheet.json")

    def qa_profile_id(self, episode: str) -> str:
        """QA profile for an episode: its override, else the project default profile."""
        return self.episode_override(episode).get("qa_profile") or self.config.get("default_profile")

    def ep_dir(self, episode: str) -> Path:
        return self.episodes / self.episode_dir_name(episode)

    def src_episode_dir(self, episode: str) -> Path:
        return self.src / "episodes" / self.short_name(self.episode_dir_name(episode))

    def resolve_asset(self, rel: str) -> Path:
        """Cue-sheet / registry paths are project-relative; absolute paths pass through."""
        p = Path(rel)
        return p if p.is_absolute() else self.root / p

    def rel(self, path: Path) -> str:
        try:
            return Path(path).resolve().relative_to(self.root.resolve()).as_posix()
        except ValueError:
            return Path(path).resolve().relative_to(STUDIO_ROOT).as_posix()


def load_project(slug: str | None = None) -> Project:
    slug = slug or default_project()
    root = STUDIO_ROOT / studio_config()["paths"].get("projects", "projects") / slug
    cfg_path = root / "project.config.json"
    if not cfg_path.is_file():
        raise SystemExit(f"Project '{slug}' not found ({cfg_path}). Known: {', '.join(list_projects())}")
    return Project(slug=slug, root=root, config=read_json(cfg_path))


def add_project_arg(parser) -> None:
    parser.add_argument("--project", default=None, help="project slug under projects/ (default: config/studio.config.json default_project)")

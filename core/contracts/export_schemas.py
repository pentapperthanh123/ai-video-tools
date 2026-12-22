"""Export JSON Schema files from the Pydantic contracts and validate the repo's config files.

Usage: python -m core.contracts.export_schemas [--check]
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from core.analyzer import ref_models
from core.contracts import models as m

ROOT = Path(__file__).resolve().parents[2]
SCHEMA_DIR = Path(__file__).resolve().parent / "schema"

EXPORTS = {
    "project.config": m.ProjectConfig,
    "categories": m.CategoriesFile,
    "qa_rules": m.QaRuleSet,
    "studio.config": m.StudioConfig,
    "qa_profiles": m.QaProfilesFile,
    "entity": m.EntityRecord,
    "audio_cue_sheet": m.AudioCueSheetModel,
    "channel_manifest": m.ChannelManifest,
    "origin_lock": m.OriginLock,
}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="validate config files only, do not rewrite schemas")
    args = ap.parse_args()
    if not args.check:
        SCHEMA_DIR.mkdir(parents=True, exist_ok=True)
        for name, model in EXPORTS.items():
            (SCHEMA_DIR / f"{name}.schema.json").write_text(json.dumps(model.model_json_schema(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"wrote {len(EXPORTS)} schemas -> {SCHEMA_DIR.relative_to(ROOT).as_posix()}")
        print(f"wrote {ref_models.export_schema().relative_to(ROOT).as_posix()}")
    errors = 0
    if ref_models.main_check_stale():
        errors += 1
        print("  FAIL core/analyzer/schemas/ref_blueprint.schema.json lỗi thời: python -m core.analyzer.ref_models --export")
    checks = [(ROOT / "config" / "studio.config.json", m.StudioConfig), (ROOT / "config" / "qa_profiles.json", m.QaProfilesFile)]
    categories_path = ROOT / "config" / "categories.json"
    if categories_path.is_file():
        checks.append((categories_path, m.CategoriesFile))
    projects = ROOT / "projects"
    if projects.is_dir():
        for p in sorted(projects.glob("*/project.config.json")):
            checks.append((p, m.ProjectConfig))
        for p in sorted(projects.glob("*/data/qa_rules.json")):
            checks.append((p, m.QaRuleSet))
        for p in sorted(projects.glob("*/channel.manifest.json")):
            checks.append((p, m.ChannelManifest))
        for p in sorted(projects.glob("*/origin.lock.json")):
            checks.append((p, m.OriginLock))
    archived = ROOT / "channels" / "_archived"
    if archived.is_dir():
        for p in sorted(archived.glob("*/channel.manifest.json")):
            checks.append((p, m.ChannelManifest))
        for p in sorted(archived.glob("*/origin.lock.json")):
            checks.append((p, m.OriginLock))
    content = ROOT / "content"
    if content.is_dir():
        for pattern in ("*/02_research/*/ref_blueprint.json", "*/02_research/*/ref_blueprint.template.json"):
            for p in sorted(content.glob(pattern)):
                checks.append((p, ref_models.RefBlueprint))
    for path, model in checks:
        try:
            model.model_validate_json(path.read_text(encoding="utf-8"))
            print(f"  OK   {path.relative_to(ROOT).as_posix()}")
        except Exception as exc:  # pydantic.ValidationError
            errors += 1
            print(f"  FAIL {path.relative_to(ROOT).as_posix()}: {exc}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())

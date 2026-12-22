"""Derive episodes/<ep>/asset_plan.json from the episode CODE (no invented content).

Reads src/episodes/<short>/index.ts (registered stills, in render order) and each still's .tsx file, then
lists the visual assets that file actually renders:
  - drawn components imported from shared/heritage, legacy/*/art or the episode's own art.tsx
    -> kind "illustrated_reconstruction"
  - <Polaroid src="assets/..."> -> kind "archival_photo" (must be declared in assets/sources.json)
  - <Polaroid kind="illustrated_reconstruction" caption="..."> -> kind "illustrated_reconstruction"
  - <MascotAnchor|Mascot pose="..."> -> kind "mascot"
  - <Stamp ...> -> kind "stamp"
Output uses the micro schema of ep01–ep04 (scenes[].assets[].kind/src) plus "derived_from_code": true.
Existing plans are never overwritten unless --force.

  python projects/hue-history/scripts/derive_asset_plan.py [--eps ep05,ep06] [--force] [--dry-run]
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

PROJECT = Path(__file__).resolve().parents[1]
SRC = PROJECT / "src"
EPISODES = PROJECT / "episodes"

STILL_RE = re.compile(r'\bid:\s*"([^"]+)"[^}]*?component:\s*(\w+)', re.S)
IMPORT_RE = re.compile(r'import\s*\{([^}]*)\}\s*from\s*"([^"]+)"', re.S)
EXPORT_RE = re.compile(r"export\s+(?:const|function)\s+(\w+)")
POLAROID_RE = re.compile(r"<Polaroid\b([^>]*)>", re.S)
ATTR_RE = lambda name: re.compile(rf'\b{name}="([^"]*)"')  # noqa: E731
MASCOT_RE = re.compile(r"<(?:MascotAnchor|Mascot)\b[^>]*?\bpose=\"([a-z_]+)\"", re.S)
STAMP_RE = re.compile(r"<Stamp\b([^>]*)>", re.S)


def rel(p: Path) -> str:
    return p.relative_to(PROJECT).as_posix()


def heritage_exports() -> dict[str, str]:
    out: dict[str, str] = {}
    for f in sorted((SRC / "shared" / "heritage").glob("*.tsx")):
        for name in EXPORT_RE.findall(f.read_text(encoding="utf-8")):
            out[name] = rel(f)
    return out


def resolve_module(from_file: Path, spec: str) -> Path | None:
    if not spec.startswith("."):
        return None
    base = (from_file.parent / spec).resolve()
    for cand in (base.with_suffix(".tsx"), base.with_suffix(".ts"), base / "index.ts", base / "index.tsx"):
        if cand.is_file():
            return cand
    return None


def drawn_components(file: Path, text: str, heritage: dict[str, str]) -> list[dict]:
    used = set(re.findall(r"<([A-Z]\w*)", text))
    assets: list[dict] = []
    for names, spec in IMPORT_RE.findall(text):
        mod = resolve_module(file, spec)
        for raw in names.split(","):
            name = raw.strip().split(" as ")[-1].strip()
            if not name or name not in used:
                continue
            if name in heritage:
                assets.append({"kind": "illustrated_reconstruction", "src": f"{heritage[name]}#{name}"})
            elif mod is not None and mod.name in ("art.tsx", "art.ts"):
                assets.append({"kind": "illustrated_reconstruction", "src": f"{rel(mod)}#{name}"})
    return assets


def scene_assets(file: Path, heritage: dict[str, str], sources: set[str]) -> tuple[list[dict], list[str]]:
    text = file.read_text(encoding="utf-8")
    assets = drawn_components(file, text, heritage)
    problems: list[str] = []
    for attrs in POLAROID_RE.findall(text):
        src = ATTR_RE("src").search(attrs)
        cap = ATTR_RE("caption").search(attrs)
        if src:
            path = src.group(1)
            assets.append({"kind": "archival_photo", "src": path, "caption": cap.group(1) if cap else None})
            if path not in sources:
                problems.append(f"{rel(file)}: {path} not declared in assets/sources.json")
        else:
            kind = ATTR_RE("kind").search(attrs)
            assets.append({"kind": kind.group(1) if kind else "illustrated_reconstruction", "src": "Polaroid", "caption": cap.group(1) if cap else None})
    for pose in MASCOT_RE.findall(text):
        assets.append({"kind": "mascot", "pose": pose})
    for attrs in STAMP_RE.findall(text):
        t = ATTR_RE("text").search(attrs)
        assets.append({"kind": "stamp", **({"text": t.group(1)} if t else {})})
    # de-duplicate while keeping order
    seen, uniq = set(), []
    for a in assets:
        k = json.dumps(a, sort_keys=True, ensure_ascii=False)
        if k not in seen:
            seen.add(k)
            uniq.append(a)
    return uniq, problems


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--eps", default=None, help="comma list (default: every episode_ids entry without asset_plan.json)")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    cfg = json.loads((PROJECT / "project.config.json").read_text(encoding="utf-8"))
    aliases = cfg.get("episode_aliases", {})
    sources_doc = json.loads((PROJECT / "assets" / "sources.json").read_text(encoding="utf-8"))
    items = sources_doc if isinstance(sources_doc, list) else sources_doc.get("assets", sources_doc.get("items", []))
    sources = {str(x.get("local_path", "")).replace("\\", "/").split("public/")[-1] for x in items if isinstance(x, dict)}
    heritage = heritage_exports()
    eps = a.eps.split(",") if a.eps else cfg["episode_ids"]
    rc = 0
    for ep in eps:
        short = aliases.get(ep, ep)
        out = EPISODES / ep / "asset_plan.json"
        existing = sorted((EPISODES / ep).glob("asset_plan*.json"))
        if existing and not a.force:
            print(f"skip {ep}: {', '.join(x.name for x in existing)} exists")
            continue
        idx = SRC / "episodes" / short / "index.ts"
        if not idx.is_file():
            print(f"skip {ep}: no {rel(idx)}")
            continue
        itext = idx.read_text(encoding="utf-8")
        imports = {}
        for names, spec in IMPORT_RE.findall(itext):
            mod = resolve_module(idx, spec)
            for raw in names.split(","):
                n = raw.strip()
                if n and mod:
                    imports[n] = mod
        title = re.search(r'title:\s*"([^"]+)"', itext)
        scenes, n_scene, problems = [], 0, []
        for sid, comp in STILL_RE.findall(itext):
            file = imports.get(comp)
            if file is None:
                problems.append(f"{sid}: component {comp} not resolved")
                continue
            # Same naming as video/scripts/render-stills.mjs: "<ep>-cover" -> cover.png, "<ep>-sNN-..." -> scene_NN.png
            sn = re.match(r"^[A-Za-z0-9_]+?-s(\d+)", sid)
            if sid.endswith("-cover"):
                png = "scenes/cover.png"
            elif sn:
                png = f"scenes/scene_{sn.group(1)}.png"
            else:
                n_scene += 1
                png = f"scenes/{sid.split('-', 1)[-1]}.png"
            assets, probs = scene_assets(file, heritage, sources)
            problems += probs
            if not (EPISODES / ep / png).is_file():
                problems.append(f"{sid}: rendered file {png} missing")
            scenes.append({"id": sid, "file": png, "code": rel(file), "assets": assets})
        plan = {
            "episode": ep,
            "title": title.group(1) if title else None,
            "derived_from_code": True,
            "source_policy": "Sinh tự động từ code (derive_asset_plan.py): liệt kê đúng thành phần hình mà scene render; "
            "không thêm mô tả lớp hay dữ kiện ngoài code. Ảnh tư liệu (archival_photo) phải có trong assets/sources.json.",
            "scenes": scenes,
        }
        for p in problems:
            print(f"  PROBLEM {ep}: {p}")
        rc |= 1 if problems else 0
        print(f"{'(dry) ' if a.dry_run else ''}{ep}: {len(scenes)} scenes, {sum(len(s['assets']) for s in scenes)} assets -> {rel(out)}")
        if not a.dry_run:
            out.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return rc


if __name__ == "__main__":
    raise SystemExit(main())

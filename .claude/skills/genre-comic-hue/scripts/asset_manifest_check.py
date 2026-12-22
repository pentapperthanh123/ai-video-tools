#!/usr/bin/env python3
"""Cross-check image assets: sources.json <-> code (Polaroid/Img src) <-> asset_plan.json.

Checks
  sources   every asset in sources.json: file exists, licence allowed, author/attribution present
  code      every "assets/....(jpg|png|webp)" used in projects/<slug>/src is declared in sources.json;
            every <Polaroid src=...> carries a credit=...
  plans     every episode asset_plan.json: ids match registered stills, 2-4 elements (long plans) or >=1 subject (micro plans),
            valid source/confidence, B_archival elements point at declared files
  usage     used_in_scene in sources.json matches what the code actually uses
            (--write-used-in rewrites the field from code)

Exit code 1 when any FAIL is found.

Usage (from repo root):
  python -I .agents/skills/genre-comic-hue/scripts/asset_manifest_check.py \
      [--write-used-in] [--out audit/asset_manifest_report.json]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ALLOWED = re.compile(r"^(public domain|pd|cc0|cc[- ]by(-sa)?( \d\.\d)?)", re.I)
ASSET_RE = re.compile(r"""["'](assets/[^"']+\.(?:jpe?g|png|webp))["']""", re.I)
POLAROID_RE = re.compile(r"<Polaroid\b(.*?)/?>", re.S)
SOURCES = {"A_vector", "B_archival", "C_ai"}
CONFIDENCE = {"archival_photo", "illustrated_reconstruction"}


def norm(lp: str) -> str:
    """Served path under public/ (sources.json may store '<project>/assets/public/assets/…' or legacy 'video/public/assets/…')."""
    lp = (lp or "").replace("\\", "/")
    for pre in ("projects/hue-history/assets/public/", "assets/public/", "video/public/", "public/"):
        if lp.startswith(pre):
            return lp[len(pre):]
    return lp


# Micro-episode plans (ep01+) list scenes[].assets[] with a `kind`; map them onto the long-form element schema.
MICRO_KIND = {
    "archival_photo": ("B_archival", "archival_photo"),
    "ai_image": ("C_ai", "illustrated_reconstruction"),
}


def micro_element(asset: dict) -> dict:
    kind = asset.get("kind", "")
    source, confidence = MICRO_KIND.get(kind, ("A_vector", "illustrated_reconstruction"))
    name = asset.get("src") or asset.get("pose") or asset.get("text") or kind
    return {"name": f"{kind}:{name}", "source": source, "confidence": confidence, "file_or_component": asset.get("src", "")}


def strip_comments(text: str) -> str:
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"(^|\s)//[^\n]*", r"\1", text)


def load_json(p: Path):
    return json.loads(p.read_text(encoding="utf-8"))


def registered_stills(ep_dir: Path) -> dict[str, str]:
    """Return {still_id: scene_file_stem} parsed from episodes/epXX/index.ts."""
    idx = ep_dir / "index.ts"
    if not idx.is_file():
        return {}
    text = idx.read_text(encoding="utf-8")
    imports = dict(re.findall(r'import\s*\{\s*(\w+)\s*\}\s*from\s*"\./([\w/]+)"', text))
    out: dict[str, str] = {}
    for sid, comp in re.findall(r'id:\s*"([^"]+)"[^}]*?component:\s*(\w+)', text, re.S):
        out[sid] = imports.get(comp, "")
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=Path.cwd())
    ap.add_argument("--sources", type=Path, default=Path("projects/hue-history/assets/sources.json"))
    ap.add_argument("--src", type=Path, default=Path("projects/hue-history/src"))
    ap.add_argument("--public", type=Path, default=Path("projects/hue-history/assets/public"))
    ap.add_argument("--entities", type=Path, default=Path("projects/hue-history/data/entities.json"),
                    help="CitationBadge entities: archival_portrait avatar_path counts as usage")
    ap.add_argument("--project-config", type=Path, default=Path("projects/hue-history/project.config.json"),
                    help="for episode_aliases (code folder short name -> episode data folder)")
    ap.add_argument("--episodes", type=Path, default=Path("projects/hue-history/episodes"),
                    help="episode data root holding <ep>/asset_plan.json (fallback when not next to the code)")
    ap.add_argument("--out", type=Path, default=Path("audit/asset_manifest_report.json"))
    ap.add_argument("--write-used-in", action="store_true", help="Rewrite used_in_scene from code usage")
    a = ap.parse_args()

    root = a.root.resolve()
    sources_p, src_dir, public_dir = root / a.sources, root / a.src, root / a.public
    episodes_dir = root / a.episodes
    pcfg = root / a.project_config
    aliases = json.loads(pcfg.read_text(encoding="utf-8")).get("episode_aliases", {}) if pcfg.is_file() else {}
    data_dir_of = {short: d for d, short in aliases.items()}  # src short name -> episodes/<dir>
    findings: list[dict] = []

    def add(level: str, area: str, msg: str) -> None:
        findings.append({"level": level, "area": area, "msg": msg})

    data = load_json(sources_p) if sources_p.is_file() else {"assets": []}
    assets = data.get("assets", [])
    by_path = {norm(x.get("local_path", "")): x for x in assets}

    # --- sources ---
    for x in assets:
        aid = x.get("id", "?")
        lp = norm(x.get("local_path", ""))
        if not lp or not (public_dir / lp).is_file():
            add("FAIL", "sources", f"{aid}: file missing ({lp})")
        if x.get("kind") == "archival_photo":
            if not ALLOWED.match(str(x.get("license", ""))):
                add("FAIL", "sources", f"{aid}: licence not allowed ({x.get('license')})")
            for k in ("author", "attribution_text", "url"):
                if not x.get(k):
                    add("FAIL", "sources", f"{aid}: missing {k}")
            if not x.get("year"):
                add("WARN", "sources", f"{aid}: missing year")
            w, h = x.get("width") or 0, x.get("height") or 0
            if w and h and min(w, h) < 800:
                add("WARN", "sources", f"{aid}: short edge {min(w, h)} px < 800 (small polaroid only)")

    # --- code usage ---
    ep_root = src_dir / "episodes"
    ep_dirs = sorted(p for p in ep_root.iterdir() if p.is_dir() and not p.name.startswith("_") and (p / "index.ts").is_file())
    file_to_still: dict[Path, list[str]] = {}
    for ep_dir in ep_dirs:
        for sid, stem in registered_stills(ep_dir).items():
            if stem:
                file_to_still.setdefault((ep_dir / f"{stem}.tsx").resolve(), []).append(sid)

    ent_p = root / a.entities
    ent_doc = json.loads(ent_p.read_text(encoding="utf-8")) if ent_p.is_file() else {}
    ent_items = ent_doc.get("entities", ent_doc) if isinstance(ent_doc, dict) else ent_doc
    ent_items = list(ent_items.values()) if isinstance(ent_items, dict) else list(ent_items)
    portrait_of = {e["id"]: norm(e.get("avatar_path", "")) for e in ent_items
                   if isinstance(e, dict) and e.get("avatar_type") == "archival_portrait" and e.get("avatar_path")}

    usage: dict[str, set[str]] = {}
    for f in sorted(src_dir.rglob("*.tsx")):
        text = strip_comments(f.read_text(encoding="utf-8"))
        rel = f.relative_to(root).as_posix()
        # Indirect use: <CitationBadge entityId="x"> renders entities[x].avatar_path for archival portraits.
        for eid in re.findall(r'<CitationBadge\b[^>]*?\bentityId="([\w-]+)"', text, re.S):
            if eid in portrait_of:
                for sid in file_to_still.get(f.resolve(), []):
                    usage.setdefault(portrait_of[eid], set()).add(sid)
        for m in ASSET_RE.finditer(text):
            path = m.group(1)
            if path not in by_path:
                add("FAIL", "code", f"{rel}: uses undeclared asset {path}")
            if not (public_dir / path).is_file():
                add("FAIL", "code", f"{rel}: asset file not found {path}")
            # Only registered stills count as usage (legacy/unregistered files are never rendered).
            for sid in file_to_still.get(f.resolve(), []):
                usage.setdefault(path, set()).add(sid)
        for m in POLAROID_RE.finditer(text):
            attrs = m.group(1)
            if re.search(r"\bsrc=", attrs) and not re.search(r"\bcredit=", attrs):
                add("FAIL", "code", f"{rel}: <Polaroid src=…> without credit")

    for path, x in by_path.items():
        used = sorted(usage.get(path, set()))
        declared = sorted(x.get("used_in_scene") or [])
        if not used:
            add("WARN", "usage", f"{x.get('id')}: declared but not used in code")
        elif used != declared:
            add("WARN", "usage", f"{x.get('id')}: used_in_scene {declared} != code {used}")
        if a.write_used_in:
            x["used_in_scene"] = used

    # --- plans ---
    for ep_dir in ep_dirs:
        ep = ep_dir.name
        stills = registered_stills(ep_dir)
        plan_p = ep_dir / "asset_plan.json"
        if not plan_p.is_file():
            plan_p = episodes_dir / data_dir_of.get(ep, ep) / "asset_plan.json"
        if not plan_p.is_file():
            add("FAIL" if stills else "WARN", "plans", f"{ep}: asset_plan.json missing")
            continue
        try:
            plan = load_json(plan_p)
        except json.JSONDecodeError as exc:
            add("FAIL", "plans", f"{ep}: invalid JSON ({exc})")
            continue
        items = plan if isinstance(plan, list) else plan.get("scenes", [])
        ids = {it.get("id") for it in items}
        for sid in stills:
            if sid not in ids:
                add("FAIL", "plans", f"{ep}: still {sid} has no plan entry")
        for it in items:
            sid = it.get("id")
            if sid not in stills:
                add("WARN", "plans", f"{ep}: plan entry {sid} is not a registered still")
            if "elements" in it:  # long-form plan: 2-4 composed elements per scene
                els = it.get("elements", [])
                if not 2 <= len(els) <= 4:
                    add("WARN", "plans", f"{sid}: {len(els)} elements (expected 2-4)")
            else:  # micro plan: needs a drawn/photo subject (L3); mascot/stamp are L5 overlays
                els = [micro_element(x) for x in it.get("assets", []) if x.get("kind") not in ("mascot", "stamp")]
                if not els:
                    add("WARN", "plans", f"{sid}: no subject asset (only overlays)")
            for el in els:
                if el.get("source") not in SOURCES:
                    add("FAIL", "plans", f"{sid}: element '{el.get('name')}' bad source {el.get('source')}")
                if el.get("confidence") not in CONFIDENCE:
                    add("FAIL", "plans", f"{sid}: element '{el.get('name')}' bad confidence {el.get('confidence')}")
                if el.get("source") == "B_archival":
                    ref = str(el.get("file_or_component", ""))
                    m = ASSET_RE.search(f'"{ref}"') or re.search(r"(assets/\S+\.(?:jpe?g|png|webp))", ref)
                    if not m or m.group(1) not in by_path:
                        add("FAIL", "plans", f"{sid}: archival element '{el.get('name')}' not in sources.json ({ref})")
                    if el.get("confidence") != "archival_photo":
                        add("WARN", "plans", f"{sid}: archival element '{el.get('name')}' should be archival_photo")
                elif el.get("confidence") == "archival_photo":
                    add("FAIL", "plans", f"{sid}: '{el.get('name')}' labelled archival_photo but source is {el.get('source')}")

    if a.write_used_in:
        sources_p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    n_fail = sum(f["level"] == "FAIL" for f in findings)
    n_warn = sum(f["level"] == "WARN" for f in findings)
    report = {"assets": len(assets), "fail": n_fail, "warn": n_warn, "findings": findings,
              "usage": {k: sorted(v) for k, v in usage.items()}}
    out = root / a.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for f in findings:
        print(f"{f['level']:4} [{f['area']}] {f['msg']}")
    print(f"\n{len(assets)} assets · {n_fail} FAIL · {n_warn} WARN → {out.as_posix()}")
    return 1 if n_fail else 0


if __name__ == "__main__":
    sys.exit(main())

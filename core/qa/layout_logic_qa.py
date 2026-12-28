"""Generic ratio-based spatial, physics, UI & citation QA engine (core/qa).

No project names, landmark names or magic pixel sizes live here. Every invariant is a ratio of the
rendered panel/canvas; thresholds, layer aliases, license/citation patterns and landmark exclusion rules
come from the project's data/qa_rules.json; platform safe zones from config/qa_profiles.json.
Checks: span_support · gravity_surface · ui_overlap (Shapely STRtree) · cloud_ui_collision (STRtree) ·
citation_identity · safe_zone · empty_ratio · text_overflow · excluded_landmark.

Usage:
  python scripts/studio.py qa-layout --project <slug> --ep ep01 [--profile tiktok_9x16]
  python core/qa/layout_logic_qa.py --project <slug> --ep ep01 --run-dom
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import numpy as np
from PIL import Image
from shapely.geometry import box as shp_box
from shapely.strtree import STRtree

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.contracts.models import QaRuleSet  # noqa: E402
from core.paths import ENGINE_ROOT, add_project_arg, load_project, profile as qa_profile  # noqa: E402

VALID_ANCHOR_MODES = {"ground", "bottom_bust", "card_peek"}
OCCUPYING_LAYERS = {"span_connector", "actor", "ui_card", "ui_pill", "cloud", "horizon"}

# Bound per project in main() from data/qa_rules.json (defaults = QaRuleSet defaults).
SPAN_MIN_HEIGHT_RATIO = 0.28
CAPTION_SAFE_ZONE_RATIO = 0.10
CAPTION_BOX_RATIO: list[float] | None = None
MAX_EMPTY_RATIO = 0.15
CARD_PEEK_TUCK_RATIO = 0.025
BOUNDARY_TOL_RATIO = 0.012
ALLOWED_LICENSES_RE = re.compile(r"(public domain|pd|cc0|cc[- ]by)", re.I)
PLAIN_CITATION_HINT_RE: re.Pattern | None = None
BACKGROUND_RGB = (245, 239, 230)
LAYER_ALIASES: dict[str, str] = {}
EXCLUDED_LANDMARK_RULES: list[dict] = []
WATER_FALLBACK_TO_HORIZON = False
SAFE_ZONES: dict[str, list[float]] = {}
PROJ = None


def bind_rules(project, profile_id: str | None) -> dict:
    global SPAN_MIN_HEIGHT_RATIO, CAPTION_SAFE_ZONE_RATIO, CAPTION_BOX_RATIO, MAX_EMPTY_RATIO, CARD_PEEK_TUCK_RATIO, BOUNDARY_TOL_RATIO
    global ALLOWED_LICENSES_RE, PLAIN_CITATION_HINT_RE, BACKGROUND_RGB, LAYER_ALIASES, EXCLUDED_LANDMARK_RULES, SAFE_ZONES, PROJ, WATER_FALLBACK_TO_HORIZON
    PROJ = project
    path = project.path("qa_rules")
    raw = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    rules = QaRuleSet.model_validate(raw)
    SPAN_MIN_HEIGHT_RATIO = rules.span_min_height_ratio
    CAPTION_SAFE_ZONE_RATIO = rules.caption_safe_zone_ratio
    CAPTION_BOX_RATIO = list(rules.caption_box_ratio) if rules.caption_box_ratio and len(rules.caption_box_ratio) == 4 else None
    MAX_EMPTY_RATIO = rules.max_empty_ratio
    CARD_PEEK_TUCK_RATIO = rules.card_peek_tuck_ratio
    BOUNDARY_TOL_RATIO = rules.boundary_tol_ratio
    ALLOWED_LICENSES_RE = re.compile(rules.allowed_license_regex, re.I)
    PLAIN_CITATION_HINT_RE = re.compile(rules.plain_citation_hint_regex, re.U) if rules.plain_citation_hint_regex else None
    BACKGROUND_RGB = tuple(raw.get("background_rgb", BACKGROUND_RGB))
    LAYER_ALIASES = dict(raw.get("layer_aliases", {}))
    EXCLUDED_LANDMARK_RULES = list(rules.excluded_landmark_rules)
    # projects whose stage is "river below the horizon" treat the horizon as the water line when none is declared
    WATER_FALLBACK_TO_HORIZON = bool(raw.get("water_fallback_to_horizon", False))
    prof = qa_profile(profile_id or project.config.get("default_profile"))
    SAFE_ZONES = prof["safe_zones_ratio"]
    return {"rules_file": project.rel(path) if path.is_file() else None, "profile": prof["id"]}


def normalize_layers(elements: list[dict[str, Any]]) -> list[dict[str, Any]]:
    for e in elements:
        lt = e.get("layer_type")
        if lt in LAYER_ALIASES:
            e["layer_type"] = LAYER_ALIASES[lt]
    return elements


def load_entities(project) -> dict[str, dict[str, Any]]:
    ent_path = project.path("entities")
    if not ent_path.is_file():
        return {}
    return json.loads(ent_path.read_text(encoding="utf-8")).get("entities", {})


def load_sources(project) -> dict[str, dict[str, Any]]:
    src_path = project.path("sources_images")
    if not src_path.is_file():
        return {}
    assets = json.loads(src_path.read_text(encoding="utf-8")).get("assets", [])
    prefix = project.rel(project.public) + "/"
    return {a.get("local_path", "").replace(prefix, ""): a for a in assets}


def boxes_tree(items: list[dict[str, Any]]) -> tuple[STRtree | None, list]:
    geoms = [shp_box(i["bbox"]["x"], i["bbox"]["y"], i["bbox"]["x"] + i["bbox"]["w"], i["bbox"]["y"] + i["bbox"]["h"]) for i in items]
    return (STRtree(geoms) if geoms else None), geoms


def tree_candidates(tree: STRtree | None, b: dict[str, Any]) -> list[int]:
    if tree is None:
        return []
    q = shp_box(b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"])
    return sorted(int(i) for i in tree.query(q, predicate="intersects"))


def rect_intersection(a: dict[str, Any], b: dict[str, Any], pad: int = 0) -> int:
    ax0, ay0 = a["x"] + pad, a["y"] + pad
    ax1, ay1 = a["x"] + a["w"] - pad, a["y"] + a["h"] - pad
    bx0, by0 = b["x"] + pad, b["y"] + pad
    bx1, by1 = b["x"] + b["w"] - pad, b["y"] + b["h"] - pad
    iw = max(0, min(ax1, bx1) - max(ax0, bx0))
    ih = max(0, min(ay1, by1) - max(ay0, by0))
    return int(iw * ih)


def resolve_png_for_still(still_id: str, png_dir: Path) -> Path | None:
    m = re.match(r"^[A-Za-z0-9_]+?-(.+)$", still_id)  # "<episode short>-<scene>" (same rule as render-stills.mjs)
    if not m:
        return None
    rest = m.group(1)
    if rest == "cover":
        p = png_dir / "cover.png"
    else:
        sm = re.match(r"^s(\d\d)", rest)
        p = png_dir / (f"scene_{sm.group(1)}.png" if sm else f"{rest}.png")
    return p if p.is_file() else None


def measure_raster_metrics(
    png_path: Path,
    elements: list[dict[str, Any]],
    panel_box: dict[str, Any],
    canvas_expected: dict[str, Any],
) -> dict[str, Any]:
    img = Image.open(png_path).convert("RGB")
    w, h = img.size
    ew = int(canvas_expected.get("w", w))
    eh = int(canvas_expected.get("h", h))
    size_ok = (w, h) == (ew, eh)
    arr = np.asarray(img, dtype=np.uint8)

    px0 = max(0, int(panel_box.get("x", 0)))
    py0 = max(0, int(panel_box.get("y", 0)))
    pw = max(1, min(w - px0, int(panel_box.get("w", w))))
    ph = max(1, min(h - py0, int(panel_box.get("h", h))))
    panel = arr[py0 : py0 + ph, px0 : px0 + pw]

    occ = np.zeros((ph, pw), dtype=bool)
    for el in elements:
        lt = el.get("layer_type")
        b = el.get("bbox")
        if not b:
            continue
        x0 = max(0, int(b["x"]))
        y0 = max(0, int(b["y"]))
        x1 = min(pw, int(b["x"] + b["w"]))
        y1 = min(ph, int(b["y"] + b["h"]))
        if lt in OCCUPYING_LAYERS and x1 > x0 and y1 > y0:
            occ[y0:y1, x0:x1] = True

    tile = max(16, int(min(pw, ph) * 0.032))
    gh, gw = ph // tile, pw // tile
    crop = panel[: gh * tile, : gw * tile]
    gray = crop.mean(axis=2)
    tiles_gray = gray.reshape(gh, tile, gw, tile)
    tile_std = tiles_gray.std(axis=(1, 3))
    tile_min = tiles_gray.min(axis=(1, 3))
    occ_tiles = occ[: gh * tile, : gw * tile].reshape(gh, tile, gw, tile).any(axis=(1, 3))

    has_detail = (tile_std >= 9.0) | (tile_min <= 115)
    empty = ~(occ_tiles | has_detail)

    dead = np.zeros_like(empty)
    for r in range(gh):
        for c in range(gw):
            if not empty[r, c]:
                continue
            neighbors = empty[max(0, r - 1) : min(gh, r + 2), max(0, c - 1) : min(gw, c + 2)].sum()
            if neighbors >= 5:
                dead[r, c] = True

    dead_space_ratio = round(float(dead.sum() / max(1, gh * gw)), 4)

    paper = np.array(BACKGROUND_RGB, dtype=np.int16)
    diff = np.abs(arr.astype(np.int16) - paper).max(axis=2)
    row_bg = (diff <= 14).mean(axis=1)
    empty_rows = row_bg >= 0.985
    best = run = 0
    for y in range(int(h * 0.08), int(h * 0.92)):
        run = run + 1 if empty_rows[y] else 0
        best = max(best, run)
    dead_gap_pct = round(100.0 * best / max(1, h), 2)

    return {
        "size": [w, h],
        "size_ok": size_ok,
        "dead_space_ratio": dead_space_ratio,
        "dead_space_pct": round(dead_space_ratio * 100.0, 2),
        "dead_gap_pct": dead_gap_pct,
    }


def audit_scene(
    sc: dict[str, Any],
    png_dir: Path | None,
    entities: dict[str, dict[str, Any]],
    sources: dict[str, dict[str, Any]],
    canvas_default: dict[str, Any],
) -> dict[str, Any]:
    sid = sc["id"]
    canvas_size = sc.get("canvas_size") or canvas_default
    panel_box = sc.get("panel_box") or {"x": 0, "y": 0, "w": canvas_size["w"], "h": canvas_size["h"]}
    pw = float(panel_box["w"])
    ph = float(panel_box["h"])
    elements = normalize_layers(sc.get("elements", []))
    raw_bridges = sc.get("raw_bridges", [])
    violations: list[dict[str, Any]] = []

    caption_safe_y = ph * (1.0 - CAPTION_SAFE_ZONE_RATIO)
    bridge_min_h = ph * SPAN_MIN_HEIGHT_RATIO
    tol_x = pw * BOUNDARY_TOL_RATIO

    def fail(law: str, code: str, detail: str) -> None:
        violations.append({"severity": "CRITICAL", "law": law, "code": code, "detail": detail})

    def warn(law: str, code: str, detail: str) -> None:
        warnings.append({"severity": "WARN", "law": law, "code": code, "detail": detail})

    warnings: list[dict[str, Any]] = []

    # Untagged scene (3D episode): only its text boxes are known. Overlap, frame, caption and rail rules apply;
    # header, landmark, mascot and empty-space rules need layer tags or a still of that very frame.
    untagged = bool(sc.get("untagged"))
    if not untagged and not sc.get("has_header", False):
        fail("L5/L7", "missing_header", "Missing consistent top header container.")

    # 1) span_support (spanning structures must connect edge-to-edge proportionally)
    bridges = [e for e in elements if e.get("layer_type") == "span_connector"]
    bridge_width_ratio = None
    bridge_height_px = None
    horizon_y = None
    for b in bridges:
        sw = float(b.get("stage_width") or pw)
        la = b.get("left_abutment")
        ra = b.get("right_abutment_end")
        horizon_y = b.get("horizon_y") or horizon_y
        if la is None or ra is None or la > 0 or ra < sw:
            fail(
                "L1",
                "span_support_floating_end",
                f"Span '{b['id']}' fails edge support 0..{sw:.0f} (left={la}, right={ra}).",
            )
        bridge_width_ratio = round((min(ra or sw, sw) - max(la or 0, 0)) / sw, 3) if la is not None and ra is not None else 0.0
        bh = int(b.get("bbox", {}).get("h", 0))
        bridge_height_px = bh
        if bh < bridge_min_h:
            fail(
                "L1/L5",
                "span_height_ratio_low",
                f"Span height ratio {bh / ph:.2f} < minimum {SPAN_MIN_HEIGHT_RATIO:.2f} ({bh}px < {bridge_min_h:.0f}px).",
            )

    for rb in raw_bridges:
        la = rb.get("left_abutment")
        ra = rb.get("right_abutment_end")
        if la is not None and ra is not None and la > 0 and ra < 1200:
            if not any(v["code"] == "span_support_floating_end" for v in violations):
                fail("L1", "span_support_floating_end", f"Unwrapped bridge '{rb['id']}' lacks full-span shore connections.")

    if horizon_y is None:
        for e in elements:
            if e.get("horizon_y") is not None:
                horizon_y = e["horizon_y"]
                break
            if e.get("river_y") is not None:
                horizon_y = e["river_y"]
                break

    # 2) Metadata-driven geographical / temporal landmark conflict check (zero hardcoded ep names)
    for e in elements:
        if e.get("layer_type") == "horizon":
            lm = set(e.get("landmarks") or [])
            excl = set(e.get("excluded_landmarks") or [])
            bad = sorted(lm & excl)
            if bad:
                fail("L4", "excluded_landmark_present", f"Horizon renders excluded landmark(s) {bad} declared invalid for this context.")

    # 3) gravity_surface (anchor_mode + no water-standing without vessel)
    mascots = [e for e in elements if e.get("layer_type") == "actor"]
    mascot_anchors: list[str] = []
    for m in mascots:
        am = m.get("anchor_mode")
        mascot_anchors.append(str(am))
        if am not in VALID_ANCHOR_MODES:
            fail("L2", "gravity_invalid_anchor", f"Character '{m['id']}' missing valid anchor_mode (got {am!r}).")
            continue
        if am == "ground":
            ry = m.get("river_y") if m.get("river_y") is not None else (horizon_y if WATER_FALLBACK_TO_HORIZON else None)
            fy = m.get("foot_y")
            if ry is not None and fy is not None and fy > ry + (0.004 * ph) and not m.get("boat_id"):
                fail("L2", "gravity_water_standing", f"Grounded character '{m['id']}' foot_y={fy} lies inside river (>{ry}) without vessel.")

    # 4) allowed_overlaps, safe_zone, text_overflow, citation validation
    cards_and_pills = [e for e in elements if e.get("layer_type") in {"ui_card", "ui_pill"}]
    clouds = [e for e in elements if e.get("layer_type") == "cloud"]
    overlap_count = 0
    targets = cards_and_pills + mascots
    cloud_tree, _ = boxes_tree(targets)
    card_tree, _ = boxes_tree(cards_and_pills)

    for c in clouds:
        cb = c["bbox"]
        if horizon_y is not None and (cb["y"] + cb["h"]) > (horizon_y - 0.015 * ph):
            fail("L6", "cloud_below_horizon", f"Cloud '{c['id']}' crosses horizon band (bottom={cb['y'] + cb['h']} vs horizon={horizon_y}).")
        for ui in [targets[k] for k in tree_candidates(cloud_tree, cb)]:
            area = rect_intersection(cb, ui["bbox"], pad=2)
            if area > 0:
                overlap_count += 1
                fail("L6", "cloud_ui_collision", f"Cloud '{c['id']}' overlaps '{ui['id']}' ({area} px^2).")

    tuck_limit = int(CARD_PEEK_TUCK_RATIO * max(pw, ph))
    for m in mascots:
        mb = m["bbox"]
        mp = m.get("parent_id")
        for ui in cards_and_pills:
            if mp and ui["id"] == mp and m.get("anchor_mode") == "card_peek":
                overlap_area = rect_intersection(mb, ui["bbox"])
                if overlap_area > max(mb["w"], mb["h"]) * tuck_limit:
                    overlap_count += 1
                    fail("L6", "ui_mascot_overlap", f"card_peek '{m['id']}' overlaps too deeply into '{ui['id']}'.")
                continue
            area = rect_intersection(mb, ui["bbox"], pad=2)
            if area > 0:
                overlap_count += 1
                fail("L6", "ui_mascot_overlap", f"Character '{m['id']}' overlaps '{ui['id']}' ({area} px^2).")
        if CAPTION_BOX_RATIO is not None:
            cw_s, ch_s = float(canvas_size["w"]), float(canvas_size["h"])
            cx0, cy0, cx1, cy1 = (
                CAPTION_BOX_RATIO[0] * cw_s - panel_box["x"],
                CAPTION_BOX_RATIO[1] * ch_s - panel_box["y"],
                CAPTION_BOX_RATIO[2] * cw_s - panel_box["x"],
                CAPTION_BOX_RATIO[3] * ch_s - panel_box["y"],
            )
            cap_box = {"x": int(cx0), "y": int(cy0), "w": int(max(0, cx1 - cx0)), "h": int(max(0, cy1 - cy0))}
            cap_area = rect_intersection(mb, cap_box, pad=2)
            if cap_area > 0:
                overlap_count += 1
                fail("L6", "caption_mascot_overlap", f"Character '{m['id']}' overlaps reserved subtitle box ({cap_area} px^2).")

    for i, a in enumerate(cards_and_pills):
        ab = a["bbox"]
        if ab["x"] < -tol_x or (ab["x"] + ab["w"]) > (pw + tol_x):
            fail("L6", "ui_horizontal_overflow", f"UI '{a['id']}' overflows panel horizontal bounds ({ab['x']}..{ab['x'] + ab['w']} vs 0..{pw:.0f}).")
        if (ab["y"] + ab["h"]) > caption_safe_y:
            fail("L6", "safe_zone_violation", f"UI '{a['id']}' enters bottom {int(CAPTION_SAFE_ZONE_RATIO * 100)}% safe zone (bottom={ab['y'] + ab['h']} > {caption_safe_y:.0f}).")
        if a.get("text_overflow"):
            fail("L6", "text_overflow", f"UI '{a['id']}' exhibits horizontal text clipping/overflow.")

        # Citation validation
        cit = a.get("citation")
        if cit:
            eid = cit.get("entity_id", "")
            ent = entities.get(eid)
            if not ent or not cit.get("has_avatar") or not (cit.get("role_subtitle") or "").strip():
                fail("L6", "citation_missing_identity", f"Citation '{a['id']}' missing avatar, role_subtitle, or entity record '{eid}'.")
            else:
                if cit.get("full_name") != ent.get("full_name") or cit.get("role_subtitle") != ent.get("role_subtitle"):
                    fail(
                        "L6",
                        "entity_name_mismatch",
                        f"Citation '{a['id']}' displays '{cit.get('full_name')}'/'{cit.get('role_subtitle')}' != entities.json '{ent.get('full_name')}'/'{ent.get('role_subtitle')}'.",
                    )
                if ent.get("avatar_type") == "archival_portrait":
                    lic = cit.get("avatar_license") or ent.get("license") or ""
                    src = cit.get("avatar_source") or ent.get("source_url") or ""
                    ap = ent.get("avatar_path") or ""
                    local_file = PROJ.public / ap
                    src_entry = sources.get(ap)
                    if (
                        not ALLOWED_LICENSES_RE.search(lic)
                        or not src.startswith("http")
                        or not local_file.is_file()
                        or not src_entry
                        or src_entry.get("kind") != "archival_portrait"
                    ):
                        fail(
                            "L6",
                            "unlicensed_or_wrong_subject_avatar",
                            f"Archival portrait for '{eid}' failed license/source/kind verification.",
                        )
        else:
            txt = a.get("text_excerpt") or ""
            if a.get("layer_type") == "ui_card" and not a.get("parent_id") and PLAIN_CITATION_HINT_RE and PLAIN_CITATION_HINT_RE.search(txt):
                # Ensure scholar/person citations use CitationBadge rather than bare text-only cards
                fail(
                    "L6",
                    "citation_missing_identity",
                    f"Card '{a['id']}' cites a person ('{txt[:60]}') without using CitationBadge (missing avatar/subtitle).",
                )

        for b in [cards_and_pills[k] for k in tree_candidates(card_tree, ab) if k > i]:
            if a.get("parent_id") == b["id"] or b.get("parent_id") == a["id"]:
                continue
            ia = rect_intersection(ab, b["bbox"], pad=2)
            if ia <= int(0.00004 * pw * ph):
                continue
            area_a = ab["w"] * ab["h"]
            area_b = b["bbox"]["w"] * b["bbox"]["h"]
            if untagged or ia < 0.85 * min(area_a, area_b):
                overlap_count += 1
                fail("L6", "ui_card_overlap", f"UI '{a['id']}' overlaps '{b['id']}' ({ia} px^2).")

    # 4b) excluded-landmark rules from project data (e.g. a landmark that is geographically off-frame)
    span_types = {str(e.get("bridge_type")) for e in elements if e.get("layer_type") == "span_connector"}
    horizon_lms = set().union(*[set(e.get("landmarks") or []) for e in elements if e.get("layer_type") == "horizon"]) if elements else set()
    for rule in EXCLUDED_LANDMARK_RULES:
        if rule.get("when_span_type") in span_types:
            bad = sorted(horizon_lms & set(rule.get("exclude", [])))
            if bad:
                fail("L4", "excluded_landmark_rule", f"Landmark(s) {bad} excluded by project rule: {rule.get('reason', '')}")

    # 4c) platform safe zones (profile ratios -> screen px): key UI inside the right action rail is a WARN
    cw, ch = float(canvas_size["w"]), float(canvas_size["h"])
    rail = SAFE_ZONES.get("right_action_rail")
    if rail:
        rx0, ry0, rx1, ry1 = rail[0] * cw, rail[1] * ch, rail[2] * cw, rail[3] * ch
        for a in cards_and_pills:
            sx0 = panel_box["x"] + a["bbox"]["x"]
            sy0 = panel_box["y"] + a["bbox"]["y"]
            ix = max(0.0, min(sx0 + a["bbox"]["w"], rx1) - max(sx0, rx0))
            iy = max(0.0, min(sy0 + a["bbox"]["h"], ry1) - max(sy0, ry0))
            if ix * iy > 0.15 * a["bbox"]["w"] * a["bbox"]["h"]:
                warn("L6", "platform_rail_overlap", f"UI '{a['id']}' has {100 * ix * iy / (a['bbox']['w'] * a['bbox']['h']):.0f}% of its area under the platform action rail.")

    # 5) empty_ratio (raster analysis dynamically anchored to DOM panel_box)
    raster: dict[str, Any] = {}
    if png_dir is not None and not untagged:
        png_path = resolve_png_for_still(sid, png_dir)
        if png_path is None:
            fail("L5", "missing_png", f"Rendered PNG missing for '{sid}' in {png_dir}.")
        else:
            raster = measure_raster_metrics(png_path, elements, panel_box, canvas_size)
            raster["png"] = str(png_path).replace("\\", "/")
            if not raster["size_ok"]:
                fail("L5", "invalid_dimensions", f"Expected {canvas_size['w']}x{canvas_size['h']}, got {raster['size']}.")
            if raster["dead_space_ratio"] > MAX_EMPTY_RATIO:
                fail(
                    "L5",
                    "empty_ratio_exceeded",
                    f"Empty dead-space {raster['dead_space_pct']}% exceeds {int(MAX_EMPTY_RATIO * 100)}% limit.",
                )

    verdict = "PASS" if len(violations) == 0 else "FAIL"
    return {
        "id": sid,
        "label": sc.get("label", ""),
        "verdict": verdict,
        "bridge_width_ratio": bridge_width_ratio,
        "bridge_height_px": bridge_height_px,
        "mascot_anchor": mascot_anchors,
        "citation_count": sum(1 for e in elements if e.get("citation")),
        "overlap_count": overlap_count,
        "dead_space_pct": raster.get("dead_space_pct"),
        "dead_gap_pct": raster.get("dead_gap_pct"),
        "png": raster.get("png"),
        "critical_count": len(violations),
        "warning_count": len(warnings),
        "violations": violations,
        "warnings": warnings,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="General Ratio-Based Geometry + Raster + Citation QA")
    ap.add_argument("--ep", required=True, help="Episode id to inspect (composition short name, e.g. ep01)")
    ap.add_argument("--profile", default=None, help="platform profile id (default: project default_profile)")
    ap.add_argument("--geometry", type=Path, help="Pre-generated DOM geometry JSON")
    ap.add_argument("--run-dom", action="store_true", help="Invoke video/scripts/inspect-geometry.mjs first")
    ap.add_argument("--png-dir", type=Path, help="Optional override PNG directory")
    ap.add_argument("--out", type=Path, default=None)
    add_project_arg(ap)
    args = ap.parse_args()
    project = load_project(args.project)
    meta = bind_rules(project, args.profile)

    geom_path = args.geometry or (project.audit / f"dom_geometry_{args.ep}.json")
    out_path = args.out or (project.audit / f"spatial_qa_{args.ep}.json")
    if args.run_dom or not geom_path.exists():
        cmd = ["node", str(ENGINE_ROOT / "scripts" / "inspect-geometry.mjs"), "--project", project.slug, "--ep", args.ep, "--out", str(geom_path)]
        res = subprocess.run(cmd, cwd=str(ENGINE_ROOT), check=False)
        if res.returncode != 0:
            print(f"ERROR: DOM inspection failed with exit code {res.returncode}")
            return res.returncode

    geom_data = json.loads(geom_path.read_text(encoding="utf-8"))
    png_dir = args.png_dir or (project.ep_dir(args.ep) / "scenes")
    prof = qa_profile(meta["profile"])
    canvas_default = geom_data.get("canvas_size") or {"w": prof["min_resolution"][0], "h": prof["min_resolution"][1]}

    entities = load_entities(project)
    sources = load_sources(project)
    results = [audit_scene(sc, png_dir if png_dir.is_dir() else None, entities, sources, canvas_default) for sc in geom_data.get("scenes", [])]
    critical_total = sum(r["critical_count"] for r in results)
    passed = sum(1 for r in results if r["verdict"] == "PASS")

    report = {
        "project": project.slug,
        "profile": meta["profile"],
        "rules_file": meta["rules_file"],
        "engine": "core/qa/layout_logic_qa.py (Chromium DOM bbox via Remotion openBrowser + Shapely STRtree)",
        "ep": args.ep,
        "summary": {
            "total_scenes": len(results),
            "passed": passed,
            "failed": len(results) - passed,
            "critical_violations": critical_total,
            "warnings": sum(r["warning_count"] for r in results),
            "overall_verdict": "PASS" if critical_total == 0 else "FAIL",
        },
        "scenes": results,
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    sampled = {sc["id"] for sc in geom_data.get("scenes", []) if sc.get("untagged")}
    if sampled:
        print(f"{len(sampled)} sampled frames of untagged scenes: text boxes only, passing frames are not listed.")
    for r in results:
        if r["id"] in sampled and not r["violations"] and not r["warnings"]:
            continue
        ds = f"{r['dead_space_pct']}%" if r["dead_space_pct"] is not None else "n/a"
        print(
            f"{r['verdict']:4}  {r['id']:22}  span_w={r['bridge_width_ratio']}  "
            f"span_h={r['bridge_height_px']}px  anchor={r['mascot_anchor']}  "
            f"cites={r['citation_count']}  overlaps={r['overlap_count']}  dead={ds}"
        )
        for v in r["violations"] + r["warnings"]:
            print(f"      [{v['severity']}/{v['law']}] {v['code']}: {v['detail']}")

    if critical_total > 0:
        print(f"\nBUILD FAILED: {critical_total} CRITICAL violation(s).")
        return 1
    print(f"\nALL PASS ({passed}/{len(results)} scenes, 0 critical violations).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

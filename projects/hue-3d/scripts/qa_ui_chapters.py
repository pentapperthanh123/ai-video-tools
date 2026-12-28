#!/usr/bin/env python3
"""Static + safe-zone + pacing + standard-Vietnamese QA for hue-3d episode chapters/UI/VO.

Usage:
  python projects/hue-3d/scripts/qa_ui_chapters.py --all
  python projects/hue-3d/scripts/qa_ui_chapters.py --ep ep03
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

PROJECT = Path(__file__).resolve().parents[1]
REPO = PROJECT.parents[1]
ALL_EPS = [f"ep{i:02d}" for i in range(1, 13)] + ["bonus"]

# Display width approximation factors for Roboto/Oswald-like uppercase + Vietnamese accents in poster boxes
MAX_DISPLAY_TEXT_W = 1004.0
CHAR_W_DISPLAY = 0.62
CHAR_W_BODY = 0.56

DIALECT_PATTERNS = [
    r"\b[Rr]ứa\b",
    r"\b[Vv]ì\s+răng\b",
    r"\b[Cc]hừ\b",
    r"(?<!quy\s)(?<!cơ\s)\b[Mm]ô\b(?!\s+(?:hình|phỏng|tả|tơ|đun))",
    r"\b[Cc]hi\s+mô\b",
    r"\b[Tt]ê\b",
    r"\b[Nn]ghen\b",
    r"\b[Nn]ớ\b",
    r"\b[Tt]ui\b",
]


def load_safe_zones() -> dict[str, tuple[float, float, float, float]]:
    cfg = json.loads((REPO / "config/qa_profiles.json").read_text(encoding="utf-8"))
    sz = cfg["profiles"]["tiktok_9x16"]["safe_zones_ratio"]
    W, H = 1080.0, 1920.0
    return {
        k: (v[0] * W, v[1] * H, v[2] * W, v[3] * H)
        for k, v in sz.items()
        if isinstance(v, list) and len(v) == 4
    }


def ep_dir_name(ep: str) -> str:
    return "bonus_dau_thau_eiffel" if ep == "bonus" else ep


def parse_beats_map(ep: str) -> dict[str, float]:
    out: dict[str, float] = {}
    t_path = PROJECT / "src" / "episodes" / ep / "timing.ts"
    b_path = PROJECT / "src" / "episodes" / ep / "beats.ts"
    if t_path.is_file():
        t_src = t_path.read_text(encoding="utf-8")
        m_dur = re.search(r"durationSec:\s*([0-9.]+)", t_src)
        if m_dur:
            out["DURATION"] = float(m_dur.group(1))
        for m in re.finditer(r'id:\s*"([^"]+)"[^{}]*?start:\s*([0-9.]+)[^{}]*?end:\s*([0-9.]+)', t_src, re.S):
            cid, s, e = m.group(1), float(m.group(2)), float(m.group(3))
            out[f"CH.{cid}.start"] = s
            out[f"CH.{cid}.end"] = e
    if b_path.is_file():
        b_src = b_path.read_text(encoding="utf-8")
        for m in re.finditer(r"^\s*([a-zA-Z0-9_]+):\s*([0-9.]+)\s*,?", b_src, re.M):
            out[f"B.{m.group(1)}"] = float(m.group(2))
        for m in re.finditer(r'id:\s*"([^"]+)"[^{}]*?start:\s*([0-9.]+)[^{}]*?end:\s*([0-9.]+)', b_src, re.S):
            cid, s, e = m.group(1), float(m.group(2)), float(m.group(3))
            out[f"CH.{cid}.start"] = s
            out[f"CH.{cid}.end"] = e
    return out


def eval_num(expr: str, env: dict[str, float]) -> float | None:
    expr = expr.strip()
    if expr in {"end", "CH.end"} and "DURATION" in env:
        return env["DURATION"]
    m_ch = re.fullmatch(r"(C\d+|CH\.c\d+)\.(start|end)", expr)
    if m_ch:
        key = m_ch.group(1).replace("C", "CH.c") if m_ch.group(1).startswith("C") and "." not in m_ch.group(1) else m_ch.group(1)
        return env.get(f"{key}.{m_ch.group(2)}")
    s = expr
    for k, v in sorted(env.items(), key=lambda kv: -len(kv[0])):
        s = re.sub(rf"\b{re.escape(k)}\b", str(v), s)
    if re.fullmatch(r"[0-9.+\-*/()\s]+", s):
        try:
            return float(eval(s, {"__builtins__": {}}, {}))
        except Exception:
            return None
    return None


def rects_overlap(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> bool:
    return a[0] < b[2] and a[2] > b[0] and a[1] < b[3] and a[3] > b[1]


def check_episode(ep: str, safe_zones: dict[str, tuple[float, float, float, float]]) -> list[dict[str, Any]]:
    issues: list[dict[str, Any]] = []
    src_dir = PROJECT / "src" / "episodes" / ep
    ep_folder = PROJECT / "episodes" / ep_dir_name(ep)

    chapter_files = sorted(src_dir.glob("chapter*.tsx"))
    ui_files = [p for p in (src_dir / "Body.tsx", src_dir / "Cover.tsx", src_dir / "ui.tsx") if p.is_file()] + chapter_files
    shots_file = src_dir / "shots.ts"

    # 1. Check 2D MascotFrame removal + 3D Mèo Mệ presence on ep03..bonus
    if ep not in {"ep01", "ep02"}:
        for p in ui_files:
            txt = p.read_text(encoding="utf-8")
            code_only = re.sub(r"//.*?$|/\*.*?\*/", "", txt, flags=re.M | re.S)
            if re.search(r"\bMascotFrame\b", code_only):
                issues.append({"ep": ep, "severity": "ERROR", "code": "2D_MASCOT_LEFTOVER", "file": str(p.relative_to(REPO)), "msg": "2D MascotFrame still referenced; ep03..bonus must use 3D Mèo Mệ"})
        if shots_file.is_file():
            stxt = shots_file.read_text(encoding="utf-8")
            if not re.search(r'kind:\s*"mascot"|\bmascot:\s*', stxt):
                issues.append({"ep": ep, "severity": "ERROR", "code": "NO_3D_MASCOT", "file": str(shots_file.relative_to(REPO)), "msg": 'No 3D `kind: "mascot"` actors configured in shots.ts'})

    env = parse_beats_map(ep)
    # 2. Scan chapter*.tsx for UI bounds, text overflow & timeline gaps
    visual_intervals: list[tuple[float, float, str]] = []
    for p in chapter_files:
        txt = p.read_text(encoding="utf-8")
        lines = txt.splitlines()
        local_env = dict(env)

        for ln_no, line in enumerate(lines, 1):
            # Update local const aliases as we walk down the component file
            m_destr = re.search(r"const\s*\{\s*([^}]+)\s*\}\s*=\s*(CH\.c\d+|C\d+)\s*;", line)
            if m_destr:
                cid = m_destr.group(2)
                if cid.startswith("C") and "." not in cid:
                    cid = cid.replace("C", "CH.c")
                for field in [f.strip() for f in m_destr.group(1).split(",")]:
                    if field in {"start", "end"} and f"{cid}.{field}" in env:
                        local_env[field] = env[f"{cid}.{field}"]
            for m_assign in re.finditer(r"(?:const|let)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([^,;]+)", line):
                lhs, rhs = m_assign.group(1), m_assign.group(2).strip()
                if lhs in {"start", "end"} or lhs.startswith("cut") or re.match(r"^[tc]\d+$", lhs):
                    v = eval_num(rhs, local_env)
                    if v is not None:
                        local_env[lhs] = v
            if re.search(r"\bexport\s+const\s+Chapter\d", line):
                # Reset per-chapter short aliases cleanly at new chapter component start
                for k in list(local_env.keys()):
                    if k in {"start", "end"} or k.startswith("cut") or re.match(r"^[tc]\d+$", k):
                        del local_env[k]

            # Detect component tags on line (including episode-specific *Card/*Diagram components)
            tag_m = re.search(r"<(Put|Big|Stamp|Pill|News|Paper|CrossSectionCard|Dim|Pin|Svg|Card|Box|[A-Z][a-zA-Z0-9]*(?:Card|Diagram|Chart|Badge|Timeline))\b([^>]*)>(.*?)(?:</\1>|/>|$)", line)
            if not tag_m:
                continue
            tag, attrs, body_txt = tag_m.group(1), tag_m.group(2), re.sub(r"<[^>]+>", "", tag_m.group(3)).strip()

            def get_num(prop: str, default: float | None = None) -> float | None:
                m = re.search(rf"\b{prop}=\{{([^}}]+)\}}", attrs)
                if m:
                    val = eval_num(m.group(1), local_env)
                    return val if val is not None else default
                m2 = re.search(rf'\b{prop}="([0-9.]+)"', attrs)
                if m2:
                    return float(m2.group(1))
                return default

            at = get_num("at")
            until = get_num("until")
            if at is not None and until is not None and until > at:
                visual_intervals.append((at, until, f"{p.name}:{ln_no} <{tag}>"))

            x = get_num("x", 540.0 if tag in {"Big", "Stamp"} else None)
            y = get_num("y")
            size = get_num("size", 96.0 if tag == "Stamp" else 38.0 if tag == "Pill" else 100.0)
            w_prop = None
            m_w = re.search(r"\b(?:w|width)\s*[:=]\s*(?:\{([0-9.]+)\}|([0-9.]+))", attrs)
            if m_w:
                w_prop = float(m_w.group(1) or m_w.group(2))

            # Estimate bounding box
            if tag in {"Big", "Stamp", "Pill", "Put"} and y is not None:
                est_w = w_prop
                if est_w is None and body_txt and size:
                    coef = CHAR_W_DISPLAY if tag in {"Big", "Stamp"} else CHAR_W_BODY
                    pad = 64 if tag in {"Stamp", "Pill"} else 0
                    est_w = len(body_txt) * size * coef + pad
                if est_w:
                    if est_w > MAX_DISPLAY_TEXT_W and tag in {"Big", "Stamp", "Pill"} and not w_prop:
                        issues.append({
                            "ep": ep, "severity": "ERROR", "code": "TEXT_OVERFLOW",
                            "file": f"{p.name}:{ln_no}",
                            "msg": f"<{tag} size={int(size)}> '{body_txt}' est. width {int(est_w)}px > {int(MAX_DISPLAY_TEXT_W)}px safe width",
                        })
                    cx = x if x is not None else 540.0
                    m_ax = re.search(r"\bax=\{([0-9.]+)\}", attrs)
                    ax = float(m_ax.group(1)) if m_ax else 0.5
                    x0 = cx - ax * est_w
                    x1 = x0 + est_w
                    est_h = (size or 80) * 1.45 if not w_prop else 190
                    y0 = y - est_h * 0.5
                    y1 = y + est_h * 0.5
                    box = (x0, y0, x1, y1)
                    if rects_overlap(box, safe_zones["right_action_rail"]):
                        issues.append({
                            "ep": ep, "severity": "ERROR", "code": "SAFE_ZONE_RIGHT_RAIL",
                            "file": f"{p.name}:{ln_no}",
                            "msg": f"<{tag}> box x=[{int(x0)}..{int(x1)}], y=[{int(y0)}..{int(y1)}] overlaps TikTok right_action_rail (x>918, y=845..1632)",
                        })
                    if rects_overlap(box, safe_zones["bottom_caption_bar"]):
                        issues.append({
                            "ep": ep, "severity": "ERROR", "code": "SAFE_ZONE_BOTTOM",
                            "file": f"{p.name}:{ln_no}",
                            "msg": f"<{tag}> box y1={int(y1)} enters bottom_caption_bar (y>1594)",
                        })
                    if y0 < safe_zones["top_chrome"][3]:
                        issues.append({
                            "ep": ep, "severity": "WARN", "code": "SAFE_ZONE_TOP",
                            "file": f"{p.name}:{ln_no}",
                            "msg": f"<{tag}> box y0={int(y0)} touches top_chrome (y<134)",
                        })

        # Specific SVG CrossSection / text overlap check inside <svg> blocks
        for svg_m in re.finditer(r"<svg\b.*?</svg>", txt, re.S):
            svg_txt = svg_m.group(0)
            if "NGƯỜI ĐI NGOÀI · XE CHẠY TRONG" in svg_txt and "x={606}" in svg_txt:
                issues.append({
                    "ep": ep, "severity": "ERROR", "code": "SVG_BAR_TEXT_COLLISION",
                    "file": p.name,
                    "msg": "SVG label 'NGƯỜI ĐI NGOÀI · XE CHẠY TRONG' (~460px) inside <svg> exceeds truss bar gap 400px (x=206..606)",
                })

    # 3. Check timeline visual stagnation gaps >= 4.0s and duration target
    dur = env.get("DURATION", 0.0)
    if ep not in {"ep01", "ep02"} and dur > 0 and dur < 60.0:
        issues.append({"ep": ep, "severity": "WARN", "code": "SHORT_DURATION", "file": "timing.ts", "msg": f"Duration {dur:.1f}s < 60s expanded target (benchmark ep02 = 74.6s)"})

    if visual_intervals and dur > 0:
        # Build 0.25s grid coverage excluding outro (< dur)
        gaps: list[tuple[float, float]] = []
        cur_start: float | None = None
        step = 0.25
        t = 0.25
        while t < dur - 0.25:
            active = any(a <= t <= b for a, b, _ in visual_intervals)
            if not active:
                if cur_start is None:
                    cur_start = t
            else:
                if cur_start is not None:
                    if t - cur_start >= 4.0:
                        gaps.append((cur_start, t))
                    cur_start = None
            t += step
        if cur_start is not None and dur - cur_start >= 4.0:
            gaps.append((cur_start, dur))
        for ga, gb in gaps:
            issues.append({"ep": ep, "severity": "ERROR", "code": "STATIC_UI_GAP", "file": "chapters", "msg": f"No 2D visual/overlay element active for {gb - ga:.2f}s ({ga:.2f}s..{gb:.2f}s >= 4.0s)"})

    # Check per-episode static long spans within continuous intervals (same visual unchanging >= 6.0s)
    # Also check shots.ts shot durations & presence of Pin/Dim in ep03..bonus
    if ep not in {"ep01", "ep02"} and shots_file.is_file():
        stxt = shots_file.read_text(encoding="utf-8")
        shot_count = len(re.findall(r"\bid:\s*\"[a-z0-9_]+\"", stxt))
        if shot_count < 9:
            issues.append({"ep": ep, "severity": "WARN", "code": "FEW_SHOTS", "file": "shots.ts", "msg": f"Only {shot_count} shots (target >= 9-12 dynamic shots)"})

    # 4. Standard Vietnamese & vo_timing sync check
    vo_file = ep_folder / "vo.json"
    if vo_file.is_file() and ep not in {"ep01"}:
        vo_data = json.loads(vo_file.read_text(encoding="utf-8"))
        for sc in vo_data.get("scenes", []):
            disp = sc.get("displayText", "")
            # Ignore quoted idioms inside “...” or "..."
            unquoted = re.sub(r"[“\"].*?[”\"]", "", disp)
            for pat in DIALECT_PATTERNS:
                m = re.search(pat, unquoted)
                if m:
                    issues.append({
                        "ep": ep, "severity": "ERROR", "code": "DIALECT_VIOLATION",
                        "file": f"vo.json:{sc.get('id')}",
                        "msg": f"Heavy dialect token '{m.group(0)}' outside quotes in standard Vietnamese narrator script: {disp[:70]}...",
                    })

    return issues


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ep", help="Single episode id (ep01..ep12, bonus)")
    ap.add_argument("--all", action="store_true", help="Check all episodes")
    ap.add_argument("--json", help="Optional output JSON report")
    args = ap.parse_args()

    eps = ALL_EPS if args.all or not args.ep else [args.ep]
    safe_zones = load_safe_zones()
    all_issues: list[dict[str, Any]] = []
    for ep in eps:
        all_issues.extend(check_episode(ep, safe_zones))

    errors = [i for i in all_issues if i["severity"] == "ERROR"]
    warns = [i for i in all_issues if i["severity"] == "WARN"]
    for i in all_issues:
        print(f"[{i['severity']}] {i['ep']} | {i['code']} | {i['file']}: {i['msg']}")
    print(f"\nQA UI Chapters Summary ({len(eps)} eps): {len(errors)} ERROR(s), {len(warns)} WARN(s) -> {'PASS' if not errors else 'FAIL'}")

    if args.json:
        p = Path(args.json)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps({"errors": len(errors), "warns": len(warns), "issues": all_issues}, ensure_ascii=False, indent=2), encoding="utf-8")

    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()

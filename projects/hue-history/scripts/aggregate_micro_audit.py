"""Merge per-episode micro outputs into the series-level audit files.

Reads   episodes/<ep>/out/regen_state.json, episodes/<ep>/out/audio_qa_report.json,
        episodes/<ep>/out/vo_timing.json, episodes/<ep>/scenes/*.png, episodes/<ep>/out/*_preview.mp4
Writes  audit/regen_state.json          (merged checkpoint, one entry per episode + per scene)
        audit/audio_qa_report.json      (merged QA + BEFORE/AFTER table: cue count, LUFS, peak)
        audit/before_after_pairs.json   (old long-version stills → new micro stills on the same topic)
        audit/micro_status.md           (13-folder status table for the final report)

Usage: python scripts/aggregate_micro_audit.py
       then: python -I .agents/skills/genre-comic-hue/scripts/render_contact_sheet.py \
               --pairs audit/before_after_pairs.json --out audit/before_after_comparison.png --title "BEFORE (bản dài) → AFTER (micro)"
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]  # projects/hue-history (project tool)
EPS = [f"ep{i:02d}" for i in range(1, 13)] + ["bonus_dau_thau_eiffel"]
ARCH = ROOT.parents[1] / "_archive_before_micro_refactor"  # studio-root archive

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

# old long version (before micro) — measured in audit_prev/audio_qa_report.json (tap_1) ; tap_2–4 had no audio
BEFORE_AUDIO = {
    "tap_1": {"duration_s": 186.6, "lufs": -16.0, "true_peak_dbtp": -1.0, "sfx_cues": 65, "intro_outro": False},
    "tap_2": {"duration_s": 205, "lufs": None, "true_peak_dbtp": None, "sfx_cues": 0, "intro_outro": False},
    "tap_3": {"duration_s": 248, "lufs": None, "true_peak_dbtp": None, "sfx_cues": 0, "intro_outro": False},
    "tap_4": {"duration_s": 252, "lufs": None, "true_peak_dbtp": None, "sfx_cues": 0, "intro_outro": False},
}
# which old stills cover the same topic as each new episode (cover → cover)
OLD_FOR_NEW = {
    "ep01": ("ep01", "ep01-cover"), "ep02": ("ep02", "ep02-s05-hoi-sinh-2026"), "ep03": ("ep02", "ep02-s03-dai-tu-1995"),
    "ep04": ("ep02", "ep02-s02-no-sap-1946-1968"), "ep05": ("ep03", "ep03-s01-cau-moi"), "ep06": ("ep03", "ep03-s03-da-vien-bach-ho"),
    "ep07": ("ep03", "ep03-s04-trung-tam-ha-luu"), "ep08": ("ep03", "ep03-s05-thuan-an-con-hen"), "ep09": ("ep04", "ep04-s01-lop-ten-goi"),
    "ep10": ("ep04", "ep04-s02-thap-phuoc-duyen"), "ep11": ("ep04", "ep04-s03-bao-vat"), "ep12": ("ep04", "ep04-s05-loi-nguyen-108"),
    "bonus_dau_thau_eiffel": ("ep01", "ep01-s01-dau-thau-1897"),
}


def jload(p: Path) -> dict | None:
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None


def rel(p: Path) -> str:
    return p.relative_to(ROOT).as_posix()


def main() -> int:
    archive = sorted(ARCH.glob("*/renders"))[-1] if list(ARCH.glob("*/renders")) else None
    merged_state: dict = {"updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "episodes": {}, "scenes": {}}
    qa_rows: list[dict] = []
    pairs: list[dict] = []
    md = ["| Thư mục | Trạng thái | Thời lượng (thân + intro/outro) | Tiếng VO | Cảnh | LUFS / TP | QA âm thanh | MP4 |", "|---|---|---|---|---|---|---|---|"]
    for ep in EPS:
        d = ROOT / "episodes" / ep
        st = jload(d / "out" / "regen_state.json") or {}
        qa = jload(d / "out" / "audio_qa_report.json") or {}
        vt = jload(d / "out" / "vo_timing.json") or {}
        scenes = sorted((d / "scenes").glob("*.png"))
        mp4 = next(iter(sorted((d / "out").glob("*_preview.mp4"))), None)
        m = qa.get("measurements", {})
        checks = qa.get("checks", {})
        body = vt.get("durationSec")
        total = st.get("duration_s") or (round(body + 4.5, 2) if body else None)
        status = st.get("status") or ("pending" if not scenes else "unknown")
        merged_state["episodes"][ep] = {
            "status": status, "rounds": st.get("rounds"), "duration_s": total, "body_vo_s": body, "syllables": vt.get("syllables"),
            "stills": [rel(p) for p in scenes], "mp4": rel(mp4) if mp4 else None, "audio_pass": all(checks.values()) if checks else None,
        }
        for sid, sv in (st.get("scenes") or {}).items():
            merged_state["scenes"][sid] = {"ep": ep, **(sv if isinstance(sv, dict) else {"status": sv})}
        qa_rows.append({
            "episode": ep, "lufs": m.get("integrated_lufs"), "true_peak_dbtp": m.get("true_peak_dbtp"), "duration_s": m.get("duration_s"),
            "sfx_cues": m.get("sfx_cue_count"), "vo_to_bed_db": (m.get("vo_to_bgm_ratio") or {}).get("avg_vo_to_bed_db"),
            "checks": checks, "pass": all(checks.values()) if checks else None,
        })
        lt = f"{m.get('integrated_lufs')} / {m.get('true_peak_dbtp')}" if m else "—"
        dur = f"{body:.1f} s + 4,5 s = {total:.1f} s" if body and total else "—"
        md.append(f"| `episodes/{ep}/` | {status} | {dur} | {vt.get('syllables', '—')} | {len(vt.get('scenes', []))} | {lt} | "
                  f"{'PASS' if checks and all(checks.values()) else ('FAIL' if checks else '—')} | {rel(mp4) if mp4 else '—'} |")
        if archive and scenes:
            old_dir, old_id = OLD_FOR_NEW[ep]
            before = archive / old_dir / f"{old_id}.png"
            after = d / "scenes" / "cover.png"
            pairs.append({"label": f"{ep} · {old_id} → cover", "before": rel(before) if before.is_file() else None, "after": rel(after if after.is_file() else scenes[0])})

    (ROOT / "audit" / "regen_state.json").write_text(json.dumps(merged_state, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    after_ok = [r for r in qa_rows if r["lufs"] is not None]
    report = {
        "generated_at": merged_state["updated_at"],
        "target": {"lufs": [-17, -15], "true_peak_max_dbtp": -1.0, "dead_air_max_s": 1.2, "max_loud_stack": 2, "vo_to_bed_min_db": 12},
        "before": BEFORE_AUDIO,
        "after": qa_rows,
        "summary": {
            "episodes_mixed": len(after_ok), "episodes_pass": sum(1 for r in after_ok if r["pass"]),
            "total_sfx_cues": sum(r["sfx_cues"] or 0 for r in after_ok),
        },
    }
    (ROOT / "audit" / "audio_qa_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (ROOT / "audit" / "before_after_pairs.json").write_text(json.dumps(pairs, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    tbl = ["", "### Âm thanh BEFORE → AFTER", "", "| Bản | Thời lượng | Cue SFX | LUFS | Peak (dBTP) |", "|---|---|---|---|---|"]
    for k, v in BEFORE_AUDIO.items():
        tbl.append(f"| {k} (cũ) | {v['duration_s']} s | {v['sfx_cues']} | {v['lufs'] if v['lufs'] is not None else 'chưa trộn'} | {v['true_peak_dbtp'] if v['true_peak_dbtp'] is not None else '—'} |")
    for r in qa_rows:
        if r["lufs"] is not None:
            tbl.append(f"| {r['episode']} (micro) | {r['duration_s']} s | {r['sfx_cues']} | {r['lufs']} | {r['true_peak_dbtp']} |")
    (ROOT / "audit" / "micro_status.md").write_text("\n".join(md + tbl) + "\n", encoding="utf-8")
    print("\n".join(md + tbl))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

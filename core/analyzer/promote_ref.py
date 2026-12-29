"""Promote a completed reference analysis (ref_blueprint.json) into reusable assets.

  to-skill      SKILL.md (< 500 lines, negative trigger) + references/blueprint_pattern.md + references/timing_metrics.json
                + origin.lock.json (provenance; separate from skills-lock.json)
                scope: shared            -> .agents/skills/<name>/ (+ context-registry + validate_workspace --sync)
                       blueprint:<id>    -> blueprints/<id>/skills/<name>/
                       channel:<id>      -> projects/<id>/channel/skills/<name>/
  to-blueprint  blueprints/<id>/ (blueprint.json, framework, content-templates, origin.lock.json) + config/categories.json
  to-project    new-channel (scripts/channel_ctl.py new) | new-episode in an existing channel:
                script.md (time slots + [CẦN XÁC MINH]), scene_manifest.json, beats.json, audio_cue_sheet.json, ref_origin.json

Only structure is promoted: timings (also as % of duration), roles, archetypes, layout ratios, audio dynamics, rules.
Never the source wording, names, frames or media. Every run passes the clean-room gate first
(forbiddenTerms, 5-word overlap with transcript_timed.json, media paths/URLs).

Usage:
  python -m core.analyzer.promote_ref --ref <dir> to-skill --name <kebab-name> --scope shared [--merge-with <skill>]
  python -m core.analyzer.promote_ref --ref <dir> to-blueprint --id <category-slug> [--base <blueprint>] [--parent <category>]
  python -m core.analyzer.promote_ref --ref <dir> to-project --id <slug> --mode new-channel [--blueprint <id>]
  python -m core.analyzer.promote_ref --ref <dir> to-project --mode new-episode --target-channel <id> [--ep ep02] [--register]
Add --dry-run to print the plan without writing.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import textwrap
import unicodedata
from datetime import date
from pathlib import Path
from typing import Any

_ROOT = Path(__file__).resolve().parents[2]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from core.analyzer.ref_models import RefBlueprint  # noqa: E402
from core.contracts.models import AudioCueSheetModel  # noqa: E402
from core.paths import CONFIG_DIR, STUDIO_ROOT  # noqa: E402

for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")

SKILL_NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
SLUG_RE = re.compile(r"^[a-z0-9_-]+$")
EP_RE = re.compile(r"^ep\d{2,3}$")
MEDIA_RE = re.compile(r"(https?://|www\.|\braw/|\bframes/|\.(?:mp4|mov|webm|mkv|png|jpe?g|webp|wav|mp3|m4a|aac)\b|@[a-z0-9_.]{3,})", re.I)
SKILL_MAX_LINES = 500
SKILL_MAX_DESC = 1024
AGENTS_SKILLS = STUDIO_ROOT / ".agents" / "skills"
CLAUDE_SKILLS = STUDIO_ROOT / ".claude" / "skills"
BLUEPRINTS = STUDIO_ROOT / "blueprints"
REGISTRY = BLUEPRINTS / "_shared" / "context-registry.json"
PROJECTS = STUDIO_ROOT / "projects"
TOOL = "core/analyzer/promote_ref.py"

ROLE_VI = {
    "hook": "Hook",
    "setup": "Đặt vấn đề",
    "context": "Bối cảnh",
    "reveal": "Hé lộ",
    "proof": "Chứng minh",
    "turn": "Xoay chiều",
    "escalation": "Đẩy cao trào",
    "payoff": "Trả lời / payoff",
    "cta": "Kêu gọi",
    "outro": "Kết / mở tập sau",
}


class PromoteError(Exception):
    pass


# ------------------------------------------------------------------ io helpers


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def rel(path: Path) -> str:
    try:
        return path.resolve().relative_to(STUDIO_ROOT.resolve()).as_posix()
    except ValueError:
        return path.as_posix()


def run_script(args: list[str]) -> subprocess.CompletedProcess[str]:
    """scripts/ are called as processes, never imported (core/ must not depend on them)."""
    res = subprocess.run([sys.executable, *args], cwd=STUDIO_ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return res


# ------------------------------------------------------------------ load + clean-room


class Ref:
    def __init__(self, ref_dir: Path):
        self.dir = ref_dir.resolve()
        bp_path = self.dir / "ref_blueprint.json"
        if not bp_path.is_file():
            hint = " (chỉ có ref_blueprint.template.json: điền phần ngữ nghĩa rồi lưu thành ref_blueprint.json, status=complete)" if (self.dir / "ref_blueprint.template.json").is_file() else ""
            raise PromoteError(f"Không thấy {rel(bp_path)}{hint}")
        self.bp_path = bp_path
        self.raw = read_json(bp_path)
        try:
            self.bp = RefBlueprint.model_validate(self.raw)
        except Exception as exc:
            raise PromoteError(f"ref_blueprint.json không hợp lệ:\n{exc}") from exc
        if self.bp.status != "complete":
            raise PromoteError("ref_blueprint.json đang status=template. Điền hook_pattern, beat_roles, shot_archetypes, derived_rules, cleanRoom rồi đặt status=complete.")
        self.bp_sha = sha256_file(bp_path)
        tpath = self.dir / "transcript_timed.json"
        self.transcript = read_json(tpath) if tpath.is_file() else {"transcript_status": "missing", "segments": []}

    @property
    def dur_ms(self) -> int:
        return self.bp.format.durationMs


def fold(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower().replace("đ", "d"))
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def semantic_texts(bp: RefBlueprint) -> list[tuple[str, str]]:
    """Every free-text field that can travel into a skill/blueprint/project."""
    out: list[tuple[str, str]] = []
    if bp.hook_pattern:
        for k in ("type", "visual_verb", "text_on_screen", "promise"):
            out.append((f"hook_pattern.{k}", getattr(bp.hook_pattern, k)))
    for i, b in enumerate(bp.beat_roles):
        out.append((f"beat_roles[{i}].note", b.note))
    for a in bp.shot_archetypes:
        out.append((f"shot_archetypes[{a.shotIndex}].archetype", a.archetype or ""))
        out.append((f"shot_archetypes[{a.shotIndex}].visual_verb", a.visual_verb or ""))
    for i, r in enumerate(bp.derived_rules):
        out.append((f"derived_rules[{i}]", r))
    for i, s in enumerate(bp.retention.strong + bp.retention.weak):
        out.append((f"retention[{i}].why", s.why))
    out.append(("text_density.notes", bp.text_density.notes))
    out.append(("audio_dynamics.notes", bp.audio_dynamics.notes))
    out.append(("suggested_theme_tokens.notes", bp.suggested_theme_tokens.notes))
    return [(k, v) for k, v in out if v]


def clean_room_check(ref: Ref, extra_texts: list[tuple[str, str]] | None = None, ngram: int = 5) -> list[str]:
    bp = ref.bp
    texts = semantic_texts(bp) + (extra_texts or [])
    problems: list[str] = []
    terms = [t for t in bp.cleanRoom.forbiddenTerms if t.strip()]
    folded_terms = [(t, fold(t)) for t in terms]
    grams: set[str] = set()
    for seg in ref.transcript.get("segments", []):
        words = fold(seg.get("text", "")).split()
        grams.update(" ".join(words[i : i + ngram]) for i in range(len(words) - ngram + 1))
    for field, text in texts:
        f = f" {fold(text)} "
        for raw_t, ft in folded_terms:
            if ft and f" {ft} " in f:
                problems.append(f"{field}: chứa forbiddenTerm '{raw_t}'")
        words = f.split()
        hits = {" ".join(words[i : i + ngram]) for i in range(len(words) - ngram + 1)} & grams
        if hits:
            problems.append(f"{field}: trùng ≥{ngram} từ liên tiếp với transcript gốc ('{sorted(hits)[0]}…')")
        m = MEDIA_RE.search(text)
        if m:
            problems.append(f"{field}: chứa đường dẫn/URL/handle '{m.group(0)}'")
    return problems


def gate(ref: Ref, extra_texts: list[tuple[str, str]] | None = None) -> None:
    problems = clean_room_check(ref, extra_texts)
    if problems:
        raise PromoteError("Clean-room FAIL — không ghi gì:\n  - " + "\n  - ".join(problems))


# ------------------------------------------------------------------ distilled pattern (what may travel)


def pct(ms: int, dur: int) -> float:
    return round(100.0 * ms / dur, 1) if dur else 0.0


def distill(ref: Ref) -> dict:
    """Structure-only snapshot of one reference: no transcript, no source label, no media."""
    bp, dur = ref.bp, ref.dur_ms
    arche = {a.shotIndex: a for a in bp.shot_archetypes}
    return {
        "refId": bp.refId,
        "refBlueprintSha256": ref.bp_sha,
        "sourceSha256": bp.source.sha256,
        "usage": bp.source.usage,
        "format": {"aspectRatio": bp.format.aspectRatio, "fps": bp.format.fps, "durationMs": dur, "profileGuess": bp.format.profileGuess},
        "timeline": {
            "cutsPerMin": bp.timeline.cutsPerMin,
            "medianShotMs": bp.timeline.medianShotMs,
            "hookWindowCuts": bp.timeline.hookWindowCuts,
            "pacingTrend": bp.timeline.pacingTrend,
            "shotCount": len(bp.timeline.shots),
            "shots": [
                {
                    "index": s.index,
                    "startPct": pct(s.startMs, dur),
                    "durMs": s.durMs,
                    "archetype": arche[s.index].archetype if s.index in arche else None,
                    "camera": arche[s.index].camera if s.index in arche else "unknown",
                    "text": arche[s.index].text if s.index in arche else "none",
                    "visual_verb": arche[s.index].visual_verb if s.index in arche else None,
                }
                for s in bp.timeline.shots
            ],
        },
        "hook_pattern": bp.hook_pattern.model_dump() if bp.hook_pattern else None,
        "beat_roles": [{**b.model_dump(), "startPct": pct(b.startMs, dur), "endPct": pct(b.endMs, dur)} for b in bp.beat_roles],
        "layout_zones": bp.layout_zones.model_dump(),
        "text_density": bp.text_density.model_dump(),
        "audio": {
            "integratedLufs": bp.audio.integratedLufs,
            "truePeakDbtp": bp.audio.truePeakDbtp,
            "bpm": bp.audio.bpm,
            "onsetsPerMin": round(len(bp.audio.onsetsMs) / (dur / 60000), 1) if dur else None,
            "microSilencesBeforeCuts": len(bp.audio.silencesBeforeCutsMs),
            **{k: v for k, v in bp.audio_dynamics.model_dump().items() if k != "microSilencesBeforeCuts"},
        },
        "suggested_packs": bp.suggested_packs,
        "suggested_theme_tokens": bp.suggested_theme_tokens.model_dump(),
        "suggested_blueprint": bp.suggested_blueprint,
        "derived_rules": bp.derived_rules,
        "retention": bp.retention.model_dump(),
    }


def fmt_range(values: list[float], unit: str = "", nd: int = 1) -> str:
    vals = [v for v in values if v is not None]
    if not vals:
        return "—"
    lo, hi = min(vals), max(vals)
    f = (lambda v: f"{v:.{nd}f}") if nd else (lambda v: f"{int(round(v))}")
    return f"{f(lo)}{unit}" if lo == hi else f"{f(lo)}–{f(hi)}{unit}"


# ------------------------------------------------------------------ to-skill


def render_pattern_md(name: str, patterns: list[dict]) -> str:
    lines = [f"# Khuôn mẫu cấu trúc — `{name}`", "", "> Sinh bởi `core/analyzer/promote_ref.py`. Chỉ cấu trúc (tỉ lệ thời gian, vai trò beat, archetype, bố cục, động học âm thanh).", "> Không chứa lời thoại, tên riêng, khung hình hay media của video tham chiếu.", ""]
    for p in patterns:
        dur = p["format"]["durationMs"]
        lines += [f"## Ref `{p['refId']}` — {p['format']['aspectRatio']}, {dur / 1000:.1f}s, {p['timeline']['shotCount']} shot, {p['timeline']['cutsPerMin']} cut/phút, nhịp {p['timeline']['pacingTrend']}", ""]
        hp = p.get("hook_pattern") or {}
        if hp:
            lines += [f"- **Hook:** `{hp.get('type')}` — hình *{hp.get('visual_verb')}*, chữ theo mẫu `{hp.get('text_on_screen')}`, cắt đầu tiên ở {hp.get('first_cut_ms')} ms; hứa hẹn: {hp.get('promise')}.", ""]
        lines += ["| Beat | Vai trò | % thời lượng | Shot | Ghi chú cấu trúc |", "|---|---|---|---|---|"]
        for i, b in enumerate(p["beat_roles"], 1):
            lines.append(f"| {i} | {ROLE_VI.get(b['role'], b['role'])} | {b['startPct']}–{b['endPct']}% | {', '.join(map(str, b['shotIndexes'])) or '—'} | {b.get('note') or ''} |")
        lines += ["", "| Shot | Bắt đầu (%) | Dài (ms) | Archetype | Camera | Chữ | Động từ hình |", "|---|---|---|---|---|---|---|"]
        for s in p["timeline"]["shots"]:
            lines.append(f"| {s['index']} | {s['startPct']} | {s['durMs']} | {s['archetype'] or '—'} | {s['camera']} | {s['text']} | {s['visual_verb'] or '—'} |")
        lz = p["layout_zones"]
        lines += ["", "**Vùng bố cục (tỉ lệ 0–1, [x0,y0,x1,y1]):** " + ", ".join(f"{k}={lz[k]}" for k in ("title", "caption", "subject") if lz.get(k)) + (f"; safe zone `{lz['safeZoneProfile']}`" if lz.get("safeZoneProfile") else ""), ""]
        if p["retention"]["strong"] or p["retention"]["weak"]:
            lines.append("**Giữ chân:** " + "; ".join(f"mạnh {pct(r['startMs'], dur)}–{pct(r['endMs'], dur)}%: {r['why']}" for r in p["retention"]["strong"]) + ("; " if p["retention"]["strong"] and p["retention"]["weak"] else "") + "; ".join(f"yếu {pct(r['startMs'], dur)}–{pct(r['endMs'], dur)}%: {r['why']}" for r in p["retention"]["weak"]))
            lines.append("")
    return "\n".join(lines) + "\n"


def render_skill_md(name: str, scope: str, patterns: list[dict]) -> str:
    hooks = sorted({p["hook_pattern"]["type"] for p in patterns if p.get("hook_pattern")})
    aspects = sorted({p["format"]["aspectRatio"] for p in patterns})
    cpm = [p["timeline"]["cutsPerMin"] for p in patterns]
    med = [p["timeline"]["medianShotMs"] / 1000 for p in patterns]
    durs = [p["format"]["durationMs"] / 1000 for p in patterns]
    lufs = [p["audio"]["integratedLufs"] for p in patterns]
    wps = [p["text_density"]["wordsPerSecond"] for p in patterns]
    trends = sorted({p["timeline"]["pacingTrend"] for p in patterns})
    roles_seq = " → ".join(ROLE_VI.get(b["role"], b["role"]) for b in patterns[0]["beat_roles"])
    desc = (
        f"Áp dụng khuôn cấu trúc video ngắn đo từ {len(patterns)} video tham chiếu: hook {', '.join(hooks) or 'n/a'}, "
        f"{fmt_range(cpm)} cut/phút, shot trung vị {fmt_range(med, 's')}, khung {', '.join(aspects)}. "
        "Dùng khi lên dàn ý, chia beat, đặt nhịp cắt, bố cục chữ và cue âm thanh cho tập mới theo đúng nhịp này. "
        "Không dùng để chép lời thoại, tên riêng, hình ảnh hay footage của video gốc; không thay thế skill giọng vùng miền, "
        "skill kiểm chứng dữ kiện hay video-reference-deconstructor (bước phân tích)."
    )
    rules: list[str] = []
    for p in patterns:
        for r in p["derived_rules"]:
            if r not in rules:
                rules.append(r)
    lines = [
        "---",
        f"name: {name}",
        "description: >-",
        *["  " + ln for ln in textwrap.wrap(desc, 78, break_on_hyphens=False, break_long_words=False)],
        "---",
        "",
        f"# {name}",
        "",
        f"Khuôn cấu trúc sinh tự động bởi `{TOOL}` (scope `{scope}`) từ phân tích clean-room. Chỉ chứa số đo và vai trò; nội dung phải viết mới cho kênh đích.",
        "",
        "## Khi nào dùng / không dùng",
        "",
        "- **Dùng:** chia beat, đặt nhịp cắt, chọn archetype shot, đặt vùng chữ và cue âm thanh cho một tập mới có cùng kiểu hook.",
        "- **Không dùng:** viết lời thoại thay biên kịch, tái tạo hình/âm của video gốc, hay khẳng định dữ kiện. Dữ kiện chưa có nguồn ghi `[CẦN XÁC MINH]`.",
        "",
        "## Số đo chuẩn",
        "",
        "| Chỉ số | Giá trị |",
        "|---|---|",
        f"| Thời lượng | {fmt_range(durs, 's')} |",
        f"| Cut/phút | {fmt_range(cpm)} (xu hướng: {', '.join(trends)}) |",
        f"| Shot trung vị | {fmt_range(med, 's', 2)} |",
        f"| Cắt trong 0–3 s | {fmt_range([p['timeline']['hookWindowCuts'] for p in patterns], '', 0)} |",
        f"| Mật độ lời | {fmt_range(wps, ' từ/s', 2)} |",
        f"| Loudness | {fmt_range(lufs, ' LUFS')} (đích thật lấy theo profile trong `config/qa_profiles.json`) |",
        "",
        "## Chuỗi beat",
        "",
        f"{roles_seq}",
        "",
        "Bảng beat theo % thời lượng, archetype từng shot và vùng bố cục: [references/blueprint_pattern.md](references/blueprint_pattern.md). Số đo máy đọc được: [references/timing_metrics.json](references/timing_metrics.json).",
        "",
        "## Luật rút ra",
        "",
        *[f"{i}. {r}" for i, r in enumerate(rules, 1)],
        "",
        "## Quy trình áp dụng",
        "",
        "1. Nạp ngữ cảnh kênh đích: `python scripts/channel_ctl.py load-context --channel <id> --task script`.",
        "2. Quy đổi % beat sang giây theo thời lượng tập mới; giữ thứ tự vai trò, đổi nội dung.",
        "3. Sinh khung tập: `python -m core.analyzer.promote_ref --ref <ref_dir> to-project --mode new-episode --target-channel <id>` (hoặc tự viết theo bảng).",
        "4. Viết lời mới cho từng slot. Kiểm giọng bằng skill giọng của kênh. Dữ kiện chưa có nguồn: `[CẦN XÁC MINH]`.",
        "5. Dựng, rồi QA bằng `video-core-qa` / `video-audio-5layer`.",
        "",
        "## Clean-room",
        "",
        "- Skill này không chứa câu thoại, tên người/kênh/thương hiệu, khung hình hay media của nguồn (đã qua gate `forbiddenTerms` + trùng 5 từ với transcript + đường dẫn media).",
        "- Nguồn gốc ghi trong `origin.lock.json` cạnh SKILL.md (mã băm, không có nội dung).",
        "",
    ]
    text = "\n".join(lines)
    if len(text.splitlines()) > SKILL_MAX_LINES:
        raise PromoteError(f"SKILL.md vượt {SKILL_MAX_LINES} dòng")
    if len(desc) > SKILL_MAX_DESC:
        raise PromoteError(f"description {len(desc)} ký tự > {SKILL_MAX_DESC}")
    return text


def skill_target(scope: str, name: str) -> tuple[Path, str]:
    if scope == "shared":
        return AGENTS_SKILLS / name, "shared"
    kind, _, ident = scope.partition(":")
    if kind == "blueprint" and SLUG_RE.match(ident or ""):
        if not (BLUEPRINTS / ident / "blueprint.json").is_file():
            raise PromoteError(f"Blueprint '{ident}' không tồn tại")
        return BLUEPRINTS / ident / "skills" / name, scope
    if kind == "channel" and SLUG_RE.match(ident or ""):
        if not (PROJECTS / ident / "channel.manifest.json").is_file():
            raise PromoteError(f"Kênh '{ident}' không có projects/{ident}/channel.manifest.json")
        return PROJECTS / ident / "channel" / "skills" / name, scope
    raise PromoteError("--scope phải là shared | blueprint:<id> | channel:<id>")


def external_skills() -> set[str]:
    lock = STUDIO_ROOT / "skills-lock.json"
    return set((read_json(lock).get("skills") or {}).keys()) if lock.is_file() else set()


def find_skill_dir(name: str) -> Path:
    cands = [AGENTS_SKILLS / name, *BLUEPRINTS.glob(f"*/skills/{name}"), *PROJECTS.glob(f"*/channel/skills/{name}")]
    for c in cands:
        if (c / "SKILL.md").is_file():
            return c
    raise PromoteError(f"--merge-with: không tìm thấy skill '{name}'")


def build_origin_lock(kind: str, name: str, scope: str, patterns: list[dict], files: dict[str, str]) -> dict:
    return {
        "schemaVersion": "1.0",
        "kind": kind,
        "name": name,
        "scope": scope,
        "generatedBy": TOOL,
        "generatedOn": date.today().isoformat(),
        "refs": [
            {"refId": p["refId"], "refBlueprintSha256": p["refBlueprintSha256"], "sourceSha256": p["sourceSha256"], "usage": p["usage"]}
            for p in patterns
        ],
        "files": files,
        "_doc": "Nguồn gốc của tài sản sinh từ video tham chiếu (mã băm, không nội dung). Tách biệt với skills-lock.json.",
    }


def register_skill(name: str) -> None:
    reg = read_json(REGISTRY)
    skills = reg.setdefault("skills", {})
    if name not in skills:
        skills[name] = {"tasks": ["research", "script", "visual", "audio"]}
        pack = reg.setdefault("skillPacks", {}).setdefault("reference", {"title": "Khuôn cấu trúc sinh từ video tham chiếu", "skills": []})
        if name not in pack["skills"]:
            pack["skills"].append(name)
        write_json(REGISTRY, reg)


def cmd_to_skill(ref: Ref, args: argparse.Namespace) -> int:
    name = args.name
    if not SKILL_NAME_RE.match(name) or len(name) > 64:
        raise PromoteError(
            f"--name '{name}' không hợp lệ theo chuẩn Agent Skills: chỉ a-z, 0-9 và '-', không bắt đầu/kết thúc bằng '-', tối đa 64 ký tự "
            "(thư mục bắt đầu bằng '_' bị validate_workspace coi là không phải skill)."
        )
    if name in external_skills():
        raise PromoteError(f"'{name}' là skill cài ngoài (skills-lock.json) — không ghi đè")
    target, scope = skill_target(args.scope, name)
    patterns = [distill(ref)]
    if args.merge_with:
        src = find_skill_dir(args.merge_with)
        refs_dir = src / "references" / "refs"
        if not refs_dir.is_dir():
            raise PromoteError(f"--merge-with '{args.merge_with}' không phải skill sinh từ promote_ref (thiếu references/refs/)")
        for p in sorted(refs_dir.glob("*.pattern.json")):
            pat = read_json(p)
            if pat["refId"] != ref.bp.refId:
                patterns.append(pat)
    if (target / "SKILL.md").is_file() and not args.force and not (args.merge_with and find_skill_dir(args.merge_with) == target):
        raise PromoteError(f"{rel(target)} đã tồn tại (dùng --merge-with {name} để gộp, hoặc --force để ghi lại)")

    skill_md = render_skill_md(name, scope, patterns)
    pattern_md = render_pattern_md(name, patterns)
    gate(ref, [("SKILL.md", skill_md), ("blueprint_pattern.md", pattern_md)])
    timing = {
        "schemaVersion": "1.0",
        "skill": name,
        "refs": [{k: p[k] for k in ("refId", "format", "timeline", "beat_roles", "audio", "text_density", "layout_zones")} for p in patterns],
    }
    files = {
        "SKILL.md": skill_md,
        "references/blueprint_pattern.md": pattern_md,
        "references/timing_metrics.json": json.dumps(timing, ensure_ascii=False, indent=2) + "\n",
        **{f"references/refs/{p['refId']}.pattern.json": json.dumps(p, ensure_ascii=False, indent=2) + "\n" for p in patterns},
    }
    print(f"to-skill → {rel(target)}/  ({len(skill_md.splitlines())} dòng SKILL.md, {len(patterns)} ref)")
    for f in files:
        print(f"  + {f}")
    if args.dry_run:
        print("(dry-run: không ghi)")
        return 0
    if target.exists() and args.force:
        shutil.rmtree(target)
    for f, content in files.items():
        write_text(target / f, content)
    hashes = {f: sha256_bytes(c.encode("utf-8")) for f, c in files.items()}
    write_json(target / "origin.lock.json", build_origin_lock("ref-skill", name, scope, patterns, hashes))
    print("  + origin.lock.json")
    if scope == "shared":
        register_skill(name)
        print(f"  ~ {rel(REGISTRY)} (+skills.{name}, +skillPacks.reference)")
        res = run_script(["scripts/validate_workspace.py", "--sync"])
        print("  validate_workspace --sync: " + ("OK" if res.returncode == 0 else f"FAIL\n{res.stdout}{res.stderr}"))
        if res.returncode != 0:
            return 1
    return 0


# ------------------------------------------------------------------ to-blueprint


def cmd_to_blueprint(ref: Ref, args: argparse.Namespace) -> int:
    bid = args.id
    if not SLUG_RE.match(bid) or bid.startswith("_"):
        raise PromoteError("--id phải là slug a-z0-9- (không bắt đầu bằng '_')")
    target = BLUEPRINTS / bid
    if target.exists() and not args.force:
        raise PromoteError(f"{rel(target)} đã tồn tại (--force để ghi lại)")
    base_id = args.base or ref.bp.suggested_blueprint or "generic-explainer"
    base_path = BLUEPRINTS / base_id / "blueprint.json"
    if not base_path.is_file():
        raise PromoteError(f"Blueprint gốc '{base_id}' không tồn tại")
    base = read_json(base_path)
    pat = distill(ref)
    cat_id = args.category or bid
    profile = pat["format"]["profileGuess"] or base["defaults"]["profile"]
    fw_name = f"{bid}.framework.md"
    fw_rel = f"blueprints/{bid}/skills/{fw_name}"

    bp = json.loads(json.dumps(base))
    bp["id"] = bid
    bp["title"] = args.title or f"Khuôn từ ref {ref.bp.refId} ({pat['hook_pattern']['type'] if pat['hook_pattern'] else 'n/a'})"
    bp["description"] = (
        f"Blueprint sinh từ phân tích tham chiếu {ref.bp.refId}: {pat['timeline']['shotCount']} shot, {pat['timeline']['cutsPerMin']} cut/phút, "
        f"{len(pat['beat_roles'])} beat. Kế thừa part từ '{base_id}'. Chỉ cấu trúc; nội dung viết mới."
    )
    bp["primaryCategory"] = cat_id
    bp["categories"] = [cat_id]
    bp["defaults"]["profile"] = profile
    if profile not in bp["defaults"].get("profiles", []):
        bp["defaults"]["profiles"] = [profile, *bp["defaults"].get("profiles", [])]
    if pat["suggested_packs"]:
        bp["defaults"]["packs"] = pat["suggested_packs"]
        bp["parts"]["packs"]["packs"] = pat["suggested_packs"]
    bp["parts"]["visualTheme"]["tokens"] = {"palette": pat["suggested_theme_tokens"]["palette"], "layoutZones": pat["layout_zones"]}
    cs = bp["parts"]["categorySkills"]
    # Base frameworks stay referenced at their source path (single source of truth); the ref pattern is added on top.
    cs["frameworks"] = [*[f for f in cs.get("frameworks", []) if f != fw_rel], fw_rel]
    bp["contentTemplates"] = "content-templates"
    bp["refOrigin"] = {"refId": ref.bp.refId, "refBlueprintSha256": ref.bp_sha}

    framework = render_pattern_md(bid, [pat]) + "\n## Luật rút ra\n\n" + "\n".join(f"- {r}" for r in pat["derived_rules"]) + "\n"
    brief = (
        "# Brief `{{ITEM_ID}}` — kênh `{{CHANNEL_ID}}` (blueprint `{{BLUEPRINT}}`)\n\n"
        f"Khuôn: {len(pat['beat_roles'])} beat, {pat['timeline']['cutsPerMin']} cut/phút, profile `{{{{PROFILE}}}}`. Xem `{fw_rel}`.\n\n"
        "| Beat | Vai trò | % | Nội dung mới | Dữ kiện / nguồn |\n|---|---|---|---|---|\n"
        + "\n".join(f"| {i} | {ROLE_VI.get(b['role'], b['role'])} | {b['startPct']}–{b['endPct']}% | [VIẾT MỚI] | [CẦN XÁC MINH] |" for i, b in enumerate(pat["beat_roles"], 1))
        + "\n\nĐích: `{{TARGET_PROJECT}}` / `{{TARGET_EPISODES_DIR}}`.\n"
    )
    gate(ref, [("framework", framework), ("brief", brief), ("blueprint.title", bp["title"])])

    cats_path = CONFIG_DIR / "categories.json"
    cats = read_json(cats_path)
    existing = next((c for c in cats.get("categories", []) if c.get("id") == cat_id), None)
    print(f"to-blueprint → {rel(target)}/ (base {base_id}, category {cat_id}{' mới' if existing is None else ' có sẵn'})")
    if args.dry_run:
        print("(dry-run: không ghi)")
        return 0
    if target.exists():
        shutil.rmtree(target)
    base_tpl = BLUEPRINTS / base_id / "content-templates"
    if base_tpl.is_dir():
        shutil.copytree(base_tpl, target / "content-templates")
    write_text(target / "skills" / fw_name, framework)
    write_text(target / "content-templates" / "ref-pattern-brief.md", brief)
    write_json(target / "blueprint.json", bp)
    files = {rel(p).removeprefix(f"blueprints/{bid}/"): sha256_file(p) for p in sorted(target.rglob("*")) if p.is_file()}
    write_json(target / "origin.lock.json", build_origin_lock("ref-blueprint", bid, f"blueprint:{bid}", [pat], files))

    reg = read_json(REGISTRY)
    reg.setdefault("frameworks", {})[fw_name] = ["research", "script", "visual"]
    write_json(REGISTRY, reg)
    if existing is None:
        cats.setdefault("categories", []).append(
            {
                "id": cat_id,
                "parent_id": args.parent,
                "label": args.title or bp["title"],
                "description": bp["description"],
                "color": pat["suggested_theme_tokens"]["palette"][0] if pat["suggested_theme_tokens"]["palette"] else "#64748b",
                "icon": "film",
                "default_profile": profile,
                "default_theme": bp["defaults"].get("theme"),
                "default_packs": bp["defaults"].get("packs", []),
                "order": 99,
                "blueprintPath": f"blueprints/{bid}",
            }
        )
    else:
        existing["blueprintPath"] = f"blueprints/{bid}"
    write_json(cats_path, cats)
    print(f"  + blueprint.json, skills/{fw_name}, content-templates/, origin.lock.json; ~ categories.json, context-registry.json")
    res = run_script(["scripts/channel_ctl.py", "doctor"])
    print("  channel_ctl doctor: " + ("PASS" if res.returncode == 0 else f"FAIL\n{res.stdout[-1500:]}"))
    return res.returncode


# ------------------------------------------------------------------ to-project


def episode_skeleton(ref: Ref, ep: str, title: str, fps: float, profile: str | None) -> dict[str, Any]:
    bp, dur = ref.bp, ref.dur_ms
    arche = {a.shotIndex: a for a in bp.shot_archetypes}
    role_of: dict[int, str] = {}
    for b in bp.beat_roles:
        for i in b.shotIndexes:
            role_of.setdefault(i, b.role)
    to_f = lambda ms: int(round(ms * fps / 1000))  # noqa: E731
    shots = bp.timeline.shots
    scene_ids = {s.index: f"{ep}-s{s.index:02d}" for s in shots}
    wps = bp.text_density.wordsPerSecond

    scenes, timeline = [], []
    for s in shots:
        a = arche.get(s.index)
        start_f, end_f = to_f(s.startMs), to_f(s.endMs)
        scenes.append(
            {
                "id": scene_ids[s.index],
                "label": f"[CẦN ĐẶT TÊN] {a.archetype if a and a.archetype else 'shot'}",
                "purpose": role_of.get(s.index, "context"),
                "spaceType": a.archetype if a else None,
                "eraMode": "neutral",
                "props": [],
                "durationSec": round(s.durMs / 1000, 3),
                "_slot": {
                    "startMs": s.startMs,
                    "endMs": s.endMs,
                    "camera": a.camera if a else "unknown",
                    "text": a.text if a else "none",
                    "visual_verb": a.visual_verb if a else None,
                    "asset": None,
                },
            }
        )
        timeline.append({"id": scene_ids[s.index], "from": start_f, "dur": end_f - start_f})
    manifest = {
        "ep": ep,
        "name": ep,
        "title": title,
        "profileId": profile,
        "fps": fps,
        "durationInFrames": to_f(dur),
        "timeline": timeline,
        "scenes": scenes,
        "_ref": {"refId": bp.refId, "refBlueprintSha256": ref.bp_sha, "note": "Khung sinh từ promote_ref; asset/VO để trống, viết mới."},
    }

    beats, cut_key = [], {}
    for i, b in enumerate(bp.beat_roles, 1):
        first = b.shotIndexes[0] if b.shotIndexes else next((s.index for s in shots if s.startMs <= b.startMs < s.endMs), 1)
        beats.append({"key": f"b{i:02d}_{b.role}", "scene": scene_ids.get(first, scene_ids[1]), "t": round(b.startMs / 1000, 3), "what": f"[VIẾT MỚI] {ROLE_VI.get(b.role, b.role)}"})
    for s in shots[1:]:
        key = f"cut{s.index:02d}"
        cut_key[s.index] = key
        beats.append({"key": key, "scene": scene_ids[s.index], "t": round(s.startMs / 1000, 3), "what": f"Cắt vào shot {s.index}"})
    beats.sort(key=lambda x: (x["t"], x["key"]))

    sil = set(bp.audio.silencesBeforeCutsMs)
    hero = [
        {"id": f"{b['key']}_hit", "asset": None, "beat": b["key"], "offset_s": 0.0, "anchor": "vo", "gain_db": -12.0, "group": b["key"]}
        for b in beats
        if not b["key"].startswith("cut") and b["t"] > 0
    ]
    ui = []
    for s in shots[1:]:
        cue = {"id": f"{cut_key[s.index]}_whoosh", "asset": None, "beat": cut_key[s.index], "offset_s": -0.08, "time_s": round(s.startMs / 1000, 3), "anchor": "vo", "gain_db": -14.0}
        if s.startMs in sil:
            cue.update({"bgm_drop_before_ms": 250, "bgm_drop_db": -8.0})
        ui.append(cue)
    sheet = {
        "episode": ep,
        "title": title,
        "total_duration_s": round(dur / 1000, 3),
        "intro_outro": "none",
        "bus1_vo": {"asset": None, "start_s": 0.0, "gain_db": 0.0, "_todo": "Thu/tổng hợp VO mới theo script.md"},
        "bus2_hero_sfx": hero,
        "bus3_ui_sfx": ui,
        "bus4_ambience": [{"id": "amb_bed", "asset": None, "start_s": 0.0, "end_s": round(dur / 1000, 3), "gain_db": -28.0}],
        "bus5_bgm": [
            {
                "id": "bgm_main",
                "asset": None,
                "start_s": 0.0,
                "gain_db": -18.0,
                "bpm_hint": bp.audio.bpm,
                "duck_under_vo": bp.audio_dynamics.voDucking,
                "drops_ms": bp.audio_dynamics.musicDropMs,
            }
        ],
    }
    AudioCueSheetModel.model_validate(sheet)

    md = [
        f"# {title} — `{ep}`",
        "",
        f"> Khung sinh bởi `{TOOL}` từ ref `{bp.refId}` (chỉ cấu trúc). Viết mới toàn bộ lời và chữ trên màn hình.",
        "> Mọi tên riêng, số liệu, địa điểm, giá, giờ chưa có nguồn trong brief: ghi `[CẦN XÁC MINH]`.",
        "",
    ]
    if bp.hook_pattern:
        hp = bp.hook_pattern
        md += [f"**Hook mẫu:** `{hp.type}` — hình *{hp.visual_verb}*, chữ theo mẫu `{hp.text_on_screen}`; hứa hẹn: {hp.promise}.", ""]
    for i, b in enumerate(bp.beat_roles, 1):
        secs = (b.endMs - b.startMs) / 1000
        budget = f"~{int(round(secs * wps))} từ" if wps else "[ước lượng số từ]"
        md += [f"## Beat {i} — {ROLE_VI.get(b.role, b.role)} · {b.startMs / 1000:.2f}–{b.endMs / 1000:.2f}s ({secs:.1f}s, {budget})", ""]
        if b.note:
            md += [f"_Cấu trúc:_ {b.note}", ""]
        md += ["| Shot | Thời gian | Hình (archetype · camera · chữ) | VO | Text-on-screen |", "|---|---|---|---|---|"]
        for idx in b.shotIndexes or [s.index for s in shots if b.startMs <= s.startMs < b.endMs]:
            s = next((x for x in shots if x.index == idx), None)
            if s is None:
                continue
            a = arche.get(idx)
            md.append(f"| {scene_ids[idx]} | {s.startMs / 1000:.2f}–{s.endMs / 1000:.2f}s | {a.archetype if a else '—'} · {a.camera if a else '—'} · {a.text if a else '—'} | [VO — VIẾT MỚI] | [TEXT — VIẾT MỚI] |")
        md += ["", "- Dữ kiện: [CẦN XÁC MINH]", ""]
    md += ["## Luật nhịp phải giữ", "", *[f"- {r}" for r in bp.derived_rules], ""]
    script = "\n".join(md)

    origin = {
        "schemaVersion": "1.0",
        "generatedBy": TOOL,
        "generatedOn": date.today().isoformat(),
        "refId": bp.refId,
        "refBlueprintSha256": ref.bp_sha,
        "sourceSha256": bp.source.sha256,
        "usage": bp.source.usage,
        "files": {},
    }
    return {"script.md": script, "scene_manifest.json": manifest, "beats.json": beats, "audio_cue_sheet.json": sheet, "ref_origin.json": origin}


def next_episode_id(ep_dir: Path) -> str:
    used = {int(p.name[2:]) for p in ep_dir.glob("ep*") if p.is_dir() and EP_RE.match(p.name)}
    n = 1
    while n in used:
        n += 1
    return f"ep{n:02d}"


def cmd_to_project(ref: Ref, args: argparse.Namespace) -> int:
    if args.mode == "new-channel":
        cid = args.id
        if not cid or not SLUG_RE.match(cid):
            raise PromoteError("new-channel cần --id <slug a-z0-9_->")
        if (PROJECTS / cid).exists():
            raise PromoteError(f"projects/{cid}/ đã tồn tại (dùng --mode new-episode --target-channel {cid})")
        blueprint = args.blueprint or ref.bp.suggested_blueprint or "generic-explainer"
        if not (BLUEPRINTS / blueprint / "blueprint.json").is_file():
            raise PromoteError(f"Blueprint '{blueprint}' không tồn tại")
    else:
        cid = args.target_channel or args.id
        if not cid or not (PROJECTS / cid / "project.config.json").is_file():
            raise PromoteError("new-episode cần --target-channel <id> là kênh có projects/<id>/project.config.json")
        blueprint = None

    ep_root = PROJECTS / cid / "episodes"
    ep = args.ep or (next_episode_id(ep_root) if ep_root.is_dir() else "ep01")
    if not EP_RE.match(ep):
        raise PromoteError("--ep phải dạng ep01")
    ep_dir = ep_root / ep
    if ep_dir.exists() and any(p.name != ".gitkeep" for p in ep_dir.iterdir()):
        raise PromoteError(f"{rel(ep_dir)} đã có dữ liệu — không ghi đè")
    title = args.title or f"[CẦN ĐẶT TIÊU ĐỀ] {ep}"
    cfg_profile = None
    if args.mode == "new-episode":
        cfg_profile = read_json(PROJECTS / cid / "project.config.json").get("default_profile")
    profile = cfg_profile or ref.bp.format.profileGuess
    files = episode_skeleton(ref, ep, title, ref.bp.format.fps, profile)
    gate(ref, [("script.md", files["script.md"])])

    print(f"to-project ({args.mode}) → {rel(ep_dir)}/" + (f"  [channel_ctl new --blueprint {blueprint}]" if blueprint else ""))
    for f in files:
        print(f"  + {f}")
    if args.dry_run:
        print("(dry-run: không ghi)")
        return 0
    if args.mode == "new-channel":
        cmd = ["scripts/channel_ctl.py", "new", "--id", cid, "--blueprint", blueprint]
        if args.title:
            cmd += ["--title", args.title]
        res = run_script(cmd)
        print(res.stdout.rstrip())
        if res.returncode != 0:
            raise PromoteError(f"channel_ctl new lỗi:\n{res.stdout}{res.stderr}")
    origin = files.pop("ref_origin.json")
    for f, data in files.items():
        if isinstance(data, str):
            write_text(ep_dir / f, data)
        else:
            write_json(ep_dir / f, data)
        origin["files"][f] = sha256_file(ep_dir / f)
    write_json(ep_dir / "ref_origin.json", origin)
    if args.register or args.mode == "new-channel":
        cfg_path = PROJECTS / cid / "project.config.json"
        cfg = read_json(cfg_path)
        ids = cfg.setdefault("episode_ids", [])
        if ep not in ids:
            ids.append(ep)
            write_json(cfg_path, cfg)
            print(f"  ~ {rel(cfg_path)} (+episode_ids {ep})")
    else:
        print(f"  (chưa đăng ký {ep} vào project.config.json; thêm --register khi sẵn sàng)")
    return 0


# ------------------------------------------------------------------ cli


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Nhân bản phân tích tham chiếu thành Skill / Blueprint / Project (clean-room).")
    ap.add_argument("--ref", required=True, help="thư mục ref (chứa ref_blueprint.json status=complete)")
    ap.add_argument("--dry-run", action="store_true")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("to-skill")
    p.add_argument("--name", required=True)
    p.add_argument("--scope", required=True, help="shared | blueprint:<id> | channel:<id>")
    p.add_argument("--merge-with", help="gộp các ref của một skill đã sinh trước đó")
    p.add_argument("--force", action="store_true")

    p = sub.add_parser("to-blueprint")
    p.add_argument("--id", required=True, help="slug blueprint (mặc định cũng là category id)")
    p.add_argument("--category", help="category id (mặc định = --id)")
    p.add_argument("--parent", help="parent_id khi tạo category mới")
    p.add_argument("--base", help="blueprint gốc để kế thừa part (mặc định suggested_blueprint hoặc generic-explainer)")
    p.add_argument("--title")
    p.add_argument("--force", action="store_true")

    p = sub.add_parser("to-project")
    p.add_argument("--id", help="slug kênh mới (new-channel)")
    p.add_argument("--mode", required=True, choices=["new-channel", "new-episode"])
    p.add_argument("--target-channel")
    p.add_argument("--blueprint")
    p.add_argument("--ep")
    p.add_argument("--title")
    p.add_argument("--register", action="store_true", help="new-episode: thêm ep vào project.config.json episode_ids")

    args = ap.parse_args(argv)
    try:
        ref = Ref(Path(args.ref))
        if args.cmd == "to-skill":
            return cmd_to_skill(ref, args)
        if args.cmd == "to-blueprint":
            return cmd_to_blueprint(ref, args)
        return cmd_to_project(ref, args)
    except PromoteError as exc:
        print(f"Lỗi: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())

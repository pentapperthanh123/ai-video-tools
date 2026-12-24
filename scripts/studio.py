"""Studio CLI — one entry point for every project (Windows-safe: pathlib, UTF-8, no shell pipes).

  python scripts/studio.py audit          --project <slug>
  python scripts/studio.py build-pack-list
  python scripts/studio.py check-boundaries
  python scripts/studio.py render-stills  --project <slug> [--ep ep01]
  python scripts/studio.py render         --project <slug> --ep ep01 [--profile <id>] [--concurrency N]
  python scripts/studio.py qa-layout      --project <slug> --ep ep01 [--profile <id>]
  python scripts/studio.py qa-video       --project <slug> --ep ep01 [--profile <id>]
  python scripts/studio.py qa-audio       --project <slug> --ep ep01 [--profile <id>]
  python scripts/studio.py mix            --project <slug> --ep ep01 [--profile <id>]
  python scripts/studio.py benchmark      --project <slug> --composition <id>

RenderJob pipeline (one data-driven composition, projects/<slug>/jobs/*.json; see core/EXTENDING.md):
  python scripts/studio.py list
  python scripts/studio.py validate       --project <slug> --job <job.json>
  python scripts/studio.py audio          --project <slug> --job <job.json> [--mock-tts [tone|silent]] [--stems]
  python scripts/studio.py stills         --project <slug> --job <job.json> [--frames 0,45]
  python scripts/studio.py render         --project <slug> --job <job.json>
  python scripts/studio.py qa             --project <slug> --job <job.json>
  python scripts/studio.py pipeline       --project <slug> --job <job.json> [--dry-run] [--mock-tts [tone|silent]] [--stems]

Project slug defaults to config/studio.config.json "default_project".
"""

from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from core.contracts.models import ProjectConfig, QaRuleSet  # noqa: E402
from core.paths import ENGINE_ROOT, STUDIO_ROOT, list_projects, load_project, profile as qa_profile  # noqa: E402

NODE = shutil.which("node") or "node"
PNPM = shutil.which("pnpm") or shutil.which("pnpm.cmd")
NPX = shutil.which("npx") or shutil.which("npx.cmd") or "npx"


def run(cmd: list[str], cwd: Path, project: str | None = None) -> int:
    env = dict(os.environ)
    if project:
        env["STUDIO_PROJECT"] = project  # remotion.config.ts → public dir of this project
    print(f"$ {' '.join(str(c) for c in cmd)}  (cwd={cwd.relative_to(STUDIO_ROOT).as_posix() or '.'})", flush=True)
    return subprocess.run([str(c) for c in cmd], cwd=str(cwd), env=env, check=False).returncode


def py(script: str, *args: str) -> list[str]:
    return [sys.executable, str(STUDIO_ROOT / script), *args]


# ---------------------------------------------------------------- audit
def cmd_audit(a) -> int:
    proj = load_project(a.project)
    problems: list[str] = []
    try:
        ProjectConfig.model_validate(proj.config)
    except Exception as exc:  # pydantic.ValidationError
        problems.append(f"project.config.json invalid: {exc}")
    rules_path = proj.path("qa_rules")
    if rules_path.is_file():
        try:
            QaRuleSet.model_validate_json(rules_path.read_text(encoding="utf-8"))
        except Exception as exc:
            problems.append(f"qa_rules.json invalid: {exc}")
    for p in proj.config.get("profiles", []):
        qa_profile(p)
    rows = []
    for ep_dir_name in proj.episode_ids:
        d = proj.episodes / ep_dir_name
        short = proj.short_name(ep_dir_name)
        out = d / "out"
        row = {
            "episode": ep_dir_name,
            "short": short,
            "data_dir": d.is_dir(),
            "src_dir": proj.src_episode_dir(ep_dir_name).is_dir(),
            "scenes_png": len(list((d / "scenes").glob("*.png"))) if (d / "scenes").is_dir() else 0,
            "cue_sheet": (d / proj.cue_sheet_name(ep_dir_name)).is_file(),
            "qa_profile": proj.qa_profile_id(ep_dir_name),
            "master_mp3": (proj.public / "audio" / f"{short}-master.mp3").is_file(),
            "srt": (proj.public / "subtitles" / f"{short}.srt").is_file(),
            "final_mp4": (out / f"{short}_final_candidate.mp4").is_file() or (out / f"{ep_dir_name}_final_candidate.mp4").is_file(),
        }
        rows.append(row)
        if not row["data_dir"]:
            problems.append(f"missing episode data dir {proj.rel(d)}")
    for key in ("public", "entities", "sources_audio"):
        if not proj.path(key).exists():
            problems.append(f"missing {key}: {proj.rel(proj.path(key))}")
    print(f"project {proj.slug}: theme={proj.config['theme']} packs={proj.config['packs']} default_profile={proj.config['default_profile']}")
    hdr = ["episode", "short", "data_dir", "src_dir", "scenes_png", "cue_sheet", "qa_profile", "master_mp3", "srt", "final_mp4"]
    print(" | ".join(hdr))
    for r in rows:
        print(" | ".join(str(r[h]) for h in hdr))
    report = {"project": proj.slug, "episodes": rows, "problems": problems}
    out = proj.audit / "studio_audit.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"problems: {len(problems)}" + ("".join(f"\n  - {p}" for p in problems)))
    print(f"-> {proj.rel(out)}")
    return 1 if problems else 0


# ---------------------------------------------------------------- registries
PACK_CONST_RE = re.compile(r"export const (\w+): PackManifest")
STATUS_RE = re.compile(r'status:\s*"(\w+)"')


def cmd_build_pack_list(_a) -> int:
    # Only projects with a render entry: draft channels scaffolded by channel_ctl.py (no src/ yet) must not
    # produce an import of a missing module in projects.generated.ts.
    projects = [s for s in list_projects() if any((STUDIO_ROOT / "projects" / s / "src" / f"index.{ext}").is_file() for ext in ("tsx", "ts"))]
    packs = []
    for c in sorted((STUDIO_ROOT / "packs").glob("*/pack.contract.ts")):
        txt = c.read_text(encoding="utf-8")
        m = PACK_CONST_RE.search(txt)
        s = STATUS_RE.search(txt)
        if not m:
            print(f"  skip {c.parent.name}: no `export const X: PackManifest`")
            continue
        packs.append({"id": c.parent.name, "const": m.group(1), "status": s.group(1) if s else "?"})
    gen = ENGINE_ROOT / "src"
    lines = [
        "// AUTO-GENERATED by `python scripts/studio.py build-pack-list` — do not edit by hand.",
        "// Lists every projects/<slug>/src/index.tsx so adding a channel never touches core/.",
        'import type { StudioProject } from "@core/engine/types";',
    ]
    lines += [f'import P{i} from "@projects/{slug}/src";' for i, slug in enumerate(projects)]
    lines += ["", f"export const PROJECTS: readonly StudioProject[] = [{', '.join(f'P{i}' for i in range(len(projects)))}];", ""]
    req = {slug: load_project(slug).config.get("packs", []) for slug in projects}
    lines += ["/** Packs each project declares in project.config.json (validated by the PackRegistry at load). */", f"export const PROJECT_PACKS: Readonly<Record<string, readonly string[]>> = {json.dumps(req, ensure_ascii=False)};", ""]
    (gen / "projects.generated.ts").write_text("\n".join(lines), encoding="utf-8")
    plines = [
        "// AUTO-GENERATED by `python scripts/studio.py build-pack-list` — do not edit by hand.",
        'import { PackRegistry } from "@core/engine/PackRegistry";',
    ]
    plines += [f'import {{ {p["const"]} }} from "@packs/{p["id"]}/pack.contract";' for p in packs]
    plines += ["", "export const PACK_REGISTRY = new PackRegistry()" + "".join(f"\n  .register({p['const']})" for p in packs) + ";", ""]
    (gen / "packs.generated.ts").write_text("\n".join(plines), encoding="utf-8")
    missing = [(slug, pid) for slug, ids in req.items() for pid in ids if pid not in {p["id"] for p in packs}]
    stub_used = [(slug, pid) for slug, ids in req.items() for pid in ids if any(p["id"] == pid and p["status"] != "active" for p in packs)]
    summary = {"projects": projects, "packs": packs, "project_packs": req, "missing": missing, "stub_used": stub_used}
    out = STUDIO_ROOT / "audit" / "pack_list.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"projects ({len(projects)}): {', '.join(projects)}")
    for p in packs:
        print(f"  pack {p['id']:18s} {p['status']}")
    print("-> video/src/projects.generated.ts, video/src/packs.generated.ts, audit/pack_list.json")
    if missing or stub_used:
        print(f"ERROR missing={missing} stub_used={stub_used}")
        return 1
    return 0


def cmd_check_boundaries(_a) -> int:
    return run(py("scripts/check_boundaries.py"), STUDIO_ROOT)


# ---------------------------------------------------------------- render
def cmd_render_stills(a) -> int:
    proj = load_project(a.project)
    args = [NODE, "scripts/render-stills.mjs", "--project", proj.slug]
    if a.ep:
        args += ["--ep", a.ep]
    if getattr(a, "id", None):
        args += ["--id", a.id]
    if a.out_root:
        args += ["--out-root", str(Path(a.out_root).resolve())]
    if a.props:
        p = Path(a.props)
        args += ["--props", str(p.resolve()) if p.is_file() else a.props]
    return run(args, ENGINE_ROOT, proj.slug)


def cmd_render(a) -> int:
    if a.job:
        return job_stages(a, ("render", "lock"))
    if not a.ep:
        print("render cần --ep <tập> hoặc --job <file>")
        return 2
    proj = load_project(a.project)
    prof = a.profile or proj.config["default_profile"]
    if prof not in proj.config.get("profiles", [prof]):
        print(f"profile {prof} not enabled for {proj.slug} (profiles: {proj.config.get('profiles')})")
        return 2
    args = [NODE, "scripts/render-videos.mjs", "--project", proj.slug, "--ep", a.ep, "--profile", prof]
    if a.concurrency:
        args += ["--concurrency", str(a.concurrency)]
    if a.out_root:
        args += ["--out-root", str(Path(a.out_root).resolve())]
    if a.props:
        p = Path(a.props)
        args += ["--props", str(p.resolve()) if p.is_file() else a.props]
    code = run(args, ENGINE_ROOT, proj.slug)
    if code or a.out_root:
        return code
    return run(py("core/audio/remux_master.py", "--project", proj.slug, "--ep", a.ep, "--video", str(video_path(proj, a.ep, prof)), "--profile", prof), STUDIO_ROOT)


def video_path(proj, ep: str, prof: str) -> Path:
    out = proj.ep_dir(ep) / "out"
    name = f"{ep}_final_candidate.mp4" if prof == proj.config["default_profile"] else f"{ep}_final_candidate_{prof}.mp4"
    return out / name


# ---------------------------------------------------------------- QA
def cmd_qa_layout(a) -> int:
    if importlib.util.find_spec("shapely") is None:  # the browser is Remotion's own Chromium; Playwright is not used
        print("BLOCKED: qa-layout --ep cần shapely (chưa cài): python -m pip install shapely. RenderJob không cần: `studio.py qa --job`.")
        return 2
    proj = load_project(a.project)
    args = py("core/qa/layout_logic_qa.py", "--project", proj.slug, "--ep", a.ep, "--run-dom")
    if a.profile:
        args += ["--profile", a.profile]
    return run(args, STUDIO_ROOT)


def cmd_qa_video(a) -> int:
    proj = load_project(a.project)
    prof = a.profile or proj.config["default_profile"]  # which render (file name)
    qa_prof = a.profile or proj.qa_profile_id(a.ep)      # which limits (episode override, e.g. a long cut)
    mp4 = Path(a.video) if a.video else video_path(proj, a.ep, prof)
    if not mp4.is_file():
        print(f"BLOCKED: video not found: {mp4} (run `studio.py render` first)")
        return 2
    d = proj.ep_dir(a.ep)
    args = py("core/qa/video_qa_probe.py", str(mp4), "--project", proj.slug, "--profile", qa_prof)
    beats = d / "beats.json"
    cues = d / "out" / f"{d.name}_cues_resolved.json"
    if beats.is_file():
        args += ["--beats", str(beats)]
    if cues.is_file():
        args += ["--cues", str(cues)]
    return run(args, STUDIO_ROOT)


def cmd_qa_audio(a) -> int:
    proj = load_project(a.project)
    extra = ["--profile", a.profile] if a.profile else []
    return run(py("core/audio/audio_qa_check.py", "--project", proj.slug, "--episode", proj.episode_dir_name(a.ep), *extra), STUDIO_ROOT)


def cmd_mix(a) -> int:
    proj = load_project(a.project)
    extra = ["--profile", a.profile] if a.profile else []
    return run(py("core/audio/build_audio_mix.py", "--project", proj.slug, "--episode", proj.episode_dir_name(a.ep), *extra), STUDIO_ROOT)


def cmd_benchmark(a) -> int:
    proj = load_project(a.project)
    runner = [PNPM, "exec"] if PNPM else [NPX]
    args = [*runner, "remotion", "benchmark", "src/index.ts", "--codec", "h264", "--runs", str(a.runs)]
    comp_idx = len(runner) + 2
    if a.composition:
        args.insert(comp_idx, a.composition)  # positional composition id (no --compositions flag)
    if a.concurrencies:
        args += ["--concurrencies", a.concurrencies]
    if a.props:
        args.append(f"--props={Path(a.props).resolve()}")
    return run(args, ENGINE_ROOT, proj.slug)


# ---------------------------------------------------------------- RenderJob pipeline
def cmd_list(_a) -> int:
    for slug in list_projects():
        proj = load_project(slug)
        jobs = [p.stem for p in sorted((proj.root / "jobs").glob("*.json")) if not p.name.startswith("_")]
        print(f"{slug:20s} {proj.config.get('status', '?'):9s} {len(proj.episode_ids):2d} tập  theme={proj.config['theme']}  jobs: {', '.join(jobs) or '—'}")
    return 0


def open_job(a):
    from core.jobs.pipeline import JobRun

    return JobRun(load_project(a.project), Path(a.job), mock=getattr(a, "mock_tts", None), stems=True if getattr(a, "stems", False) else None, concurrency=getattr(a, "concurrency", None))


def job_guard(fn) -> int:
    """Job mistakes are printed as a list and exit 1; missing files or tools exit 2."""
    from core.jobs.pipeline import JobError

    try:
        return fn()
    except JobError as exc:
        print(f"LỖI: {exc}")
        for i in exc.issues:
            print(f"  {i['level']:5s} [{i['code']}] {i['at']}: {i['message']}")
        return 1
    except (OSError, ValueError, KeyError, RuntimeError) as exc:
        print(f"LỖI: {exc}")
        return 2


def print_stage(name: str, r: dict) -> None:
    detail = {k: v for k, v in r.items() if k not in ("status", "seconds", "warnings", "issues", "manual_review", "measurements", "defects")}
    print(f"{r['status']:8s} {name:10s} {r['seconds']:6.1f}s  {json.dumps(detail, ensure_ascii=False)}", flush=True)
    for w in r.get("warnings", []):
        print(f"           cảnh báo {w}")
    # the same problem shows up in several frames: print it once
    lines = [f"{i.get('level') or i['severity']} [{i.get('code') or i['category']}] {i.get('at', '')} {i.get('message') or i['detail']}" for i in [*r.get("issues", []), *r.get("defects", [])]]
    for line in dict.fromkeys(lines):
        print(f"           {line}")
    for m in {(m["code"], m["at"], m["message"]) for m in r.get("manual_review", [])}:
        print(f"           MANUAL_REVIEW [{m[0]}] {m[1]}: {m[2]}")


def job_stages(a, stages: tuple[str, ...]) -> int:
    def go() -> int:
        results = open_job(a).run(stages, print_stage)
        return 0 if all(r["status"] == "PASS" for r in results.values()) else 1

    return job_guard(go)


def cmd_job_validate(a) -> int:
    def go() -> int:
        run_ = open_job(a)
        report = run_.check()
        for i in report["issues"]:
            print(f"  {i['level']:5s} [{i['code']}] {i['at']}: {i['message']}")
        print(f"{'OK' if report['ok'] else 'SAI'}: {run_.id}")
        return 0 if report["ok"] else 1

    return job_guard(go)


def cmd_job_stills(a) -> int:
    if not a.frames:
        return job_stages(a, ("stills", "qa-layout"))

    def go() -> int:
        run_ = open_job(a)
        print(json.dumps(run_.stills([int(x) for x in a.frames.split(",")]), ensure_ascii=False))
        return 0

    return job_guard(go)


def cmd_pipeline(a) -> int:
    from core.jobs.pipeline import STAGES

    if not a.dry_run:
        return job_stages(a, STAGES)

    def go() -> int:
        run_ = open_job(a)
        with tempfile.TemporaryDirectory() as t:
            normal = Path(t) / "job.json"
            report = run_.check(normal)
            for i in report["issues"]:
                print(f"  {i['level']:5s} [{i['code']}] {i['at']}: {i['message']}")
            if not report["ok"]:
                return 1
            job = json.loads(normal.read_text(encoding="utf-8"))
        p = job["profile"]
        print(f"{run_.id}: {p['id']} {p['width']}x{p['height']}@{p['fps']}, theme {job['theme']['id']}, {len(job['scenes'])} cảnh, {sum(len(s['turns']) for s in job['scenes'])} lượt thoại, TTS {a.mock_tts or job.get('audio', {}).get('ttsProvider', 'silent_mock')}")
        print(f"sẽ chạy: {' → '.join(STAGES)}")
        print(f"sẽ ghi: {run_.project.rel(run_.out)}/ (chưa ghi gì)")
        return 0

    return job_guard(go)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    def add(name, fn, ep=False, ep_required=True, profile=False):
        p = sub.add_parser(name)
        p.add_argument("--project", default=None)
        if ep:
            p.add_argument("--ep", required=ep_required)
        if profile:
            p.add_argument("--profile", default=None)
        p.set_defaults(fn=fn)
        return p

    add("audit", cmd_audit)
    sub.add_parser("build-pack-list").set_defaults(fn=cmd_build_pack_list)
    sub.add_parser("check-boundaries").set_defaults(fn=cmd_check_boundaries)
    p = add("render-stills", cmd_render_stills, ep=True, ep_required=False)
    p.add_argument("--id", default=None, help="specific still composition id (e.g. ep01-3d-cover)")
    p.add_argument("--out-root", default=None)
    p.add_argument("--props", default=None)
    p = add("render", cmd_render, ep=True, ep_required=False, profile=True)
    p.add_argument("--job", default=None, help="RenderJob JSON (instead of --ep); needs the audio step first")
    p.add_argument("--concurrency", type=int, default=None)
    p.add_argument("--out-root", default=None)
    p.add_argument("--props", default=None, help="JSON string or path to JSON props override (e.g. subtitle effects)")
    add("qa-layout", cmd_qa_layout, ep=True, profile=True)
    p = add("qa-video", cmd_qa_video, ep=True, profile=True)
    p.add_argument("--video", default=None, help="explicit video path (default: the rendered candidate)")
    add("qa-audio", cmd_qa_audio, ep=True, profile=True)
    add("mix", cmd_mix, ep=True, profile=True)
    p = add("benchmark", cmd_benchmark)
    p.add_argument("--composition", default=None)
    p.add_argument("--runs", type=int, default=2)
    p.add_argument("--concurrencies", default=None, help='e.g. "2,4,6"')
    p.add_argument("--props", default=None, help="props FILE, e.g. projects/<slug>/out/<job>/job.final.json with --composition studio-render")
    sub.add_parser("list", help="projects and their jobs").set_defaults(fn=cmd_list)

    def add_job(name, fn, tts=False):
        p = add(name, fn)
        p.add_argument("--job", required=True, help="projects/<slug>/jobs/<job>.json")
        if tts:
            p.add_argument("--mock-tts", nargs="?", const="tone", choices=("tone", "silent"), default=None, help="offline voice: hum (default) or silence")
            p.add_argument("--stems", action="store_true", help="write stems/ (vo, sfx_amb, bgm, me_no_vo)")
        return p

    add_job("validate", cmd_job_validate, tts=True)
    add_job("audio", lambda a: job_stages(a, ("validate", "audio", "qa-audio")), tts=True)
    add_job("stills", cmd_job_stills).add_argument("--frames", default=None, help="e.g. 0,45 (default: middle and end of every scene, with layout QA)")
    add_job("qa", lambda a: job_stages(a, ("qa-layout", "qa-audio", "qa-video")))
    p = add_job("pipeline", cmd_pipeline, tts=True)
    p.add_argument("--dry-run", action="store_true", help="validate and print the plan, write nothing")
    p.add_argument("--concurrency", type=int, default=None)
    a = ap.parse_args()
    return a.fn(a)


if __name__ == "__main__":
    raise SystemExit(main())

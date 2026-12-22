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

Project slug defaults to config/studio.config.json "default_project".
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from core.contracts.models import ProjectConfig, QaRuleSet  # noqa: E402
from core.paths import ENGINE_ROOT, STUDIO_ROOT, list_projects, load_project, profile as qa_profile  # noqa: E402

NODE = shutil.which("node") or "node"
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
    projects = list_projects()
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
    if a.out_root:
        args += ["--out-root", str(Path(a.out_root).resolve())]
    if a.props:
        p = Path(a.props)
        args += ["--props", str(p.resolve()) if p.is_file() else a.props]
    return run(args, ENGINE_ROOT, proj.slug)


def cmd_render(a) -> int:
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
    return run(args, ENGINE_ROOT, proj.slug)


def video_path(proj, ep: str, prof: str) -> Path:
    out = proj.ep_dir(ep) / "out"
    name = f"{ep}_final_candidate.mp4" if prof == proj.config["default_profile"] else f"{ep}_final_candidate_{prof}.mp4"
    return out / name


# ---------------------------------------------------------------- QA
def cmd_qa_layout(a) -> int:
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
    args = [NPX, "remotion", "benchmark", "src/index.ts", "--codec", "h264", "--runs", str(a.runs)]
    if a.composition:
        args.insert(4, a.composition)  # positional composition id (no --compositions flag)
    if a.concurrencies:
        args += ["--concurrencies", a.concurrencies]
    return run(args, ENGINE_ROOT, proj.slug)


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
    p.add_argument("--out-root", default=None)
    p = add("render", cmd_render, ep=True, profile=True)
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
    a = ap.parse_args()
    return a.fn(a)


if __name__ == "__main__":
    raise SystemExit(main())

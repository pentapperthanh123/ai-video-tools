"""Runs one RenderJob end to end. CLI: scripts/studio.py validate | audio | stills | render | qa | pipeline --job <file>.

Outputs of a job: projects/<slug>/out/<job-id>/
  job.json (normalised) · job.final.json (props file: timings + masterSrc) · master.wav · stems/ · stills/ ·
  geometry.json · qa/ · <job-id>.mp4 · render.lock.json · status.json
Every check ends as PASS, FAIL, BLOCKED (a tool or input is missing) or MANUAL_REVIEW, never as a silent PASS.
"""

from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path

from core.audio.job_audio import provider_capabilities, run_audio_stage
from core.audio.tts_adapter import ChannelSecrets
from core.io.atomic_store import read_json, update_json, write_json
from core.jobs.build import QA_ACCEPT_KEY, channel_pronunciation, load_job, preflight
from core.paths import ENGINE_ROOT, STUDIO_ROOT, Project

STAGES = ("validate", "audio", "stills", "qa-layout", "render", "qa-audio", "qa-video", "lock")
NODE = shutil.which("node") or "node"


class JobError(RuntimeError):
    """The job itself is wrong; .issues lists why."""

    def __init__(self, message: str, issues: list[dict] | None = None):
        super().__init__(message)
        self.issues = issues or []


def sha_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def sha_tree(root: Path) -> str:
    """One hash for a folder: relative paths and contents, line endings ignored for text (Git may convert them)."""
    h = hashlib.sha256()
    for f in sorted(p for p in root.rglob("*") if p.is_file()):
        h.update(f.relative_to(root).as_posix().encode("utf-8") + b"\0" + f.read_bytes().replace(b"\r\n", b"\n") + b"\0")
    return h.hexdigest()


def sha_json(data: object) -> str:
    return hashlib.sha256(json.dumps(data, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()


def validate(raw: dict, *, pronunciation: dict | None = None, provide: list[str] | None = None, out: Path | None = None) -> dict:
    """preflight + the renderer's own TS checks. Returns {ok, id, issues}; writes the normalised job to `out`."""
    with tempfile.TemporaryDirectory(prefix="job_") as t:
        src, dic = Path(t) / "job.json", Path(t) / "pronunciation.json"
        write_json(src, raw)
        write_json(dic, pronunciation or {"entries": []})
        cmd = [NODE, str(STUDIO_ROOT / "scripts" / "validate_job.mjs"), "--in", str(src), "--pronunciation", str(dic)]
        cmd += ["--provide", ",".join(provide)] if provide else []
        cmd += ["--out", str(out)] if out else []
        res = subprocess.run(cmd, cwd=STUDIO_ROOT, capture_output=True, text=True, encoding="utf-8")
    try:
        report = json.loads(res.stdout.strip().splitlines()[-1])
    except (IndexError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"validate_job.mjs không trả JSON: {res.stderr[-800:]}") from exc
    report["issues"] = [*preflight(raw), *report["issues"]]
    report["ok"] = not any(i["level"] == "error" for i in report["issues"])
    return report


@dataclass
class JobRun:
    project: Project
    source: Path
    mock: str | None = None
    stems: bool | None = None
    concurrency: int | None = None
    raw: dict = field(init=False)

    def __post_init__(self) -> None:
        self.raw = load_job(self.source)
        if self.raw.get("project") not in (None, self.project.slug):
            raise JobError(f"job thuộc project '{self.raw['project']}', không phải '{self.project.slug}'")
        self.id = str(self.raw.get("id", ""))
        if not self.id or not all(c.isascii() and (c.isalnum() or c in "_-") for c in self.id):
            raise JobError(f"job.id không hợp lệ: {self.id!r}")
        self.out = self.project.root / "out" / self.id
        self.cache = self.project.root / "out" / ".cache"
        self.job_json, self.final_json = self.out / "job.json", self.out / "job.final.json"
        self.master, self.video, self.geometry = self.out / "master.wav", self.out / f"{self.id}.mp4", self.out / "geometry.json"

    # ------------------------------------------------------------------ stages

    def check(self, out: Path | None = None) -> dict:
        caps = provider_capabilities(self.raw, self.mock, ChannelSecrets(self.project.root))
        return validate(self.raw, pronunciation=channel_pronunciation(self.project.root), provide=caps, out=out)

    def validate(self) -> dict:
        self.out.mkdir(parents=True, exist_ok=True)
        report = self.check(self.job_json)
        if not report["ok"]:
            raise JobError(f"job '{self.id}' không hợp lệ", report["issues"])
        return {"status": "PASS", "warnings": [f"[{i['code']}] {i['at']}: {i['message']}" for i in report["issues"]]}

    def audio(self) -> dict:
        self._need(self.job_json, "validate")
        job, report = run_audio_stage(read_json(self.job_json), self.project.root, self.cache, self.out, mock=self.mock, stems=self.stems)
        public = self.project.public / "jobs" / self.id / "master.wav"
        public.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(self.master, public)
        job["audio"]["masterSrc"] = f"public:jobs/{self.id}/master.wav"
        final = validate(job, out=self.final_json)
        if not final["ok"]:
            raise JobError(f"job '{self.id}' sai sau bước audio", final["issues"])
        return {"status": "PASS", "durationMs": report["durationMs"], "tts": report["tts"], "stems": report["stems"], "silent": report["silent"], "warnings": report["warnings"]}

    def still_frames(self) -> list[int]:
        """Middle and settled end of every scene (the entry animation is over by then)."""
        job, t, frames = read_json(self.final_json), 0, []
        fps = job["profile"]["fps"]
        for s in job["scenes"]:
            frames += [round((t + s["durationMs"] * k) * fps / 1000) for k in (0.5, 0.92)]
            t += s["durationMs"]
        return sorted(set(frames))

    def stills(self, frames: list[int] | None = None) -> dict:
        from core.qa.batch_still_capture import capture

        self._need(self.final_json, "audio")
        frames = frames or self.still_frames()
        capture(self.project.slug, [{"props": self.final_json, "frames": frames, "out_dir": self.out / "stills", "geometry": self.geometry}])
        return {"status": "PASS", "frames": frames}

    def qa_layout(self) -> dict:
        from core.qa.job_layout_qa import check_geometry

        self._need(self.geometry, "stills")
        continuity = self.project.root / "data" / "continuity.json"
        report = check_geometry(read_json(self.geometry), read_json(self.final_json), read_json(continuity) if continuity.is_file() else None)
        write_json(self.out / "qa" / "layout.json", report)
        return {"status": report["status"], "issues": report["issues"], "manual_review": report["manual_review"]}

    def render(self) -> dict:
        from core.qa.batch_still_capture import run_batch

        self._need(self.final_json, "audio")
        run_batch(self.project.slug, [{"props": str(self.final_json), "video": str(self.video)}], self.concurrency)
        return {"status": "PASS", "video": self.project.rel(self.video), "sizeMb": round(self.video.stat().st_size / 1e6, 2)}

    def qa_audio(self) -> dict:
        from core.audio.audio_qa_check import check_file

        self._need(self.master, "audio")
        report = check_file(self.master, read_json(self.final_json)["profile"]["audio"], self.out / "stems")
        write_json(self.out / "qa" / "audio.json", report)
        return {"status": report["status"], "checks": report["checks"], "measurements": report["measurements"]}

    def qa_video(self) -> dict:
        self._need(self.video, "render")
        out = self.out / "qa" / "video"
        job = read_json(self.final_json)
        cmd = [sys.executable, str(STUDIO_ROOT / "core/qa/video_qa_probe.py"), str(self.video), "--project", self.project.slug, "--profile", job["profile"]["id"], "--out-dir", str(out)]
        res = subprocess.run(cmd, cwd=STUDIO_ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if res.returncode != 0:
            return {"status": "BLOCKED", "reason": (res.stdout + res.stderr)[-600:]}
        accepted = set((job.get("extensions") or {}).get(QA_ACCEPT_KEY, []))
        defects = read_json(out / "qa_metrics.json")["technical_defects"]
        bad = [d for d in defects if d["severity"] == "CRITICAL" and d["category"] not in accepted]
        return {"status": "FAIL" if bad else "PASS", "defects": defects, "accepted": sorted(accepted & {d["category"] for d in defects})}

    def lock(self) -> dict:
        """render.lock.json: hashes of everything that decided the pixels and samples."""
        self._need(self.video, "render")
        job = read_json(self.final_json)
        git = lambda *a: subprocess.run(["git", *a], cwd=STUDIO_ROOT, capture_output=True, text=True)  # noqa: E731
        head, dirty = git("rev-parse", "HEAD"), git("status", "--porcelain", "--", "core", "themes", "packs", "video/src", "video/package.json")
        public = self.project.public

        def asset(a: dict) -> dict:
            f = public / a["uri"].removeprefix("public:")
            return {"id": a["id"], "uri": a["uri"], "sha256": sha_file(f) if f.is_file() else None}

        t = job["theme"]["typography"]
        audio = [self.master, *sorted((self.out / "stems").glob("*.wav"))]
        data = {
            "schemaVersion": job["schemaVersion"],
            "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "job": {"id": self.id, "path": self.project.rel(self.final_json), "sha256": sha_file(self.final_json)},
            "core": {"gitCommit": head.stdout.strip() if head.returncode == 0 else None, "gitDirty": bool(dirty.stdout.strip()) if dirty.returncode == 0 else None, "contractVersion": job["schemaVersion"]},
            "engine": {"remotion": read_json(ENGINE_ROOT / "node_modules/remotion/package.json")["version"], "node": subprocess.run([NODE, "--version"], capture_output=True, text=True).stdout.strip()},
            "profile": {k: job["profile"][k] for k in ("id", "width", "height", "fps")},
            "theme": {"id": job["theme"]["id"], "sha256": sha_json(job["theme"])},
            "packs": [{**p, "sha256": sha_tree(STUDIO_ROOT / "packs" / p["id"])} for p in validate(job)["packs"]],
            "fonts": [{"family": t[f"{r}Font"], "weights": t[f"{r}Weights"], "subsets": t["subsets"], "source": "core/fonts"} for r in ("display", "body")],
            "assets": [asset(a) for a in job["assets"]],
            "audio": [{"path": self.project.rel(p), "sha256": sha_file(p)} for p in audio if p.is_file()],
            "seed": job["seed"],
            "outputs": [{"path": self.project.rel(self.video), "sha256": sha_file(self.video)}],
        }
        write_json(self.out / "render.lock.json", data)
        return {"status": "PASS", "lock": self.project.rel(self.out / "render.lock.json")}

    # ------------------------------------------------------------------ driver

    def _need(self, p: Path, stage: str) -> None:
        if not p.is_file():
            raise JobError(f"thiếu {self.project.rel(p)}: chạy bước '{stage}' trước")

    def run(self, stages: tuple[str, ...] = STAGES, on_stage=lambda name, result: None) -> dict:
        """Stops at the first stage that raises; a QA stage that fails does not stop the ones after it."""
        results: dict[str, dict] = {}
        status_file = self.out / "status.json"
        for name in stages:
            t = time.monotonic()
            r = getattr(self, name.replace("-", "_"))()
            r["seconds"] = round(time.monotonic() - t, 1)
            results[name] = r
            update_json(status_file, lambda s, n=name, v=r: {**s, n: v}, default={})
            on_stage(name, r)
        return results

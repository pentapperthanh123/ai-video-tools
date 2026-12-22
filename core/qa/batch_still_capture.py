"""Many stills of many jobs from ONE bundle and ONE browser session (video/scripts/render-job.mjs).

  python core/qa/batch_still_capture.py --project <slug> --job <job.final.json> [--job …] --frames 0,45,90 --out-dir <dir>

With geometry the same page also reports the DOM boxes read by core/qa/job_layout_qa.py.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.io.atomic_store import read_json, write_json  # noqa: E402
from core.paths import ENGINE_ROOT, add_project_arg, load_project  # noqa: E402


def run_batch(project: str, items: list[dict], concurrency: int | None = None) -> None:
    """items: [{props, video?, stills?: [{frame, out}], geometry?}] with absolute paths. Raises when any item fails."""
    with tempfile.TemporaryDirectory(prefix="batch_") as t:
        batch = Path(t) / "batch.json"
        write_json(batch, items)
        cmd = [shutil.which("node") or "node", "scripts/render-job.mjs", "--project", project, "--batch", str(batch)]
        cmd += ["--concurrency", str(concurrency)] if concurrency else []
        res = subprocess.run(cmd, cwd=ENGINE_ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(f"render-job.mjs exit {res.returncode}:\n{(res.stdout + res.stderr)[-2500:]}")


def capture(project: str, jobs: list[dict]) -> None:
    """jobs: [{props, frames, out_dir, geometry?}]. Old stills of the same folder are replaced."""
    items = []
    for j in jobs:
        out = Path(j["out_dir"]).resolve()
        for old in out.glob("f*.png"):
            old.unlink()
        items.append({"props": str(Path(j["props"]).resolve()), "stills": [{"frame": f, "out": str(out / f"f{f:05d}.png")} for f in j["frames"]], **({"geometry": str(Path(j["geometry"]).resolve())} if j.get("geometry") else {})})
    run_batch(project, items)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    add_project_arg(ap)
    ap.add_argument("--job", action="append", required=True, type=Path)
    ap.add_argument("--frames", required=True, help="e.g. 0,45,90")
    ap.add_argument("--out-dir", required=True, type=Path)
    ap.add_argument("--geometry", action="store_true", help="also write <out-dir>/<job id>/geometry.json")
    a = ap.parse_args()
    frames = [int(x) for x in a.frames.split(",")]
    jobs = []
    for p in a.job:
        d = a.out_dir / read_json(p)["id"]
        jobs.append({"props": p, "frames": frames, "out_dir": d, "geometry": d / "geometry.json" if a.geometry else None})
    capture(load_project(a.project).slug, jobs)
    print(f"OK {len(jobs)} job × {len(frames)} khung → {a.out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

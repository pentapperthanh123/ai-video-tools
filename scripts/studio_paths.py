"""One place that decides where agents and scripts put run outputs, reports, archives and quarantined files.

  from studio_paths import get_run_dir, get_quarantine_dir
  get_run_dir("layout-qa", channel="my-channel")  → audit/runs/<YYYY-MM-DD>_my-channel_layout-qa/  (created)
  get_run_dir("typecheck")                        → audit/runs/<YYYY-MM-DD>_global_typecheck/

  python scripts/studio_paths.py run-dir --task layout-qa [--channel my-channel]   # prints the path, for shells

The audit root comes from config/studio.config.json → paths.audit. Same task + channel + day = same folder.
Standard library only.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GLOBAL = "global"
RUN_NAME = re.compile(r"^(\d{4}-\d{2}-\d{2})_([a-z0-9_][a-z0-9_-]*)$")
TASK = re.compile(r"[a-z0-9][a-z0-9_-]{0,63}")
CHANNEL = re.compile(r"_?[a-z0-9][a-z0-9_-]{0,63}")


def _config_paths(root: Path) -> dict:
    cfg = root / "config" / "studio.config.json"
    return json.loads(cfg.read_text(encoding="utf-8")).get("paths", {}) if cfg.is_file() else {}


def get_audit_dir(root: Path = ROOT) -> Path:
    return root / _config_paths(root).get("audit", "audit")


def get_projects_dir(root: Path = ROOT) -> Path:
    return root / _config_paths(root).get("projects", "projects")


def get_runs_dir(root: Path = ROOT) -> Path:
    return get_audit_dir(root) / "runs"


def get_reports_dir(root: Path = ROOT) -> Path:
    return get_audit_dir(root) / "reports"


def get_archive_dir(root: Path = ROOT) -> Path:
    return get_audit_dir(root) / "archive"


def get_quarantine_dir(root: Path = ROOT) -> Path:
    return get_audit_dir(root) / "_quarantine"


def valid_channel(slug: str) -> bool:
    return bool(CHANNEL.fullmatch(slug))


def get_run_dir(task: str, channel: str | None = None, *, root: Path = ROOT, day: dt.date | None = None, create: bool = True) -> Path:
    if not TASK.fullmatch(task):
        raise ValueError(f"task phải là slug không dấu [a-z0-9_-]: {task!r}")
    if channel is not None and not valid_channel(channel):
        raise ValueError(f"channel không hợp lệ: {channel!r}")
    out = get_runs_dir(root) / f"{(day or dt.date.today()).isoformat()}_{channel or GLOBAL}_{task}"
    if create:
        out.mkdir(parents=True, exist_ok=True)
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="In đường dẫn output chuẩn của workspace.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("run-dir", help="tạo và in thư mục kết quả của một lượt chạy")
    p.add_argument("--task", required=True)
    p.add_argument("--channel", default=None)
    p.add_argument("--no-create", action="store_true")
    for name in ("quarantine-dir", "reports-dir", "archive-dir"):
        sub.add_parser(name)
    a = ap.parse_args(argv)
    try:
        path = get_run_dir(a.task, a.channel, create=not a.no_create) if a.cmd == "run-dir" else {"quarantine-dir": get_quarantine_dir, "reports-dir": get_reports_dir, "archive-dir": get_archive_dir}[a.cmd]()
    except ValueError as exc:
        ap.error(str(exc))
    print(path.relative_to(ROOT).as_posix())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

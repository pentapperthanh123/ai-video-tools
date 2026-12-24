"""Render ảnh bìa rồi chép vào assets/public để làm khung hình đầu của video (thumbnail mặc định).

Chạy từ gốc repo, trước khi render video, mỗi khi sửa Cover.tsx hoặc COVER_SHOT. Nhiều tập thì gọi một lần cho nhanh:
    python projects/hue-3d/scripts/make_cover.py ep02 [ep03 bonus ...]
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
STUDIO = PROJECT.parents[1] / "scripts" / "studio.py"


def run(asked: list[str]) -> int:
    alias = json.loads((PROJECT / "project.config.json").read_text(encoding="utf-8")).get("episode_aliases", {})
    folder = {alias.get(d, d): d for e in asked for d in [next((k for k, short in alias.items() if short == e), e)]}  # mã ngắn -> thư mục dữ liệu
    ids = ",".join(f"{ep}-3d-cover" for ep in folder)
    code = subprocess.run([sys.executable, str(STUDIO), "render-stills", "--project", PROJECT.name, "--id", ids]).returncode
    if code == 0:
        for ep, d in folder.items():
            to = PROJECT / "assets" / "public" / "covers" / f"{ep}.png"
            to.parent.mkdir(exist_ok=True)
            shutil.copyfile(PROJECT / "episodes" / d / "scenes" / "3d-cover.png", to)
    return code


if __name__ == "__main__":
    if len(sys.argv) < 2 or not all(re.fullmatch(r"[a-z0-9_]+", a) for a in sys.argv[1:]):
        raise SystemExit(__doc__)
    raise SystemExit(run(sys.argv[1:]))

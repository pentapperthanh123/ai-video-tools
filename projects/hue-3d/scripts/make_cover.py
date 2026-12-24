"""Render ảnh bìa một tập rồi chép vào assets/public để làm khung hình đầu của video (thumbnail mặc định).

Chạy từ gốc repo, trước khi render video, mỗi khi sửa Cover.tsx hoặc COVER_SHOT:
    python projects/hue-3d/scripts/make_cover.py ep02
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
STUDIO = PROJECT.parents[1] / "scripts" / "studio.py"


def run(ep: str) -> int:
    code = subprocess.run([sys.executable, str(STUDIO), "render-stills", "--project", PROJECT.name, "--ep", ep, "--id", f"{ep}-3d-cover"]).returncode
    if code == 0:
        to = PROJECT / "assets" / "public" / "covers" / f"{ep}.png"
        to.parent.mkdir(exist_ok=True)
        shutil.copyfile(PROJECT / "episodes" / ep / "scenes" / "3d-cover.png", to)
    return code


if __name__ == "__main__":
    if len(sys.argv) != 2 or not re.fullmatch(r"[a-z0-9_]+", sys.argv[1]):
        raise SystemExit(__doc__)
    raise SystemExit(run(sys.argv[1]))

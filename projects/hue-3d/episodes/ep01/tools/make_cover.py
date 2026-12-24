"""Render ảnh bìa EP01 rồi chép vào assets/public để làm khung hình đầu của video (thumbnail mặc định).

Chạy từ gốc repo, trước khi render video, mỗi khi sửa Cover.tsx hoặc COVER_SHOT:
    python projects/hue-3d/episodes/ep01/tools/make_cover.py
"""

import shutil
import subprocess
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
PROJECT = EP.parents[1]
STUDIO = PROJECT.parents[1] / "scripts" / "studio.py"

if __name__ == "__main__":
    code = subprocess.run([sys.executable, str(STUDIO), "render-stills", "--project", "hue-3d", "--ep", "ep01", "--id", "ep01-3d-cover"]).returncode
    if code == 0:
        to = PROJECT / "assets" / "public" / "covers" / "ep01.png"
        to.parent.mkdir(exist_ok=True)
        shutil.copyfile(EP / "scenes" / "3d-cover.png", to)
    raise SystemExit(code)

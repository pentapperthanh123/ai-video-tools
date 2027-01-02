"""Bộ khối dùng chung cho script Blender của tập mới. Chỉ gom lại, không dựng gì khi được nạp.

    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from khoi_chung import *

Không sửa build_ho_quyen.py, build_khiem_lang.py để thêm khối: mô hình đã giao phải dựng lại ra đúng như cũ. Khối mới dùng chung thì thêm vào đây.
"""
from __future__ import annotations

from build_ho_quyen import RAD, TAU, UV_T, Part, arch, arch_wall, at, empty, hip_roof, lattice, post, reset, rot, save  # noqa: F401
from build_khiem_lang import FACE, ashlar, beam, bend, bracket, column, coping, curl, leaves, muot, rail, rename, steps, tho  # noqa: F401

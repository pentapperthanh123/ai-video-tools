"""Build Hero Props GLB for EP14 (Lễ Ban Sóc tại Ngọ Môn):
  - `BS_AnVang`: Imperial golden altar table (án vàng) with silk drape & incense burner
  - `BS_BanVang`: Southern yellow lacquer receiving table (bàn vàng)
  - `BS_HomLichBody` & `BS_HomLichLid`: Dragon-carved red/gold calendar chest (separable hinged lid!)
  - `BS_LichStack`: Neat stack of crimson-gold triều Nguyễn imperial calendars
  - `BS_KieuVua`: Imperial gilded palanquin (kiệu vua) with red/gold curtains & carrying poles
  - `BS_Voi`: Ceremonial imperial elephant (grey skin, ivory tusks, red-gold saddle blanket)
  - `BS_Ngua`: Ceremonial imperial horse (chestnut coat, mane, tail, red-gold harness)
  - `BS_ChuongLau`: Timber bell stand + hanging bronze bell on Lầu Ngũ Phụng
  - `BS_TrongLau`: Timber stand + red/gold ceremonial drum (trống cái)
  - `BS_Emperor`: Ceremonial emperor figure (yellow dragon robe & flat-top crown, seen from behind only)
  - `BS_KhamThienDesk`: Close-up writing table with inkstone, brush, brass holder & gold calendar cover
  - `BS_CalendarLeaf`: Pivoting leaf/page for close-up page turn stopping on blank page
  - `BS_Smartphone`: Modern smartphone showing bright calendar date screen
  - `BS_Scroll1889`: Red-gold royal memorial scroll (tấu sớ 1889)

Coordinate system:
  - Blender: +X = North, +Y = West, +Z = Up
  - glTF export (`export_yup=True`): Three.js receives (X, Z, -Y).

Output:
  projects/hue-3d/assets/src/blender/ban_soc_props.blend
  projects/hue-3d/assets/public/models/ban_soc_props.glb
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

from build_kinh_thanh_hue import (  # noqa: E402
    add_box,
    add_cyl,
    add_hip_roof,
    finish_obj,
    make_empty,
    reset_scene,
)

OUT_BLEND = HERE / "ban_soc_props.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "ban_soc_props.glb"


def flat_mat(name: str, rgba: tuple[float, float, float, float], rough: float = 0.72) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = rough
    return mat


def add_sphere(bm: bmesh.types.BMesh, x: float, y: float, z: float, rx: float, ry: float, rz: float, seg: int, mi: int):
    m = Matrix.Translation((x, y, z)) @ Matrix.Diagonal((rx, ry, rz, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg // 2), radius=1.0, matrix=m)
    vset = set(res["verts"])
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mi


def main():
    reset_scene()
    mats = {
        "BS_Gold": flat_mat("BS_Gold", (0.94, 0.74, 0.22, 1.0), 0.38),
        "BS_SilkYellow": flat_mat("BS_SilkYellow", (0.95, 0.80, 0.26, 1.0), 0.65),
        "BS_Crimson": flat_mat("BS_Crimson", (0.72, 0.16, 0.14, 1.0), 0.55),
        "BS_WoodDark": flat_mat("BS_WoodDark", (0.30, 0.17, 0.11, 1.0), 0.72),
        "BS_Bronze": flat_mat("BS_Bronze", (0.62, 0.45, 0.20, 1.0), 0.42),
        "BS_DrumSkin": flat_mat("BS_DrumSkin", (0.92, 0.83, 0.64, 1.0), 0.78),
        "BS_Paper": flat_mat("BS_Paper", (0.96, 0.90, 0.74, 1.0), 0.85),
        "BS_Ink": flat_mat("BS_Ink", (0.12, 0.12, 0.16, 1.0), 0.65),
        "BS_Elephant": flat_mat("BS_Elephant", (0.46, 0.48, 0.52, 1.0), 0.80),
        "BS_Ivory": flat_mat("BS_Ivory", (0.95, 0.92, 0.84, 1.0), 0.48),
        "BS_Horse": flat_mat("BS_Horse", (0.58, 0.31, 0.18, 1.0), 0.68),
        "BS_PhoneBody": flat_mat("BS_PhoneBody", (0.14, 0.15, 0.20, 1.0), 0.35),
        "BS_PhoneScreen": flat_mat("BS_PhoneScreen", (0.92, 0.97, 1.0, 1.0), 0.15),
        "BS_TealAccent": flat_mat("BS_TealAccent", (0.18, 0.62, 0.56, 1.0), 0.45),
    }
    keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(keys)}

    root = make_empty("BS_Root", None, (0, 0, 0))

    # 1. Án Vàng (imperial dragon altar table)
    bm = bmesh.new()
    add_box(bm, 0, 0, 1.15, 1.5, 2.8, 0.16, MI["BS_Gold"])
    add_box(bm, 0, 0, 0.60, 1.38, 2.66, 0.96, MI["BS_SilkYellow"])
    for sx in (-0.64, 0.64):
        for sy in (-1.22, 1.22):
            add_box(bm, sx, sy, 0.55, 0.16, 0.16, 1.1, MI["BS_Crimson"])
    # Incense burner & twin candles on altar top
    add_cyl(bm, -0.35, 0.0, 1.42, 0.18, 0.22, 0.34, 14, MI["BS_Bronze"])
    for sy in (-0.85, 0.85):
        add_cyl(bm, -0.35, sy, 1.38, 0.07, 0.05, 0.28, 10, MI["BS_Gold"])
    finish_obj("BS_AnVang", bm, mats, keys, root)

    # 2. Bàn Vàng (calendar distribution table)
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.94, 1.3, 2.4, 0.14, MI["BS_Gold"])
    add_box(bm, 0, 0, 0.50, 1.18, 2.26, 0.78, MI["BS_SilkYellow"])
    for sx in (-0.54, 0.54):
        for sy in (-1.04, 1.04):
            add_box(bm, sx, sy, 0.45, 0.14, 0.14, 0.90, MI["BS_WoodDark"])
    finish_obj("BS_BanVang", bm, mats, keys, root)

    # 3. Hòm Lịch Vẽ Rồng (chest body + hinged lid)
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.24, 0.72, 1.05, 0.44, MI["BS_Crimson"])
    add_box(bm, -0.37, 0, 0.24, 0.04, 0.86, 0.24, MI["BS_Gold"])  # front dragon plate
    add_box(bm, 0, 0, 0.46, 0.58, 0.88, 0.08, MI["BS_Paper"])     # calendars inside
    finish_obj("BS_HomLichBody", bm, mats, keys, root)

    bm = bmesh.new()
    # Pivot along +X back hinge (x = +0.36, z = 0.46)
    add_box(bm, -0.36, 0, 0.06, 0.76, 1.10, 0.10, MI["BS_Crimson"])
    add_box(bm, -0.36, 0, 0.12, 0.62, 0.92, 0.05, MI["BS_Gold"])
    finish_obj("BS_HomLichLid", bm, mats, keys, root, loc=(0.36, 0, 0.46))

    # 4. Chồng Lịch Triều Nguyễn (neat golden-crimson calendar book stack)
    bm = bmesh.new()
    for k in range(4):
        add_box(bm, 0.0, 0.0, 0.045 + k * 0.09, 0.42, 0.30, 0.078, MI["BS_Paper"])
        add_box(bm, 0.0, 0.0, 0.086 + k * 0.09, 0.43, 0.31, 0.014, MI["BS_SilkYellow"])
        add_box(bm, 0.0, -0.05, 0.094 + k * 0.09, 0.26, 0.08, 0.010, MI["BS_Crimson"])
    finish_obj("BS_LichStack", bm, mats, keys, root)

    # 5. Kiệu Vua (Golden Imperial Palanquin)
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.95, 2.2, 1.4, 0.18, MI["BS_Gold"])
    add_box(bm, 0, 0, 1.65, 1.85, 1.18, 1.22, MI["BS_Crimson"])
    for sx in (-0.95, 0.95):
        for sy in (-0.60, 0.60):
            add_cyl(bm, sx, sy, 1.65, 0.06, 0.06, 1.25, 8, MI["BS_Gold"])
    add_hip_roof(bm, 0, 0, 2.26, 2.3, 1.65, 0.72, 1.1, MI["BS_Gold"])
    for sy in (-0.82, 0.82):
        add_cyl(bm, 0, sy, 0.92, 0.055, 0.055, 5.2, 8, MI["BS_WoodDark"], rot=Euler((0, math.pi * 0.5, 0)))
    finish_obj("BS_KieuVua", bm, mats, keys, root)

    # 6. Voi Ngự (Ceremonial Elephant facing -X)
    bm = bmesh.new()
    add_sphere(bm, 0.2, 0, 1.85, 1.55, 0.95, 1.05, 16, MI["BS_Elephant"])  # body
    add_sphere(bm, -1.25, 0, 2.15, 0.68, 0.62, 0.66, 14, MI["BS_Elephant"])  # head
    for sy in (-0.58, 0.58):
        add_box(bm, -1.0, sy, 2.10, 0.22, 0.14, 0.85, MI["BS_Elephant"])    # ears
        add_cyl(bm, -1.95, sy * 0.42, 1.72, 0.06, 0.02, 0.75, 10, MI["BS_Ivory"], rot=Euler((0, -1.15, 0)))  # tusks
    # Curved trunk (-X)
    add_cyl(bm, -1.85, 0, 1.55, 0.16, 0.09, 1.15, 10, MI["BS_Elephant"], rot=Euler((0, -0.35, 0)))
    for sx in (-0.65, 0.95):
        for sy in (-0.45, 0.45):
            add_cyl(bm, sx, sy, 0.75, 0.24, 0.21, 1.5, 10, MI["BS_Elephant"])
    # Royal red-gold howdah cloth
    add_box(bm, 0.25, 0, 2.75, 1.5, 1.25, 0.35, MI["BS_Crimson"])
    add_box(bm, 0.25, 0, 2.95, 1.1, 1.05, 0.12, MI["BS_Gold"])
    finish_obj("BS_Voi", bm, mats, keys, root)

    # 7. Ngựa Ngự (Ceremonial Horse facing -X)
    bm = bmesh.new()
    add_sphere(bm, 0.1, 0, 1.35, 1.05, 0.42, 0.46, 14, MI["BS_Horse"])
    add_cyl(bm, -0.85, 0, 1.85, 0.24, 0.16, 0.85, 10, MI["BS_Horse"], rot=Euler((0, 0.45, 0)))
    add_box(bm, -1.25, 0, 2.15, 0.56, 0.24, 0.26, MI["BS_Horse"], rot_z=0.0)
    add_cyl(bm, 1.18, 0, 1.15, 0.08, 0.03, 0.95, 8, MI["BS_WoodDark"], rot=Euler((0, -0.3, 0)))
    for sx in (-0.52, 0.65):
        for sy in (-0.22, 0.22):
            add_cyl(bm, sx, sy, 0.65, 0.09, 0.07, 1.3, 8, MI["BS_Horse"])
    add_box(bm, 0.05, 0, 1.72, 0.72, 0.65, 0.18, MI["BS_Crimson"])
    add_box(bm, 0.05, 0, 1.83, 0.48, 0.48, 0.10, MI["BS_Gold"])
    finish_obj("BS_Ngua", bm, mats, keys, root)

    # 8. Chuông & Trống trên Lầu Ngũ Phụng
    bm = bmesh.new()
    for sy in (-0.7, 0.7):
        add_box(bm, 0, sy, 1.1, 0.18, 0.18, 2.2, MI["BS_Crimson"])
    add_box(bm, 0, 0, 2.15, 0.22, 1.75, 0.18, MI["BS_Crimson"])
    add_cyl(bm, 0, 0, 1.32, 0.48, 0.34, 1.05, 16, MI["BS_Bronze"])
    finish_obj("BS_ChuongLau", bm, mats, keys, root)

    bm = bmesh.new()
    for sx in (-0.45, 0.45):
        add_box(bm, sx, 0, 0.62, 0.16, 0.85, 1.15, MI["BS_WoodDark"])
    add_cyl(bm, 0, 0, 1.48, 0.65, 0.65, 1.18, 18, MI["BS_Crimson"], rot=Euler((0, math.pi * 0.5, 0)))
    for sx in (-0.61, 0.61):
        add_cyl(bm, sx, 0, 1.48, 0.62, 0.62, 0.06, 18, MI["BS_DrumSkin"], rot=Euler((0, math.pi * 0.5, 0)))
    finish_obj("BS_TrongLau", bm, mats, keys, root)

    # 9. Emperor back-silhouette figure (seen from BEHIND on Lầu Ngũ Phụng, zero facial features)
    bm = bmesh.new()
    add_cyl(bm, 0, 0, 0.65, 0.42, 0.24, 1.30, 16, MI["BS_SilkYellow"])  # dragon robe skirt
    add_box(bm, 0, 0, 1.15, 0.18, 0.62, 0.38, MI["BS_Gold"])             # wide sleeves
    add_sphere(bm, 0, 0, 1.54, 0.18, 0.18, 0.20, 14, MI["BS_WoodDark"])  # head / hair back
    add_cyl(bm, 0, 0, 1.72, 0.20, 0.20, 0.14, 12, MI["BS_Ink"])          # crown base
    add_box(bm, 0, 0, 1.82, 0.34, 0.48, 0.06, MI["BS_Gold"])             # flat imperial mortarboard
    finish_obj("BS_Emperor", bm, mats, keys, root)

    # 10. Close-up Khâm Thiên Giám Writing Desk + Open Calendar & Blank Flipping Leaf
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.50, 2.2, 3.2, 1.0, MI["BS_WoodDark"])
    add_box(bm, 0, 0, 1.02, 1.85, 2.75, 0.04, MI["BS_SilkYellow"])
    # Open antique book base (left fixed page + right cover)
    add_box(bm, 0, -0.52, 1.08, 1.05, 0.88, 0.08, MI["BS_Paper"])
    add_box(bm, 0, 0.52, 1.08, 1.05, 0.88, 0.08, MI["BS_Paper"])
    add_box(bm, 0, 0.0, 1.08, 1.08, 0.10, 0.10, MI["BS_Crimson"])  # stitched spine
    # Inkstone & brush rest
    add_box(bm, -0.55, 1.12, 1.08, 0.34, 0.24, 0.09, MI["BS_Ink"])
    add_cyl(bm, -0.10, 1.12, 1.09, 0.025, 0.015, 0.52, 8, MI["BS_WoodDark"], rot=Euler((math.pi * 0.5, 0, 0.2)))
    finish_obj("BS_KhamThienDesk", bm, mats, keys, root)

    bm = bmesh.new()
    # Pivot along spine y = 0, flipping from right (+y) to left (-y)
    add_box(bm, 0, 0.44, 0.0, 1.02, 0.86, 0.025, MI["BS_Paper"])
    finish_obj("BS_CalendarLeaf", bm, mats, keys, root, loc=(0, 0, 1.13))

    # 11. Modern Smartphone displaying bright calendar date & grid
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.0, 0.22, 1.45, 2.85, MI["BS_PhoneBody"])
    add_box(bm, -0.115, 0, 0.0, 0.02, 1.30, 2.55, MI["BS_PhoneScreen"])
    add_box(bm, -0.128, 0, 0.88, 0.015, 1.18, 0.44, MI["BS_Crimson"])      # calendar header bar
    for row in range(3):
        for col in range(4):
            ci = MI["BS_TealAccent"] if (row == 0 and col == 1) else MI["BS_Ink"]
            add_box(bm, -0.128, -0.42 + col * 0.28, 0.28 - row * 0.34, 0.012, 0.20, 0.20, ci)
    finish_obj("BS_Smartphone", bm, mats, keys, root)

    # 12. 1889 Royal Memorial Scroll (Tấu Sớ)
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.0, 0.04, 1.1, 0.72, MI["BS_SilkYellow"])
    for sy in (-0.58, 0.58):
        add_cyl(bm, 0, sy, 0.0, 0.055, 0.055, 0.86, 10, MI["BS_Crimson"])
        add_cyl(bm, 0, sy, 0.0, 0.062, 0.062, 0.94, 10, MI["BS_Ivory"])
    finish_obj("BS_Scroll1889", bm, mats, keys, root)

    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    OUT_GLB.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_yup=True,
        export_materials="EXPORT",
    )
    print(f"OK built {OUT_GLB.name} ({OUT_GLB.stat().st_size} bytes)")


if __name__ == "__main__":
    main()


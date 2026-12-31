"""Build Hero Asset 2 for EP25 (Hoàng Thành & Tử Cấm Thành Huế - True 1:1 Scale):
  - `HT_HeroNgoMon`: Authentic U-shaped stone & brick podium (58m wide), 3 rounded stone archways in center + 2 arched wing passages (`Tả/Hữu Dịch Môn`), flanking terrace staircases, 3 bridged Kim Thủy canals with stone railings, and U-shaped 2-tier `Lầu Ngũ Phụng` (jade-green lower eaves + imperial gold center & green wing upper pavilions).
  - `HT_HeroSideGate`: Triple-arched ornate `Hiển Nhơn` / `Chương Đức` gate with spandrel-closed vaults, multi-tier glazed roof, and flanking 4.16m Hoàng Thành brick walls.
  - `HT_HeroTuCamThanh`: Full U-shaped 3.72m Tử Cấm Thành vermilion enclosure + 5-bay `Đại Cung Môn` (1833 gilded intact / 1947 ruined brick stumps / 2026 traditional timber truss restoration).
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import bmesh
import bpy

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import kinh_thanh_textures as texgen  # noqa: E402
from build_kinh_thanh_hue import (  # noqa: E402
    add_arch_tunnel_block,
    add_box,
    add_cyl,
    add_hip_roof,
    finish_obj,
    make_empty,
    reset_scene,
)

OUT_BLEND = HERE / "hoang_thanh_hue.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "hoang_thanh_hue.glb"


def build_ngo_mon(mats: dict[str, bpy.types.Material], root):
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("HT_HeroNgoMon", root, (0, 0, 0))

    # Ground, Thái Dịch moat, 3 Kim Thủy bridges with stone balustrades, and Hoàng Thành walls
    bm_g = bmesh.new()
    add_box(bm_g, 0, 0, -0.25, 140, 130, 0.5, MI["KT_Paver"])
    add_box(bm_g, -28.0, 0.0, 0.04, 14.0, 130.0, 0.08, MI["KT_CanalWater"])
    for sy, bw in ((0.0, 5.2), (-7.0, 3.6), (7.0, 3.6)):
        add_box(bm_g, -28.0, sy, 0.55, 16.0, bw, 0.85, MI["KT_Stone"])
        for side_s in (-1.0, 1.0):
            add_box(bm_g, -28.0, sy + side_s * (bw * 0.5 - 0.16), 1.25, 16.0, 0.24, 0.55, MI["KT_Stone"])
    for sy in (-46.0, 46.0):
        add_box(bm_g, 0.0, sy, 2.08, 2.2, 34.0, 4.16, MI["KT_RedBrick"])
        add_box(bm_g, 0.0, sy, 4.26, 2.5, 34.0, 0.20, MI["KT_Stone"])
    finish_obj("HT_NgoMonGround", bm_g, mats, mat_keys, grp)

    # U-shaped podium pierced by 3 TRUE arched portals along X (Ngự Đạo + Tả/Hữu Giáp Môn)
    # plus 2 TRUE arched wing portals along Y (Tả/Hữu Dịch Môn) and inner terrace staircases
    bm_p = bmesh.new()
    for py, pw in ((-14.5, 11.0), (14.5, 11.0)):
        add_box(bm_p, 0.0, py, 3.1, 14.0, pw, 6.2, MI["KT_Stone"])
    # Center 3 arched blocks seamlessly spanning Y in [-9.0, +9.0]
    add_arch_tunnel_block(bm_p, 0.0, 0.0, 0.0, 5.6, 14.0, 6.2, 4.4, 4.8, MI["KT_Stone"], MI["KT_Stone"], rot_z=0.0)
    for sy in (-6.2, 6.2):
        # Join pier between center and side arch + arched side Giáp Môn
        add_arch_tunnel_block(bm_p, 0.0, sy, 0.0, 6.8, 14.0, 6.2, 3.2, 4.1, MI["KT_Stone"], MI["KT_Stone"], rot_z=0.0)
    # Crimson open door leaves recessed neatly inside central & side arch tunnels
    for side_s in (-1.0, 1.0):
        add_box(bm_p, -4.4, side_s * 2.05, 2.0, 2.8, 0.16, 4.0, MI["KT_TimberRed"])
        add_box(bm_p, -7.02, side_s * 2.25, 2.1, 0.20, 0.22, 4.2, MI["KT_GoldTrim"])
        for sy in (-6.2, 6.2):
            add_box(bm_p, -4.5, sy + side_s * 1.48, 1.75, 2.4, 0.14, 3.5, MI["KT_TimberRed"])

    # Left & Right forward U-wings pierced by true arched Tả/Hữu Dịch Môn
    for sy_sign in (-1.0, 1.0):
        wy = sy_sign * 24.5
        add_arch_tunnel_block(bm_p, -9.5, wy, 0.0, 15.0, 9.0, 6.2, 3.6, 4.4, MI["KT_Stone"], MI["KT_Stone"], rot_z=math.pi * 0.5)
        add_box(bm_p, 2.5, wy, 3.1, 9.0, 9.0, 6.2, MI["KT_Stone"])
        add_box(bm_p, -5.0, wy, 6.45, 24.4, 9.4, 0.5, MI["KT_Paver"])
        # Inner terrace staircases rising from courtyard up to podium deck
        for st in range(6):
            add_box(bm_p, -8.5 + st * 0.9, sy_sign * 19.2, 0.5 + st * 0.5, 1.1, 2.6, 1.0 + st * 1.0, MI["KT_Stone"])
    # Main upper terrace floor & stone balustrades
    add_box(bm_p, 0.0, 0.0, 6.45, 14.5, 58.2, 0.5, MI["KT_Paver"])
    add_box(bm_p, -7.2, 0.0, 7.1, 0.35, 39.0, 0.85, MI["KT_Stone"])
    finish_obj("HT_NgoMonPodium", bm_p, mats, mat_keys, grp)

    # Lầu Ngũ Phụng (Five-Phoenix Pavilion strictly aligned on U-terrace Z = 6.7 — separate tiered halls, zero diagonal overhang skirt!)
    bm_lnp = bmesh.new()
    z0 = 6.7
    # Central lower jade-green hall (warm plaster walls + vermilion colonnade + carved wooden doors)
    add_box(bm_lnp, 0.0, 0.0, z0 + 2.0, 7.2, 22.0, 4.0, MI["KT_Plaster"])
    for dy in (-6.5, -2.2, 2.2, 6.5):
        add_box(bm_lnp, -3.65, dy, z0 + 1.85, 0.16, 2.6, 3.2, MI["KT_TimberDark"])
        add_box(bm_lnp, -3.70, dy, z0 + 3.52, 0.22, 2.8, 0.18, MI["KT_GoldTrim"])
    for cy in range(-10, 11, 4):
        for cx in (-4.1, 4.1):
            add_box(bm_lnp, cx, float(cy), z0 + 0.16, 0.56, 0.56, 0.32, MI["KT_Stone"])
            add_cyl(bm_lnp, cx, float(cy), z0 + 2.0, 0.22, 0.22, 4.0, 10, MI["KT_TimberRed"])
    add_hip_roof(bm_lnp, 0.0, 0.0, z0 + 4.0, 10.6, 25.0, 2.1, 24.4, MI["KT_RoofGreen"], rot_z=math.pi * 0.5)
    # Upper central imperial gold throne hall (`hoàng lưu ly`) + crest & dragon finials (`kìm nóc`)
    add_box(bm_lnp, 0.0, 0.0, z0 + 6.75, 5.0, 15.0, 2.2, MI["KT_Plaster"])
    for cy in (-6.8, -3.4, 0.0, 3.4, 6.8):
        for cx in (-2.55, 2.55):
            add_cyl(bm_lnp, cx, cy, z0 + 6.75, 0.18, 0.18, 2.2, 8, MI["KT_TimberRed"])
    add_hip_roof(bm_lnp, 0.0, 0.0, z0 + 7.85, 8.0, 19.2, 2.9, 18.6, MI["KT_RoofGold"], rot_z=math.pi * 0.5)
    add_box(bm_lnp, 0.0, 0.0, z0 + 10.9, 0.40, 12.6, 0.38, MI["KT_GoldTrim"])
    for ky in (-6.2, 6.2):
        add_box(bm_lnp, 0.0, ky, z0 + 11.25, 0.48, 0.48, 0.65, MI["KT_GoldTrim"])

    # Side wing pavilions along U-arms (`Lầu Tả/Hữu Dực`) + square 2-tier jade-green corner towers
    for sy_sign in (-1.0, 1.0):
        wy = sy_sign * 24.5
        add_box(bm_lnp, -7.2, wy, z0 + 1.85, 16.5, 5.6, 3.7, MI["KT_Plaster"])
        for px in (-14.5, -10.5, -6.5, -2.5, 1.5):
            add_cyl(bm_lnp, px, wy - sy_sign * 3.05, z0 + 1.85, 0.18, 0.18, 3.7, 8, MI["KT_TimberRed"])
            add_cyl(bm_lnp, px, wy + sy_sign * 3.05, z0 + 1.85, 0.18, 0.18, 3.7, 8, MI["KT_TimberRed"])
        add_hip_roof(bm_lnp, -7.2, wy, z0 + 3.7, 19.4, 8.4, 2.1, 12.2, MI["KT_RoofGreen"], rot_z=0.0)
        add_box(bm_lnp, -13.6, wy, z0 + 5.2, 4.8, 4.8, 1.9, MI["KT_Plaster"])
        add_hip_roof(bm_lnp, -13.6, wy, z0 + 6.15, 7.6, 7.6, 2.5, 1.1, MI["KT_RoofGreen"], rot_z=0.0)
        add_box(bm_lnp, -13.6, wy, z0 + 8.75, 0.42, 0.42, 0.45, MI["KT_GoldTrim"])
    finish_obj("HT_LauNguPhung", bm_lnp, mats, mat_keys, grp)


def build_side_gate(mats: dict[str, bpy.types.Material], root):
    """Hiển Nhơn / Chương Đức triple-arched ornate gate with recessed Huế ceramic relief panels, wood leaves & roof finials."""
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("HT_HeroSideGate", root, (0, 0, 0))

    bm_g = bmesh.new()
    add_box(bm_g, 0, 0, -0.25, 70, 80, 0.5, MI["KT_Paver"])
    for sy in (-24.0, 24.0):
        add_box(bm_g, 0.0, sy, 2.08, 1.4, 30.0, 4.16, MI["KT_RedBrick"])
        add_box(bm_g, 0.0, sy, 4.26, 1.7, 30.0, 0.20, MI["KT_Stone"])
    finish_obj("HT_SideGateGround", bm_g, mats, mat_keys, grp)

    bm_a = bmesh.new()
    add_arch_tunnel_block(bm_a, 0.0, 0.0, 0.0, 9.5, 4.8, 6.2, 3.8, 4.8, MI["KT_Polychrome"], MI["KT_Stone"], rot_z=0.0)
    # Recessed wooden gate doors inside center & side arches
    for s_off in (-1.0, 1.0):
        add_box(bm_a, -1.6, s_off * 1.75, 1.75, 1.5, 0.14, 3.5, MI["KT_TimberDark"])
        for sy in (-7.2, 7.2):
            add_box(bm_a, -1.6, sy + s_off * 0.96, 1.35, 1.1, 0.12, 2.7, MI["KT_TimberDark"])
    add_hip_roof(bm_a, 0.0, 0.0, 6.2, 6.6, 11.4, 2.0, 6.2, MI["KT_RoofGreen"], rot_z=math.pi * 0.5)
    # Upper ceremonial pavilion tier on central bay with jade-and-gold crest finials
    add_box(bm_a, 0.0, 0.0, 8.2, 3.6, 5.4, 1.5, MI["KT_Polychrome"])
    add_hip_roof(bm_a, 0.0, 0.0, 8.95, 5.4, 7.6, 1.9, 3.6, MI["KT_RoofGreen"], rot_z=math.pi * 0.5)
    add_box(bm_a, 0.0, 0.0, 10.95, 0.35, 3.8, 0.35, MI["KT_GoldTrim"])
    for ky in (-1.85, 1.85):
        add_box(bm_a, 0.0, ky, 11.3, 0.42, 0.42, 0.55, MI["KT_GoldTrim"])
    for sy in (-7.2, 7.2):
        add_arch_tunnel_block(bm_a, 0.0, sy, 0.0, 5.2, 4.2, 4.8, 2.2, 3.4, MI["KT_Polychrome"], MI["KT_Stone"], rot_z=0.0)
        add_hip_roof(bm_a, 0.0, sy, 4.8, 5.6, 6.8, 1.7, 3.2, MI["KT_RoofGreen"], rot_z=math.pi * 0.5)
        add_box(bm_a, 0.0, sy, 6.6, 0.28, 3.3, 0.28, MI["KT_GoldTrim"])
    finish_obj("HT_SideGateArch", bm_a, mats, mat_keys, grp, uv_scale=0.58)


def build_tu_cam_thanh(mats: dict[str, bpy.types.Material], root):
    """Tử Cấm Thành 3.72m enclosure + Đại Cung Môn (1833 intact / 1947 ruins / 2026 timber truss restoration)."""
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("HT_HeroTuCamThanh", root, (0, 0, 0))

    bm_enc = bmesh.new()
    add_box(bm_enc, 0, 0, -0.25, 100, 100, 0.5, MI["KT_Paver"])
    # Complete 3.72m vermilion front wall + side returning walls enclosing inner courtyard
    for sy in (-25.0, 25.0):
        add_box(bm_enc, 0.0, sy, 1.86, 1.2, 28.0, 3.72, MI["KT_RedBrick"])
        add_box(bm_enc, 0.0, sy, 3.82, 1.5, 28.0, 0.20, MI["KT_Stone"])
        add_box(bm_enc, 18.0, sy * 1.55, 1.86, 36.0, 1.2, 3.72, MI["KT_RedBrick"])
        add_box(bm_enc, 18.0, sy * 1.55, 3.82, 36.0, 1.5, 0.20, MI["KT_Stone"])
    add_box(bm_enc, 0.0, 0.0, 0.45, 11.0, 22.0, 0.9, MI["KT_Stone"])
    for sy in (-5.5, 0.0, 5.5):
        add_box(bm_enc, -6.2, sy, 0.25, 1.8, 3.2, 0.5, MI["KT_Stone"])
    finish_obj("HT_TCTBase", bm_enc, mats, mat_keys, grp)

    # 1833 Intact Đại Cung Môn
    bm_intact = bmesh.new()
    z0 = 0.9
    add_box(bm_intact, 0.0, 0.0, z0 + 2.3, 6.8, 17.5, 4.6, MI["KT_TimberRed"])
    for dy in (-4.4, 0.0, 4.4):
        add_box(bm_intact, -3.45, dy, z0 + 1.9, 0.25, 2.8, 3.8, MI["KT_GoldTrim"])
    for cy in range(-9, 10, 3):
        for cx in (-4.1, 4.1):
            add_cyl(bm_intact, cx, float(cy), z0 + 2.3, 0.22, 0.22, 4.6, 10, MI["KT_TimberRed"])
    add_hip_roof(bm_intact, 0.0, 0.0, z0 + 4.6, 11.2, 22.5, 3.4, 15.0, MI["KT_RoofGold"], rot_z=math.pi * 0.5)
    add_box(bm_intact, 0.0, 0.0, z0 + 8.15, 0.4, 14.5, 0.4, MI["KT_GoldTrim"])
    finish_obj("HT_DCMIntact", bm_intact, mats, mat_keys, grp)

    # 1947 Ruins: broken column bases & collapsed brick wall sections
    bm_ruin = bmesh.new()
    for cy in (-7.5, -3.0, 3.0, 7.5):
        add_cyl(bm_ruin, -2.5, cy, z0 + 0.45, 0.28, 0.22, 0.9, 8, MI["KT_TimberDark"])
        add_cyl(bm_ruin, 2.5, cy, z0 + 0.35, 0.28, 0.22, 0.7, 8, MI["KT_TimberDark"])
    add_box(bm_ruin, -0.5, -5.2, z0 + 0.85, 1.4, 4.2, 1.7, MI["KT_RedBrick"])
    add_box(bm_ruin, 0.8, 4.8, z0 + 0.65, 1.4, 3.8, 1.3, MI["KT_RedBrick"], rot_z=0.18)
    add_box(bm_ruin, -1.2, 0.4, z0 + 0.35, 2.2, 2.8, 0.7, MI["KT_Stone"], rot_z=-0.22)
    finish_obj("HT_DCMRuins", bm_ruin, mats, mat_keys, grp)

    # 2026 Traditional Wooden Restoration Timber Frame (natural lim wood + subtle gold truss highlight)
    bm_rec = bmesh.new()
    for cy in range(-9, 10, 3):
        for cx in (-3.8, 0.0, 3.8):
            add_cyl(bm_rec, cx, float(cy), z0 + 2.3, 0.22, 0.22, 4.6, 10, MI["KT_TimberRed"])
        add_box(bm_rec, 0.0, float(cy), z0 + 4.6, 8.2, 0.26, 0.34, MI["KT_TimberDark"])
        add_box(bm_rec, 0.0, float(cy), z0 + 6.1, 4.4, 0.22, 0.28, MI["KT_GoldTrim"])
    for lx, lz in ((-2.6, 5.8), (0.0, 7.6), (2.6, 5.8)):
        add_box(bm_rec, lx, 0.0, z0 + lz, 0.28, 19.0, 0.30, MI["KT_GoldTrim"])
    finish_obj("HT_DCMTimberFrame", bm_rec, mats, mat_keys, grp)


def build_all():
    reset_scene()
    mats = texgen.build_all_materials()
    root = make_empty("HoangThanhHueScene")
    build_ngo_mon(mats, root)
    build_side_gate(mats, root)
    build_tu_cam_thanh(mats, root)

    OUT_BLEND.parent.mkdir(parents=True, exist_ok=True)
    OUT_GLB.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_yup=True,
        export_materials="EXPORT",
        export_apply=True,
    )
    print(f"OK built {OUT_GLB.name} ({OUT_GLB.stat().st_size} bytes)")


if __name__ == "__main__":
    build_all()

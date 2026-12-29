"""Export upgraded Tháp Phước Duyên exterior (`thap_phuoc_duyen.glb`) and cutaway interior
(`thap_phuoc_duyen_cut.glb`) from the modular `projects/hue-3d/assets/src/blender/ep11/` architectural builders for `hue-3d` (Three.js / Remotion).

Preserves 100% object-naming & coordinate parity with `projects/hue-3d/src/three/sets/thienMu.ts`:
  - `thap_phuoc_duyen.glb`: Base, Tier_01..Tier_07 (loc=(0,0,z0)), Tier_01_Lit..Tier_07_Lit
  - `thap_phuoc_duyen_cut.glb`: Int_Base_ThanhStone, Int_Cutaway_Structure, Shrine_*, Ladder_6_7,
    Tier_01_Lit..Tier_07_Lit, Tier_01_Halo..Tier_07_Halo, Tier_07_Aura, Stair_Dot_01..20, StopMark_T6
"""

from __future__ import annotations

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

BLENDER_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # projects/hue-3d/assets/src/blender
PROJECT_ROOT = os.path.abspath(os.path.join(BLENDER_DIR, "..", "..", ".."))  # projects/hue-3d
if BLENDER_DIR not in sys.path:
    sys.path.insert(0, BLENDER_DIR)

from ep11 import (  # noqa: E402
    TIERS,
    ensure_collection,
    mat_idx,
    tag_faces,
    finish_mesh,
    add_box,
    add_arch_slab,
    add_torus_ring,
)
from ep11.setup_toon_shaders import srgb  # noqa: E402
from ep11.build_pagoda_exterior import build_exterior  # noqa: E402
from ep11.build_pagoda_interior import build_interior  # noqa: E402
from ep11.build_buddhas_and_props import build_buddhas_and_props  # noqa: E402

MODELS_DIR = os.path.join(PROJECT_ROOT, "assets", "public", "models")
EXT_GLB = os.path.join(MODELS_DIR, "thap_phuoc_duyen.glb")
CUT_GLB = os.path.join(MODELS_DIR, "thap_phuoc_duyen_cut.glb")
os.makedirs(MODELS_DIR, exist_ok=True)


def _reset() -> None:
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for pool in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for item in list(pool):
            pool.remove(item)


def _pbr_mat(name: str, hex_col: str, roughness: float = 0.72, metallic: float = 0.0, emission: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    lin = srgb(hex_col)
    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission > 0.0:
        bsdf.inputs["Emission Color"].default_value = lin
        bsdf.inputs["Emission Strength"].default_value = emission
    mat.diffuse_color = lin
    return mat


def build_glb_palette() -> dict[str, bpy.types.Material]:
    """Principled BSDF material palette exporting exact sRGB colors & semantic `TM_*` names for `thienMu.ts`."""
    return {
        "brick": _pbr_mat("TM_Brick", "#d88a70", 0.78),
        "brick_stair": _pbr_mat("TM_BrickStair", "#c27056", 0.80),
        "plaster_white": _pbr_mat("TM_PlasterWhite", "#f2eadb", 0.78),
        "plaster_inner": _pbr_mat("TM_PlasterInner", "#efe0c2", 0.84),
        "stone_thanh": _pbr_mat("TM_StoneThanh", "#b9bcb8", 0.82),
        "stone_altar": _pbr_mat("TM_StoneAltar", "#aeb2ae", 0.80),
        "stone_dark": _pbr_mat("TM_StoneDark", "#8f918d", 0.84),
        "courtyard": _pbr_mat("TM_Courtyard", "#c79a7e", 0.82),
        "plaque_bg": _pbr_mat("TM_PlaqueBg", "#f5eedc", 0.72),
        "plaque_frame": _pbr_mat("TM_PhapLamBlue", "#1f6196", 0.32, metallic=0.35),
        "tile_red": _pbr_mat("TM_RoofTile", "#b8442c", 0.56),
        "tile_thanh": _pbr_mat("TM_TileThanhGold", "#2f7f78", 0.42, metallic=0.25),
        "tile_thanh_alt": _pbr_mat("TM_TileThanhAltGold", "#3a8f85", 0.42, metallic=0.25),
        "tile_hoang": _pbr_mat("TM_RoofGold", "#d99d29", 0.45, metallic=0.25),
        "tile_hoang_alt": _pbr_mat("TM_RoofGoldAlt", "#c98b22", 0.48, metallic=0.25),
        "phaplam_blue": _pbr_mat("TM_PhapLamBlueGold", "#1f6196", 0.30, metallic=0.40),
        "phaplam_green": _pbr_mat("TM_PhapLamGreenGold", "#2a8b6c", 0.30, metallic=0.40),
        "phaplam_gold": _pbr_mat("TM_GoldEnamel", "#e8a82e", 0.28, metallic=0.65),
        "phaplam_red": _pbr_mat("TM_PhapLamRed", "#c93b2f", 0.36),
        "wood_lim": _pbr_mat("TM_WoodLim", "#543122", 0.74),
        "wood_tread": _pbr_mat("TM_WoodTread", "#8e5535", 0.70),
        "wood_ladder": _pbr_mat("TM_LadderWood", "#c98442", 0.64),
        "lacquer": _pbr_mat("TM_Lacquer", "#9c2822", 0.58),
        "lotus": _pbr_mat("TM_Lotus", "#c9463e", 0.68),
        "lotus_tip": _pbr_mat("TM_LotusTip", "#e87868", 0.62),
        "gold": _pbr_mat("TM_Gold", "#f2be35", 0.30, metallic=0.75),
        "bronze": _pbr_mat("TM_Bronze", "#755b38", 0.40, metallic=0.70),
        "dark_niche": _pbr_mat("TM_DarkNiche", "#2a1d21", 0.92),
        "glass": _pbr_mat("TM_GlassBrass", "#4d6d82", 0.20, metallic=0.35),
        "lantern_glow": _pbr_mat("TM_LitGlow", "#ffd67a", 0.30, emission=1.6),
        "aura_gold": _pbr_mat("TM_LitGlowAura", "#ffcf66", 0.30, emission=1.4),
        "stop_red": _pbr_mat("TM_StopRed", "#e64539", 0.35, emission=1.4),
    }


def export_exterior_glb() -> None:
    _reset()
    mats = build_glb_palette()
    col = build_exterior(mats)
    m_glow = mats["lantern_glow"]

    # Rename Ext_Base_ThanhStone -> Base and Ext_Tier_01..07 -> Tier_01..07 + add Tier_01_Lit..07_Lit children
    base_obj = bpy.data.objects.get("Ext_Base_ThanhStone")
    if base_obj:
        base_obj.name = "Base"

    for i, (r, h, _z0) in enumerate(TIERS):
        ap = r * math.cos(math.pi / 8.0)
        t_obj = bpy.data.objects.get(f"Ext_Tier_{i+1:02d}")
        if t_obj is None:
            continue
        t_obj.name = f"Tier_{i+1:02d}"
        bm_lit = bmesh.new()
        me_lit = bpy.data.meshes.new(f"Tier_{i+1:02d}_LitMesh")
        i_gl = mat_idx(me_lit, m_glow)
        for k in (0, 2, 4, 6):
            ang = k * math.pi / 4.0
            xf_base = Euler((0, 0, ang)).to_matrix().to_4x4()
            is_front_door = i == 0 and k == 0
            nw = 1.78 if is_front_door else max(0.84, 1.34 - i * 0.085)
            nh = min(h - (0.74 if (k == 0 and i == 3) else 0.62), 2.18 if is_front_door else 1.70 - i * 0.095)
            nz = 0.02 if is_front_door else 0.30
            xf_gl = xf_base @ Matrix.Translation((0, -(ap * 0.96 + 0.16), nz + 0.02))
            add_arch_slab(bm_lit, nw * 0.90, nh * 0.92, 0.04, i_gl, xf_gl, segs=10)
        finish_mesh(f"Tier_{i+1:02d}_Lit", bm_lit, me_lit, col, parent=t_obj)

    bpy.ops.export_scene.gltf(
        filepath=EXT_GLB,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_materials="EXPORT",
    )
    print(f"Exported Exterior GLB: {EXT_GLB} ({os.path.getsize(EXT_GLB):,} bytes, {len(bpy.data.objects)} objs)")


def export_cutaway_glb() -> None:
    _reset()
    mats = build_glb_palette()
    col_int, int_lights = build_interior(mats)
    col_bud = build_buddhas_and_props(mats)
    # Remove Blender point lights before GLB export (Three.js uses its own toon sun + glow meshes)
    for lt in int_lights:
        bpy.data.objects.remove(lt, do_unlink=True)

    root = bpy.data.objects.get("PagodaInteriorRoot")
    bud_root = bpy.data.objects.get("BuddhasAndPropsRoot")
    if bud_root and root:
        bud_root.parent = root

    m_glow = mats["lantern_glow"]
    m_stop = mats["stop_red"]

    # Add dynamic control objects expected by `cutTowerFromGlb()` in thienMu.ts:
    # Tier_01_Lit..07_Lit (glow cores), Tier_01_Halo..07_Halo (mandorla highlight rings),
    # Tier_07_Aura (warm backdrop disc), Stair_Dot_01..20 (climbing CCW stairs), StopMark_T6 (floor 6 stop ring)
    dot_idx = 0
    for i, (r, h, z0) in enumerate(TIERS):
        ap = r * math.cos(math.pi / 8.0)
        big = i == 6

        # Tier_XX_Lit: warm hanging globe glow markers
        bm_l = bmesh.new()
        me_l = bpy.data.meshes.new(f"Tier_{i+1:02d}_LitMesh")
        il = mat_idx(me_l, m_glow)
        for sx_l in (-ap * 0.56, ap * 0.56):
            lp = Vector((sx_l, ap * 0.28, z0 + h - (0.52 if big else 0.58)))
            tag_faces(bm_l, set(bmesh.ops.create_uvsphere(bm_l, u_segments=10, v_segments=8, radius=0.165, matrix=Matrix.Translation(lp))["verts"]), il, smooth=True)
        finish_mesh(f"Tier_{i+1:02d}_Lit", bm_l, me_l, col_int, parent=root)

        # Tier_XX_Halo: bright glowing halo ring behind each distinct Buddha
        bx = 0.24 if big else ap * 0.39
        by = ap * (0.40 if big else 0.35)
        altar_h = 0.44 if big else max(0.40, 0.50 - i * 0.015)
        buddha_s = 1.00 if big else max(0.78, 1.08 - i * 0.048)
        bm_h = bmesh.new()
        me_h = bpy.data.meshes.new(f"Tier_{i+1:02d}_HaloMesh")
        ih = mat_idx(me_h, m_glow)
        add_torus_ring(bm_h, Vector((bx, by + 0.23, z0 + altar_h + buddha_s * 0.78)), (0.64 if big else 0.49) * buddha_s, 0.045, 22, 8, ih)
        finish_mesh(f"Tier_{i+1:02d}_Halo", bm_h, me_h, col_int, parent=root)

        # Stair_Dot_01..20 climbing the CCW spiral staircase (i = 0..4, 4 dots per tier)
        if i < 5:
            sx, sy = -ap * 0.34, 0.16
            r_out = min(1.76, ap * 0.45)
            ang_start = -math.pi * 0.20
            ang_sweep = math.pi * 1.65
            for q in (1, 5, 9, 12):
                dot_idx += 1
                a = ang_start + ((q + 0.5) / 13.0) * ang_sweep
                sz = z0 + ((q + 1) / 13.0) * (h + 0.28) + 0.22
                dp = Vector((sx + math.cos(a) * (r_out * 0.65), sy + math.sin(a) * (r_out * 0.65), sz))
                bm_d = bmesh.new()
                me_d = bpy.data.meshes.new(f"StairDot_{dot_idx:02d}_Mesh")
                id_m = mat_idx(me_d, m_glow)
                tag_faces(bm_d, set(bmesh.ops.create_uvsphere(bm_d, u_segments=10, v_segments=8, radius=0.13, matrix=Matrix.Translation(dp))["verts"]), id_m, smooth=True)
                finish_mesh(f"Stair_Dot_{dot_idx:02d}", bm_d, me_d, col_int, parent=root)

        # StopMark_T6 on Floor 6 landing where spiral stairs end
        if i == 5:
            sx, sy = -ap * 0.34, 0.16
            sp = Vector((sx, sy - 0.10, z0 + 0.08))
            bm_sm = bmesh.new()
            me_sm = bpy.data.meshes.new("StopMarkMesh")
            ism = mat_idx(me_sm, m_stop)
            add_torus_ring(bm_sm, sp, 0.72, 0.08, 22, 8, ism, rot=Euler((math.pi * 0.5, 0, 0)))
            for ang_x in (math.pi * 0.25, -math.pi * 0.25):
                add_box(bm_sm, sp + Vector((0, 0, 0.02)), Vector((1.12, 0.15, 0.10)), ism, rot=Euler((0, 0, ang_x)))
            finish_mesh("StopMark_T6", bm_sm, me_sm, col_int, parent=root)

        # Tier_07_Aura behind Thích Ca Mâu Ni
        if big:
            bm_a = bmesh.new()
            me_a = bpy.data.meshes.new("Tier_07_AuraMesh")
            ia = mat_idx(me_a, m_glow)
            xf_a = Matrix.Translation(Vector((bx, by + 0.34, z0 + 1.12))) @ Euler((math.pi * 0.5, 0, 0)).to_matrix().to_4x4()
            tag_faces(bm_a, set(bmesh.ops.create_cone(bm_a, cap_ends=True, cap_tris=False, segments=26, radius1=1.28, radius2=1.28, depth=0.04, matrix=xf_a)["verts"]), ia, smooth=False)
            finish_mesh("Tier_07_Aura", bm_a, me_a, col_int, parent=root)

    bpy.ops.export_scene.gltf(
        filepath=CUT_GLB,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_materials="EXPORT",
    )
    print(f"Exported Cutaway GLB: {CUT_GLB} ({os.path.getsize(CUT_GLB):,} bytes, {len(bpy.data.objects)} objs, {dot_idx} dots)")


def export_both() -> None:
    export_exterior_glb()
    export_cutaway_glb()


if __name__ == "__main__":
    export_both()

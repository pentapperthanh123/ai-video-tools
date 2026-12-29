"""Build Collection `01_Pagoda_Exterior`: Tháp Phước Duyên 7-storey octagonal exterior (Chùa Thiên Mụ, Huế).

Architectural features per projects/hue-3d/docs/ep11_reference_spec.md:
  - Stepped Thanh stone octagonal plinth with beveled rims, recessed molding grooves, mossy lower edge & front steps.
  - 7 octagonal tapered tiers (thượng thu hạ thách) in Hue pink brick + 8 crisp white vertical corner pilasters & cornices.
  - Deep vaulted South entrance (T1) and 6 vaulted exterior shrine niches (T2..T7) with gilded hoành phi plaques
    (prominent "Phước Duyên Bảo Tháp" plaque framed in pháp lam above Tier 4).
  - 7 DISTINCT round window lattice patterns on side faces + subtle reflective glass:
      T1: Chữ Thọ | T2: Hoa thị 6 cánh | T3: Hồi văn chữ Vạn | T4: Hoa thị 4 cánh 4 gạch
      T5: Hoa thị 4 cánh | T6: Chữ Thọ đơn | T7: Chữ Vạn
  - 7-tier curved glazed-tile roofs (ngói thanh lưu ly / đỏ gốm lưu ly with real tube ribs & câu đầu discs)
    + multi-tone pháp lam 'giao cù' flames at all 8 corners of every tier.
  - Classic Nguyen dynasty bronze & pháp lam Bình Cam Lồ pinnacle on Tier 7.
"""

from __future__ import annotations

import math
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

from . import (
    TIERS,
    ensure_collection,
    mat_idx,
    tag_faces,
    finish_mesh,
    add_box,
    add_bevel_box,
    add_cyl_between,
    add_lathe,
    add_torus_ring,
    add_arch_slab,
    add_arch_frame_hollow,
    add_giao_cu_flame,
    add_binh_cam_lo,
    add_octa_tiled_roof_face,
)


def _add_round_window_lattice(
    bm: bmesh.types.BMesh,
    tier_idx: int,
    xform: Matrix,
    radius: float,
    m_ring: int,
    m_lattice: int,
    m_glass: int,
    m_dark: int,
) -> None:
    """Sculpt a round medallion window with deep bezel, subtle glass pane, and tier-specific lattice pattern."""
    r = radius
    # Outer raised white/stone bezel ring
    add_torus_ring(bm, xform @ Vector((0, 0, 0)), r, 0.065, 22, 8, m_ring, rot=xform.to_euler())
    # Deep recessed dark shadow backing
    xf_bk = xform @ Matrix.Translation((0, 0.14, 0)) @ Euler((math.pi * 0.5, 0, 0)).to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=18, radius1=r * 0.94, radius2=r * 0.94, depth=0.05, matrix=xf_bk)
    tag_faces(bm, set(res["verts"]), m_dark, smooth=False)
    # Subtle reflective glass pane behind the lattice
    xf_gl = xform @ Matrix.Translation((0, 0.08, 0)) @ Euler((math.pi * 0.5, 0, 0)).to_matrix().to_4x4()
    res_g = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=18, radius1=r * 0.92, radius2=r * 0.92, depth=0.025, matrix=xf_gl)
    tag_faces(bm, set(res_g["verts"]), m_glass, smooth=False)

    # Helper to draw a bar in the local XZ plane of the window (y=0.02 proud of glass)
    bar_d = 0.045
    rot3 = xform.to_3x3().to_4x4()

    def bar(x0: float, z0: float, x1: float, z1: float, w: float = 0.042) -> None:
        p0 = xform @ Vector((x0 * r, 0.02, z0 * r))
        p1 = xform @ Vector((x1 * r, 0.02, z1 * r))
        add_cyl_between(bm, p0, p1, w * 0.52, w * 0.52, 6, m_lattice, smooth=False)

    def box_xz(cx: float, cz: float, sx: float, sz: float) -> None:
        add_box(bm, xform @ Vector((cx * r, 0.02, cz * r)), Vector((sx * r, bar_d, sz * r)), m_lattice, rot=rot3)

    if tier_idx == 0:
        # Tầng 1 (trệt): Hoa văn chữ Thọ tròn cách điệu
        add_torus_ring(bm, xform @ Vector((0, 0.02, 0)), r * 0.62, 0.022, 16, 6, m_lattice, rot=xform.to_euler())
        bar(0.0, -0.82, 0.0, 0.82, 0.046)
        for z in (-0.42, 0.0, 0.42):
            bar(-0.62, z, 0.62, z, 0.040)
        for sx in (-0.46, 0.46):
            bar(sx, -0.42, sx, 0.42, 0.038)
    elif tier_idx == 1:
        # Tầng 2: Hoa thị 6 cánh
        add_torus_ring(bm, xform @ Vector((0, 0.02, 0)), r * 0.22, 0.026, 12, 6, m_lattice, rot=xform.to_euler())
        for k in range(6):
            a = k * math.pi / 3.0
            bar(math.cos(a) * 0.18, math.sin(a) * 0.18, math.cos(a) * 0.88, math.sin(a) * 0.88, 0.048)
            a2 = a + math.pi / 6.0
            bar(math.cos(a) * 0.56, math.sin(a) * 0.56, math.cos(a2) * 0.72, math.sin(a2) * 0.72, 0.032)
    elif tier_idx == 2:
        # Tầng 3: Hồi văn chữ Vạn
        bar(-0.74, 0.0, 0.74, 0.0, 0.046)
        bar(0.0, -0.74, 0.0, 0.74, 0.046)
        # 4 hooked arms + fretwork corner returns
        bar(0.0, 0.74, 0.58, 0.74, 0.044)
        bar(0.58, 0.74, 0.58, 0.36, 0.040)
        bar(0.0, -0.74, -0.58, -0.74, 0.044)
        bar(-0.58, -0.74, -0.58, -0.36, 0.040)
        bar(0.74, 0.0, 0.74, -0.58, 0.044)
        bar(0.74, -0.58, 0.36, -0.58, 0.040)
        bar(-0.74, 0.0, -0.74, 0.58, 0.044)
        bar(-0.74, 0.58, -0.36, 0.58, 0.040)
    elif tier_idx == 3:
        # Tầng 4: Hoa thị 4 cánh 4 gạch
        add_torus_ring(bm, xform @ Vector((0, 0.02, 0)), r * 0.24, 0.025, 12, 6, m_lattice, rot=xform.to_euler())
        for k in range(4):
            a = k * math.pi / 2.0
            bar(math.cos(a) * 0.20, math.sin(a) * 0.20, math.cos(a) * 0.88, math.sin(a) * 0.88, 0.050)
            ad = a + math.pi / 4.0
            # 4 diagonal short strokes (4 gạch)
            bar(math.cos(ad) * 0.42, math.sin(ad) * 0.42, math.cos(ad) * 0.84, math.sin(ad) * 0.84, 0.042)
    elif tier_idx == 4:
        # Tầng 5: Hoa thị 4 cánh
        add_torus_ring(bm, xform @ Vector((0, 0.02, 0)), r * 0.26, 0.028, 12, 6, m_lattice, rot=xform.to_euler())
        for k in range(4):
            a = k * math.pi / 2.0 + math.pi / 4.0
            bar(math.cos(a) * 0.22, math.sin(a) * 0.22, math.cos(a) * 0.88, math.sin(a) * 0.88, 0.054)
    elif tier_idx == 5:
        # Tầng 6: Chữ Thọ đơn
        bar(0.0, -0.76, 0.0, 0.76, 0.046)
        bar(-0.56, 0.42, 0.56, 0.42, 0.042)
        bar(-0.48, 0.0, 0.48, 0.0, 0.042)
        bar(-0.56, -0.42, 0.56, -0.42, 0.042)
        box_xz(0.0, 0.0, 0.34, 0.34)
    else:
        # Tầng 7: Chữ Vạn đơn gọn
        bar(-0.72, 0.0, 0.72, 0.0, 0.046)
        bar(0.0, -0.72, 0.0, 0.72, 0.046)
        bar(0.0, 0.72, 0.56, 0.72, 0.044)
        bar(0.0, -0.72, -0.56, -0.72, 0.044)
        bar(0.72, 0.0, 0.72, -0.56, 0.044)
        bar(-0.72, 0.0, -0.72, 0.56, 0.044)


def _add_hoanh_phi(bm: bmesh.types.BMesh, pos: Vector, w: float, h: float, m_frame: int, m_bg: int, m_gold: int, num_chars: int = 4) -> None:
    """Traditional Hue pháp lam bordered horizontal plaque (hoành phi) with stylized gilded character strokes."""
    add_bevel_box(bm, pos, Vector((w + 0.14, 0.10, h + 0.12)), m_frame, bevel=0.018)
    add_box(bm, pos + Vector((0, -0.042, 0)), Vector((w, 0.04, h)), m_bg)
    # Stylized golden calligraphy blocks (4 chars for 'Phước Duyên Bảo Tháp', 3 for others)
    span = w * 0.76
    for c in range(num_chars):
        cx = -span * 0.5 + (c + 0.5) * (span / num_chars)
        cw = (span / num_chars) * 0.56
        ch = h * 0.56
        # Stylized character strokes (horizontal + vertical + frame accents)
        add_box(bm, pos + Vector((cx, -0.068, ch * 0.32)), Vector((cw, 0.025, ch * 0.16)), m_gold)
        add_box(bm, pos + Vector((cx, -0.068, 0.0)), Vector((cw * 0.85, 0.025, ch * 0.14)), m_gold)
        add_box(bm, pos + Vector((cx, -0.068, -ch * 0.32)), Vector((cw, 0.025, ch * 0.16)), m_gold)
        add_box(bm, pos + Vector((cx, -0.068, 0.0)), Vector((cw * 0.22, 0.025, ch * 0.86)), m_gold)


def _add_exterior_mini_buddha(bm: bmesh.types.BMesh, xform: Matrix, s: float, m_gold: int, m_lotus: int) -> None:
    """Compact sculpted exterior niche Buddha facing outward from the south arch."""
    pos = xform.to_translation()
    add_lathe(bm, [(0.44 * s, 0.0), (0.48 * s, 0.09 * s), (0.40 * s, 0.18 * s)], 12, m_lotus, pos, smooth=True)
    xf_leg = xform @ Matrix.Translation((0, -0.02 * s, 0.27 * s)) @ Matrix.Diagonal((0.38 * s, 0.24 * s, 0.13 * s, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1.0, matrix=xf_leg)["verts"]), m_gold, smooth=True)
    add_lathe(bm, [(0.16 * s, 0.30 * s), (0.22 * s, 0.54 * s), (0.12 * s, 0.72 * s)], 12, m_gold, pos, smooth=True)
    xf_hd = xform @ Matrix.Translation((0, 0, 0.86 * s)) @ Matrix.Diagonal((0.135 * s, 0.135 * s, 0.15 * s, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1.0, matrix=xf_hd)["verts"]), m_gold, smooth=True)
    xf_kn = xform @ Matrix.Translation((0, 0, 1.02 * s)) @ Matrix.Diagonal((0.068 * s, 0.068 * s, 0.07 * s, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf_kn)["verts"]), m_gold, smooth=True)


def build_exterior(mats: dict[str, bpy.types.Material]) -> bpy.types.Collection:
    col = ensure_collection("01_Pagoda_Exterior")
    root = bpy.data.objects.new("PagodaExteriorRoot", None)
    col.objects.link(root)

    # ---- 1. Stepped Thanh stone octagonal plinth + carved recessed grooves + front steps
    bm_b = bmesh.new()
    me_b = bpy.data.meshes.new("Ext_BaseMesh")
    b_st = mat_idx(me_b, mats["stone_thanh"])
    b_sd = mat_idx(me_b, mats["stone_dark"])
    b_wh = mat_idx(me_b, mats["plaster_white"])

    # 3 stepped stone plinth rings with bevelled chamfers & recessed shadow reveal
    add_lathe(bm_b, [(7.10, 0.0), (7.02, 0.14), (6.72, 0.66), (6.58, 0.78)], 8, b_st, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_b, [(6.42, 0.74), (6.42, 0.84)], 8, b_sd, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_b, [(6.24, 0.82), (6.16, 0.92), (5.88, 1.38), (5.76, 1.48)], 8, b_st, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_b, [(5.82, 1.46), (5.86, 1.54), (5.74, 1.58)], 8, b_wh, rot_z=math.pi / 8.0, smooth=False)

    # 5 wide beveled Thanh stone front steps (-Y South)
    for s in range(5):
        z_top = 1.48 - s * 0.29
        y_ctr = -(5.85 + s * 0.44)
        add_bevel_box(bm_b, Vector((0, y_ctr, z_top * 0.5)), Vector((2.95, 0.50, z_top)), b_st, bevel=0.025)
    # Beveled cheek walls with lotus-pillar ends
    for sx in (-1.66, 1.66):
        add_bevel_box(bm_b, Vector((sx, -6.78, 0.68)), Vector((0.36, 2.38, 1.36)), b_sd, bevel=0.028)
        add_bevel_box(bm_b, Vector((sx, -7.95, 0.48)), Vector((0.46, 0.46, 0.96)), b_st, bevel=0.025)
        add_lathe(bm_b, [(0.22, 0.96), (0.28, 1.06), (0.16, 1.24), (0.04, 1.34)], 10, b_wh, Vector((sx, -7.95, 0.0)), smooth=True)
    finish_mesh("Ext_Base_ThanhStone", bm_b, me_b, col, parent=root)

    # ---- 2. Seven octagonal tiers (Brick walls, 8 white pilasters, niches, 7 window lattices, ngói lưu ly, giao cù)
    for i, (r, h, z0) in enumerate(TIERS):
        ap = r * math.cos(math.pi / 8.0)
        bm = bmesh.new()
        me = bpy.data.meshes.new(f"Ext_Tier_{i+1:02d}_Mesh")
        i_br = mat_idx(me, mats["brick"])
        i_wh = mat_idx(me, mats["plaster_white"])
        i_st = mat_idx(me, mats["stone_thanh"])
        i_sd = mat_idx(me, mats["stone_dark"])
        i_ti = mat_idx(me, mats["tile_red"])
        i_ti2 = mat_idx(me, mats["tile_thanh"])
        i_ti3 = mat_idx(me, mats["tile_thanh_alt"])
        i_so = mat_idx(me, mats["lacquer"])
        i_go = mat_idx(me, mats["gold"])
        i_lo = mat_idx(me, mats["lotus"])
        i_dk = mat_idx(me, mats["dark_niche"])
        i_gl = mat_idx(me, mats["glass"])
        i_pb = mat_idx(me, mats["phaplam_blue"])
        i_pg = mat_idx(me, mats["phaplam_green"])
        i_pr = mat_idx(me, mats["phaplam_red"])
        i_pgo = mat_idx(me, mats["phaplam_gold"])
        i_pbg = mat_idx(me, mats["plaque_bg"])
        i_pfr = mat_idx(me, mats["plaque_frame"])

        # Tapered 8-sided brick core
        add_lathe(bm, [(r, 0.0), (r * 0.968, h)], 8, i_br, rot_z=math.pi / 8.0, smooth=False)
        # White lime base plinth & multi-step top cornice moldings
        add_lathe(bm, [(r * 1.032, 0.0), (r * 1.032, 0.16), (r * 0.996, 0.22)], 8, i_wh, rot_z=math.pi / 8.0, smooth=False)
        add_lathe(bm, [(r * 0.985, h - 0.16), (r * 1.055, h - 0.06), (r * 1.085, h + 0.02), (r * 1.085, h + 0.14)], 8, i_wh, rot_z=math.pi / 8.0, smooth=False)

        # 8 crisp white vertical corner pilasters with recessed groove
        for k in range(8):
            c_ang = k * math.pi / 4.0 + math.pi / 8.0
            px, py = math.cos(c_ang) * (r * 0.992), math.sin(c_ang) * (r * 0.992)
            add_bevel_box(bm, Vector((px, py, h * 0.5)), Vector((0.26, 0.26, h)), i_wh, bevel=0.02, rot=Euler((0, 0, c_ang)))

        # Curved 8-sided glazed tile roof (ngói lưu ly: warm Hue terracotta + thanh lưu ly trim on top tiers)
        r_eave = r * 1.34
        tile_main = i_ti if i < 6 else i_ti
        tile_alt = i_ti2 if i % 2 == 1 else i_ti
        for k in range(8):
            ang = k * math.pi / 4.0
            add_octa_tiled_roof_face(
                bm, r * 0.98, r_eave, h + 0.14, 0.62, ang, tile_main, tile_alt, i_so, i_wh, n_ribs=max(5, 9 - i)
            )
            # Multi-tone pháp lam 'giao cù' flame finial at every octagonal corner (8 corners per tier!)
            c_ang = ang + math.pi / 8.0
            cx = math.sin(c_ang) * (r_eave * 0.985)
            cy = -math.cos(c_ang) * (r_eave * 0.985)
            add_giao_cu_flame(
                bm,
                Vector((cx, cy, h + 0.02)),
                c_ang,
                scale=max(0.55, 0.92 - 0.055 * i),
                m_base=i_pb,
                m_mid=i_pg if i % 2 == 0 else i_pgo,
                m_tip=i_pr,
            )

        # Openings on all 8 faces:
        #   - k=0 (South front): deep vaulted entrance (T1) or shrine niche (T2..T7) + Hoành phi plaque
        #   - k=2, 4, 6 (East, North, West): vaulted decorative niches / arches
        #   - k=1, 3, 5, 7 (diagonals): 7 DISTINCT round medallion windows with lattice + subtle glass!
        for k in range(8):
            ang = k * math.pi / 4.0
            xf_base = Euler((0, 0, ang)).to_matrix().to_4x4()
            if k % 2 == 0:
                is_front_door = i == 0 and k == 0
                nw = 1.78 if is_front_door else max(0.84, 1.34 - i * 0.085)
                nh = min(h - (0.74 if (k == 0 and i == 3) else 0.62), 2.18 if is_front_door else 1.70 - i * 0.095)
                nz = 0.02 if is_front_door else 0.30
                # Deep recessed dark cavity + real 3D vaulted stone/plaster arch surround
                xf_dk = xf_base @ Matrix.Translation((0, -(ap * 0.96 + 0.04), nz))
                add_arch_slab(bm, nw, nh, 0.22, i_dk, xf_dk, segs=12)
                xf_fr = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.09), nz))
                add_arch_frame_hollow(bm, nw, nh, 0.18, 0.24, i_wh, xf_fr, segs=12)
                if not is_front_door:
                    # Stone sill + exterior Buddha niche statue
                    add_bevel_box(bm, xf_base @ Vector((0, -(ap * 0.985 + 0.11), nz - 0.06)), Vector((nw + 0.42, 0.30, 0.12)), i_st, bevel=0.015, rot=Euler((0, 0, ang)))
                    xf_b = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.15), nz + 0.04))
                    _add_exterior_mini_buddha(bm, xf_b, nh * 0.56, i_go, i_lo)
                # Hoành phi horizontal plaque above South face (prominent "Phước Duyên Bảo Tháp" on Tier 4!)
                if k == 0:
                    pw = 1.66 if i == 3 else max(0.76, 1.18 - i * 0.07)
                    ph = 0.32 if i == 3 else 0.25
                    pz = h - 0.27 if i == 3 else min(h - 0.23, nz + nh + 0.24)
                    _add_hoanh_phi(bm, Vector((0, -(ap * 0.99 + 0.14), pz)), pw, ph, i_pfr, i_pbg, i_go, num_chars=4 if i == 3 else 3)
            else:
                rad = max(0.26, 0.44 - i * 0.025)
                xf_win = xf_base @ Matrix.Translation((0, -(ap * 0.99 + 0.05), h * 0.54))
                _add_round_window_lattice(bm, i, xf_win, rad, i_wh, i_pgo, i_gl, i_dk)

        # Tier 7 crown roof (glazed tube tiles + gilded ribs) + classic Nguyen Bình Cam Lồ!
        if i == 6:
            r_crown_in = 0.42
            r_crown_eave = r * 1.18
            for k in range(8):
                ang = k * math.pi / 4.0
                add_octa_tiled_roof_face(bm, r_crown_in, r_crown_eave, h + 0.42, 1.18, ang, i_ti, i_ti3, i_so, i_go, n_ribs=5)
            add_binh_cam_lo(bm, Vector((0, 0, h + 1.54)), 0.78, i_go, i_pb, i_pg, i_lo)

        finish_mesh(f"Ext_Tier_{i+1:02d}", bm, me, col, parent=root, loc=(0.0, 0.0, z0))

    return col

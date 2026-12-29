"""Build Collection `02_Pagoda_Interior_Cutaway`: Detailed cutaway interior of Tháp Phước Duyên (Tầng 1 -> Tầng 7).

Key architectural accuracy upgrades per projects/hue-3d/docs/ep11_reference_spec.md:
  - Thick 2-layer cutaway masonry walls (Hue pink brick outside, warm cream lime plaster inside, white pilasters,
    real curved ngói lưu ly tube-tile eaves + multi-tone pháp lam giao cù flames on intact faces + Bình Cam Lồ).
  - SOLID MASONRY BRICK SPIRAL STAIRCASE winding COUNTER-CLOCKWISE (ngược chiều kim đồng hồ) from Floor 1 to Floor 6,
    with worn timber/stone tread caps, curved handrail, and sturdy wooden balustrade around the Floor 6 stairwell opening.
  - STOPS COMPLETELY at Floor 6 (no permanent stairs to Tier 7).
  - Square ceiling hatch opening between Tier 6 & Tier 7 framed in ironwood (gỗ lim) with bronze corner plates,
    hinges, and brass latch lock.
  - Separate removable 8-rung ironwood ladder (`Ladder_6_7`, ~2 m proportional) positioned cleanly for animation.
  - Mortised ironwood ceiling beams & rafters (xà/rui gỗ lim) under every slab.
  - Two hanging round silk lanterns per floor with cord, brass caps, glowing glass core & real warm EEVEE point lights.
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


def _add_octa_floor_slab(bm: bmesh.types.BMesh, r: float, z_bot: float, thick: float, m_top: int, m_edge: int) -> None:
    """Octagonal Thanh stone floor slab with clean beveled front cutaway edge."""
    add_lathe(bm, [(r * 0.995, z_bot), (r * 0.995, z_bot + thick)], 8, m_edge, rot_z=math.pi / 8.0, smooth=False, cap_bottom=False, cap_top=False)
    vb, vt = [], []
    for s in range(8):
        a = math.pi / 8.0 + s * math.pi / 4.0
        vb.append(bm.verts.new(Vector((math.cos(a) * r * 0.995, math.sin(a) * r * 0.995, z_bot))))
        vt.append(bm.verts.new(Vector((math.cos(a) * r * 0.995, math.sin(a) * r * 0.995, z_bot + thick))))
    fb = bm.faces.new(list(reversed(vb)))
    fb.material_index = m_edge
    ft = bm.faces.new(vt)
    ft.material_index = m_top


def _add_solid_ccw_spiral_stair(
    bm: bmesh.types.BMesh,
    center_xy: Vector,
    z0: float,
    z_top: float,
    r_inner: float,
    r_outer: float,
    n_steps: int,
    m_brick: int,
    m_tread: int,
    m_wood_lim: int,
    m_lacquer: int,
    m_gold: int,
    add_top_balustrade: bool = False,
) -> None:
    """Solid masonry brick spiral staircase climbing COUNTER-CLOCKWISE (increasing angle +Z) with worn wood treads."""
    cx, cy = center_xy.x, center_xy.y
    total_h = z_top - z0
    step_h = total_h / n_steps

    # Central solid masonry + timber-wrapped core newel column
    add_cyl_between(bm, Vector((cx, cy, z0)), Vector((cx, cy, z_top + 0.04)), r_inner, r_inner * 0.94, 14, m_brick, smooth=True)
    add_lathe(bm, [(r_inner + 0.06, z0), (r_inner + 0.04, z0 + 0.14), (r_inner, z0 + 0.22)], 14, m_gold, Vector((cx, cy, 0)), smooth=True)

    # Counter-clockwise sweep (+angle in Blender Z-up when viewed from above): starts front-right -> back -> left -> front
    ang_start = -math.pi * 0.20
    ang_sweep = math.pi * 1.65
    prev_rail = None
    for q in range(n_steps):
        a0 = ang_start + (q / n_steps) * ang_sweep
        a1 = ang_start + ((q + 1.05) / n_steps) * ang_sweep
        am = 0.5 * (a0 + a1)
        sz_top = z0 + (q + 1) * step_h
        # Solid masonry wedge step sitting on stepped brick vault beneath it (not thin floating planks!)
        sz_bot = max(z0, sz_top - step_h * 2.4)
        pts_lo = [
            Vector((cx + math.cos(a0) * (r_inner * 0.85), cy + math.sin(a0) * (r_inner * 0.85), sz_bot)),
            Vector((cx + math.cos(a0) * r_outer, cy + math.sin(a0) * r_outer, sz_bot)),
            Vector((cx + math.cos(a1) * r_outer, cy + math.sin(a1) * r_outer, sz_bot)),
            Vector((cx + math.cos(a1) * (r_inner * 0.85), cy + math.sin(a1) * (r_inner * 0.85), sz_bot)),
        ]
        pts_hi = [Vector((p.x, p.y, sz_top - 0.045)) for p in pts_lo]
        v_lo = [bm.verts.new(p) for p in pts_lo]
        v_hi = [bm.verts.new(p) for p in pts_hi]
        for face_v in (
            (v_lo[3], v_lo[2], v_lo[1], v_lo[0]),
            (v_hi[0], v_hi[1], v_hi[2], v_hi[3]),
            (v_lo[0], v_lo[1], v_hi[1], v_hi[0]),
            (v_lo[1], v_lo[2], v_hi[2], v_hi[1]),
            (v_lo[2], v_lo[3], v_hi[3], v_hi[2]),
            (v_lo[3], v_lo[0], v_hi[0], v_hi[3]),
        ):
            f = bm.faces.new(face_v)
            f.material_index = m_brick
            f.smooth = False

        # Worn wooden/stone tread nosing cap sitting cleanly on top of each brick step
        tread_len = r_outer - r_inner * 0.88
        tr_r = r_inner * 0.88 + tread_len * 0.5
        tr_w = r_outer * (a1 - a0) * 0.96
        add_bevel_box(
            bm,
            Vector((cx + math.cos(am) * tr_r, cy + math.sin(am) * tr_r, sz_top - 0.02)),
            Vector((tread_len + 0.04, max(0.28, tr_w), 0.055)),
            m_tread,
            bevel=0.012,
            rot=Euler((0, 0, am)),
        )

        # Curved wooden balustrade posts & smooth lacquered handrail along the outer spiral rim
        # Keep handrail strictly below the ceiling slab (z_top - 0.16) so no stray posts poke up through upper floors!
        bx = cx + math.cos(am) * (r_outer - 0.06)
        by = cy + math.sin(am) * (r_outer - 0.06)
        rail_z = min(sz_top + 0.68, z_top - 0.22)
        if rail_z > sz_top + 0.18:
            p_post_top = Vector((bx, by, rail_z))
            if q % 2 == 0 or q == n_steps - 1:
                add_cyl_between(bm, Vector((bx, by, sz_top)), p_post_top, 0.036, 0.030, 8, m_wood_lim)
            if prev_rail is not None:
                add_cyl_between(bm, prev_rail, p_post_top, 0.052, 0.052, 8, m_lacquer)
            prev_rail = p_post_top

    # Sturdy protective wooden balustrade around the stairwell landing opening on Floor 6!
    if add_top_balustrade:
        z_fl = z_top + 0.02
        guard_h = 0.84
        # Arc guardrail wrapping the open front-right rim of the Floor 6 stairwell
        g_pts = [
            Vector((cx - r_outer * 0.92, cy - r_outer * 0.40, z_fl)),
            Vector((cx - r_outer * 0.25, cy - r_outer * 0.92, z_fl)),
            Vector((cx + r_outer * 0.58, cy - r_outer * 0.78, z_fl)),
            Vector((cx + r_outer * 0.96, cy - r_outer * 0.05, z_fl)),
        ]
        for idx, gp in enumerate(g_pts):
            # Turned heavy wooden corner post with brass cap
            add_bevel_box(bm, gp + Vector((0, 0, guard_h * 0.5)), Vector((0.11, 0.11, guard_h)), m_wood_lim, bevel=0.015)
            add_lathe(bm, [(0.068, guard_h), (0.075, guard_h + 0.06), (0.045, guard_h + 0.12), (0.01, guard_h + 0.15)], 10, m_gold, gp, smooth=True)
            if idx < len(g_pts) - 1:
                gn = g_pts[idx + 1]
                # Top handrail + lower rail + intermediate turned balusters
                add_cyl_between(bm, gp + Vector((0, 0, guard_h - 0.04)), gn + Vector((0, 0, guard_h - 0.04)), 0.048, 0.048, 8, m_lacquer)
                add_cyl_between(bm, gp + Vector((0, 0, 0.14)), gn + Vector((0, 0, 0.14)), 0.032, 0.032, 8, m_wood_lim)
                for b in range(1, 4):
                    bp = gp.lerp(gn, b / 4.0)
                    add_cyl_between(bm, bp + Vector((0, 0, 0.14)), bp + Vector((0, 0, guard_h - 0.04)), 0.024, 0.024, 6, m_wood_lim)


def _add_lantern(bm: bmesh.types.BMesh, ceil_pos: Vector, drop: float, m_bronze: int, m_glow: int, m_lac: int) -> Vector:
    """Traditional round Hue hanging lantern with cord, turned brass cap/tassel & glowing warm globe."""
    globe_c = ceil_pos + Vector((0, 0, -drop))
    add_cyl_between(bm, ceil_pos, globe_c + Vector((0, 0, 0.19)), 0.015, 0.015, 6, m_bronze)
    # Upper & lower turned brass caps
    add_lathe(bm, [(0.05, 0.21), (0.11, 0.17), (0.12, 0.13)], 12, m_bronze, globe_c, smooth=True)
    add_lathe(bm, [(0.11, -0.13), (0.09, -0.17), (0.04, -0.21)], 12, m_bronze, globe_c, smooth=True)
    # Red silk tassel
    add_cyl_between(bm, globe_c + Vector((0, 0, -0.21)), globe_c + Vector((0, 0, -0.34)), 0.026, 0.012, 8, m_lac)
    # Warm glowing globe
    xf_g = Matrix.Translation(globe_c) @ Matrix.Diagonal((0.155, 0.155, 0.145, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=1.0, matrix=xf_g)["verts"]), m_glow, smooth=True)
    return globe_c


def build_interior(mats: dict[str, bpy.types.Material]) -> tuple[bpy.types.Collection, list[bpy.types.Object]]:
    """Build Collection `02_Pagoda_Interior_Cutaway` and return (collection, interior_point_lights)."""
    col = ensure_collection("02_Pagoda_Interior_Cutaway")
    root = bpy.data.objects.new("PagodaInteriorRoot", None)
    col.objects.link(root)

    # ---- 1. Stepped beveled Thanh stone plinth (exact match to exterior)
    bm_b = bmesh.new()
    me_b = bpy.data.meshes.new("Int_BaseMesh")
    b_st = mat_idx(me_b, mats["stone_thanh"])
    b_sd = mat_idx(me_b, mats["stone_dark"])
    b_wh = mat_idx(me_b, mats["plaster_white"])
    add_lathe(bm_b, [(7.10, 0.0), (7.02, 0.14), (6.72, 0.66), (6.58, 0.78)], 8, b_st, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_b, [(6.42, 0.74), (6.42, 0.84)], 8, b_sd, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_b, [(6.24, 0.82), (6.16, 0.92), (5.88, 1.38), (5.76, 1.48)], 8, b_st, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_b, [(5.82, 1.46), (5.86, 1.54), (5.74, 1.58)], 8, b_wh, rot_z=math.pi / 8.0, smooth=False)
    finish_mesh("Int_Base_ThanhStone", bm_b, me_b, col, parent=root)

    # ---- 2. Main cutaway shell, floors, solid CCW spiral stairs (T1..T6), ceiling beams, hatch & lanterns
    bm = bmesh.new()
    me = bpy.data.meshes.new("Int_CutBodyMesh")
    i_br = mat_idx(me, mats["brick"])
    i_bs = mat_idx(me, mats["brick_stair"])
    i_wh = mat_idx(me, mats["plaster_white"])
    i_in = mat_idx(me, mats["plaster_inner"])
    i_st = mat_idx(me, mats["stone_thanh"])
    i_sd = mat_idx(me, mats["stone_dark"])
    i_wd = mat_idx(me, mats["wood_lim"])
    i_wt = mat_idx(me, mats["wood_tread"])
    i_ti = mat_idx(me, mats["tile_red"])
    i_ti2 = mat_idx(me, mats["tile_thanh"])
    i_ti3 = mat_idx(me, mats["tile_thanh_alt"])
    i_so = mat_idx(me, mats["lacquer"])
    i_go = mat_idx(me, mats["gold"])
    i_bz = mat_idx(me, mats["bronze"])
    i_lo = mat_idx(me, mats["lotus"])
    i_dk = mat_idx(me, mats["dark_niche"])
    i_gl = mat_idx(me, mats["lantern_glow"])
    i_pb = mat_idx(me, mats["phaplam_blue"])
    i_pg = mat_idx(me, mats["phaplam_green"])
    i_pr = mat_idx(me, mats["phaplam_red"])
    i_pgo = mat_idx(me, mats["phaplam_gold"])

    # Separate removable 8-rung ironwood ladder (Ladder_6_7)
    bm_lad = bmesh.new()
    me_lad = bpy.data.meshes.new("Ladder_6_7_Mesh")
    la_w = mat_idx(me_lad, mats["wood_ladder"])
    la_d = mat_idx(me_lad, mats["wood_lim"])
    la_bz = mat_idx(me_lad, mats["bronze"])

    interior_lights: list[bpy.types.Object] = []

    for i, (r, h, z0) in enumerate(TIERS):
        ap = r * math.cos(math.pi / 8.0)
        side = 2.0 * r * math.sin(math.pi / 8.0)
        wall_t = 0.44
        big = i == 6

        # Floor slab (Thanh stone)
        _add_octa_floor_slab(bm, r, z0 - 0.24, 0.24, i_st, i_sd)

        # 5 intact back & side walls (k=2..6), slicing cleanly open the front 3 faces (k=7, 0, 1)
        r_eave = r * 1.34
        tile_alt = i_ti2 if i % 2 == 1 else i_ti
        for k in range(2, 7):
            ang = k * math.pi / 4.0
            xf = Euler((0, 0, ang)).to_matrix().to_4x4()
            # Outer brick wall + inner warm cream plaster
            add_box(bm, xf @ Vector((0, -(ap - wall_t * 0.24), z0 + h * 0.5)), Vector((side + 0.08, wall_t * 0.50, h)), i_br, rot=Euler((0, 0, ang)))
            add_box(bm, xf @ Vector((0, -(ap - wall_t * 0.72), z0 + h * 0.5)), Vector((side - 0.06, wall_t * 0.46, h - 0.02)), i_in, rot=Euler((0, 0, ang)))
            # White base trim & cornice
            add_box(bm, xf @ Vector((0, -(ap + 0.05), z0 + 0.12)), Vector((side + 0.14, 0.14, 0.22)), i_wh, rot=Euler((0, 0, ang)))
            add_box(bm, xf @ Vector((0, -(ap + 0.08), z0 + h - 0.03)), Vector((side + 0.20, 0.22, 0.18)), i_wh, rot=Euler((0, 0, ang)))
            # Curved tube-tile glazed roof on each intact face!
            add_octa_tiled_roof_face(bm, r * 0.98, r_eave, z0 + h + 0.14, 0.62, ang, i_ti, tile_alt, i_so, i_wh, n_ribs=max(5, 9 - i))
            # Exterior corner giao cù flames on intact corners
            if k in (2, 3, 4, 5):
                c_ang = ang + math.pi / 8.0
                cx, cy = math.sin(c_ang) * (r_eave * 0.985), -math.cos(c_ang) * (r_eave * 0.985)
                add_giao_cu_flame(bm, Vector((cx, cy, z0 + h + 0.02)), c_ang, scale=max(0.55, 0.90 - 0.055 * i), m_base=i_pb, m_mid=i_pg if i % 2 == 0 else i_pgo, m_tip=i_pr)
            # Subtle exterior back niches
            if k % 2 == 0:
                nw, nh = max(0.75, 1.24 - i * 0.08), min(h - 0.55, 1.70 - i * 0.10)
                add_arch_slab(bm, nw, nh, 0.14, i_dk, xf @ Matrix.Translation((0, -(ap + 0.06), z0 + 0.34)), segs=10)
                add_arch_frame_hollow(bm, nw, nh, 0.14, 0.18, i_wh, xf @ Matrix.Translation((0, -(ap + 0.09), z0 + 0.34)), segs=10)

        # Clean masonry cut-end pilasters at the two sliced front edges
        for cut_ang in (math.pi * 0.375, math.pi * 1.625):
            px, py = math.sin(cut_ang) * (r * 0.96), -math.cos(cut_ang) * (r * 0.96)
            add_bevel_box(bm, Vector((px, py, z0 + h * 0.5)), Vector((0.38, 0.38, h + 0.04)), i_wh, bevel=0.02, rot=Euler((0, 0, cut_ang)))
            add_box(bm, Vector((px, py - 0.02, z0 + h * 0.5)), Vector((0.20, 0.41, h - 0.02)), i_br, rot=Euler((0, 0, cut_ang)))

        # Detailed ironwood ceiling beams & cross-rafters (xà/rui gỗ lim) with carved corbel ends!
        for bx_f in (-0.42, 0.0, 0.42):
            add_bevel_box(bm, Vector((bx_f * ap, 0.12 * ap, z0 + h - 0.10)), Vector((0.15, ap * 1.32, 0.18)), i_wd, bevel=0.015)
            # Carved wooden corbel bracket at the back wall junction
            add_box(bm, Vector((bx_f * ap, ap * 0.68, z0 + h - 0.24)), Vector((0.17, 0.28, 0.16)), i_so)
        for by_f in (-0.28, 0.22):
            add_box(bm, Vector((0.0, by_f * ap, z0 + h - 0.04)), Vector((ap * 1.42, 0.09, 0.09)), i_wt)

        # ---- Solid CCW Brick Spiral Staircase (Tiers 1..5 -> stops at Floor 6!)
        sx = -ap * 0.34
        sy = 0.16
        r_out = min(1.76, ap * 0.45)
        r_in = max(0.24, r_out * 0.22)
        if i < 5:
            # Dark stairwell opening recessed into ceiling
            add_lathe(bm, [(r_out * 0.94, z0 + h - 0.02), (r_out * 0.94, z0 + h + 0.01)], 14, i_dk, Vector((sx, sy, 0)), smooth=False)
            _add_solid_ccw_spiral_stair(
                bm,
                Vector((sx, sy, 0)),
                z0,
                z0 + h + 0.28,
                r_in,
                r_out,
                n_steps=13,
                m_brick=i_bs,
                m_tread=i_wt,
                m_wood_lim=i_wd,
                m_lacquer=i_so,
                m_gold=i_go,
                add_top_balustrade=(i == 4),  # Guardrail around the Floor 6 landing opening!
            )

        # ---- Floor 6 -> Tier 7: Square Timber/Bronze Trapdoor Hatch + Removable 8-Rung Ironwood Ladder (~2 m)
        if i == 5:
            hx, hy, hz = sx * 1.12, -0.14, z0 + h + 0.02
            # Dark hatch opening + thick beveled ironwood frame
            add_box(bm, Vector((hx, hy, hz - 0.02)), Vector((0.96, 0.92, 0.10)), i_dk)
            for dx_f in (-0.52, 0.52):
                add_bevel_box(bm, Vector((hx + dx_f, hy, hz)), Vector((0.12, 1.12, 0.16)), i_wd, bevel=0.015)
            for dy_f in (-0.50, 0.50):
                add_bevel_box(bm, Vector((hx, hy + dy_f, hz)), Vector((1.16, 0.12, 0.16)), i_wd, bevel=0.015)
            # Bronze corner brackets, 2 hinges on back edge, and brass latch ring on front edge!
            for sx_c in (-0.50, 0.50):
                for sy_c in (-0.48, 0.48):
                    add_box(bm, Vector((hx + sx_c, hy + sy_c, hz - 0.07)), Vector((0.16, 0.16, 0.04)), i_bz)
            for sx_h in (-0.28, 0.28):
                add_cyl_between(bm, Vector((hx + sx_h - 0.08, hy + 0.48, hz - 0.07)), Vector((hx + sx_h + 0.08, hy + 0.48, hz - 0.07)), 0.032, 0.032, 8, i_bz)
            # Brass lock plate & ring on front lip
            add_box(bm, Vector((hx, hy - 0.50, hz - 0.06)), Vector((0.16, 0.06, 0.10)), i_go)
            add_torus_ring(bm, Vector((hx, hy - 0.54, hz - 0.08)), 0.055, 0.014, 12, 6, i_go, rot=Euler((0, 0, 0)))

            # Removable 8-rung ironwood ladder (`Ladder_6_7`, ~2.15 m proportional length)
            p_bot_l = Vector((sx - 0.28, sy - 0.86, z0 + 0.02))
            p_bot_r = Vector((sx + 0.28, sy - 0.86, z0 + 0.02))
            p_top_l = Vector((hx - 0.27, hy + 0.02, z0 + h + 0.66))
            p_top_r = Vector((hx + 0.27, hy + 0.02, z0 + h + 0.66))
            # Chamfered timber side rails (rectangular ironwood profiles)
            for p0, p1 in ((p_bot_l, p_top_l), (p_bot_r, p_top_r)):
                vec = p1 - p0
                q = vec.normalized().to_track_quat("Z", "X")
                add_bevel_box(bm_lad, (p0 + p1) * 0.5, Vector((0.085, 0.115, vec.length)), la_w, bevel=0.014, rot=q.to_matrix().to_4x4())
                # Bronze foot shoes & top hook ferrules
                add_cyl_between(bm_lad, p0, p0 + vec.normalized() * 0.16, 0.065, 0.062, 8, la_bz)
                add_cyl_between(bm_lad, p1 - vec.normalized() * 0.14, p1, 0.058, 0.055, 8, la_bz)
            # Exactly 8 rungs with protruding dark-wood mortise pegs!
            for q in range(1, 9):
                u = q / 9.0
                rl = p_bot_l.lerp(p_top_l, u)
                rr = p_bot_r.lerp(p_top_r, u)
                add_cyl_between(bm_lad, rl, rr, 0.036, 0.036, 10, la_w)
                add_cyl_between(bm_lad, rl + Vector((-0.075, 0, 0)), rl + Vector((0.02, 0, 0)), 0.020, 0.020, 6, la_d)
                add_cyl_between(bm_lad, rr + Vector((-0.02, 0, 0)), rr + Vector((0.075, 0, 0)), 0.020, 0.020, 6, la_d)

        # ---- Hanging warm lanterns (2 per floor) + real warm EEVEE point light inside each tier!
        for sx_l in (-ap * 0.56, ap * 0.56):
            _add_lantern(bm, Vector((sx_l, ap * 0.28, z0 + h - 0.16)), 0.42 if not big else 0.36, i_bz, i_gl, i_so)

        lt_data = bpy.data.lights.new(f"Int_LanternLight_T{i+1:02d}", type="POINT")
        lt_data.color = (1.0, 0.72, 0.34)
        lt_data.energy = 110.0 if big else (68.0 - 4.0 * i)
        lt_data.shadow_soft_size = 0.45
        lt_obj = bpy.data.objects.new(f"Int_LanternLight_T{i+1:02d}", lt_data)
        lt_obj.location = (0.15 if big else ap * 0.12, -0.35, z0 + h * 0.62)
        col.objects.link(lt_obj)
        lt_obj.parent = root
        interior_lights.append(lt_obj)

        # ---- Tier 7 crown roof + classic Nguyen Bình Cam Lồ!
        if big:
            add_lathe(bm, [(r * 1.06, z0 + h), (r * 1.12, z0 + h + 0.18), (r * 1.04, z0 + h + 0.24)], 8, i_wh, rot_z=math.pi / 8.0, smooth=False)
            for k in range(8):
                ang = k * math.pi / 4.0
                add_octa_tiled_roof_face(bm, 0.42, r * 1.24, z0 + h + 0.40, 1.24, ang, i_ti, i_ti3, i_so, i_go, n_ribs=5)
                c_ang = ang + math.pi / 8.0
                cx, cy = math.sin(c_ang) * (r * 1.22), -math.cos(c_ang) * (r * 1.22)
                add_giao_cu_flame(bm, Vector((cx, cy, z0 + h + 0.28)), c_ang, scale=0.58, m_base=i_pb, m_mid=i_pgo, m_tip=i_pr)
            add_binh_cam_lo(bm, Vector((0, 0, z0 + h + 1.56)), 0.78, i_go, i_pb, i_pg, i_lo)

    finish_mesh("Int_Cutaway_Structure", bm, me, col, parent=root)
    finish_mesh("Ladder_6_7", bm_lad, me_lad, col, parent=root)

    return col, interior_lights

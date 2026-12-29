"""Build Collection `03_Buddhas_And_Props`: Thanh stone altars, multi-layer lotus thrones & 7 DISTINCT Quá Khứ Thất Phật.

Per projects/hue-3d/docs/ep11_reference_spec.md:
  - Each tier has a carved Thanh stone altar pedestal with relief panels & moldings, topped by a multi-layer
    vermilion & gilded lotus throne (actual sculpted upper + lower petals).
  - 7 DISTINCT gilded bronze Buddha statues (progressive scale tapering + 7 distinct mudra hand/arm poses,
    never copy-pasting 1 identical mesh across tiers!):
      T1 Tỳ Bà Thi         -> Dhyana mudra (Thiền định: both hands folded on lap)
      T2 Thi Khí           -> Bhumisparsha mudra (Xúc địa: right hand touching earth, left on lap)
      T3 Tỳ Xá Phù         -> Abhaya mudra (Vô úy: right hand raised palm outward, left on lap)
      T4 Câu Lưu Tôn       -> Varada mudra (Thí nguyện: right hand lowered open palm, left raised gently)
      T5 Câu Na Hàm Mâu Ni -> Dharmachakra mudra (Chuyển pháp luân: both hands raised before chest)
      T6 Ca Diếp           -> Vitarka mudra (Thuyết pháp: right hand raised teaching, left cupped on knee)
      T7 Thích Ca Mâu Ni   -> Supreme sanctuary statue: sacred Bhumisparsha/Dhyana + carved golden leaf mandorla halo
                              + vermilion-gold sanctuary back screen + bronze censer & candlesticks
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
)


def _add_thanh_stone_altar(
    bm: bmesh.types.BMesh,
    pos: Vector,
    w: float,
    d: float,
    h: float,
    m_stone: int,
    m_stone_d: int,
    m_lac: int,
    m_gold: int,
    m_bronze: int,
) -> None:
    """Carved Thanh stone pedestal altar with recessed relief panel, gilded trim, bronze censer & candlesticks."""
    # Stepped Thanh stone base plinth
    add_bevel_box(bm, pos + Vector((0, 0, h * 0.14)), Vector((w * 1.12, d * 1.12, h * 0.28)), m_stone_d, bevel=0.02)
    # Carved stone waist & main body
    add_bevel_box(bm, pos + Vector((0, 0, h * 0.54)), Vector((w * 0.96, d * 0.92, h * 0.54)), m_stone, bevel=0.018)
    # Recessed decorative front relief panel (vermilion + gold molding)
    add_box(bm, pos + Vector((0, -d * 0.46, h * 0.54)), Vector((w * 0.74, 0.04, h * 0.34)), m_gold)
    add_box(bm, pos + Vector((0, -d * 0.48, h * 0.54)), Vector((w * 0.64, 0.03, h * 0.24)), m_lac)
    # Carved stone overhanging altar top slab with beveled molding
    add_bevel_box(bm, pos + Vector((0, 0, h * 0.90)), Vector((w * 1.14, d * 1.14, h * 0.20)), m_stone, bevel=0.02)
    add_box(bm, pos + Vector((0, -d * 0.57, h * 0.90)), Vector((w * 1.10, 0.03, h * 0.06)), m_gold)
    # Bronze incense burner censer + pair of gilded candlesticks on front apron
    cz = pos.z + h
    add_lathe(bm, [(0.048, 0.0), (0.088, 0.05), (0.078, 0.11), (0.098, 0.14), (0.072, 0.145)], 12, m_bronze, Vector((pos.x, pos.y - d * 0.40, cz)), smooth=True)
    for sx in (-1.0, 1.0):
        add_lathe(
            bm,
            [(0.052, 0.0), (0.024, 0.075), (0.044, 0.13), (0.022, 0.17), (0.020, 0.22)],
            10,
            m_gold,
            Vector((pos.x + sx * w * 0.39, pos.y - d * 0.36, cz)),
            smooth=True,
        )


def _add_distinct_buddha(
    bm: bmesh.types.BMesh,
    pos: Vector,
    s: float,
    tier_idx: int,
    m_gold: int,
    m_lotus: int,
    m_lotus_tip: int,
    m_lac: int,
) -> None:
    """Sculpted seated gilded bronze Buddha with double-layer lotus throne and tier-unique mudra pose."""
    # Double-layer crimson & gilded lotus throne (lower inverted petals + upper upturned petals!)
    add_lathe(
        bm,
        [(0.50 * s, 0.0), (0.54 * s, 0.06 * s), (0.42 * s, 0.14 * s), (0.52 * s, 0.22 * s), (0.44 * s, 0.27 * s)],
        16,
        m_lac,
        pos,
        smooth=True,
    )
    n_petals = 10 + (tier_idx % 3) * 2
    for layer_z, tilt, mat_p, mat_alt in ((0.09, -0.34, m_lotus, m_lotus_tip), (0.20, 0.36, m_lotus_tip, m_gold)):
        for k in range(n_petals):
            a = k * 2.0 * math.pi / n_petals + (0.15 if layer_z > 0.15 else 0.0)
            px, py = math.cos(a) * 0.46 * s, math.sin(a) * 0.46 * s
            xf = (
                Matrix.Translation(pos + Vector((px, py, layer_z * s)))
                @ Euler((tilt * math.sin(a), -tilt * math.cos(a), a)).to_matrix().to_4x4()
                @ Matrix.Diagonal((0.055 * s, 0.125 * s, 0.105 * s, 1.0))
            )
            tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf)["verts"]), mat_p if k % 2 == 0 else mat_alt, smooth=True)

    # Crossed lotus legs + sculpted knees + robe fold band
    xf_leg = Matrix.Translation(pos + Vector((0, -0.02 * s, 0.35 * s))) @ Matrix.Diagonal((0.42 * s, 0.26 * s, 0.135 * s, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.0, matrix=xf_leg)["verts"]), m_gold, smooth=True)
    for sx in (-0.30, 0.30):
        xf_kn = Matrix.Translation(pos + Vector((sx * s, -0.08 * s, 0.36 * s))) @ Matrix.Diagonal((0.165 * s, 0.175 * s, 0.125 * s, 1.0))
        tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0, matrix=xf_kn)["verts"]), m_gold, smooth=True)

    # Draped torso (slight shoulder-width variation per statue!) + diagonal kasaya robe sash
    sh_scale = 1.05 if tier_idx == 6 else (0.96 + (tier_idx % 3) * 0.03)
    add_lathe(
        bm,
        [
            (0.18 * s, 0.37 * s),
            (0.21 * s, 0.49 * s),
            (0.255 * s * sh_scale, 0.65 * s),
            (0.23 * s * sh_scale, 0.73 * s),
            (0.11 * s, 0.80 * s),
            (0.088 * s, 0.84 * s),
        ],
        16,
        m_gold,
        pos,
        smooth=True,
    )
    # Diagonal robe fold (y áo cà sa) across chest
    add_cyl_between(bm, pos + Vector((-0.18 * s, -0.15 * s, 0.71 * s)), pos + Vector((0.17 * s, -0.17 * s, 0.43 * s)), 0.042 * s, 0.038 * s, 8, m_gold)

    # ---- 7 DISTINCT MUDRA ARM & HAND POSES (viewer faces -Y, so Buddha's RIGHT is -X, LEFT is +X) ----
    sh_r = pos + Vector((-0.24 * s, 0.0, 0.67 * s))
    sh_l = pos + Vector((+0.24 * s, 0.0, 0.67 * s))

    def arm(sh: Vector, elbow: Vector, hand: Vector, palm_up: bool = True) -> None:
        add_cyl_between(bm, sh, elbow, 0.068 * s, 0.056 * s, 10, m_gold)
        add_cyl_between(bm, elbow, hand, 0.054 * s, 0.042 * s, 10, m_gold)
        xf_p = Matrix.Translation(hand) @ Matrix.Diagonal((0.062 * s, 0.045 * s if palm_up else 0.055 * s, 0.072 * s if not palm_up else 0.042 * s, 1.0))
        tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf_p)["verts"]), m_gold, smooth=True)

    if tier_idx == 0:
        # T1 Tỳ Bà Thi — Dhyana (Thiền định): both hands resting folded in lap
        arm(sh_r, pos + Vector((-0.28 * s, -0.06 * s, 0.47 * s)), pos + Vector((-0.05 * s, -0.20 * s, 0.42 * s)))
        arm(sh_l, pos + Vector((+0.28 * s, -0.06 * s, 0.47 * s)), pos + Vector((+0.05 * s, -0.20 * s, 0.42 * s)))
    elif tier_idx == 1:
        # T2 Thi Khí — Bhumisparsha (Xúc địa): right hand reaches down over knee to touch lotus, left on lap
        arm(sh_r, pos + Vector((-0.30 * s, -0.07 * s, 0.50 * s)), pos + Vector((-0.26 * s, -0.22 * s, 0.30 * s)), palm_up=False)
        arm(sh_l, pos + Vector((+0.28 * s, -0.06 * s, 0.47 * s)), pos + Vector((+0.04 * s, -0.19 * s, 0.42 * s)))
    elif tier_idx == 2:
        # T3 Tỳ Xá Phù — Abhaya (Vô úy): right hand raised outward at chest height, left on lap
        arm(sh_r, pos + Vector((-0.30 * s, -0.06 * s, 0.50 * s)), pos + Vector((-0.18 * s, -0.24 * s, 0.64 * s)), palm_up=False)
        arm(sh_l, pos + Vector((+0.28 * s, -0.06 * s, 0.47 * s)), pos + Vector((+0.04 * s, -0.19 * s, 0.42 * s)))
    elif tier_idx == 3:
        # T4 Câu Lưu Tôn — Varada (Thí nguyện): right hand open downward on right knee, left raised softly
        arm(sh_r, pos + Vector((-0.30 * s, -0.05 * s, 0.50 * s)), pos + Vector((-0.28 * s, -0.24 * s, 0.38 * s)), palm_up=True)
        arm(sh_l, pos + Vector((+0.29 * s, -0.06 * s, 0.50 * s)), pos + Vector((+0.18 * s, -0.22 * s, 0.60 * s)), palm_up=False)
    elif tier_idx == 4:
        # T5 Câu Na Hàm Mâu Ni — Dharmachakra (Chuyển pháp luân): both hands raised close before heart
        arm(sh_r, pos + Vector((-0.29 * s, -0.08 * s, 0.51 * s)), pos + Vector((-0.07 * s, -0.24 * s, 0.59 * s)), palm_up=False)
        arm(sh_l, pos + Vector((+0.29 * s, -0.08 * s, 0.51 * s)), pos + Vector((+0.07 * s, -0.24 * s, 0.57 * s)), palm_up=False)
    elif tier_idx == 5:
        # T6 Ca Diếp — Vitarka (Thuyết pháp): right hand raised high teaching, left cupped on knee
        arm(sh_r, pos + Vector((-0.30 * s, -0.06 * s, 0.52 * s)), pos + Vector((-0.22 * s, -0.24 * s, 0.70 * s)), palm_up=False)
        arm(sh_l, pos + Vector((+0.30 * s, -0.05 * s, 0.49 * s)), pos + Vector((+0.24 * s, -0.19 * s, 0.39 * s)), palm_up=True)
    else:
        # T7 Thích Ca Mâu Ni — Supreme solemn pose (right hand touching earth / left holding alms bowl)
        arm(sh_r, pos + Vector((-0.31 * s, -0.06 * s, 0.50 * s)), pos + Vector((-0.26 * s, -0.23 * s, 0.30 * s)), palm_up=False)
        arm(sh_l, pos + Vector((+0.29 * s, -0.06 * s, 0.48 * s)), pos + Vector((+0.02 * s, -0.20 * s, 0.43 * s)), palm_up=True)
        # Golden alms bowl (bình bát) resting in left palm!
        add_lathe(bm, [(0.04 * s, 0.0), (0.095 * s, 0.04 * s), (0.085 * s, 0.09 * s)], 12, m_gold, pos + Vector((0.02 * s, -0.21 * s, 0.42 * s)), smooth=True)

    # Head, elongated earlobes, ushnisha & sacred flame finial
    xf_h = Matrix.Translation(pos + Vector((0, -0.01 * s, 0.96 * s))) @ Matrix.Diagonal((0.135 * s, 0.138 * s, 0.155 * s, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=12, radius=1.0, matrix=xf_h)["verts"]), m_gold, smooth=True)
    for sx in (-1.0, 1.0):
        xf_ear = Matrix.Translation(pos + Vector((sx * 0.145 * s, 0.0, 0.93 * s))) @ Matrix.Diagonal((0.028 * s, 0.032 * s, 0.095 * s, 1.0))
        tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf_ear)["verts"]), m_gold, smooth=True)
    xf_kn = Matrix.Translation(pos + Vector((0, 0.0, 1.115 * s))) @ Matrix.Diagonal((0.072 * s, 0.072 * s, 0.065 * s, 1.0))
    tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0, matrix=xf_kn)["verts"]), m_gold, smooth=True)
    add_cyl_between(bm, pos + Vector((0, 0, 1.15 * s)), pos + Vector((0, 0, 1.24 * s)), 0.032 * s, 0.005 * s, 8, m_gold)


def build_buddhas_and_props(mats: dict[str, bpy.types.Material]) -> bpy.types.Collection:
    """Build Collection `03_Buddhas_And_Props`: 7 altars, 7 distinct Quá Khứ Thất Phật & Tier 7 sanctuary props."""
    col = ensure_collection("03_Buddhas_And_Props")
    root = bpy.data.objects.new("BuddhasAndPropsRoot", None)
    col.objects.link(root)

    names = [
        "T1_TyBaThi",
        "T2_ThiKhi",
        "T3_TyXaPhu",
        "T4_CauLuuTon",
        "T5_CauNaHamMauNi",
        "T6_CaDiep",
        "T7_ThichCaMauNi",
    ]

    for i, (r, h, z0) in enumerate(TIERS):
        ap = r * math.cos(math.pi / 8.0)
        big = i == 6
        bm = bmesh.new()
        me = bpy.data.meshes.new(f"Shrine_{names[i]}_Mesh")
        i_st = mat_idx(me, mats["stone_altar"])
        i_sd = mat_idx(me, mats["stone_dark"])
        i_so = mat_idx(me, mats["lacquer"])
        i_go = mat_idx(me, mats["gold"])
        i_bz = mat_idx(me, mats["bronze"])
        i_lo = mat_idx(me, mats["lotus"])
        i_lt = mat_idx(me, mats["lotus_tip"])
        i_au = mat_idx(me, mats["aura_gold"])

        # Progressive scale tapering (larger on lower tiers, solemn centered on Tier 7 clear of hatch!)
        bx = 0.24 if big else ap * 0.39
        by = ap * (0.40 if big else 0.35)
        altar_w = 1.30 if big else max(0.96, 1.38 - i * 0.06)
        altar_d = 0.64 if big else max(0.54, 0.68 - i * 0.02)
        altar_h = 0.44 if big else max(0.40, 0.50 - i * 0.015)
        buddha_s = 1.00 if big else max(0.78, 1.08 - i * 0.048)

        _add_thanh_stone_altar(bm, Vector((bx, by, z0)), altar_w, altar_d, altar_h, i_st, i_sd, i_so, i_go, i_bz)
        _add_distinct_buddha(bm, Vector((bx, by + 0.03, z0 + altar_h)), buddha_s, i, i_go, i_lo, i_lt, i_so)

        # Carved golden mandorla halo behind every statue (extra grand on Tier 7)
        halo_c = Vector((bx, by + 0.26, z0 + altar_h + buddha_s * 0.78))
        add_torus_ring(bm, halo_c, (0.58 if big else 0.44) * buddha_s, 0.036, 24, 8, i_go)
        add_torus_ring(bm, halo_c, (0.44 if big else 0.33) * buddha_s, 0.024, 20, 8, i_au)

        # Tier 7 vermilion-lacquer & gold sanctuary back screen
        if big:
            add_bevel_box(bm, Vector((bx, by + 0.52, z0 + 0.90)), Vector((1.72, 0.10, 1.62)), i_so, bevel=0.02)
            add_box(bm, Vector((bx, by + 0.46, z0 + 0.90)), Vector((1.50, 0.04, 1.40)), i_go)
            add_box(bm, Vector((bx, by + 0.43, z0 + 0.90)), Vector((1.32, 0.04, 1.22)), i_so)

        finish_mesh(f"Shrine_{names[i]}", bm, me, col, parent=root)

    return col

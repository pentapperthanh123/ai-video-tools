"""Build Collection `04_Environment_ThienMu`: Đồi Hà Khê courtyard, flanking Nhà Bia, Đình Hương Nguyện / Tam Quan & stylized Hue pines.

Per projects/hue-3d/docs/ep11_reference_spec.md:
  - Bát Tràng brick / Thanh stone paved courtyard with beveled stone borders & front stone landing stairs.
  - Flanking left & right Nhà Bia (1846) with pink brick vaulted walls, carved steles, and double-tier hoàng lưu ly tiled roofs.
  - Tam Quan & Đình Hương Nguyện architectural silhouettes along the central North-South axis (yellow glazed roofs,
    crimson lacquered columns, pink lime walls, 3 vaulted arches, bình phong screen & ancient enclosing wall).
  - Stylized sculpted Hue pine & riverside broadleaf trees with multi-tier faceted light/shadow volumes (NO plain green spheres!).
"""

from __future__ import annotations

import math
import random
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

from . import (
    ensure_collection,
    mat_idx,
    tag_faces,
    finish_mesh,
    add_box,
    add_bevel_box,
    add_cyl_between,
    add_lathe,
    add_arch_slab,
    add_arch_frame_hollow,
    add_octa_tiled_roof_face,
)


def _add_rect_tiled_roof(
    bm: bmesh.types.BMesh,
    center: Vector,
    w: float,
    d: float,
    ridge_w: float,
    h: float,
    m_tile: int,
    m_tile_alt: int,
    m_soffit: int,
    m_ridge: int,
    n_ribs: int = 11,
) -> None:
    """Traditional hipped Hue palace roof with curved eaves, tube tile ribs & dragon-horn ridge finials."""
    cx, cy, z0 = center.x, center.y, center.z
    hw, hd, hr = w * 0.5, d * 0.5, ridge_w * 0.5
    p_fl = bm.verts.new(Vector((cx - hw, cy - hd, z0)))
    p_fr = bm.verts.new(Vector((cx + hw, cy - hd, z0)))
    p_br = bm.verts.new(Vector((cx + hw, cy + hd, z0)))
    p_bl = bm.verts.new(Vector((cx - hw, cy + hd, z0)))
    p_rl = bm.verts.new(Vector((cx - hr, cy, z0 + h)))
    p_rr = bm.verts.new(Vector((cx + hr, cy, z0 + h)))
    for verts in (
        (p_fl, p_fr, p_rr, p_rl),
        (p_fr, p_br, p_rr),
        (p_br, p_bl, p_rl, p_rr),
        (p_bl, p_fl, p_rl),
    ):
        f = bm.faces.new(verts)
        f.material_index = m_tile
    # Closed crimson soffit underneath
    add_box(bm, Vector((cx, cy, z0 - 0.08)), Vector((w * 0.96, d * 0.96, 0.14)), m_soffit)
    # Sculpted tube tile ribs along front and back slopes
    for k in range(n_ribs):
        u = -0.46 + 0.92 * (k / max(1, n_ribs - 1))
        tm = m_tile if k % 2 == 0 else m_tile_alt
        for sy in (-1.0, 1.0):
            p0 = Vector((cx + u * ridge_w, cy, z0 + h + 0.04))
            p1 = Vector((cx + u * w, cy + sy * hd, z0 + 0.04))
            add_cyl_between(bm, p0, p1, 0.055, 0.062, 6, tm, smooth=True)
    # Prominent hip ridges + main top ridge bar + upturned horn ends
    for p0, p1 in (
        (Vector((cx - hr, cy, z0 + h + 0.10)), Vector((cx + hr, cy, z0 + h + 0.10))),
        (Vector((cx - hr, cy, z0 + h + 0.08)), Vector((cx - hw, cy - hd, z0 + 0.08))),
        (Vector((cx + hr, cy, z0 + h + 0.08)), Vector((cx + hw, cy - hd, z0 + 0.08))),
        (Vector((cx - hr, cy, z0 + h + 0.08)), Vector((cx - hw, cy + hd, z0 + 0.08))),
        (Vector((cx + hr, cy, z0 + h + 0.08)), Vector((cx + hw, cy + hd, z0 + 0.08))),
    ):
        add_cyl_between(bm, p0, p1, 0.09, 0.09, 6, m_ridge, smooth=False)
    for sx in (-1.0, 1.0):
        add_cyl_between(bm, Vector((cx + sx * hr, cy, z0 + h + 0.10)), Vector((cx + sx * (hr + 0.28), cy, z0 + h + 0.54)), 0.10, 0.03, 6, m_ridge)


def _add_nha_bia(
    bm: bmesh.types.BMesh,
    pos: Vector,
    m_st: int,
    m_br: int,
    m_wh: int,
    m_lac: int,
    m_ti: int,
    m_ti2: int,
    m_dk: int,
    m_go: int,
) -> None:
    """Traditional Hue square pavilion (Nhà Bia 1846) with pink arched walls, carved stele & double yellow glazed roof."""
    cx, cy, z0 = pos.x, pos.y, pos.z
    # Stepped Thanh stone plinth
    add_bevel_box(bm, Vector((cx, cy, z0 + 0.36)), Vector((5.8, 5.8, 0.72)), m_st, bevel=0.04)
    # 4 corner masonry piers + pink arched side walls
    for sx in (-2.1, 2.1):
        for sy in (-2.1, 2.1):
            add_bevel_box(bm, Vector((cx + sx, cy + sy, z0 + 2.35)), Vector((0.76, 0.76, 3.30)), m_br, bevel=0.025)
            add_box(bm, Vector((cx + sx, cy + sy, z0 + 3.95)), Vector((0.86, 0.86, 0.16)), m_wh)
    # Arched front & back header beams
    for sy in (-2.1, 2.1):
        add_box(bm, Vector((cx, cy + sy, z0 + 3.55)), Vector((3.5, 0.56, 0.85)), m_br)
        add_box(bm, Vector((cx, cy + sy, z0 + 4.02)), Vector((4.8, 0.72, 0.16)), m_wh)
    # Carved stone stele (bia đá) visible inside the pavilion!
    add_bevel_box(bm, Vector((cx, cy, z0 + 1.02)), Vector((1.7, 1.0, 0.58)), m_st, bevel=0.03)
    add_bevel_box(bm, Vector((cx, cy, z0 + 2.22)), Vector((1.15, 0.28, 1.90)), m_st, bevel=0.03)
    # Double-tier yellow hoàng lưu ly glazed tile roof
    _add_rect_tiled_roof(bm, Vector((cx, cy, z0 + 4.10)), 7.2, 7.2, 3.6, 1.85, m_ti, m_ti2, m_lac, m_go, n_ribs=9)
    add_box(bm, Vector((cx, cy, z0 + 6.15)), Vector((3.2, 3.2, 0.85)), m_br)
    _add_rect_tiled_roof(bm, Vector((cx, cy, z0 + 6.58)), 4.6, 4.6, 1.5, 1.45, m_ti, m_ti2, m_lac, m_go, n_ribs=7)


def _add_tam_quan_and_dinh(
    bm: bmesh.types.BMesh,
    pos: Vector,
    m_st: int,
    m_br: int,
    m_wh: int,
    m_lac: int,
    m_ti: int,
    m_ti2: int,
    m_dk: int,
    m_go: int,
) -> None:
    """Tam Quan gatehouse / Đình pavilion behind the tower along the North-South axis (yellow glazed tile roofs & 3 arches)."""
    cx, cy, z0 = pos.x, pos.y, pos.z
    # Main stone plinth & pink brick gate wall
    add_bevel_box(bm, Vector((cx, cy, z0 + 0.35)), Vector((21.6, 6.2, 0.70)), m_st, bevel=0.04)
    add_bevel_box(bm, Vector((cx, cy, z0 + 3.25)), Vector((20.4, 5.0, 5.10)), m_br, bevel=0.04)
    add_box(bm, Vector((cx, cy, z0 + 5.88)), Vector((21.2, 5.6, 0.26)), m_wh)
    # 3 vaulted doorways (center taller, flanking smaller)
    for dx, nw, nh in ((-6.6, 2.7, 3.7), (0.0, 3.5, 4.4), (6.6, 2.7, 3.7)):
        xf_f = Matrix.Translation((cx + dx, cy - 2.52, z0 + 0.70))
        add_arch_slab(bm, nw, nh, 0.20, m_dk, xf_f, segs=12)
        add_arch_frame_hollow(bm, nw, nh, 0.22, 0.26, m_wh, xf_f @ Matrix.Translation((0, -0.05, 0)), segs=12)
        # Red lacquered wooden doors slightly ajar
        add_box(bm, Vector((cx + dx - nw * 0.25, cy - 2.40, z0 + 0.70 + nh * 0.36)), Vector((nw * 0.44, 0.12, nh * 0.70)), m_lac)
        add_box(bm, Vector((cx + dx + nw * 0.25, cy - 2.40, z0 + 0.70 + nh * 0.36)), Vector((nw * 0.44, 0.12, nh * 0.70)), m_lac)
    # Lower yellow roof + 3 upper watch-pavilions (Tam Quan lầu)
    _add_rect_tiled_roof(bm, Vector((cx, cy, z0 + 6.00)), 22.8, 7.6, 17.5, 1.55, m_ti, m_ti2, m_lac, m_go, n_ribs=19)
    for dx, pw, pd, ph, pz in ((0.0, 7.4, 4.4, 3.0, 7.1), (-7.4, 4.4, 3.4, 2.2, 6.9), (7.4, 4.4, 3.4, 2.2, 6.9)):
        add_bevel_box(bm, Vector((cx + dx, cy, z0 + pz + ph * 0.5)), Vector((pw, pd, ph)), m_wh, bevel=0.03)
        add_arch_slab(bm, pw * 0.34, ph * 0.65, 0.16, m_dk, Matrix.Translation((cx + dx, cy - pd * 0.5 - 0.04, z0 + pz + 0.28)), segs=10)
        _add_rect_tiled_roof(bm, Vector((cx + dx, cy, z0 + pz + ph)), pw + 2.2, pd + 2.2, pw * 0.60, 1.75, m_ti, m_ti2, m_lac, m_go, n_ribs=9)
    # Enclosing temple wall extending left & right from Tam Quan with tiled coping
    for sx in (-1.0, 1.0):
        wx = cx + sx * 22.5
        add_box(bm, Vector((wx, cy + 0.5, z0 + 1.55)), Vector((24.0, 0.65, 3.10)), m_br)
        add_box(bm, Vector((wx, cy + 0.5, z0 + 3.18)), Vector((24.2, 0.92, 0.22)), m_wh)
        add_box(bm, Vector((wx, cy + 0.5, z0 + 3.42)), Vector((24.4, 1.05, 0.26)), m_ti)


def _add_stylized_hue_pine(
    bm: bmesh.types.BMesh,
    pos: Vector,
    scale: float,
    seed: int,
    m_bark: int,
    m_dark: int,
    m_mid: int,
    m_bright: int,
) -> None:
    """Multi-tiered stylized Hue pine tree with leaning curved trunk & faceted cloud-like foliage clusters (NO plain spheres!)."""
    rng = random.Random(seed)
    s = scale
    lean_x = rng.uniform(-0.85, 0.85) * s
    lean_y = rng.uniform(-0.65, 0.65) * s
    h = rng.uniform(8.0, 11.5) * s
    p0 = pos
    p1 = pos + Vector((lean_x * 0.45, lean_y * 0.45, h * 0.42))
    p2 = pos + Vector((lean_x, lean_y, h * 0.85))
    add_cyl_between(bm, p0, p1, 0.34 * s, 0.24 * s, 8, m_bark, smooth=True)
    add_cyl_between(bm, p1, p2, 0.24 * s, 0.14 * s, 8, m_bark, smooth=True)

    # 3-4 layered flat-bottomed faceted pine needle pads (classic Asian ink-painting / Ghibli silhouette)
    pads = [
        (p1 + Vector((-1.1 * s, -0.4 * s, 0.8 * s)), 2.2 * s, 0.95 * s, m_dark),
        (p1 + Vector((1.2 * s, 0.5 * s, 1.5 * s)), 2.0 * s, 0.90 * s, m_mid),
        (p2 + Vector((-0.6 * s, 0.3 * s, 0.2 * s)), 2.5 * s, 1.15 * s, m_mid),
        (p2 + Vector((0.3 * s, -0.2 * s, 1.05 * s)), 1.95 * s, 1.05 * s, m_bright),
    ]
    for pc, rad, ht, m_f in pads:
        # Visible branch supporting the pad
        add_cyl_between(bm, p1.lerp(p2, 0.55), pc, 0.09 * s, 0.05 * s, 6, m_bark)
        # Sculpted soft-cloud multi-clump canopy pad (subdivision 2 + organic wobble -> painterly stylized Hue pine!)
        for k in range(4):
            ox = rng.uniform(-0.52, 0.52) * rad
            oy = rng.uniform(-0.52, 0.52) * rad
            oz = rng.uniform(-0.16, 0.22) * ht
            kr = rad * rng.uniform(0.48, 0.72)
            kh = ht * rng.uniform(0.48, 0.78)
            xf = Matrix.Translation(pc + Vector((ox, oy, oz))) @ Euler((0, 0, rng.uniform(0, 6.28))).to_matrix().to_4x4() @ Matrix.Diagonal((kr, kr * rng.uniform(0.85, 1.15), kh, 1.0))
            res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=xf)
            for v in res["verts"]:
                v.co.x += rng.uniform(-0.10, 0.10) * kr
                v.co.y += rng.uniform(-0.10, 0.10) * kr
                v.co.z += rng.uniform(-0.06, 0.08) * kh
            tag_faces(bm, set(res["verts"]), m_f, smooth=True)


def build_environment(mats: dict[str, bpy.types.Material]) -> bpy.types.Collection:
    """Build Collection `04_Environment_ThienMu`: courtyard, flanking Nhà Bia, Tam Quan, wall, trees & river."""
    col = ensure_collection("04_Environment_ThienMu")
    root = bpy.data.objects.new("ThienMuEnvironmentRoot", None)
    col.objects.link(root)

    bm = bmesh.new()
    me = bpy.data.meshes.new("ThienMu_Env_Mesh")
    i_cy = mat_idx(me, mats["courtyard"])
    i_st = mat_idx(me, mats["stone_thanh"])
    i_sd = mat_idx(me, mats["stone_dark"])
    i_br = mat_idx(me, mats["brick"])
    i_wh = mat_idx(me, mats["plaster_white"])
    i_lac = mat_idx(me, mats["lacquer"])
    i_ti = mat_idx(me, mats["tile_hoang"])
    i_ti2 = mat_idx(me, mats["tile_hoang_alt"])
    i_dk = mat_idx(me, mats["dark_niche"])
    i_go = mat_idx(me, mats["gold"])
    i_gr = mat_idx(me, mats["grass"])
    i_hf = mat_idx(me, mats["hill_far"])
    i_rv = mat_idx(me, mats["river"])
    i_bk = mat_idx(me, mats["bark"])
    i_pd = mat_idx(me, mats["pine_dark"])
    i_pm = mat_idx(me, mats["pine_mid"])
    i_tb = mat_idx(me, mats["tree_bright"])

    # ---- 1. Bát Tràng brick & Thanh stone courtyard terrace + stone curbs + hill grass + Hương River
    add_box(bm, Vector((0, 6.0, -0.35)), Vector((56.0, 68.0, 0.70)), i_cy)
    # Thanh stone border curbing around main front plaza
    for sx in (-16.5, 16.5):
        add_bevel_box(bm, Vector((sx, 2.0, 0.08)), Vector((0.75, 42.0, 0.24)), i_st, bevel=0.03)
    add_bevel_box(bm, Vector((0, -18.5, 0.08)), Vector((34.0, 0.85, 0.26)), i_st, bevel=0.03)
    # Surrounding green Hà Khê hill turf, layered rolling Hue hills in background & distant Hương River
    add_box(bm, Vector((0, 12.0, -0.58)), Vector((260.0, 260.0, 0.30)), i_gr)
    add_box(bm, Vector((0, -78.0, -1.60)), Vector((380.0, 110.0, 0.20)), i_rv)
    for hx, hy, rx, ry, hz in (
        (-52.0, 78.0, 42.0, 26.0, 12.0),
        (5.0, 92.0, 56.0, 32.0, 16.5),
        (62.0, 82.0, 44.0, 28.0, 13.5),
    ):
        xf_h = Matrix.Translation((hx, hy, -1.2)) @ Matrix.Diagonal((rx, ry, hz, 1.0))
        tag_faces(bm, set(bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=10, radius=1.0, matrix=xf_h)["verts"]), i_hf, smooth=True)

    # ---- 2. Flanking Nhà Bia (1846) left & right (+Y is North / behind tower!)
    _add_nha_bia(bm, Vector((-14.8, 12.0, 0.0)), i_st, i_br, i_wh, i_lac, i_ti, i_ti2, i_dk, i_go)
    _add_nha_bia(bm, Vector((+14.8, 12.0, 0.0)), i_st, i_br, i_wh, i_lac, i_ti, i_ti2, i_dk, i_go)

    # ---- 3. Tam Quan / Đình Hương Nguyện silhouette behind the tower (+Y = 26 m) + ancient enclosing wall
    _add_tam_quan_and_dinh(bm, Vector((0.0, 26.5, 0.0)), i_st, i_br, i_wh, i_lac, i_ti, i_ti2, i_dk, i_go)

    # ---- 4. Stylized Hue pine & riverbank trees framing both flanks and background (NO plain spheres!)
    tree_specs = [
        (-22.0, 4.0, 1.05, 11),
        (22.5, 5.5, 1.12, 22),
        (-24.5, 19.0, 1.25, 33),
        (24.0, 18.0, 1.20, 44),
        (-18.0, 34.0, 1.35, 55),
        (-7.5, 37.0, 1.30, 66),
        (8.5, 36.5, 1.28, 77),
        (19.5, 34.5, 1.40, 88),
        (-29.0, -8.0, 1.10, 99),
        (28.5, -7.0, 1.15, 108),
    ]
    for tx, ty, ts, sd in tree_specs:
        _add_stylized_hue_pine(bm, Vector((tx, ty, -0.35)), ts, sd, i_bk, i_pd, i_pm, i_tb)

    finish_mesh("ThienMu_Courtyard_And_Buildings", bm, me, col, parent=root)
    return col

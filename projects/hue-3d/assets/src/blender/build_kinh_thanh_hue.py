"""Build Hero Asset 1 for EP25 (Kinh Thành Huế): Historically Faithful 24-Bastion Vauban Citadel + True 1:1 Cutaways.

Coordinate system:
  - Blender: +X = North, +Y = West, +Z = Up
  - glTF export (`export_yup=True`): Three.js receives (X, Z, -Y), so:
      Three.js +X = North, Three.js +Y = Up, Three.js +Z = East.

Key historical/architectural accuracy:
  - Closed spandrel-filled stone & brick barrel vaults (zero triangular shoulder holes).
  - Perimeter walls clipped around all 13 gates (10 road gates + Trấn Bình Môn + 2 Thủy Quan) so passages stay genuinely open.
  - Hộ Thành Hào surrounds the OUTER perimeter beyond all 24 Vauban bastions & Kỳ Đài (Phu Văn Lâu sits on the outer South bank facing Sông Hương), spanned by 11 brick/stone bridges.
  - Trấn Bình Đài (Mang Cá) connects via Trấn Bình Môn & its moat bridge at the NE corner.
  - True 1:1 Hero Gate includes a 36m-wide Hộ Thành Hào (matching 30–40m real width) with stone bridge, royal horses in Thượng Tứ stables, arsenal racks in Nhà Đồ, and warm night lanterns/torches for 1885 Cửa Hữu.
  - True 1:1 Thủy Quan includes stone sluice guide pillars, watertight closed arch spandrels, and 130m Ngự Hà canal channel.
"""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import kinh_thanh_textures as texgen  # noqa: E402

OUT_BLEND = HERE / "kinh_thanh_hue.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "kinh_thanh_hue.glb"


def reset_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.curves):
        for item in list(col):
            try:
                col.remove(item)
            except Exception:
                pass


def assign_box_uv(bm, faces, scale: float = 0.25):
    uv_layer = bm.loops.layers.uv.verify()
    for f in faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x * scale, co.y * scale)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y * scale, co.z * scale)
            else:
                loop[uv_layer].uv = (co.x * scale, co.z * scale)


def finish_obj(name: str, bm, mats: dict[str, bpy.types.Material], mat_order: list[str], parent, loc=(0, 0, 0), uv_scale=0.22):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    assign_box_uv(bm, bm.faces, uv_scale)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for mk in mat_order:
        obj.data.materials.append(mats[mk])
    obj.parent = parent
    obj.location = Vector(loc)
    for p in obj.data.polygons:
        p.use_smooth = False
    return obj


def make_empty(name: str, parent=None, loc=(0, 0, 0)) -> bpy.types.Object:
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.parent = parent
    e.location = Vector(loc)
    return e


def add_box(bm, cx: float, cy: float, cz: float, sx: float, sy: float, sz: float, mat_idx: int, rot_z: float = 0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rot_z, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    vset = set(res["verts"])
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx


def add_cyl(bm, cx: float, cy: float, cz: float, r1: float, r2: float, h: float, segs: int, mat_idx: int, rot: Euler | None = None):
    m = Matrix.Translation((cx, cy, cz))
    if rot is not None:
        m = m @ rot.to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=h, matrix=m)
    vset = set(res["verts"])
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx


def add_hip_roof(bm, cx: float, cy: float, cz_eave: float, w: float, d: float, h: float, ridge: float, mat_idx: int, rot_z: float = 0.0):
    hx, hy, hr = w * 0.5, d * 0.5, max(0.15, ridge * 0.5)
    pts_local = [
        Vector((-hx, -hy, 0.0)), Vector((hx, -hy, 0.0)),
        Vector((hx, hy, 0.0)), Vector((-hx, hy, 0.0)),
        Vector((-hr, 0.0, h)), Vector((hr, 0.0, h)),
    ]
    m = Matrix.Translation((cx, cy, cz_eave)) @ Matrix.Rotation(rot_z, 4, "Z")
    verts = [bm.verts.new(m @ p) for p in pts_local]
    faces_idx = [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (3, 2, 1, 0)]
    for fi in faces_idx:
        f = bm.faces.new([verts[i] for i in fi])
        f.material_index = mat_idx


def add_wall_seg(bm, p0: Vector, p1: Vector, width: float, height: float, mat_idx: int, z0: float = 0.0, parapet: bool = False, mat_parapet: int = 0):
    d = p1 - p0
    length = d.length
    if length < 1e-4:
        return
    ang = math.atan2(d.y, d.x)
    mid = (p0 + p1) * 0.5
    add_box(bm, mid.x, mid.y, z0 + height * 0.5, length, width, height, mat_idx, rot_z=ang)
    if parapet:
        nrm = Vector((-d.y, d.x, 0.0)).normalized()
        off = width * 0.44
        for s in (-1.0, 1.0):
            pm = mid + nrm * (s * off)
            add_box(bm, pm.x, pm.y, z0 + height + 0.12, length, width * 0.12, 0.24, mat_parapet, rot_z=ang)


def add_arch_tunnel_block(
    bm, cx: float, cy: float, z0: float,
    width: float, depth: float, height: float,
    arch_w: float, arch_h: float,
    mat_brick: int, mat_stone: int, rot_z: float = 0.0,
):
    """Build a solid masonry bastion pierced by a semicircular stone arch along local X, with ZERO shoulder gaps."""
    pier_w = (width - arch_w) * 0.5
    r_in = arch_w * 0.5
    arch_spring = max(0.3, arch_h - r_in * 0.92)
    m_rot = Matrix.Translation((cx, cy, z0)) @ Matrix.Rotation(rot_z, 4, "Z")

    def add_prism_yz(yz_pts: list[tuple[float, float]], mat_idx: int):
        v_back = [bm.verts.new(m_rot @ Vector((-depth * 0.5, y, z))) for (y, z) in yz_pts]
        v_front = [bm.verts.new(m_rot @ Vector((depth * 0.5, y, z))) for (y, z) in yz_pts]
        n = len(yz_pts)
        faces = [
            list(reversed(v_back)),
            v_front,
        ]
        for i in range(n):
            j = (i + 1) % n
            faces.append([v_back[i], v_back[j], v_front[j], v_front[i]])
        for fv in faces:
            f = bm.faces.new(fv)
            f.material_index = mat_idx

    def local_box(lx, ly, lz, sx, sy, sz, mi):
        mat = m_rot @ Matrix.Translation((lx, ly, lz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
        res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
        vset = set(res["verts"])
        for f in bm.faces:
            if all(v in vset for v in f.verts):
                f.material_index = mi

    # Left & right solid piers
    for s in (-1.0, 1.0):
        local_box(0.0, s * (r_in + pier_w * 0.5), height * 0.5, depth, pier_w, height, mat_brick)
        local_box(0.0, s * (r_in + 0.16), arch_spring * 0.5, depth + 0.14, 0.34, arch_spring, mat_stone)

    # Semicircular arch ring (voussoirs + solid filled spandrels up to top lintel!)
    segs = 12
    r_out = r_in + 0.52
    top_z = max(height, arch_spring + r_in * 0.92 + 0.6)
    for k in range(segs):
        a0 = math.pi * k / segs
        a1 = math.pi * (k + 1) / segs
        y0_in, z0_in = math.cos(a0) * r_in, arch_spring + math.sin(a0) * r_in * 0.92
        y1_in, z1_in = math.cos(a1) * r_in, arch_spring + math.sin(a1) * r_in * 0.92
        y0_out, z0_out = math.cos(a0) * r_out, arch_spring + math.sin(a0) * r_out * 0.92
        y1_out, z1_out = math.cos(a1) * r_out, arch_spring + math.sin(a1) * r_out * 0.92
        add_prism_yz([(y0_in, z0_in), (y1_in, z1_in), (y1_out, z1_out), (y0_out, z0_out)], mat_stone)
        # Spandrel masonry wedge closing gap between stone voussoir & top height!
        ys0 = max(-r_in - 0.15, min(r_in + 0.15, y0_out))
        ys1 = max(-r_in - 0.15, min(r_in + 0.15, y1_out))
        if top_z > max(z0_out, z1_out) + 0.02:
            add_prism_yz([(ys0, z0_out), (ys1, z1_out), (ys1, top_z), (ys0, top_z)], mat_brick)

    # Top stone coping rim
    local_box(0.0, 0.0, top_z + 0.16, depth + 0.28, width + 0.36, 0.32, mat_stone)


def add_vong_lau(
    bm, cx: float, cy: float, z0: float, scale: float,
    mat_red: int, mat_gold: int, mat_green: int, mat_stone: int, rot_z: float = 0.0,
    mat_plaster: int | None = None, mat_dark: int | None = None, mat_trim: int | None = None,
):
    """Build a detailed 2-tier Nguyen Vọng Lâu (stone plinth, lime-plaster bays, timber colonnade, lattice doors & ridge finials)."""
    m_rot = Matrix.Translation((cx, cy, z0)) @ Matrix.Rotation(rot_z, 4, "Z")
    mp = mat_red if mat_plaster is None else mat_plaster
    md = mat_red if mat_dark is None else mat_dark
    mt = mat_gold if mat_trim is None else mat_trim

    def lb(lx, ly, lz, sx, sy, sz, mi):
        mat = m_rot @ Matrix.Translation((lx, ly, lz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
        res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
        vset = set(res["verts"])
        for f in bm.faces:
            if all(v in vset for v in f.verts):
                f.material_index = mi

    # Stepped stone podium & veranda deck
    lb(0, 0, 0.25 * scale, 6.8 * scale, 10.6 * scale, 0.5 * scale, mat_stone)
    # Warm lime-plaster core bays (clear contrast against vermilion columns, zero purple shift in shadow!)
    lb(0, 0, 1.75 * scale, 4.3 * scale, 7.6 * scale, 2.5 * scale, mp)
    # Carved wooden triple-door panels on front (-X) & back (+X) faces
    for fx in (-2.18, 2.18):
        for dy in (-2.1, 0.0, 2.1):
            lb(fx * scale, dy * scale, 1.55 * scale, 0.14 * scale, 1.25 * scale, 1.95 * scale, md)
            lb(fx * scale, dy * scale, 2.58 * scale, 0.18 * scale, 1.38 * scale, 0.14 * scale, mt)
    # Outer colonnade (vermilion columns + stone plinth pads + top eaves crossbeam)
    for sx in (-2.65, 2.65):
        for sy in (-4.4, -1.5, 1.5, 4.4):
            lb(sx * scale, sy * scale, 0.58 * scale, 0.44 * scale, 0.44 * scale, 0.22 * scale, mat_stone)
            lb(sx * scale, sy * scale, 1.82 * scale, 0.28 * scale, 0.28 * scale, 2.4 * scale, mat_red)
        lb(sx * scale, 0.0, 2.95 * scale, 0.24 * scale, 9.2 * scale, 0.24 * scale, mat_red)
    # Lower jade-green hip roof + upturned corner eaves spurs
    add_hip_roof(bm, cx, cy, z0 + 3.05 * scale, 8.2 * scale, 12.2 * scale, 1.55 * scale, 5.4 * scale, mat_green, rot_z=rot_z + math.pi * 0.5)
    # Upper gallery tier (lime-plaster core + corner beams + window panels)
    lb(0, 0, 4.45 * scale, 3.1 * scale, 5.4 * scale, 1.55 * scale, mp)
    for sx in (-1.6, 1.6):
        for sy in (-2.65, 0.0, 2.65):
            lb(sx * scale, sy * scale, 4.45 * scale, 0.24 * scale, 0.24 * scale, 1.55 * scale, mat_red)
    # Upper imperial gold hip roof + ridge beam (`bờ nóc`) & terminal dragon finials (`kìm nóc`)
    add_hip_roof(bm, cx, cy, z0 + 5.25 * scale, 5.8 * scale, 8.6 * scale, 1.85 * scale, 3.6 * scale, mat_gold, rot_z=rot_z + math.pi * 0.5)
    lb(0, 0, 7.18 * scale, 0.32 * scale, 3.7 * scale, 0.32 * scale, mt)
    for fy in (-1.8, 1.8):
        lb(0, fy * scale, 7.45 * scale, 0.38 * scale, 0.38 * scale, 0.52 * scale, mt)


def south_bow_x(y: float, r_half: float = 104.0) -> float:
    u = max(0.0, min(1.0, (r_half - y) / (2.0 * r_half)))
    return -r_half - 6.0 * math.sin(math.pi * u)


def vauban_perimeter_points() -> tuple[list[Vector], list[dict]]:
    """Return 24-bastion polygon & 13 gate anchors positioned strictly on curtain walls between bastions."""
    R = 104.0

    def bastion_on_edge(p_start: Vector, p_end: Vector, t_centers: list[float], bast_w: float = 10.5, bast_out: float = 8.2) -> list[Vector]:
        d = p_end - p_start
        tangent = d.normalized()
        outward = Vector((tangent.y, -tangent.x, 0.0))
        pts = [p_start]
        for tc in t_centers:
            c = p_start + d * tc
            pts.extend([
                c - tangent * (bast_w * 0.5),
                c - tangent * (bast_w * 0.36) + outward * (bast_out * 0.55),
                c + outward * bast_out,
                c + tangent * (bast_w * 0.36) + outward * (bast_out * 0.55),
                c + tangent * (bast_w * 0.5),
            ])
        return pts

    sw, se, ne, nw = Vector((-R, R, 0.0)), Vector((-R, -R, 0.0)), Vector((R, -R, 0.0)), Vector((R, R, 0.0))
    # 5 bastions per side -> center bastion at t=0.50 (Kỳ Đài / Nam Chính Đài on South face!), plus 4 corners = 24 bastions
    ts = [0.15, 0.32, 0.50, 0.68, 0.85]
    poly: list[Vector] = []
    for a, b in ((sw, se), (se, ne), (ne, nw), (nw, sw)):
        seg = bastion_on_edge(a, b, ts, bast_w=10.0, bast_out=8.0)
        if a == sw and b == se:
            for i, p in enumerate(seg):
                u = (R - p.y) / (2.0 * R)
                seg[i] = Vector((p.x - 6.0 * math.sin(math.pi * u), p.y, 0.0))
        poly.extend(seg)

    final_poly: list[Vector] = []
    for p in poly:
        is_c = next((c for c in (sw, se, ne, nw) if (p - c).length < 0.05), None)
        if is_c is not None:
            dir_out = is_c.normalized()
            tang = Vector((-dir_out.y, dir_out.x, 0.0))
            final_poly.extend([is_c - tang * 5.0, is_c + dir_out * 9.5, is_c + tang * 5.0])
        else:
            final_poly.append(p)

    # All 13 gates strictly centered on straight curtain spans between bastions (never colliding with a bastion!):
    # 0.15..0.32 -> y=+55 | 0.32..0.50 -> y=+18.5 | 0.50..0.68 -> y=-18.5 | 0.68..0.85 -> y=-55
    gates = [
        # 4 South gates sitting on curved South curtain wall
        {"id": "chanh_nam", "label": "Nhà Đồ", "pos": (south_bow_x(55.0), 55.0, 0.0), "rot": math.pi, "kind": "road"},
        {"id": "quang_duc", "label": "Quảng Đức (Sập)", "pos": (south_bow_x(18.5), 18.5, 0.0), "rot": math.pi, "kind": "road"},
        {"id": "the_nhon", "label": "Thể Nhơn (Ngăn)", "pos": (south_bow_x(-18.5), -18.5, 0.0), "rot": math.pi, "kind": "road"},
        {"id": "thuong_tu", "label": "Thượng Tứ", "pos": (south_bow_x(-55.0), -55.0, 0.0), "rot": math.pi, "kind": "road"},
        # 3 West road gates + Tây Thành Thủy Quan (+Y = R)
        {"id": "cua_huu", "label": "Cửa Hữu", "pos": (-55.0, R, 0.0), "rot": math.pi * 0.5, "kind": "road"},
        {"id": "tay_thuy_quan", "label": "Tây Thành Thủy Quan", "pos": (-18.5, R, 0.0), "rot": math.pi * 0.5, "kind": "water"},
        {"id": "chanh_tay", "label": "Chánh Tây", "pos": (18.5, R, 0.0), "rot": math.pi * 0.5, "kind": "road"},
        {"id": "an_hoa", "label": "An Hòa", "pos": (55.0, R, 0.0), "rot": math.pi * 0.5, "kind": "road"},
        # 1 North main gate + Trấn Bình Môn (+X = R)
        {"id": "cua_hau", "label": "Cửa Hậu", "pos": (R, 18.5, 0.0), "rot": 0.0, "kind": "road"},
        {"id": "tran_binh", "label": "Trấn Bình Môn", "pos": (R, -55.0, 0.0), "rot": 0.0, "kind": "aux"},
        # 2 East road gates + Đông Thành Thủy Quan (-Y = -R)
        {"id": "dong_ba", "label": "Đông Ba", "pos": (-18.5, -R, 0.0), "rot": -math.pi * 0.5, "kind": "road"},
        {"id": "dong_thuy_quan", "label": "Đông Thành Thủy Quan", "pos": (18.5, -R, 0.0), "rot": -math.pi * 0.5, "kind": "water"},
        {"id": "ke_trai", "label": "Kẻ Trài", "pos": (55.0, -R, 0.0), "rot": -math.pi * 0.5, "kind": "ketrai"},
    ]
    return final_poly, gates


def clip_segment_around_gates(p0: Vector, p1: Vector, gates: list[dict], half_gap: float = 3.2) -> list[tuple[Vector, Vector]]:
    """Split a straight wall segment around any gate intersecting it so gate archways remain genuinely open."""
    d = p1 - p0
    L = d.length
    if L < 1e-3:
        return []
    u = d / L
    cuts: list[tuple[float, float]] = []
    for g in gates:
        gp = Vector((g["pos"][0], g["pos"][1], 0.0))
        t = (gp - p0).dot(u)
        if -half_gap < t < L + half_gap:
            perp = (gp - (p0 + u * t)).length
            if perp < 3.0:
                cuts.append((max(0.0, t - half_gap), min(L, t + half_gap)))
    if not cuts:
        return [(p0, p1)]
    cuts.sort()
    spans: list[tuple[Vector, Vector]] = []
    cur = 0.0
    for a, b in cuts:
        if a - cur > 0.25:
            spans.append((p0 + u * cur, p0 + u * a))
        cur = max(cur, b)
    if L - cur > 0.25:
        spans.append((p0 + u * cur, p1))
    return spans


def build_macro_citadel(mats: dict[str, bpy.types.Material], root):
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    macro = make_empty("KT_MacroRoot", root, (0, 0, 0))
    poly, gates = vauban_perimeter_points()

    # 1. Ground plinth & interior grass
    bm_g = bmesh.new()
    add_box(bm_g, 0, 0, -0.35, 360, 360, 0.7, MI["KT_Grass"])
    finish_obj("KT_MacroGround", bm_g, mats, mat_keys, macro)

    # 2. Outer Hộ Thành Hào moat outside ALL 24 bastions + Kỳ Đài, plus Ngự Hà flowing cleanly through both Thủy Quan!
    bm_w = bmesh.new()
    R_moat = 123.0  # safely outside bastion tips (104 + 6 bow + 8 bastion = 118)
    # West (+Y), East (-Y), North (+X) straight moat arms
    add_box(bm_w, 0, R_moat, 0.04, R_moat * 2 + 12, 9.5, 0.08, MI["KT_CanalWater"])
    add_box(bm_w, 0, -R_moat, 0.04, R_moat * 2 + 12, 9.5, 0.08, MI["KT_CanalWater"])
    add_box(bm_w, R_moat, 0, 0.04, 9.5, R_moat * 2 + 12, 0.08, MI["KT_CanalWater"])
    # South moat gently following the historical bow (clearing Kỳ Đài at x=-112 and Phu Văn Lâu at x=-139!)
    south_moat_pts = [Vector((south_bow_x(y) - 20.0, y, 0.0)) for y in range(-124, 125, 16)]
    for i in range(len(south_moat_pts) - 1):
        add_wall_seg(bm_w, south_moat_pts[i], south_moat_pts[i + 1], 9.5, 0.08, MI["KT_CanalWater"], z0=0.0)
    # Ngự Hà canal entering West Thủy Quan (-18.5, +104), winding across middle citadel, exiting East Thủy Quan (+18.5, -104)
    ngu_ha_pts = [
        Vector((-18.5, 123.0, 0.0)),
        Vector((-18.5, 92.0, 0.0)),
        Vector((-10.0, 42.0, 0.0)),
        Vector((10.0, -40.0, 0.0)),
        Vector((18.5, -92.0, 0.0)),
        Vector((18.5, -123.0, 0.0)),
    ]
    for i in range(len(ngu_ha_pts) - 1):
        add_wall_seg(bm_w, ngu_ha_pts[i], ngu_ha_pts[i + 1], 5.0, 0.08, MI["KT_CanalWater"], z0=0.05)
    finish_obj("KT_MacroWater", bm_w, mats, mat_keys, macro)

    # 3. 24-Bastion Vauban Citadel Wall (clipped open around gates!) + Trấn Bình Đài hornwork + 11 moat bridges
    bm_wall = bmesh.new()
    for i in range(len(poly)):
        p0 = poly[i]
        p1 = poly[(i + 1) % len(poly)]
        for a, b in clip_segment_around_gates(p0, p1, gates, half_gap=3.1):
            add_wall_seg(bm_wall, a, b, 4.4, 2.2, MI["KT_Brick"], z0=0.0, parapet=True, mat_parapet=MI["KT_Stone"])
    # Trấn Bình Đài (Mang Cá) at NE face connected straight across NE moat to Trấn Bình Môn (x=104, y=-55)
    tb_pts = [
        Vector((118, -42, 0)), Vector((138, -42, 0)), Vector((144, -55, 0)),
        Vector((138, -68, 0)), Vector((118, -68, 0)), Vector((118, -42, 0)),
    ]
    for i in range(len(tb_pts) - 1):
        add_wall_seg(bm_wall, tb_pts[i], tb_pts[i + 1], 3.0, 1.9, MI["KT_Brick"], z0=0.0, parapet=True, mat_parapet=MI["KT_Stone"])
    # Brick road bridges spanning Hộ Thành Hào at every road gate + Trấn Bình Môn
    for g in gates:
        if g["kind"] == "water":
            continue
        gx, gy, _ = g["pos"]
        rot = g["rot"]
        # outward normal from rot_z (local +X points outward)
        out = Vector((math.cos(rot), math.sin(rot), 0.0))
        bp = Vector((gx, gy, 0.0)) + out * 12.0
        add_box(bm_wall, bp.x, bp.y, 0.35, 22.0, 3.6, 0.65, MI["KT_Stone"], rot_z=rot)
    finish_obj("KT_MacroWall", bm_wall, mats, mat_keys, macro)

    # 4. 1805 Earth construction mounds toggle
    bm_e = bmesh.new()
    for i in range(0, len(poly), 3):
        p = poly[i]
        add_box(bm_e, p.x * 0.96, p.y * 0.96, 0.65, 5.2, 5.2, 1.3, MI["KT_EarthCore"])
    finish_obj("KT_MacroEarth1805", bm_e, mats, mat_keys, macro)

    # 5. All macro gates (strictly open passages + separate Kẻ Trài)
    bm_gates = bmesh.new()
    bm_ketrai_open = bmesh.new()
    bm_ketrai_seal = bmesh.new()
    bm_thuyquan = bmesh.new()
    for g in gates:
        gx, gy, _ = g["pos"]
        rot = g["rot"]
        if g["kind"] == "water":
            add_arch_tunnel_block(bm_thuyquan, gx, gy, 0.0, 9.0, 6.2, 2.8, 4.2, 2.2, MI["KT_Stone"], MI["KT_Stone"], rot_z=rot)
        elif g["kind"] == "ketrai":
            add_arch_tunnel_block(bm_ketrai_open, gx, gy, 0.0, 9.5, 6.4, 2.8, 3.4, 2.1, MI["KT_Brick"], MI["KT_Stone"], rot_z=rot)
            add_vong_lau(bm_ketrai_open, gx, gy, 2.8, 0.62, MI["KT_TimberRed"], MI["KT_RoofGold"], MI["KT_RoofGreen"], MI["KT_Stone"], rot_z=rot, mat_plaster=MI["KT_Plaster"], mat_dark=MI["KT_TimberDark"], mat_trim=MI["KT_GoldTrim"])
            add_box(bm_ketrai_seal, gx, gy, 1.3, 6.8, 4.0, 2.4, MI["KT_WarnGlow"], rot_z=rot)
        else:
            sc = 0.45 if g["kind"] == "aux" else 0.62
            add_arch_tunnel_block(bm_gates, gx, gy, 0.0, 9.2 * sc / 0.62, 6.0, 2.7, 3.2, 2.0, MI["KT_Brick"], MI["KT_Stone"], rot_z=rot)
            add_vong_lau(bm_gates, gx, gy, 2.7, sc, MI["KT_TimberRed"], MI["KT_RoofGold"], MI["KT_RoofGreen"], MI["KT_Stone"], rot_z=rot, mat_plaster=MI["KT_Plaster"], mat_dark=MI["KT_TimberDark"], mat_trim=MI["KT_GoldTrim"])
    finish_obj("KT_MacroGates", bm_gates, mats, mat_keys, macro)
    finish_obj("KT_MacroKeTraiOpen", bm_ketrai_open, mats, mat_keys, macro)
    finish_obj("KT_MacroKeTraiSeal", bm_ketrai_seal, mats, mat_keys, macro)
    finish_obj("KT_MacroThuyQuan", bm_thuyquan, mats, mat_keys, macro)

    # 6. Kỳ Đài (on South Central Bastion), Phu Văn Lâu (on South outer riverbank across moat!), and 9 Thần Công
    bm_kd = bmesh.new()
    # Kỳ Đài sits directly on Nam Chính Đài (x=-112.5, y=0) inside the South moat (x=-130)
    for w, h, zc in ((13.5, 2.1, 0.0), (10.2, 1.7, 2.1), (7.2, 1.4, 3.8)):
        add_box(bm_kd, -112.5, 0.0, zc + h * 0.5, w, w, h, MI["KT_Brick"])
        add_box(bm_kd, -112.5, 0.0, zc + h + 0.12, w + 0.3, w + 0.3, 0.24, MI["KT_Stone"])
    add_cyl(bm_kd, -112.5, 0.0, 5.2 + 6.8, 0.24, 0.14, 13.6, 10, MI["KT_Stone"])
    add_box(bm_kd, -112.5, -2.1, 16.5, 0.16, 4.2, 2.6, MI["KT_WarnGlow"])
    # Axial stone bridge over moat connecting Kỳ Đài to Phu Văn Lâu (-142, 0)
    add_box(bm_kd, -129.0, 0.0, 0.35, 18.0, 4.8, 0.65, MI["KT_Stone"])
    add_vong_lau(bm_kd, -142.0, 0.0, 0.0, 0.72, MI["KT_TimberRed"], MI["KT_RoofGold"], MI["KT_RoofGold"], MI["KT_Stone"], rot_z=math.pi, mat_plaster=MI["KT_Plaster"], mat_dark=MI["KT_TimberDark"], mat_trim=MI["KT_GoldTrim"])
    # 9 bronze cannons (4 Tứ Thời inside Thể Nhơn y=-18.5; 5 Ngũ Hành inside Quảng Đức y=+18.5)
    for i in range(4):
        add_box(bm_kd, -101.0, -24.0 + i * 2.2, 0.5, 2.6, 0.8, 0.8, MI["KT_Bronze"])
    for i in range(5):
        add_box(bm_kd, -101.0, 15.0 + i * 2.2, 0.5, 2.6, 0.8, 0.8, MI["KT_Bronze"])
    finish_obj("KT_MacroSouthFront", bm_kd, mats, mat_keys, macro)

    # 7. Hoàng Thành (Vòng 2) & 4 gates (separately liftable!)
    bm_ht = bmesh.new()
    ht_w, ht_d = 62.0, 60.0
    add_box(bm_ht, -ht_d * 0.5, 0, 1.0, 1.8, ht_w, 2.0, MI["KT_RedBrick"])
    add_box(bm_ht, ht_d * 0.5, 0, 1.0, 1.8, ht_w, 2.0, MI["KT_RedBrick"])
    add_box(bm_ht, 0, -ht_w * 0.5, 1.0, ht_d, 1.8, 2.0, MI["KT_RedBrick"])
    add_box(bm_ht, 0, ht_w * 0.5, 1.0, ht_d, 1.8, 2.0, MI["KT_RedBrick"])
    add_box(bm_ht, 0, 0, 0.1, ht_d - 2.0, ht_w - 2.0, 0.2, MI["KT_Paver"])
    add_box(bm_ht, -30.5, 0, 1.5, 5.2, 16.0, 3.0, MI["KT_Stone"])
    add_vong_lau(bm_ht, -30.5, 0, 3.0, 0.72, MI["KT_TimberRed"], MI["KT_RoofGold"], MI["KT_RoofGreen"], MI["KT_Stone"], rot_z=math.pi, mat_plaster=MI["KT_Plaster"], mat_dark=MI["KT_TimberDark"], mat_trim=MI["KT_GoldTrim"])
    for gx, gy, rot in ((0, -31, -math.pi * 0.5), (0, 31, math.pi * 0.5), (30.5, 0, 0.0)):
        add_arch_tunnel_block(bm_ht, gx, gy, 0.0, 7.5, 3.6, 2.4, 2.2, 1.7, MI["KT_Polychrome"], MI["KT_Stone"], rot_z=rot)
        add_hip_roof(bm_ht, gx, gy, 2.4, 4.4, 8.6, 1.5, 4.4, MI["KT_RoofGreen"], rot_z=rot + math.pi * 0.5)
    finish_obj("KT_MacroHoangThanh", bm_ht, mats, mat_keys, macro)

    # 8. Tử Cấm Thành (Vòng 3) + Thái Hòa + Đại Cung Môn
    bm_tc = bmesh.new()
    tc_d, tc_w = 32.0, 29.0
    add_box(bm_tc, -tc_d * 0.5, 0, 0.9, 1.2, tc_w, 1.8, MI["KT_RedBrick"])
    add_box(bm_tc, tc_d * 0.5, 0, 0.9, 1.2, tc_w, 1.8, MI["KT_RedBrick"])
    add_box(bm_tc, 0, -tc_w * 0.5, 0.9, tc_d, 1.2, 1.8, MI["KT_RedBrick"])
    add_box(bm_tc, 0, tc_w * 0.5, 0.9, tc_d, 1.2, 1.8, MI["KT_RedBrick"])
    add_box(bm_tc, -21.5, 0, 0.8, 5.4, 11.0, 1.6, MI["KT_TimberRed"])
    add_hip_roof(bm_tc, -21.5, 0, 1.6, 6.8, 12.6, 1.9, 6.2, MI["KT_RoofGold"], rot_z=math.pi * 0.5)
    add_box(bm_tc, -15.5, 0, 1.2, 3.6, 9.2, 2.4, MI["KT_TimberRed"])
    add_hip_roof(bm_tc, -15.5, 0, 2.4, 4.8, 10.6, 1.7, 5.4, MI["KT_RoofGold"], rot_z=math.pi * 0.5)
    finish_obj("KT_MacroTuCamThanh", bm_tc, mats, mat_keys, macro)

    # 9. Inner city blocks + Hồ Tịnh Tâm (respecting royal axis & Ngự Hà)
    rng = random.Random(1408)
    bm_city = bmesh.new()
    add_box(bm_city, 48.0, -56.0, 0.06, 22.0, 20.0, 0.08, MI["KT_CanalWater"])
    add_box(bm_city, 48.0, -56.0, 0.20, 4.0, 4.0, 0.35, MI["KT_TimberRed"])
    add_hip_roof(bm_city, 48.0, -56.0, 0.38, 5.2, 5.2, 1.1, 1.2, MI["KT_RoofGold"])
    for gx in range(-84, 88, 12):
        for gy in range(-84, 88, 12):
            if abs(gx) < 38 and abs(gy) < 38:
                continue
            if abs(gx - 48) < 16 and abs(gy + 56) < 15:
                continue
            if abs(gy) < 18 and gx < -30:
                continue
            if abs(gx + gy * 0.30) < 10:
                continue
            for sub in range(2):
                ox = gx + rng.uniform(-3.6, 3.6)
                oy = gy + rng.uniform(-3.6, 3.6)
                w, d, h = rng.uniform(2.6, 4.2), rng.uniform(2.2, 3.6), rng.uniform(1.0, 1.7)
                ang = 0.0 if (gx + gy) % 24 == 0 else math.pi * 0.5
                add_box(bm_city, ox, oy, h * 0.5, w, d, h, MI["KT_ShackWall"], rot_z=ang)
                add_hip_roof(bm_city, ox, oy, h, w + 0.5, d + 0.5, 0.8, w * 0.55,
                             MI["KT_ShackRoof"] if (sub + gx) % 3 else MI["KT_RoofGreen"], rot_z=ang)
    finish_obj("KT_MacroCityBlocks", bm_city, mats, mat_keys, macro)

    # 10. Thượng Thành & Eo Bầu shacks (2019) vs green promenade (2026) — never blocking gates!
    bm_sh = bmesh.new()
    bm_gr = bmesh.new()
    for i in range(0, len(poly), 2):
        p = poly[i]
        if abs(p.y) < 35 and p.x < -80:
            continue
        if any((Vector((g["pos"][0], g["pos"][1], 0)) - p).length < 5.0 for g in gates):
            continue
        ang = rng.uniform(0, math.tau)
        w, d, h = rng.uniform(2.0, 3.4), rng.uniform(1.8, 2.6), rng.uniform(1.1, 1.7)
        add_box(bm_sh, p.x, p.y, 2.2 + h * 0.5, w, d, h, MI["KT_ShackWall"], rot_z=ang)
        add_hip_roof(bm_sh, p.x, p.y, 2.2 + h, w + 0.4, d + 0.4, 0.7, w * 0.5, MI["KT_ShackRoof"], rot_z=ang)
        add_box(bm_gr, p.x, p.y, 2.26, 3.8, 3.8, 0.14, MI["KT_Grass"], rot_z=ang)
    finish_obj("KT_MacroShacks", bm_sh, mats, mat_keys, macro)
    finish_obj("KT_MacroGreenTop", bm_gr, mats, mat_keys, macro)

    # 11. 13 floating faceted diamond gate pins (clean silhouette without spiky cylinders)
    bm_bc = bmesh.new()
    for g in gates:
        gx, gy, _ = g["pos"]
        gm = MI["KT_WarnGlow"] if g["kind"] == "ketrai" else MI["KT_BeaconGlow"]
        add_cyl(bm_bc, gx, gy, 10.6, 1.1, 0.05, 1.8, 6, gm)
        add_cyl(bm_bc, gx, gy, 8.9, 0.05, 1.1, 1.6, 6, gm)
    finish_obj("KT_MacroBeacons", bm_bc, mats, mat_keys, macro)

    # 12. 24-Bastion Vauban crossfire sightline arcs (shown during Vauban defense shot!)
    bm_cf = bmesh.new()
    # Extract outer bastion tip vertices around R=112..120
    tips = [p for p in poly if abs(p.x) > 108.0 or abs(p.y) > 108.0]
    for i in range(len(tips)):
        p0 = tips[i]
        p1 = tips[(i + 1) % len(tips)]
        if 12.0 < (p1 - p0).length < 48.0:
            # Crossed cannon trajectories projecting outward across moat
            ang = math.atan2(p1.y - p0.y, p1.x - p0.x)
            nrm = (p0 + p1).normalized()
            for shift in (-0.32, 0.32):
                dir_v = (p1 - p0).normalized() + nrm * 0.52
                end_p = p0 + dir_v.normalized() * 26.0
                add_wall_seg(bm_cf, Vector((p0.x, p0.y, 2.2)), Vector((end_p.x, end_p.y, 2.2)), 0.45, 0.25, MI["KT_BeaconGlow"])
                dir_v2 = (p0 - p1).normalized() + nrm * 0.52
                end_p2 = p1 + dir_v2.normalized() * 26.0
                add_wall_seg(bm_cf, Vector((p1.x, p1.y, 2.2)), Vector((end_p2.x, end_p2.y, 2.2)), 0.45, 0.25, MI["KT_BeaconGlow"])
    finish_obj("KT_MacroCrossfire", bm_cf, mats, mat_keys, macro)


def build_hero_wall_21m(mats: dict[str, bpy.types.Material], root):
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("KT_HeroWall21m", root, (0, 0, 0))

    bm_g = bmesh.new()
    add_box(bm_g, 0, 0, -0.25, 110, 56, 0.5, MI["KT_Grass"])
    add_box(bm_g, -28.0, 0, 0.04, 34.0, 56, 0.08, MI["KT_CanalWater"])
    finish_obj("KT_Wall21Ground", bm_g, mats, mat_keys, grp)

    bm_out = bmesh.new()
    add_box(bm_out, -9.7, 0, 3.3, 1.6, 26.0, 6.6, MI["KT_Brick"])
    for py in range(-12, 13, 3):
        add_box(bm_out, -10.2, float(py), 7.2, 0.65, 1.9, 1.2, MI["KT_Brick"])
        add_box(bm_out, -10.2, float(py), 7.88, 0.75, 2.0, 0.16, MI["KT_Stone"])
    finish_obj("KT_Wall21Outer", bm_out, mats, mat_keys, grp)

    bm_in = bmesh.new()
    add_box(bm_in, 9.7, 0, 3.3, 1.6, 26.0, 6.6, MI["KT_Brick"])
    add_box(bm_in, 10.2, 0, 6.95, 0.6, 26.0, 0.7, MI["KT_Stone"])
    # Inner stepped ramp up to Thượng Thành
    for st in range(5):
        add_box(bm_in, 11.4 + st * 0.9, -8.5, 0.5 + st * 0.5, 1.0, 3.2, 1.0 + st * 1.0, MI["KT_Stone"])
    finish_obj("KT_Wall21Inner", bm_in, mats, mat_keys, grp)

    bm_earth = bmesh.new()
    add_box(bm_earth, 0.0, 0.0, 3.3, 17.8, 25.6, 6.55, MI["KT_EarthCore"])
    add_box(bm_earth, 0.0, 0.0, 6.62, 17.8, 25.6, 0.15, MI["KT_Grass"])
    finish_obj("KT_Wall21EarthCore", bm_earth, mats, mat_keys, grp)


def build_hero_gate_1to1(mats: dict[str, bpy.types.Material], root):
    """True 1:1 Nguyen Gatehouse with REAL 36m Hộ Thành Hào moat, stone bridge, stables+horses, arsenal & 1885 lanterns."""
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("KT_HeroGate1to1", root, (0, 0, 0))

    # Ground + road + TRUE 36m-wide Hộ Thành Hào (-54..-18) + proportional 6.8m stone bridge
    bm_g = bmesh.new()
    add_box(bm_g, 0, 0, -0.25, 150, 90, 0.5, MI["KT_Grass"])
    add_box(bm_g, 0, 0, 0.03, 130, 8.2, 0.06, MI["KT_Paver"])
    add_box(bm_g, -36.0, 0, 0.05, 36.0, 90, 0.1, MI["KT_CanalWater"])
    # Outer/Inner stone retaining walls of the 36m moat
    add_box(bm_g, -18.0, 0, 0.35, 0.8, 90, 0.7, MI["KT_Stone"])
    add_box(bm_g, -54.0, 0, 0.35, 0.8, 90, 0.7, MI["KT_Stone"])
    # Stone bridge (38m long, 6.8m wide) spanning the 36m moat
    add_box(bm_g, -36.0, 0, 0.42, 38.0, 6.8, 0.65, MI["KT_Stone"])
    for sy in (-3.25, 3.25):
        add_box(bm_g, -36.0, sy, 1.02, 38.0, 0.32, 0.65, MI["KT_Stone"])
    finish_obj("KT_Gate1Ground", bm_g, mats, mat_keys, grp)

    bm_base = bmesh.new()
    add_arch_tunnel_block(bm_base, 0, 0, 0.0, 32.0, 15.0, 6.6, 4.6, 5.1, MI["KT_Brick"], MI["KT_Stone"], rot_z=0.0)
    # Imperial Thanh-stone gate plaque + studded open double-leaf ironwood fortress doors
    add_box(bm_base, -7.62, 0.0, 5.55, 0.24, 3.0, 1.05, MI["KT_Stone"])
    add_box(bm_base, -7.68, 0.0, 5.55, 0.14, 2.6, 0.78, MI["KT_TimberRed"])
    add_box(bm_base, -7.72, 0.0, 5.55, 0.08, 1.8, 0.48, MI["KT_GoldTrim"])
    for side_s in (-1.0, 1.0):
        add_box(bm_base, -3.2, side_s * 2.15, 2.1, 2.4, 0.18, 4.2, MI["KT_TimberDark"])
        add_box(bm_base, -3.2, side_s * 2.04, 2.1, 2.0, 0.06, 0.14, MI["KT_GoldTrim"])
    # Crenellated Huế battlements (`thành mai`) along gate parapet wings
    for sy in (-13.5, -10.5, -7.5, 7.5, 10.5, 13.5):
        add_box(bm_base, -6.9, sy, 7.15, 0.7, 1.9, 1.1, MI["KT_Brick"])
        add_box(bm_base, -6.9, sy, 7.75, 0.8, 2.0, 0.16, MI["KT_Stone"])
    for sy in (-34.0, 34.0):
        add_box(bm_base, 0, sy, 3.3, 12.0, 36.0, 6.6, MI["KT_Brick"])
        add_box(bm_base, -5.6, sy, 7.0, 0.7, 36.0, 0.8, MI["KT_Stone"])
    finish_obj("KT_Gate1Base", bm_base, mats, mat_keys, grp)

    bm_vl = bmesh.new()
    add_vong_lau(bm_vl, 0, 0, 6.6, 1.45, MI["KT_TimberRed"], MI["KT_RoofGold"], MI["KT_RoofGreen"], MI["KT_Stone"], rot_z=0.0, mat_plaster=MI["KT_Plaster"], mat_dark=MI["KT_TimberDark"], mat_trim=MI["KT_GoldTrim"])
    finish_obj("KT_Gate1VongLau", bm_vl, mats, mat_keys, grp)

    # 1953 Cửa Sập falling roof/brick debris
    bm_shat = bmesh.new()
    rng = random.Random(1953)
    for k in range(16):
        lx = rng.uniform(-6.2, 4.2)
        ly = rng.uniform(-7.2, 3.8)
        lz = rng.uniform(7.6, 13.0)
        add_box(bm_shat, lx, ly, lz, rng.uniform(1.8, 3.2), rng.uniform(1.8, 3.2), rng.uniform(0.55, 1.25),
                MI["KT_RoofGreen"] if k % 2 == 0 else MI["KT_Brick"], rot_z=rng.uniform(0, 1.5))
    finish_obj("KT_Gate1Shatter", bm_shat, mats, mat_keys, grp)

    bm_fl = bmesh.new()
    add_box(bm_fl, -12.0, 0, 0.5, 130, 84, 1.0, MI["KT_FloodWater"])
    finish_obj("KT_Gate1Flood", bm_fl, mats, mat_keys, grp)

    # Cửa Ngăn rope barrier
    bm_rope = bmesh.new()
    for sy in (-3.2, 3.2):
        add_cyl(bm_rope, -8.2, sy, 0.75, 0.14, 0.14, 1.5, 10, MI["KT_TimberRed"])
    add_box(bm_rope, -8.2, 0.0, 1.15, 0.09, 6.4, 0.09, MI["KT_Rope"])
    finish_obj("KT_Gate1Rope", bm_rope, mats, mat_keys, grp)

    # Nhà Đồ weapons arsenal racks + shed roof
    bm_ars = bmesh.new()
    add_box(bm_ars, 14.5, 10.5, 1.8, 5.5, 9.0, 3.6, MI["KT_TimberDark"])
    add_hip_roof(bm_ars, 14.5, 10.5, 3.6, 6.8, 10.2, 1.7, 4.5, MI["KT_RoofGreen"])
    for idx in range(4):
        cy = -5.5 + idx * 3.6
        add_box(bm_ars, 14.0, cy, 0.65, 1.6, 1.6, 1.3, MI["KT_TimberDark"])
        for k in range(3):
            add_cyl(bm_ars, 14.0, cy - 0.5 + k * 0.5, 1.8, 0.05, 0.03, 2.5, 6, MI["KT_Iron"])
    finish_obj("KT_Gate1Arsenal", bm_ars, mats, mat_keys, grp)

    # Cửu Vị Thần Công bronze cannons
    bm_can = bmesh.new()
    for cx, cy in [(-2.0 + i * 3.2, -11.5) for i in range(4)] + [(-2.0 + i * 3.0, 11.5) for i in range(5)]:
        add_box(bm_can, 12.0 + cx * 0.2, cy, 0.55, 2.4, 1.1, 0.75, MI["KT_TimberRed"])
        add_cyl(bm_can, 11.6 + cx * 0.2, cy, 1.05, 0.26, 0.19, 3.4, 12, MI["KT_Bronze"], rot=Euler((0, math.pi * 0.5, 0)))
        for sy in (-0.65, 0.65):
            add_cyl(bm_can, 12.2 + cx * 0.2, cy + sy, 0.45, 0.45, 0.45, 0.16, 14, MI["KT_TimberDark"], rot=Euler((math.pi * 0.5, 0, 0)))
    finish_obj("KT_Gate1Cannons", bm_can, mats, mat_keys, grp)

    # Cửa Kẻ Trài barrier
    bm_bar = bmesh.new()
    add_box(bm_bar, -4.5, 0.0, 2.5, 1.6, 4.7, 5.0, MI["KT_Brick"])
    add_box(bm_bar, -7.8, 0.0, 1.2, 0.35, 6.2, 2.4, MI["KT_Iron"])
    finish_obj("KT_Gate1KeTraiPlug", bm_bar, mats, mat_keys, grp)

    # Thượng Tứ royal stables + 3 royal horses standing outside stables!
    bm_st = bmesh.new()
    add_box(bm_st, 15.0, -10.5, 1.8, 6.0, 10.0, 3.6, MI["KT_TimberRed"])
    add_hip_roof(bm_st, 15.0, -10.5, 3.6, 7.2, 11.4, 1.8, 5.0, MI["KT_RoofGreen"])
    for h_i in range(3):
        hx, hy = 10.8, -13.0 + h_i * 2.5
        add_box(bm_st, hx, hy, 1.25, 1.75, 0.62, 0.72, MI["KT_HorseCoat"])
        add_box(bm_st, hx - 0.85, hy, 1.72, 0.55, 0.34, 0.65, MI["KT_HorseCoat"])
        add_box(bm_st, hx, hy, 1.66, 0.65, 0.68, 0.14, MI["KT_GoldTrim"])
        for lx in (-0.65, 0.65):
            for ly in (-0.22, 0.22):
                add_cyl(bm_st, hx + lx, hy + ly, 0.45, 0.09, 0.07, 0.9, 8, MI["KT_HorseCoat"])
    finish_obj("KT_Gate1Stables", bm_st, mats, mat_keys, grp)

    # 1885 Warm Night Torches / Lanterns at Cửa Hữu
    bm_lan = bmesh.new()
    for sx, sy in ((-9.0, -4.4), (-9.0, 4.4), (-17.5, -3.5), (-17.5, 3.5)):
        add_cyl(bm_lan, sx, sy, 1.35, 0.09, 0.07, 2.7, 8, MI["KT_TimberRed"])
        add_box(bm_lan, sx, sy, 2.85, 0.48, 0.48, 0.62, MI["KT_BeaconGlow"])
    finish_obj("KT_Gate1Lanterns", bm_lan, mats, mat_keys, grp)


def build_hero_thuy_quan(mats: dict[str, bpy.types.Material], root):
    """True 1:1 Water-Gate Vault (zero spandrel gaps) + stone sluice guide tracks + 130m Ngự Hà canal."""
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("KT_HeroThuyQuan1to1", root, (0, 0, 0))

    bm_env = bmesh.new()
    add_box(bm_env, 0, 0, 0.0, 130, 12.0, 0.2, MI["KT_CanalWater"])
    for sy in (-16.0, 16.0):
        add_box(bm_env, 0, sy, 1.4, 130, 20.0, 3.0, MI["KT_Brick"])
        add_box(bm_env, 0, sy, 2.95, 130, 20.2, 0.14, MI["KT_Grass"])
    add_arch_tunnel_block(bm_env, 0, 0, 0.0, 26.0, 14.0, 6.8, 8.6, 5.0, MI["KT_Stone"], MI["KT_Stone"], rot_z=0.0)
    # Stone sluice guide pillars anchoring the timber gate flush to canal piers
    for sy in (-4.45, 4.45):
        add_box(bm_env, -6.0, sy, 3.4, 0.7, 0.7, 6.8, MI["KT_Stone"])
    for py in (-11, -7, -3, 3, 7, 11):
        add_box(bm_env, -6.5, float(py), 7.4, 0.8, 2.4, 1.2, MI["KT_Stone"])
    finish_obj("KT_ThuyQuanBody", bm_env, mats, mat_keys, grp)

    bm_sl = bmesh.new()
    add_box(bm_sl, -5.8, 0.0, 2.2, 0.35, 8.5, 4.4, MI["KT_TimberDark"])
    for sz in (1.0, 2.2, 3.4):
        add_box(bm_sl, -6.0, 0.0, sz, 0.18, 8.5, 0.22, MI["KT_Iron"])
    finish_obj("KT_ThuyQuanSluice", bm_sl, mats, mat_keys, grp)

    bm_boat = bmesh.new()
    add_box(bm_boat, 0.0, 0.0, 0.45, 8.2, 2.1, 0.75, MI["KT_TimberDark"])
    add_hip_roof(bm_boat, -0.4, 0.0, 0.82, 4.2, 2.0, 1.15, 2.8, MI["KT_EarthCore"])
    for cx in (2.0, 2.9):
        add_box(bm_boat, cx, 0.0, 0.95, 0.75, 1.2, 0.55, MI["KT_Rope"])
    finish_obj("KT_ThuyQuanBoat", bm_boat, mats, mat_keys, grp)


def build_hero_mattien_1to1(mats: dict[str, bpy.types.Material], root):
    """True 1:1 Imperial Front Plaza: 3-tier Kỳ Đài + Phu Văn Lâu (1819) + 9 Cửu Vị Thần Công cannons."""
    mat_keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(mat_keys)}
    grp = make_empty("KT_HeroMatTien1to1", root, (0, 0, 0))

    # Riverbank, Perfume River water (-X side), stone pier (`Bến Nghinh Lương`), 36m Hộ Thành Hào & Kỳ Đài 3 tiers
    bm_p = bmesh.new()
    add_box(bm_p, -10.0, 0.0, -0.25, 130.0, 120.0, 0.5, MI["KT_Grass"])
    add_box(bm_p, -52.0, 0.0, 0.04, 48.0, 120.0, 0.08, MI["KT_CanalWater"])
    add_box(bm_p, 8.0, 0.0, 0.04, 18.0, 120.0, 0.08, MI["KT_CanalWater"])
    add_box(bm_p, -12.0, 0.0, 0.03, 58.0, 26.0, 0.06, MI["KT_Paver"])
    # Kỳ Đài 3-tier pyramid terraces (+X = behind Phu Văn Lâu, bridging across inner moat at x=8)
    add_box(bm_p, 8.0, 0.0, 0.42, 20.0, 6.2, 0.72, MI["KT_Stone"])
    for w, d, h, zc in ((26.0, 28.0, 3.2, 0.0), (19.0, 21.0, 2.8, 3.2), (12.5, 14.0, 2.4, 6.0)):
        add_box(bm_p, 26.0, 0.0, zc + h * 0.5, w, d, h, MI["KT_Brick"])
        add_box(bm_p, 26.0, 0.0, zc + h + 0.14, w + 0.4, d + 0.4, 0.28, MI["KT_Stone"])
    # Grand stone steps rising up front of Kỳ Đài
    for st in range(10):
        add_box(bm_p, 12.0 + st * 0.85, 0.0, 0.4 + st * 0.42, 0.9, 5.2, 0.8 + st * 0.84, MI["KT_Stone"])
    # Tall Imperial Flagpole (`Cột cờ Kỳ Đài`) + large gold-rimmed crimson banner
    add_cyl(bm_p, 26.0, 0.0, 8.4 + 10.5, 0.34, 0.18, 21.0, 12, MI["KT_Stone"])
    add_box(bm_p, 26.0, -3.2, 26.5, 0.16, 6.4, 4.0, MI["KT_WarnGlow"])
    add_box(bm_p, 26.0, -3.2, 26.5, 0.20, 1.4, 1.4, MI["KT_GoldTrim"])
    finish_obj("KT_MTPlaza", bm_p, mats, mat_keys, grp)

    # Phu Văn Lâu (1819) open royal pavilion on the South plaza facing Sông Hương
    bm_pv = bmesh.new()
    add_vong_lau(bm_pv, -14.0, 0.0, 0.0, 1.32, MI["KT_TimberRed"], MI["KT_RoofGold"], MI["KT_RoofGreen"], MI["KT_Stone"], rot_z=0.0, mat_plaster=MI["KT_Plaster"], mat_dark=MI["KT_TimberDark"], mat_trim=MI["KT_GoldTrim"])
    finish_obj("KT_MTPhuVanLau", bm_pv, mats, mat_keys, grp)

    # 9 Cửu Vị Thần Công Bronze Cannons (left side -Y = 4 Tứ Thời, right side +Y = 5 Ngũ Hành) under protective sheds
    bm_cn = bmesh.new()
    for sx_off, y_list in ((-2.0, [-20.0 + i * 2.6 for i in range(4)]), (-2.0, [13.5 + i * 2.5 for i in range(5)])):
        ymid = sum(y_list) / len(y_list)
        add_box(bm_cn, -4.5, ymid, 0.25, 6.8, len(y_list) * 2.7 + 1.8, 0.5, MI["KT_Stone"])
        for py in (y_list[0] - 0.9, ymid, y_list[-1] + 0.9):
            for px in (-7.2, -1.8):
                add_cyl(bm_cn, px, py, 2.2, 0.16, 0.16, 3.8, 8, MI["KT_TimberRed"])
        add_hip_roof(bm_cn, -4.5, ymid, 4.1, 7.6, len(y_list) * 2.8 + 2.8, 1.7, len(y_list) * 2.2, MI["KT_RoofGreen"], rot_z=math.pi * 0.5)
        for cy in y_list:
            add_box(bm_cn, -4.4, cy, 0.85, 2.6, 1.0, 0.65, MI["KT_TimberRed"])
            add_cyl(bm_cn, -4.9, cy, 1.35, 0.28, 0.20, 3.8, 12, MI["KT_Bronze"], rot=Euler((0, math.pi * 0.5, 0)))
            for wy in (-0.62, 0.62):
                add_cyl(bm_cn, -4.2, cy + wy, 0.72, 0.50, 0.50, 0.16, 14, MI["KT_TimberDark"], rot=Euler((math.pi * 0.5, 0, 0)))
    finish_obj("KT_MTCannons", bm_cn, mats, mat_keys, grp)


def build_all():
    reset_scene()
    mats = texgen.build_all_materials()
    root = make_empty("KinhThanhHueScene")
    build_macro_citadel(mats, root)
    build_hero_wall_21m(mats, root)
    build_hero_gate_1to1(mats, root)
    build_hero_thuy_quan(mats, root)
    build_hero_mattien_1to1(mats, root)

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

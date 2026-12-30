"""Build V3 TEXTURE-PAINTED & SCULPTED Hero Asset 2 for EP13 (Hồ Thủy Tiên):
  - Stepped circular concrete lake embankment (`commons_01.jpg`) with weathered concrete UV texture
  - 2025 20B VND circular lakeside granite walkway (`bvh2_01.jpg`) with crisp packed gridded granite
    paver UVs (`htt_granite_grid.png`), stone curbs, wood-and-stone benches, white modern park
    sculptures & sleek mushroom-cap dark-grey park lamp posts!
  - Grand 10-tier curved monolithic 2,500-seat amphitheater with textured concrete risers, royal-blue
    stadium seating, 3 radial staircases with steel handrails, overhead arch & symmetrical fountains!
  - Real snaking concave U-trough half-pipe water slides + tower access stairs + 2004 sparkling blue
    pool water (`Slide_PoolWater2004`) vs abandoned cracked blue-mosaic & mud dry pool (`htt_pool_mosaic.png`)!
  - 3 SUBSURF-sculpted organic armored crocodiles wrapped in `htt_croc_skin.png` + wildlife ranger cage!
  (Note: Lake water, rolling `grassHD` đồi Thiên An terrain, distant hills & lush `pine`/`tall`/`round`
   forest are rendered natively by `hoThuyTien.ts` using studio `ctx.water`, `grassHD` & `props.ts` `tree()`
   so EP13 matches the beloved illustrated visual craft of EP10–EP12!)

Output:
  projects/hue-3d/assets/src/blender/ho_thuy_tien_park.blend
  projects/hue-3d/assets/public/models/ho_thuy_tien_park.glb
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import ho_thuy_tien_textures as texgen  # noqa: E402

OUT_BLEND = HERE / "ho_thuy_tien_park.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "ho_thuy_tien_park.glb"


def reset_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.curves):
        for item in list(col):
            try:
                col.remove(item)
            except Exception:
                pass


def make_mat(name: str, rgba: tuple[float, float, float, float], rough=0.75, metal=0.0):
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return m


def catmull_rom(pts: list[Vector], samples_per_seg: int = 3) -> list[Vector]:
    n = len(pts)
    if n < 2:
        return list(pts)
    ext = [pts[0] + (pts[0] - pts[1])] + list(pts) + [pts[-1] + (pts[-1] - pts[-2])]
    out: list[Vector] = []
    for i in range(n - 1):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        steps = samples_per_seg if i < n - 2 else samples_per_seg + 1
        for k in range(steps):
            t = k / samples_per_seg
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return out


def interp_list(vals: list[float], total_count: int) -> list[float]:
    n = len(vals)
    if n == 1:
        return [vals[0]] * total_count
    out = []
    for i in range(total_count):
        u = i / max(1, total_count - 1) * (n - 1)
        idx = min(n - 2, int(u))
        f = u - idx
        out.append(vals[idx] * (1.0 - f) + vals[idx + 1] * f)
    return out


def assign_box_uv(bm, faces, scale: float = 0.22):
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


def tag_faces(bm, verts, m_idx: int, smooth=False, uv_scale: float = 0.22):
    vset = set(verts)
    new_f = []
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = m_idx
            f.smooth = smooth
            new_f.append(f)
    if uv_scale > 0:
        assign_box_uv(bm, new_f, uv_scale)
    return new_f


def add_box(bm, center, size, m_idx, rot=None, bevel=0.0, smooth=False, uv_scale=0.22):
    c = Vector(center)
    sx, sy, sz = size
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(c) @ rmat @ Matrix.Diagonal((sx, sy, sz, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    if bevel > 0:
        vset = set(res["verts"])
        edges = [e for e in bm.edges if e.verts[0] in vset and e.verts[1] in vset]
        bev = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect="EDGES", clamp_overlap=True)
        tag_faces(bm, list(vset) + list(bev.get("verts", [])), m_idx, smooth=smooth, uv_scale=uv_scale)
    else:
        tag_faces(bm, res["verts"], m_idx, smooth=smooth, uv_scale=uv_scale)


def add_cyl(bm, center, r1, r2, depth, segs, m_idx, rot=None, smooth=True, uv_scale=0.20):
    c = Vector(center)
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(c) @ rmat
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=depth, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth, uv_scale=uv_scale)


def add_rod(bm, p0, p1, r0, r1, segs, m_idx, smooth=True):
    p0, p1 = Vector(p0), Vector(p1)
    vec = p1 - p0
    if vec.length < 1e-5:
        return
    mid = (p0 + p1) * 0.5
    q = vec.normalized().to_track_quat("Z", "X")
    mat = Matrix.Translation(mid) @ q.to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r0, radius2=r1, depth=vec.length, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth)


def add_sphere(bm, center, r, m_idx, scale=(1.0, 1.0, 1.0), rot=None, segs=12, rings=8, smooth=True, uv_scale=0.25):
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(Vector(center)) @ rmat @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth, uv_scale=uv_scale)


def add_swept_tube_uv(bm, pts, radii, segs, m_idx, m_belly=None, uv_u=1.0, uv_v=0.45, smooth=True, cap=True, flat_belly=False):
    pts = [Vector(p) for p in pts]
    n = len(pts)
    if n < 2:
        return
    uv_layer = bm.loops.layers.uv.verify()
    arc = [0.0]
    for i in range(1, n):
        arc.append(arc[-1] + (pts[i] - pts[i - 1]).length)
    rings = []
    world_up = Vector((0, 0, 1))
    prev_up = world_up.copy()
    for i, p in enumerate(pts):
        tan = (pts[1] - pts[0]).normalized() if i == 0 else ((pts[-1] - pts[-2]).normalized() if i == n - 1 else (pts[i + 1] - pts[i - 1]).normalized())
        up_ref = world_up if abs(tan.dot(world_up)) < 0.88 else prev_up
        side = tan.cross(up_ref)
        if side.length < 1e-4:
            side = tan.cross(Vector((1, 0, 0)))
        side.normalize()
        up = side.cross(tan).normalized()
        prev_up = up
        r = radii[i] if isinstance(radii, (list, tuple)) and len(radii) == n else radii
        rx, ry = (r[0], r[1]) if isinstance(r, (list, tuple)) else (r, r)
        ring = []
        for k in range(segs):
            a = (k / segs) * math.tau
            ca, sa = math.cos(a), math.sin(a)
            ys = sa * ry
            if flat_belly and sa < -0.25:
                ys = ry * (-0.25 + (sa + 0.25) * 0.45)
            ring.append(bm.verts.new(p + side * (ca * rx) + up * ys))
        rings.append(ring)
    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0, v1 = arc[i] * uv_v, arc[i + 1] * uv_v
        for k in range(segs):
            k2 = (k + 1) % segs
            u0, u1 = (k / segs) * uv_u, ((k + 1) / segs) * uv_u
            frac = (k + 0.5) / segs
            use_b = (m_belly is not None) and (0.62 <= frac <= 0.88)
            try:
                f = bm.faces.new((r0[k], r0[k2], r1[k2], r1[k]))
                f.material_index = m_belly if use_b else m_idx
                f.smooth = smooth
                for lp, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                    lp[uv_layer].uv = uv
            except ValueError:
                pass
    if cap:
        for end_ring, rev in ((rings[0], True), (rings[-1], False)):
            verts = list(reversed(end_ring)) if rev else end_ring
            try:
                f = bm.faces.new(verts)
                f.material_index = m_idx
                f.smooth = False
                assign_box_uv(bm, [f], 0.3)
            except ValueError:
                pass


def add_annulus_uv(bm, r_in, r_out, z_bot, z_top, segs, m_idx, cx=0.0, cy=0.0, a0=0.0, a1=math.tau, uv_arc_tile=4.0, uv_rad_tile=4.0, smooth=False):
    """Curved ring / walkway slab with distortion-free radial-tangential UVs (perfect for granite grid tiles!)."""
    uv_layer = bm.loops.layers.uv.verify()
    t_in, t_out, b_in, b_out = [], [], [], []
    closed = abs((a1 - a0) - math.tau) < 1e-4
    n = segs if closed else segs + 1
    r_mid = 0.5 * (r_in + r_out)
    for i in range(n):
        a = a0 + (a1 - a0) * (i / segs)
        ca, sa = math.cos(a), math.sin(a)
        t_in.append((bm.verts.new((cx + ca * r_in, cy + sa * r_in, z_top)), a))
        t_out.append((bm.verts.new((cx + ca * r_out, cy + sa * r_out, z_top)), a))
        b_in.append((bm.verts.new((cx + ca * r_in, cy + sa * r_in, z_bot)), a))
        b_out.append((bm.verts.new((cx + ca * r_out, cy + sa * r_out, z_bot)), a))

    v_rad = (r_out - r_in) / uv_rad_tile
    v_h = (z_top - z_bot) / uv_rad_tile

    for i in range(segs):
        j = (i + 1) % segs if closed else i + 1
        u0 = (i / segs) * (a1 - a0) * r_mid / uv_arc_tile
        u1 = ((i + 1) / segs) * (a1 - a0) * r_mid / uv_arc_tile
        quads = [
            ((t_in[i][0], t_out[i][0], t_out[j][0], t_in[j][0]), ((u0, 0.0), (u0, v_rad), (u1, v_rad), (u1, 0.0))),
            ((b_out[i][0], b_in[i][0], b_in[j][0], b_out[j][0]), ((u0, v_rad), (u0, 0.0), (u1, 0.0), (u1, v_rad))),
            ((t_in[j][0], b_in[j][0], b_in[i][0], t_in[i][0]), ((u1, v_h), (u1, 0.0), (u0, 0.0), (u0, v_h))),
            ((t_out[i][0], b_out[i][0], b_out[j][0], t_out[j][0]), ((u0, v_h), (u0, 0.0), (u1, 0.0), (u1, v_h))),
        ]
        for q, uvs in quads:
            try:
                f = bm.faces.new(q)
                f.material_index = m_idx
                f.smooth = smooth
                for lp, uv in zip(f.loops, uvs):
                    lp[uv_layer].uv = uv
            except ValueError:
                pass


def add_u_trough_slide(bm, pts, r_in, r_out, m_idx, m_flange, n_arc=10):
    """Smooth concave U-trough half-pipe fiberglass water slide chute with thickened lips & joint flanges."""
    pts = catmull_rom([Vector(p) for p in pts], samples_per_seg=2)
    n = len(pts)
    inner_rings, outer_rings = [], []
    world_up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        tan = (pts[1] - pts[0]).normalized() if i == 0 else ((pts[-1] - pts[-2]).normalized() if i == n - 1 else (pts[i + 1] - pts[i - 1]).normalized())
        side = tan.cross(world_up).normalized()
        up = side.cross(tan).normalized()
        ri, ro = [], []
        for k in range(n_arc + 1):
            ang = math.radians(-198 + (k / n_arc) * 216)
            ca, sa = math.cos(ang), math.sin(ang)
            ri.append(bm.verts.new(p + side * (ca * r_in) + up * (sa * r_in)))
            ro.append(bm.verts.new(p + side * (ca * r_out) + up * (sa * r_out)))
        inner_rings.append(ri)
        outer_rings.append(ro)
        if 0 < i < n - 1 and i % 3 == 0:
            fl_pts = [p + side * (math.cos(math.radians(-198 + (k / n_arc) * 216)) * (r_out + 0.06)) + up * (math.sin(math.radians(-198 + (k / n_arc) * 216)) * (r_out + 0.06)) for k in range(n_arc + 1)]
            add_swept_tube_uv(bm, fl_pts, 0.065, 6, m_flange, smooth=False, cap=False)

    for i in range(n - 1):
        for k in range(n_arc):
            for ring_a, ring_b, rev in ((inner_rings[i], inner_rings[i + 1], True), (outer_rings[i], outer_rings[i + 1], False)):
                quad = (ring_a[k], ring_a[k + 1], ring_b[k + 1], ring_b[k])
                if rev:
                    quad = tuple(reversed(quad))
                try:
                    f = bm.faces.new(quad)
                    f.material_index = m_idx
                    f.smooth = True
                except ValueError:
                    pass
        for k_lip, rev in ((0, False), (n_arc, True)):
            quad = (inner_rings[i][k_lip], outer_rings[i][k_lip], outer_rings[i + 1][k_lip], inner_rings[i + 1][k_lip])
            if rev:
                quad = tuple(reversed(quad))
            try:
                f = bm.faces.new(quad)
                f.material_index = m_idx
                f.smooth = False
            except ValueError:
                pass


def add_sculpted_crocodile(bm_org, bm_det, pos, yaw, scale, i_skin, i_dark, i_belly, i_eye, i_pupil, i_tooth, i_mouth):
    """Master-sculpted organic armored Siamese crocodile: ONE CONTINUOUS smooth SUBSURF mesh from
    S-curved tail -> broad flat-bellied torso -> neck -> cranium -> tapered flat upper snout
    (ZERO step seam behind the eyes!), plus lower jaw, golden slit eyes & sprawling bent limbs!"""
    p0 = Vector(pos)
    fwd = Vector((math.sin(yaw), math.cos(yaw), 0.0))
    right = Vector((math.cos(yaw), -math.sin(yaw), 0.0))
    up = Vector((0, 0, 1))

    def P(rx, fy, uz):
        return p0 + right * (rx * scale) + fwd * (fy * scale) + up * (uz * scale)

    # ONE CONTINUOUS Catmull-Rom spline from tail tip ALL the way to the nostril tip (zero head-neck seam!)
    spine_ctrl = [
        P(-0.48, -2.55, 0.08),
        P(-0.24, -1.90, 0.13),
        P(0.08, -1.25, 0.19),
        P(0.12, -0.62, 0.27),
        P(0.02, 0.02, 0.34),
        P(0.00, 0.64, 0.33),
        P(0.00, 1.15, 0.30),
        P(0.00, 1.54, 0.32),   # Cranium / eyes
        P(0.00, 1.98, 0.31),   # Mid snout
        P(0.00, 2.42, 0.29),   # Narrow snout
        P(0.00, 2.74, 0.28),   # Snout tip!
    ]
    spine = catmull_rom(spine_ctrl, 2)
    rx_l = interp_list([0.05, 0.13, 0.23, 0.36, 0.49, 0.45, 0.34, 0.32, 0.24, 0.17, 0.11], len(spine))
    ry_l = interp_list([0.08, 0.14, 0.19, 0.23, 0.26, 0.25, 0.21, 0.17, 0.11, 0.085, 0.07], len(spine))
    add_swept_tube_uv(
        bm_org, spine, [(rx * scale, ry * scale) for rx, ry in zip(rx_l, ry_l)],
        14, i_skin, m_belly=i_belly, uv_u=1.1, uv_v=0.42, smooth=True, flat_belly=True,
    )
    add_sphere(bm_org, P(0, 2.66, 0.32), 0.105 * scale, i_dark, scale=(1.25, 0.85, 0.65), segs=10, rings=7)

    l_pts = catmull_rom([P(0, 1.44, 0.16), P(0, 1.94, 0.13), P(0, 2.40, 0.14), P(0, 2.66, 0.17)], 2)
    l_rad = [(rx * scale, ry * scale) for rx, ry in zip(
        interp_list([0.28, 0.20, 0.14, 0.09], len(l_pts)),
        interp_list([0.085, 0.07, 0.055, 0.04], len(l_pts)),
    )]
    add_swept_tube_uv(bm_org, l_pts, l_rad, 10, i_belly, uv_u=1.0, uv_v=0.55)
    add_sphere(bm_det, P(0, 1.96, 0.20), 0.15 * scale, i_mouth, scale=(0.82, 1.8, 0.30), segs=8, rings=5)

    for s in (-1.0, 1.0):
        add_sphere(bm_org, P(s * 0.19, 1.58, 0.40), 0.10 * scale, i_dark, scale=(0.85, 1.25, 0.85), segs=10, rings=7)
        add_sphere(bm_det, P(s * 0.22, 1.62, 0.41), 0.064 * scale, i_eye, segs=10, rings=7)
        add_sphere(bm_det, P(s * 0.26, 1.64, 0.41), 0.034 * scale, i_pupil, scale=(0.45, 0.55, 1.2), segs=8, rings=6)

        for fy in (1.84, 2.04, 2.24, 2.44, 2.60):
            lat = 0.20 - (fy - 1.84) * 0.11
            add_rod(bm_det, P(s * lat, fy, 0.26), P(s * lat, fy, 0.17), 0.025 * scale, 0.007 * scale, 6, i_tooth)
            add_rod(bm_det, P(s * (lat - 0.02), fy + 0.08, 0.16), P(s * (lat - 0.02), fy + 0.08, 0.24), 0.022 * scale, 0.007 * scale, 6, i_tooth)

        for fy, l_out in ((-0.38, 0.70), (0.68, 0.64)):
            leg_p = catmull_rom([
                P(s * 0.35, fy, 0.22),
                P(s * (l_out * 0.85), fy + 0.06, 0.24),
                P(s * l_out, fy + 0.18, 0.07),
            ], 2)
            add_swept_tube_uv(bm_org, leg_p, interp_list([0.145 * scale, 0.105 * scale, 0.075 * scale], len(leg_p)), 8, i_skin)
            ankle = leg_p[-1]
            for toe in (-0.15, 0.0, 0.15):
                add_rod(bm_det, ankle, ankle + (fwd * 0.22 + right * (s * 0.10 + toe)) * scale, 0.042 * scale, 0.013 * scale, 5, i_dark)

    for idx in range(2, len(spine) // 2, 2):
        sp = spine[idx]
        add_sphere(bm_det, sp + up * (0.16 * scale), 0.08 * scale, i_dark, scale=(0.42, 1.30, 1.0), segs=7, rings=5)


def finish_obj(name: str, bm, mats, parent=None, subsurf: int = 0, loc=(0.0, 0.0, 0.0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for m in mats:
        mesh.materials.append(m)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    bpy.context.collection.objects.link(obj)
    if subsurf > 0:
        mod = obj.modifiers.new("Subsurf", "SUBSURF")
        mod.levels = subsurf
        mod.render_levels = subsurf
    if parent:
        obj.parent = parent
    return obj


def build_all():
    reset_scene()

    # Generate & pack high-res studio UV textures!
    img_granite = texgen.gen_granite_grid(1024)
    img_mosaic = texgen.gen_pool_mosaic(1024)
    img_mosaic_clean = texgen.gen_pool_clean_mosaic(512)
    img_croc = texgen.gen_croc_skin(512)
    img_conc = texgen.gen_weathered_concrete(1024)

    m_granite = texgen.make_textured_mat("HT_Granite", img_granite, rough=0.62)
    m_granite_trim = make_mat("HT_GraniteTrim", (0.62, 0.64, 0.65, 1.0), rough=0.70)
    m_conc = texgen.make_textured_mat("HT_ConcreteLight", img_conc, rough=0.80)
    m_conc_mid = make_mat("HT_ConcreteMid", (0.64, 0.65, 0.63, 1.0), rough=0.84)
    m_conc_dark = make_mat("HT_ConcreteDark", (0.40, 0.42, 0.42, 1.0), rough=0.86)
    m_tile_blue = texgen.make_textured_mat("HT_PoolMosaic", img_mosaic, rough=0.72)
    m_tile_clean = texgen.make_textured_mat("HT_PoolCleanMosaic", img_mosaic_clean, rough=0.35)
    m_pool_water = make_mat("HT_PoolWater2004", (0.20, 0.72, 0.88, 1.0), rough=0.16)
    m_roof_tile = make_mat("HT_PavilionRoof", (0.72, 0.34, 0.24, 1.0), rough=0.76)
    m_stage_blue = make_mat("HT_StageSeat", (0.20, 0.44, 0.66, 1.0), rough=0.70)
    m_jet = make_mat("HT_WaterJetGlow", (0.76, 0.96, 1.0, 1.0), rough=0.14)
    m_slide_r = make_mat("HT_SlideRed", (0.86, 0.25, 0.20, 1.0), rough=0.38)
    m_slide_y = make_mat("HT_SlideYellow", (0.95, 0.74, 0.16, 1.0), rough=0.38)
    m_slide_b = make_mat("HT_SlideCyan", (0.15, 0.64, 0.82, 1.0), rough=0.38)
    m_root = make_mat("HT_TreeRoot", (0.34, 0.26, 0.17, 1.0), rough=0.88)
    m_croc = texgen.make_textured_mat("HT_CrocGreen", img_croc, rough=0.70)
    m_croc_dk = make_mat("HT_CrocDark", (0.14, 0.23, 0.12, 1.0), rough=0.76)
    m_croc_belly = make_mat("HT_CrocBelly", (0.70, 0.66, 0.46, 1.0), rough=0.76)
    m_croc_eye = make_mat("HT_CrocEyeGlow", (0.98, 0.84, 0.18, 1.0), rough=0.22)
    m_croc_pup = make_mat("HT_CrocPupil", (0.06, 0.06, 0.06, 1.0), rough=0.20)
    m_croc_mouth = make_mat("HT_CrocMouth", (0.58, 0.22, 0.20, 1.0), rough=0.72)
    m_tooth = make_mat("HT_DragonFang", (0.94, 0.92, 0.86, 1.0), rough=0.48)
    m_cage = make_mat("HT_RangerGreen", (0.18, 0.42, 0.26, 1.0), rough=0.58, metal=0.35)
    m_lamp_pole = make_mat("HT_LampPole", (0.22, 0.25, 0.27, 1.0), rough=0.48, metal=0.45)
    m_lamp_glow = make_mat("HT_LampGlow", (1.0, 0.88, 0.56, 1.0), rough=0.15)
    m_wood = make_mat("HT_BenchWood", (0.64, 0.42, 0.24, 1.0), rough=0.74)
    m_flag = make_mat("HT_FlagFestive", (0.92, 0.26, 0.22, 1.0), rough=0.60)
    m_asphalt = make_mat("HT_Asphalt", (0.48, 0.49, 0.48, 1.0), rough=0.88)

    mats = [
        m_granite, m_granite_trim, m_conc, m_conc_mid, m_conc_dark, m_tile_blue, m_tile_clean, m_pool_water, m_roof_tile,
        m_stage_blue, m_jet, m_slide_r, m_slide_y, m_slide_b, m_root,
        m_croc, m_croc_dk, m_croc_belly, m_croc_eye, m_croc_pup, m_croc_mouth, m_tooth,
        m_cage, m_lamp_pole, m_lamp_glow, m_wood, m_flag, m_asphalt,
    ]
    (
        I_GRN, I_GTR, I_CN, I_CNM, I_CND, I_MOS_TILE, I_MOS_CLN, I_PWAT, I_ROOF,
        I_STB, I_JET, I_SR, I_SY, I_SB, I_RT,
        I_CR, I_CRDK, I_CRB, I_CRE, I_CRP, I_CRM, I_TH,
        I_CG, I_LP, I_LG, I_WD, I_FLG, I_ASP,
    ) = range(len(mats))

    root = bpy.data.objects.new("HoThuyTien_ParkRoot", None)
    bpy.context.collection.objects.link(root)

    # ------------------------------------------------------------------
    # 1. LAKE_EMBANKMENT: 3-step curved circular concrete lakeside rim (commons_01.jpg) + Entrance road apron
    #    (Lush grassHD terrain, ctx.water lake & Hue-3D pine forest live in hoThuyTien.ts!)
    # ------------------------------------------------------------------
    bm = bmesh.new()
    add_annulus_uv(bm, 31.6, 32.8, -0.8, 0.55, 60, I_CND, uv_arc_tile=6.0, uv_rad_tile=3.0)
    add_annulus_uv(bm, 32.6, 33.8, -0.8, 1.05, 60, I_CNM, uv_arc_tile=6.0, uv_rad_tile=3.0)
    add_annulus_uv(bm, 33.6, 35.1, -0.8, 1.50, 60, I_CN, uv_arc_tile=6.0, uv_rad_tile=3.0)
    # Entrance road & ticket plaza under Park_Gate (-24, -45)
    add_box(bm, (-24.0, -49.5, 1.48), (22.0, 20.0, 0.14), I_ASP, uv_scale=0.12)
    # Road lane stripe & curb borders on entrance plaza
    for sx in (-33.8, -14.2):
        add_box(bm, (sx, -49.5, 1.58), (0.45, 19.6, 0.22), I_CN, bevel=0.03)
    finish_obj("Terrain_ThienAn", bm, mats, root)

    # ------------------------------------------------------------------
    # 2. PROMENADE_GRANITE & PARK_LAMPS (2025 20B VND — EXACT bvh2_01.jpg!)
    # ------------------------------------------------------------------
    bm_p = bmesh.new()
    # Continuous smooth circular gridded granite promenade (R=35.2..40.6m) with crisp square tile UVs!
    add_annulus_uv(bm_p, 35.2, 40.6, 1.42, 1.57, 64, I_GRN, uv_arc_tile=3.2, uv_rad_tile=3.2)
    add_annulus_uv(bm_p, 34.85, 35.22, 1.42, 1.63, 64, I_GTR, uv_arc_tile=4.0, uv_rad_tile=2.0)
    add_annulus_uv(bm_p, 40.58, 40.98, 1.42, 1.63, 64, I_GTR, uv_arc_tile=4.0, uv_rad_tile=2.0)
    # Slatted timber-and-granite park benches curving along outer lawn edge
    for deg in (-118, -104, -76, -62, -48):
        a = math.radians(deg)
        bx, by = math.cos(a) * 41.7, math.sin(a) * 41.7
        rot_b = Euler((0, 0, a))
        add_box(bm_p, (bx, by, 1.92), (0.62, 2.05, 0.10), I_WD, rot=rot_b, bevel=0.02)
        add_box(bm_p, (bx + math.cos(a) * 0.26, by + math.sin(a) * 0.26, 2.26), (0.10, 2.05, 0.50), I_WD, rot=Euler((0, -0.18, a)), bevel=0.02)
        for ds in (-0.72, 0.72):
            add_box(bm_p, (bx - math.sin(a) * ds, by + math.cos(a) * ds, 1.68), (0.54, 0.18, 0.36), I_GTR, rot=rot_b)
    # White stone modern art park sculptures on the lawn (exact detail from bvh2_01.jpg!)
    for deg in (-112, -68):
        a = math.radians(deg)
        sx, sy = math.cos(a) * 44.2, math.sin(a) * 44.2
        add_box(bm_p, (sx, sy, 1.75), (1.35, 1.35, 0.55), I_GTR, rot=Euler((0, 0, a)), bevel=0.04)
        add_box(bm_p, (sx, sy, 2.95), (0.50, 0.92, 2.05), I_GRN, rot=Euler((0.12, 0, a + 0.3)), bevel=0.08)
        add_sphere(bm_p, (sx, sy, 4.15), 0.38, I_GRN, scale=(0.8, 1.15, 0.95), segs=12, rings=8)
    finish_obj("Promenade_Granite", bm_p, mats, root)

    bm_l = bmesh.new()
    for deg in range(-140, -35, 14):
        a = math.radians(deg)
        lx, ly = math.cos(a) * 35.1, math.sin(a) * 35.1
        add_cyl(bm_l, (lx, ly, 1.72), 0.18, 0.14, 0.35, 10, I_GTR)
        add_cyl(bm_l, (lx, ly, 3.55), 0.10, 0.075, 3.70, 10, I_LP)
        # Signature modern flat mushroom-cap disc lamp head (bvh2_01.jpg!)
        add_cyl(bm_l, (lx, ly, 5.45), 0.54, 0.42, 0.15, 16, I_LP)
        add_cyl(bm_l, (lx, ly, 5.33), 0.38, 0.38, 0.10, 16, I_LG)
    finish_obj("Park_Lamps", bm_l, mats, root)

    # ------------------------------------------------------------------
    # 3. FESTIVE_2004_FLAGS: Sturdy vertical poles anchored directly onto South Bridge posts (ZERO floating blocks!)
    # ------------------------------------------------------------------
    bm_f = bmesh.new()
    for idx_f, fy in enumerate((-26.2, -20.2, -14.2)):
        for sx in (-1.48, 1.48):
            add_cyl(bm_f, (sx, fy, 3.60), 0.065, 0.05, 2.20, 8, I_CN)
            add_sphere(bm_f, (sx, fy, 4.74), 0.11, I_SY, segs=8, rings=6)
            add_box(bm_f, (sx + (0.48 if sx > 0 else -0.48), fy, 4.35), (0.88, 0.06, 0.50), I_FLG if idx_f % 2 == 0 else I_SY)
    scx, scy, scz = -42.0, -2.0, 1.45
    for k in range(11):
        a = math.radians(115 + k * 13)
        fx, fy = scx + math.cos(a) * 17.9, scy + math.sin(a) * 17.9
        add_cyl(bm_f, (fx, fy, scz + 7.2), 0.06, 0.045, 2.2, 8, I_CN)
        add_box(bm_f, (fx + math.cos(a) * 0.45, fy + math.sin(a) * 0.45, scz + 8.0), (0.88, 0.06, 0.50), I_FLG if k % 2 == 0 else I_SY, rot=Euler((0, 0, a)))
    finish_obj("Festive_2004_Flags", bm_f, mats, root)

    # ------------------------------------------------------------------
    # 4. GRAND MONOLITHIC 10-TIER 2,500-SEAT AMPHITHEATER & MUSICAL FOUNTAINS!
    # ------------------------------------------------------------------
    bm_s = bmesh.new()
    a_start, a_end = math.radians(105), math.radians(255)
    for tier in range(10):
        r0 = 6.2 + tier * 1.15
        r1 = r0 + 1.15
        z0 = scz + tier * 0.48
        z1 = z0 + 0.50
        add_annulus_uv(bm_s, r0, r1, scz - 0.2, z1, 28, I_CN if tier % 2 == 0 else I_CNM, cx=scx, cy=scy, a0=a_start, a1=a_end, uv_arc_tile=5.0, uv_rad_tile=2.5)
        add_annulus_uv(bm_s, r0 + 0.08, r0 + 0.58, z1, z1 + 0.12, 28, I_STB, cx=scx, cy=scy, a0=a_start + 0.03, a1=a_end - 0.03)
    # 3 crisp radial staircase aisles + dark steel handrails
    for deg in (135, 180, 225):
        a = math.radians(deg)
        for step in range(20):
            rs = 6.2 + step * 0.57
            zs = scz + step * 0.25 + 0.35
            add_box(bm_s, (scx + math.cos(a) * rs, scy + math.sin(a) * rs, zs), (0.65, 1.45, 0.24), I_CN, rot=Euler((0, 0, a)))
        add_rod(bm_s, (scx + math.cos(a) * 6.4, scy + math.sin(a) * 6.4, scz + 1.3), (scx + math.cos(a) * 17.5, scy + math.sin(a) * 17.5, scz + 6.1), 0.05, 0.05, 6, I_LP)
    # Rear amphitheater parapet wall
    add_annulus_uv(bm_s, 17.6, 18.25, scz, scz + 6.2, 28, I_CND, cx=scx, cy=scy, a0=a_start, a1=a_end, uv_arc_tile=6.0, uv_rad_tile=3.0)
    # Lakeside performance plaza & sunken tiled musical fountain ring basin (dry cracked by default)
    add_cyl(bm_s, (scx + 3.2, scy, scz + 0.15), 7.8, 7.6, 0.55, 32, I_CN, smooth=False, uv_scale=0.18)
    add_cyl(bm_s, (scx + 3.8, scy, scz + 0.48), 4.6, 4.6, 0.18, 28, I_MOS_TILE, smooth=False, uv_scale=0.18)
    add_annulus_uv(bm_s, 4.5, 5.1, scz + 0.35, scz + 0.85, 28, I_CN, cx=scx + 3.8, cy=scy, uv_arc_tile=4.0, uv_rad_tile=2.0)
    arch_pts = [Vector((scx + 6.6, scy + math.sin(math.radians(-65 + k * 13)) * 5.8, scz + 0.5 + math.cos(math.radians(-65 + k * 13)) * 6.5)) for k in range(11)]
    add_swept_tube_uv(bm_s, arch_pts, [(0.34, 0.46)] * len(arch_pts), 10, I_CN, smooth=True)
    finish_obj("Stage_2500Seats", bm_s, mats, root)

    # Clean sparkling turquoise musical fountain pool + central stone fountain pedestal (ONLY visible in era === "2004"!)
    bm_sc = bmesh.new()
    add_cyl(bm_sc, (scx + 3.8, scy, scz + 0.60), 4.52, 4.52, 0.10, 28, I_MOS_CLN, smooth=False, uv_scale=0.18)
    add_cyl(bm_sc, (scx + 3.8, scy, scz + 0.72), 4.48, 4.48, 0.06, 28, I_PWAT, smooth=False)
    # Sculpted 2-tier central stone fountain nozzle pedestal rising out of the sparkling pool!
    add_cyl(bm_sc, (scx + 3.8, scy, scz + 0.88), 0.95, 0.72, 0.42, 16, I_CN, smooth=True)
    add_cyl(bm_sc, (scx + 3.8, scy, scz + 1.24), 0.48, 0.30, 0.38, 14, I_CN, smooth=True)
    finish_obj("Stage_BasinClean2004", bm_sc, mats, root)

    # REAL PARABOLIC MUSICAL FOUNTAIN JETS pivoted AT THE WATER SURFACE (scx+3.8, scy, scz+0.74)!
    # Scaling scale.y grows cleanly upward from the water surface (NEVER sinks underground!),
    # and every water arc curves gracefully ALL THE WAY BACK DOWN into white splash foam rings on the pool!
    bm_j = bmesh.new()
    # 1. Central tall geyser column + crowning spray plume
    add_swept_tube_uv(bm_j, [Vector((0, 0, 0.45)), Vector((0, 0, 2.8)), Vector((0, 0, 5.2)), Vector((0, 0, 6.4))], [0.22, 0.16, 0.11, 0.04], 10, I_JET, smooth=True)
    add_sphere(bm_j, (0, 0, 6.25), 0.42, I_JET, scale=(1.2, 1.2, 0.65), segs=10, rings=6)
    # 2. Inner ring (8 graceful parabolic arcs springing from central nozzle -> splashing down at r=2.0m!)
    for k in range(8):
        a = (k / 8) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        arc_pts = [
            Vector((ca * 0.25, sa * 0.25, 0.50)),
            Vector((ca * 0.65, sa * 0.65, 3.15)),
            Vector((ca * 1.15, sa * 1.15, 4.35)),
            Vector((ca * 1.65, sa * 1.65, 2.85)),
            Vector((ca * 2.05, sa * 2.05, 0.04)),
        ]
        add_swept_tube_uv(bm_j, catmull_rom(arc_pts, 2), interp_list([0.11, 0.09, 0.08, 0.07, 0.05], 9), 7, I_JET, smooth=True)
        # White splash foam puff right where arc hits the water!
        add_sphere(bm_j, (ca * 2.05, sa * 2.05, 0.08), 0.26, I_JET, scale=(1.25, 1.25, 0.35), segs=8, rings=5)
    # 3. Outer ring (12 graceful inward parabolic arcs springing from pool rim r=3.7m -> splashing down at r=1.4m!)
    for k in range(12):
        a = (k / 12) * math.tau + 0.13
        ca, sa = math.cos(a), math.sin(a)
        arc_pts = [
            Vector((ca * 3.70, sa * 3.70, 0.04)),
            Vector((ca * 3.10, sa * 3.10, 2.25)),
            Vector((ca * 2.45, sa * 2.45, 3.15)),
            Vector((ca * 1.85, sa * 1.85, 1.95)),
            Vector((ca * 1.38, sa * 1.38, 0.04)),
        ]
        add_swept_tube_uv(bm_j, catmull_rom(arc_pts, 2), interp_list([0.095, 0.08, 0.07, 0.06, 0.045], 9), 6, I_JET, smooth=True)
        add_sphere(bm_j, (ca * 1.38, sa * 1.38, 0.07), 0.22, I_JET, scale=(1.2, 1.2, 0.32), segs=8, rings=5)
    # Concentric frothy water rings at the base of the nozzles
    for rr in (0.95, 2.05, 3.70):
        ring_p = [Vector((math.cos((k / 24) * math.tau) * rr, math.sin((k / 24) * math.tau) * rr, 0.04)) for k in range(25)]
        add_swept_tube_uv(bm_j, ring_p, 0.085, 6, I_JET, smooth=True, cap=False)
    finish_obj("Fountain_Jets", bm_j, mats, root, loc=(scx + 3.8, scy, scz + 0.74))

    # ------------------------------------------------------------------
    # 5. SNAKING HALF-PIPE WATER SLIDES + CRACKED BLUE-MOSAIC POOL + 2004 WATER!
    # ------------------------------------------------------------------
    bm_sl = bmesh.new()
    sl_c = Vector((46.0, -7.0, 1.45))
    for dx in (-2.0, 2.0):
        for dy in (-2.0, 2.0):
            add_cyl(bm_sl, (sl_c.x + dx, sl_c.y + dy, sl_c.z + 4.8), 0.34, 0.30, 9.6, 10, I_CNM, smooth=False)
    for dz in (4.8, 9.4):
        add_box(bm_sl, (sl_c.x, sl_c.y, sl_c.z + dz), (4.8, 4.8, 0.40), I_CN, bevel=0.05)
        for sx in (-2.25, 2.25):
            add_rod(bm_sl, (sl_c.x + sx, sl_c.y - 2.2, sl_c.z + dz + 1.0), (sl_c.x + sx, sl_c.y + 2.2, sl_c.z + dz + 1.0), 0.06, 0.06, 6, I_LP)
    # Tower access staircase climbing up the left side of the slide tower
    for st in range(16):
        u = st / 15.0
        add_box(bm_sl, (sl_c.x - 2.8, sl_c.y + 2.2 - u * 4.4, sl_c.z + 0.4 + u * 9.0), (1.15, 0.38, 0.12), I_CN)

    slide_paths = [
        (I_SR, [
            Vector((44.2, -9.0, 10.7)), Vector((41.8, -10.8, 9.1)), Vector((40.6, -13.2, 7.0)),
            Vector((41.5, -15.4, 5.0)), Vector((43.2, -16.8, 3.2)), Vector((43.8, -17.9, 2.15)),
        ]),
        (I_SY, [
            Vector((46.0, -9.0, 10.7)), Vector((46.0, -11.2, 8.6)), Vector((45.6, -13.4, 6.2)),
            Vector((46.4, -15.4, 4.2)), Vector((46.0, -17.2, 2.65)), Vector((46.0, -18.2, 2.15)),
        ]),
        (I_SB, [
            Vector((47.8, -9.0, 10.7)), Vector((50.2, -10.8, 9.0)), Vector((51.2, -13.2, 6.8)),
            Vector((50.2, -15.4, 4.8)), Vector((48.6, -16.8, 3.1)), Vector((48.2, -17.9, 2.15)),
        ]),
    ]
    for mat_i, s_pts in slide_paths:
        add_u_trough_slide(bm_sl, s_pts, 0.64, 0.80, mat_i, I_CNM, n_arc=10)
        for pt in s_pts[1:-1:2]:
            add_cyl(bm_sl, (pt.x, pt.y, (pt.z - 0.6 + 1.45) * 0.5), 0.24, 0.20, max(0.5, pt.z - 0.6 - 1.45), 8, I_CND)

    # Raised blue-mosaic cracked concrete splash pool with exact 0..1 top UV mapping (`htt_pool_mosaic.png`!)
    uv_sl = bm_sl.loops.layers.uv.verify()
    add_box(bm_sl, (46.0, -21.2, 1.54), (11.6, 10.6, 0.24), I_CNM)
    # Dedicated textured mosaic pool floor slab right at Z=1.68
    v0 = bm_sl.verts.new((40.3, -26.4, 1.68))
    v1 = bm_sl.verts.new((51.7, -26.4, 1.68))
    v2 = bm_sl.verts.new((51.7, -16.0, 1.68))
    v3 = bm_sl.verts.new((40.3, -16.0, 1.68))
    fp = bm_sl.faces.new((v0, v1, v2, v3))
    fp.material_index = I_MOS_TILE
    fp.smooth = False
    for lp, uv in zip(fp.loops, ((0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0))):
        lp[uv_sl].uv = uv
    for px, py, sx, sy in ((46.0, -26.5, 12.2, 0.72), (46.0, -15.9, 12.2, 0.72), (40.2, -21.2, 0.72, 11.2), (51.8, -21.2, 0.72, 11.2)):
        add_box(bm_sl, (px, py, 1.94), (sx, sy, 0.98), I_CN, bevel=0.06, uv_scale=0.25)
    finish_obj("Slide_Tower", bm_sl, mats, root)

    # Clean filled turquoise pool water (visible ONLY in 2004 era!)
    bm_pw = bmesh.new()
    add_box(bm_pw, (46.0, -21.2, 2.02), (11.1, 10.1, 0.14), I_PWAT)
    finish_obj("Slide_PoolWater2004", bm_pw, mats, root)

    # Gnarled banyan roots & vines hugging ONLY the outside arches of outer red & blue slides (ZERO plug inside yellow slide!)
    bm_rt = bmesh.new()
    for p0, p1, p2, p3 in (
        (Vector((39.6, -13.0, 1.5)), Vector((39.8, -13.0, 5.4)), Vector((40.7, -13.3, 7.6)), Vector((41.8, -13.7, 7.4))),
        (Vector((52.4, -13.0, 1.5)), Vector((52.2, -13.0, 5.2)), Vector((51.3, -13.4, 7.4)), Vector((50.2, -13.8, 7.2))),
        (Vector((41.8, -16.6, 1.6)), Vector((42.4, -16.5, 3.6)), Vector((43.3, -16.8, 3.9)), Vector((44.0, -17.0, 3.4))),
        (Vector((50.2, -16.6, 1.6)), Vector((49.6, -16.5, 3.5)), Vector((48.7, -16.8, 3.8)), Vector((48.0, -17.0, 3.3))),
    ):
        r_pts = catmull_rom([p0, p1, p2, p3], 2)
        add_swept_tube_uv(bm_rt, r_pts, interp_list([0.24, 0.18, 0.13, 0.05], len(r_pts)), 7, I_RT, smooth=True)
    finish_obj("Slide_Roots", bm_rt, mats, root)

    # ------------------------------------------------------------------
    # 6. 3 MASTER-SCULPTED SEAMLESS CROCODILES CLEANLY SPACED IN DRY POOL (ZERO OVERLAP WITH SLIDES OR EACH OTHER!)
    # ------------------------------------------------------------------
    croc_grp = bpy.data.objects.new("DryPool_Crocs", None)
    bpy.context.collection.objects.link(croc_grp)
    croc_grp.parent = root

    bm_co = bmesh.new()
    bm_cd = bmesh.new()
    add_sculpted_crocodile(bm_co, bm_cd, (42.8, -22.2, 1.72), 0.32, 1.25, I_CR, I_CRDK, I_CRB, I_CRE, I_CRP, I_TH, I_CRM)
    add_sculpted_crocodile(bm_co, bm_cd, (48.6, -21.2, 1.72), -1.18, 1.32, I_CR, I_CRDK, I_CRB, I_CRE, I_CRP, I_TH, I_CRM)
    add_sculpted_crocodile(bm_co, bm_cd, (45.6, -24.5, 1.72), 1.95, 1.18, I_CR, I_CRDK, I_CRB, I_CRE, I_CRP, I_TH, I_CRM)
    finish_obj("Crocs_Organic", bm_co, mats, croc_grp, subsurf=1)
    finish_obj("Crocs_Details", bm_cd, mats, croc_grp, subsurf=0)

    bm_rg = bmesh.new()
    rc = Vector((41.4, -28.0, 1.62))
    add_box(bm_rg, rc, (2.7, 1.40, 0.16), I_CG, bevel=0.02)
    add_box(bm_rg, rc + Vector((0, 0, 1.30)), (2.7, 1.40, 0.16), I_CG, bevel=0.02)
    for dx in (-1.26, -0.42, 0.42, 1.26):
        for dy in (-0.62, 0.62):
            add_cyl(bm_rg, rc + Vector((dx, dy, 0.65)), 0.055, 0.055, 1.30, 6, I_CG)
    for dy in (-0.62, 0.62):
        add_box(bm_rg, rc + Vector((0, dy, 0.65)), (2.55, 0.06, 0.12), I_SY)
    finish_obj("Ranger_Cage", bm_rg, mats, root)

    # ------------------------------------------------------------------
    # 7. OLD_BUILDINGS: Weathered Vietnamese pitched-roof lakeside park pavilions (demolished in s09b!)
    # ------------------------------------------------------------------
    bm_ob = bmesh.new()
    for ox, oy in ((-26.0, 32.0), (26.0, 30.0)):
        add_box(bm_ob, (ox, oy, 1.75), (8.2, 6.2, 0.55), I_CNM, bevel=0.05)
        add_box(bm_ob, (ox, oy, 3.65), (7.2, 5.2, 3.3), I_CN, bevel=0.06)
        # Pitched terracotta pavilion roof overhanging the walls (zero boring flat shoebox!)
        add_cyl(bm_ob, (ox, oy, 6.25), 5.8, 0.9, 2.1, 4, I_ROOF, rot=Euler((0, 0, math.pi / 4)), smooth=False)
        for wx in (-2.1, 0.0, 2.1):
            add_box(bm_ob, (ox + wx, oy - 2.62, 3.65), (1.25, 0.14, 1.55), I_LP)
    finish_obj("Old_Buildings", bm_ob, mats, root)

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
    print(f"OK built V3 textured {OUT_GLB.name} ({OUT_GLB.stat().st_size} bytes)")


if __name__ == "__main__":
    build_all()

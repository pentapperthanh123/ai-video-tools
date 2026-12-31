"""Build V4 PHOTO-FAITHFUL MASTER-SCULPTED Hero Asset 1 for EP13 (Hồ Thủy Tiên).

Directly matched to real photographs (`bvh_04.jpg`, `real_ref_02.jpg`, `commons_01.jpg`):
  - MASSIVE, BROAD, STOCKY CROUCHING SILVER-STONE DRAGON HUGGING TIGHTLY OVER THE BLUE DOME
    (NO skinny detached diagonal hose! Broad ~2.6m haunch & thick ~2.0m arched back pressed directly
    against the dome slope, sweeping seamlessly up into a tall regal crowned dragon head sitting
    proudly atop the carved antique-ochre cloud pedestal!)
  - UNIFIED HARMONIOUS PALETTE: clean pale silver-limestone (`htt_dragon_scales.png` &
    `htt_dragon_clouds.png`), soft weathered sandstone-ochre throat & cloud pedestal (`htt_dragon_ochre.png`),
    and crisp matte sky-cerulean blue dome (`htt_dome_blue.png`) with warm off-white ribs!
  - SEAMLESSLY SCULPTED DRAGON HEAD: NO bolted-on horizontal lip/beard pipes! Bold anatomical
    snout, flared scroll nostrils, heavy arched stone brows, expressive golden-ivory sculpted eyes,
    18 parallel sweeping S-curved flame mane blades, 9 slender stone chin beard fins, clean dark
    recessed mouth with flat grey viewing balcony floor & close-set teeth + curved sabre fangs!
  - ZERO EXPOSED STAIRS POKING OUT OF NECK: interior spiral stairs stay cleanly inside the 3-tier
    aquarium dome (`Z = 1.8 .. 10.35`) below the top concrete collar!
  - DRAMATIC VERTICAL 7-FLAME TAIL FAN rising straight above the small domed East gazebo (`real_ref_02.jpg`)!
  - ZERO floating green moss pancakes on the dragon shoulder!

Output:
  projects/hue-3d/assets/src/blender/ho_thuy_tien_rong.blend
  projects/hue-3d/assets/public/models/ho_thuy_tien_rong.glb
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

OUT_BLEND = HERE / "ho_thuy_tien_rong.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "ho_thuy_tien_rong.glb"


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


def catmull_rom(pts: list[Vector], samples_per_seg: int = 4) -> list[Vector]:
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
            out.append(0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            ))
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


def assign_box_uv(bm: bmesh.types.BMesh, faces, scale: float = 0.22):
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


def add_sphere(bm, center, r, m_idx, scale=(1.0, 1.0, 1.0), rot=None, segs=14, rings=9, smooth=True, uv_scale=0.22):
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(Vector(center)) @ rmat @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth, uv_scale=uv_scale)


def add_swept_tube_uv(
    bm,
    pts: list[Vector],
    radii,
    segs: int,
    m_idx: int,
    m_belly: int | None = None,
    uv_u_rep: float = 1.0,
    uv_v_per_m: float = 0.24,
    smooth: bool = True,
    cap_start: bool = True,
    cap_end: bool = True,
    sculpt_profile: str = "round",
):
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
            if sculpt_profile == "dragon_body":
                x_s = ca * rx * (1.0 + 0.06 * math.sin(a))
                y_s = sa * ry
                if sa > 0.50:
                    y_s += ry * 0.12 * ((sa - 0.50) / 0.50) ** 2
                elif sa < -0.35:
                    y_s = ry * (-0.35 + (sa + 0.35) * 0.72)
            elif sculpt_profile == "muzzle":
                # Sculpted imperial square-domed dragon upper jaw with built-in flaring lip roll & flat palate!
                x_s = math.copysign(abs(ca) ** 0.74, ca) * rx
                y_s = math.copysign(abs(sa) ** 0.78, sa) * ry
                # Subtle natural outward lip flare just above the gumline (no separate glued-on lip pipe!)
                if -0.25 <= sa <= 0.15:
                    x_s *= 1.07
                if sa < -0.15:
                    y_s *= 0.42
            elif sculpt_profile == "lower_jaw":
                # Broad U-shaped viewing balcony jaw (flat floor on top, deep sculpted chin underneath!)
                x_s = math.copysign(abs(ca) ** 0.76, ca) * rx
                y_s = sa * ry
                if sa > 0.15:
                    y_s *= 0.36
            else:
                x_s = ca * rx
                y_s = sa * ry
            ring.append(bm.verts.new(p + side * x_s + up * y_s))
        rings.append(ring)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0 = arc[i] * uv_v_per_m
        v1 = arc[i + 1] * uv_v_per_m
        for k in range(segs):
            k2 = (k + 1) % segs
            u0 = (k / segs) * uv_u_rep
            u1 = ((k + 1) / segs) * uv_u_rep
            frac = (k + 0.5) / segs
            use_belly = (m_belly is not None) and (0.65 <= frac <= 0.85)
            try:
                f = bm.faces.new((r0[k], r0[k2], r1[k2], r1[k]))
                f.material_index = m_belly if use_belly else m_idx
                f.smooth = smooth
                for lp, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                    lp[uv_layer].uv = uv
            except ValueError:
                pass

    if cap_start:
        try:
            f = bm.faces.new(list(reversed(rings[0])))
            f.material_index = m_idx
            f.smooth = smooth
            assign_box_uv(bm, [f], 0.22)
        except ValueError:
            pass
    if cap_end:
        try:
            f = bm.faces.new(rings[-1])
            f.material_index = m_idx
            f.smooth = smooth
            assign_box_uv(bm, [f], 0.22)
        except ValueError:
            pass


def add_sculpted_blade(bm, pts: list[Vector], widths: list[float], thicks: list[float], normal_hint: Vector, m_idx: int, smooth: bool = True):
    pts = [Vector(p) for p in pts]
    n = len(pts)
    if n < 2:
        return
    nh = Vector(normal_hint).normalized()
    uv_layer = bm.loops.layers.uv.verify()

    rings = []
    for i, p in enumerate(pts):
        tan = (pts[1] - pts[0]).normalized() if i == 0 else ((pts[-1] - pts[-2]).normalized() if i == n - 1 else (pts[i + 1] - pts[i - 1]).normalized())
        side = nh - tan * nh.dot(tan)
        if side.length < 1e-4:
            side = Vector((1, 0, 0)) if abs(tan.x) < 0.8 else Vector((0, 1, 0))
            side = side - tan * side.dot(tan)
        side.normalize()
        broad = tan.cross(side).normalized()

        w = widths[i]
        th = thicks[i]
        if i == n - 1 and w < 0.04:
            tip = bm.verts.new(p)
            rings.append([tip, tip, tip, tip])
        else:
            rings.append([
                bm.verts.new(p + broad * w),
                bm.verts.new(p + side * th),
                bm.verts.new(p - broad * w),
                bm.verts.new(p - side * th),
            ])

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0 = i / max(1, n - 1)
        v1 = (i + 1) / max(1, n - 1)
        tip_ring = (r1[0] == r1[1])
        for k in range(4):
            k2 = (k + 1) % 4
            try:
                if tip_ring:
                    f = bm.faces.new((r0[k], r0[k2], r1[0]))
                    uvs = ((k / 4.0, v0), ((k + 1) / 4.0, v0), (0.5, v1))
                else:
                    f = bm.faces.new((r0[k], r0[k2], r1[k2], r1[k]))
                    uvs = ((k / 4.0, v0), ((k + 1) / 4.0, v0), ((k + 1) / 4.0, v1), (k / 4.0, v1))
                f.material_index = m_idx
                f.smooth = smooth
                for lp, uv in zip(f.loops, uvs):
                    lp[uv_layer].uv = uv
            except ValueError:
                pass
    try:
        f = bm.faces.new(list(reversed(rings[0])))
        f.material_index = m_idx
        f.smooth = False
        assign_box_uv(bm, [f], 0.25)
    except ValueError:
        pass


def add_curved_shell_uv(bm, center, r_in, r_out, phi_start, phi_end, theta_start, theta_end, n_phi, n_theta, m_idx, smooth=True):
    c = Vector(center)
    uv_layer = bm.loops.layers.uv.verify()
    outer, inner = [], []
    for it in range(n_theta + 1):
        th = theta_start + (theta_end - theta_start) * (it / n_theta)
        ct, st = math.cos(th), math.sin(th)
        row_o, row_i = [], []
        for ip in range(n_phi + 1):
            ph = phi_start + (phi_end - phi_start) * (ip / n_phi)
            d = Vector((ct * math.cos(ph), ct * math.sin(ph), st))
            row_o.append((bm.verts.new(c + d * r_out), ph, th))
            row_i.append((bm.verts.new(c + d * r_in), ph, th))
        outer.append(row_o)
        inner.append(row_i)

    def make_quad(pts_uv, rev=False):
        seq = list(reversed(pts_uv)) if rev else pts_uv
        try:
            f = bm.faces.new([p[0] for p in seq])
            f.material_index = m_idx
            f.smooth = smooth
            for lp, (_, ph, th) in zip(f.loops, seq):
                lp[uv_layer].uv = (ph / math.pi * 2.0, th / (math.pi * 0.5))
        except ValueError:
            pass

    for it in range(n_theta):
        for ip in range(n_phi):
            make_quad([outer[it][ip], outer[it][ip + 1], outer[it + 1][ip + 1], outer[it + 1][ip]], False)
            make_quad([inner[it][ip], inner[it][ip + 1], inner[it + 1][ip + 1], inner[it + 1][ip]], True)
    for it in range(n_theta):
        for ip, rev in ((0, True), (n_phi, False)):
            make_quad([outer[it][ip], outer[it + 1][ip], inner[it + 1][ip], inner[it][ip]], rev)
    for ip in range(n_phi):
        for it, rev in ((0, False), (n_theta, True)):
            make_quad([outer[it][ip], outer[it][ip + 1], inner[it][ip + 1], inner[it][ip]], rev)


def add_dome_bay_with_porthole(bm, center: Vector, r_in: float, r_out: float, ph0: float, ph1: float, th_bot: float, th_top: float, th_port: float, r_hole: float, m_panel: int, m_trim: int):
    c = Vector(center)
    uv_layer = bm.loops.layers.uv.verify()
    phm = 0.5 * (ph0 + ph1)
    dph = 0.5 * (ph1 - ph0)
    th_lo = th_port - 0.165
    th_hi = th_port + 0.165

    add_curved_shell_uv(bm, c, r_in, r_out, ph0, ph1, th_bot, th_lo, 4, 2, m_panel, smooth=True)
    add_curved_shell_uv(bm, c, r_in, r_out, ph0, ph1, th_hi, th_top, 4, 7, m_panel, smooth=True)

    n_seg = 16
    ang_th = r_hole / r_out
    ang_ph = min(dph * 0.72, r_hole / (r_out * max(0.35, math.cos(th_port))))

    outer_edge, inner_edge, outer_hole, inner_hole, bezel_front, bezel_inner = [], [], [], [], [], []
    for k in range(n_seg):
        a = (k / n_seg) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        m = max(abs(ca), abs(sa), 1e-6)
        ph_b = phm + (ca / m) * dph
        th_b = th_port + (sa / m) * (th_hi - th_port)
        ph_h = phm + ca * ang_ph
        th_h = th_port + sa * ang_th
        ph_rim = phm + ca * (ang_ph * 1.14)
        th_rim = th_port + sa * (ang_th * 1.14)

        def spt(ph, th, rad):
            d = Vector((math.cos(th) * math.cos(ph), math.cos(th) * math.sin(ph), math.sin(th)))
            return c + d * rad

        outer_edge.append((bm.verts.new(spt(ph_b, th_b, r_out)), ph_b, th_b))
        inner_edge.append((bm.verts.new(spt(ph_b, th_b, r_in)), ph_b, th_b))
        outer_hole.append((bm.verts.new(spt(ph_h, th_h, r_out)), ph_h, th_h))
        inner_hole.append((bm.verts.new(spt(ph_h, th_h, r_in)), ph_h, th_h))
        bezel_front.append((bm.verts.new(spt(ph_rim, th_rim, r_out + 0.06)), ph_rim, th_rim))
        bezel_inner.append((bm.verts.new(spt(ph_h, th_h, r_out + 0.06)), ph_h, th_h))

    def quad_uv(seq, m_i, sm=True):
        try:
            f = bm.faces.new([p[0] for p in seq])
            f.material_index = m_i
            f.smooth = sm
            for lp, (_, ph, th) in zip(f.loops, seq):
                lp[uv_layer].uv = (ph / math.pi * 2.0, th / (math.pi * 0.5))
        except ValueError:
            pass

    for k in range(n_seg):
        k2 = (k + 1) % n_seg
        quad_uv([outer_hole[k], outer_edge[k], outer_edge[k2], outer_hole[k2]], m_panel, True)
        quad_uv([inner_edge[k], inner_hole[k], inner_hole[k2], inner_edge[k2]], m_panel, True)
        quad_uv([inner_hole[k], outer_hole[k], outer_hole[k2], inner_hole[k2]], m_trim, True)
        quad_uv([bezel_inner[k], bezel_front[k], bezel_front[k2], bezel_inner[k2]], m_trim, True)
        quad_uv([outer_hole[k], bezel_inner[k], bezel_inner[k2], outer_hole[k2]], m_trim, True)
        quad_uv([bezel_front[k], outer_edge[k], outer_edge[k2], bezel_front[k2]], m_panel, True)


def add_cloud_parapet_ring(bm, cx, cy, z_base, radius, count, m_cloud, m_trim, skip_angles=()):
    for k in range(count):
        a = (k / count) * math.tau
        if any(abs(math.atan2(math.sin(a - sa), math.cos(a - sa))) < 0.23 for sa in skip_angles):
            continue
        px, py = cx + math.cos(a) * radius, cy + math.sin(a) * radius
        add_box(bm, (px, py, z_base + 0.52), (0.56, 1.38, 0.98), m_cloud, rot=Euler((0, 0, a)), bevel=0.07, uv_scale=0.30)
        add_sphere(bm, (px, py, z_base + 0.98), 0.34, m_trim, scale=(0.60, 1.18, 0.68), rot=Euler((0, 0, a)), segs=10, rings=6, uv_scale=0.30)


def add_straight_bridge(bm, angle_rad, r_start, r_end, z_deck, m_deck, m_rail, m_pile, m_cloud):
    dir_v = Vector((math.cos(angle_rad), math.sin(angle_rad), 0.0))
    perp = Vector((-math.sin(angle_rad), math.cos(angle_rad), 0.0))
    length = r_end - r_start
    mid = dir_v * ((r_start + r_end) * 0.5)
    rot_z = Euler((0, 0, angle_rad))

    add_box(bm, (mid.x, mid.y, z_deck), (length, 3.2, 0.34), m_deck, rot=rot_z, bevel=0.04, uv_scale=0.22)
    for s in (-1.48, 1.48):
        p_s = mid + perp * s
        add_box(bm, (p_s.x, p_s.y, z_deck + 0.22), (length, 0.24, 0.22), m_rail, rot=rot_z, bevel=0.02, uv_scale=0.25)
        add_box(bm, (p_s.x, p_s.y, z_deck + 0.62), (length, 0.14, 0.12), m_rail, rot=rot_z, bevel=0.015, uv_scale=0.25)
        add_box(bm, (p_s.x, p_s.y, z_deck + 1.06), (length, 0.18, 0.15), m_deck, rot=rot_z, bevel=0.02, uv_scale=0.25)

    n_bays = max(4, int(round(length / 2.0)))
    for i in range(n_bays + 1):
        u = i / n_bays
        r = r_start + length * u
        base_p = dir_v * r
        for s in (-1.48, 1.48):
            pp = base_p + perp * s
            add_box(bm, (pp.x, pp.y, z_deck + 0.64), (0.24, 0.24, 1.06), m_deck, rot=rot_z, bevel=0.025, uv_scale=0.25)
            if i < n_bays:
                pil = base_p + perp * (s * 0.85)
                add_cyl(bm, (pil.x, pil.y, z_deck - 1.15), 0.22, 0.20, 2.20, 8, m_pile, smooth=True)
    for s in (-1.55, 1.55):
        ep = dir_v * (r_end - 0.3) + perp * s
        add_box(bm, (ep.x, ep.y, z_deck + 0.88), (0.55, 0.34, 1.42), m_cloud, rot=rot_z, bevel=0.06, uv_scale=0.30)


def finish_obj(name: str, bm, mats, parent=None, subsurf: int = 0):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for m in mats:
        mesh.materials.append(m)
    obj = bpy.data.objects.new(name, mesh)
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

    img_scales = texgen.gen_dragon_scales(1024)
    img_clouds = texgen.gen_dragon_clouds(1024)
    img_ochre = texgen.gen_dragon_ochre(512)
    img_dome = texgen.gen_dome_blue(1024)
    img_core = texgen.gen_dome_core_art(1024)
    img_tank = texgen.gen_aqua_tank(512)
    img_conc = texgen.gen_weathered_concrete(1024)

    # Clean, photo-accurate light-stone palette (calibrated so twoTone NEVER turns muddy or purple!)
    m_conc_light = texgen.make_textured_mat("HT_ConcreteLight", img_conc, rough=0.80)
    m_conc_mid = make_mat("HT_ConcreteMid", (0.70, 0.71, 0.69, 1.0), rough=0.84)
    m_conc_dark = make_mat("HT_ConcreteDark", (0.42, 0.44, 0.45, 1.0), rough=0.88)
    m_dome_core = texgen.make_textured_mat("HT_DomeCoreArt", img_core, rough=0.86)
    m_dome_blue = texgen.make_textured_mat("HT_DomeBlue", img_dome, rough=0.68)
    m_dragon_scale = texgen.make_textured_mat("HT_DragonScale", img_scales, rough=0.76)
    m_dragon_cloud = texgen.make_textured_mat("HT_DragonCloud", img_clouds, rough=0.78)
    m_dragon_ochre = texgen.make_textured_mat("HT_DragonOchre", img_ochre, rough=0.74)
    m_dragon_crest = make_mat("HT_DragonCrest", (0.68, 0.70, 0.69, 1.0), rough=0.76)      # Harmonious pale stone-silver fins (bvh_04.jpg!)
    m_dragon_mouth = make_mat("HT_DragonMouth", (0.34, 0.35, 0.37, 1.0), rough=0.86)      # Realistic shadowed concrete interior mouth floor!
    m_fang = make_mat("HT_DragonFang", (0.92, 0.91, 0.87, 1.0), rough=0.52)
    m_eye_sclera = make_mat("HT_DragonEyeSclera", (0.95, 0.93, 0.86, 1.0), rough=0.35)
    m_eye_iris = make_mat("HT_DragonEyeIris", (0.92, 0.74, 0.32, 1.0), rough=0.28)        # Refined antique amber-gold eye (twoTone, not blinding neon!)
    m_eye_pupil = make_mat("HT_DragonEyePupil", (0.10, 0.10, 0.12, 1.0), rough=0.20)
    m_moss = make_mat("HT_Moss", (0.24, 0.48, 0.25, 1.0), rough=0.88)
    m_aqua_tank = texgen.make_textured_mat("HT_TankAquaGlow", img_tank, rough=0.18)
    m_glass = make_mat("HT_Glass", (0.58, 0.84, 0.95, 1.0), rough=0.14)
    m_stair = make_mat("HT_StairGold", (0.78, 0.64, 0.44, 1.0), rough=0.70)
    m_rail_dark = make_mat("HT_RailDark", (0.26, 0.30, 0.32, 1.0), rough=0.60, metal=0.25)
    m_sign_red = make_mat("HT_SignRed", (0.84, 0.18, 0.16, 1.0), rough=0.50)
    m_sign_yel = make_mat("HT_SignYellow", (0.95, 0.78, 0.18, 1.0), rough=0.50)

    mats = [
        m_conc_light, m_conc_mid, m_conc_dark, m_dome_core, m_dome_blue,
        m_dragon_scale, m_dragon_cloud, m_dragon_ochre, m_dragon_crest, m_dragon_mouth,
        m_fang, m_eye_sclera, m_eye_iris, m_eye_pupil, m_moss, m_aqua_tank,
        m_glass, m_stair, m_rail_dark, m_sign_red, m_sign_yel,
    ]
    (
        I_CL, I_CM, I_CD, I_CORE, I_DBLU,
        I_DSC, I_DCLD, I_DO, I_DC, I_DM,
        I_FG, I_ESCL, I_EIRI, I_EPUP, I_MOS, I_AQ,
        I_GL, I_ST, I_RL, I_SR, I_SY,
    ) = range(len(mats))

    root = bpy.data.objects.new("HoThuyTien_RongRoot", None)
    bpy.context.collection.objects.link(root)

    BRIDGE_ANGLES = (-math.pi / 2, math.radians(148), math.radians(32))

    # ------------------------------------------------------------------
    # 1. ISLAND_BASE + SMALL DOMED EAST GAZEBO ("nhà thủy tạ nhỏ")
    # ------------------------------------------------------------------
    bm = bmesh.new()
    add_cyl(bm, (0, 0, 0.20), 9.8, 9.5, 0.55, 36, I_CD, smooth=False)
    add_cyl(bm, (0, 0, 1.05), 8.6, 8.5, 1.10, 36, I_CL, smooth=False, uv_scale=0.14)
    add_cloud_parapet_ring(bm, 0.0, 0.0, 1.48, 8.35, 30, I_DCLD, I_CL, skip_angles=BRIDGE_ANGLES)

    gz_c = Vector((10.6, -1.6, 0.0))
    add_cyl(bm, (gz_c.x, gz_c.y, 0.45), 3.6, 3.5, 1.1, 24, I_CD, smooth=False)
    add_cyl(bm, (gz_c.x, gz_c.y, 1.15), 3.2, 3.1, 0.45, 24, I_CL, smooth=False)
    for k in range(8):
        a = (k / 8) * math.tau
        px, py = gz_c.x + math.cos(a) * 2.55, gz_c.y + math.sin(a) * 2.55
        add_cyl(bm, (px, py, 2.70), 0.16, 0.14, 2.65, 10, I_CL)
    add_cyl(bm, (gz_c.x, gz_c.y, 4.05), 2.95, 2.95, 0.30, 24, I_DCLD, smooth=False)
    add_curved_shell_uv(bm, (gz_c.x, gz_c.y, 4.05), 2.50, 2.85, 0.0, math.tau, 0.0, 1.48, 20, 8, I_DCLD, smooth=True)
    for k in range(12):
        a = (k / 12) * math.tau
        add_sphere(bm, (gz_c.x + math.cos(a) * 2.78, gz_c.y + math.sin(a) * 2.78, 4.02), 0.22, I_CL, segs=8, rings=5)
    finish_obj("Island_Base", bm, mats, root)

    # ------------------------------------------------------------------
    # 2. BRIDGE_CAUSEWAY: 3 RADIAL BRIDGES (Y-layout) — extended to r=35.5 so all 3 connect flush onto the shore embankment & promenade!
    # ------------------------------------------------------------------
    bm = bmesh.new()
    for ang in BRIDGE_ANGLES:
        add_straight_bridge(bm, ang, 8.2, 35.5, 1.48, I_CL, I_CM, I_CD, I_DCLD)
    finish_obj("Bridge_Causeway", bm, mats, root)

    # ------------------------------------------------------------------
    # 3. SAFETY_SIGN (2025-2026 bridge safety barrier at shore entrance of South bridge)
    # ------------------------------------------------------------------
    bm = bmesh.new()
    for sx in (-1.25, 0.0, 1.25):
        add_cyl(bm, (sx, -34.2, 2.02), 0.07, 0.07, 1.10, 10, I_RL)
    add_rod(bm, (-1.25, -34.2, 2.38), (1.25, -34.2, 2.38), 0.055, 0.055, 8, I_SY)
    add_cyl(bm, (1.95, -33.8, 2.55), 0.08, 0.08, 2.3, 10, I_RL)
    add_box(bm, (1.95, -33.8, 3.45), (1.50, 0.14, 0.98), I_SY, bevel=0.03)
    add_box(bm, (1.95, -33.87, 3.62), (1.28, 0.06, 0.34), I_SR, bevel=0.01)
    add_box(bm, (1.95, -33.87, 3.22), (1.12, 0.05, 0.12), I_CD)
    finish_obj("Safety_Sign", bm, mats, root)

    # ------------------------------------------------------------------
    # 4. AQUARIUM_CORE: Inclined Tapered Colonnade + Mural Core + 3-Story Cutaway + CLEAN INTERNAL SPIRAL STAIRS!
    # ------------------------------------------------------------------
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.verify()
    n_core = 32
    bot_r, top_r = [], []
    for k in range(n_core):
        a = (k / n_core) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        bot_r.append(bm.verts.new((ca * 4.75, sa * 4.75, 1.52)))
        top_r.append(bm.verts.new((ca * 4.55, sa * 4.55, 4.75)))
    for k in range(n_core):
        k2 = (k + 1) % n_core
        f = bm.faces.new((bot_r[k], bot_r[k2], top_r[k2], top_r[k]))
        f.material_index = I_CORE
        f.smooth = True
        u0, u1 = k / n_core, (k + 1) / n_core
        for lp, uv in zip(f.loops, ((u0, 0.0), (u1, 0.0), (u1, 1.0), (u0, 1.0))):
            lp[uv_layer].uv = uv

    # 14 inclined tapered ground-floor concrete columns (bvh_04.jpg!)
    n_cols = 14
    for k in range(n_cols):
        a = (k / n_cols) * math.tau
        if abs(math.atan2(math.sin(a + math.pi / 2), math.cos(a + math.pi / 2))) < 0.28:
            continue
        p_bot = Vector((math.cos(a) * 6.50, math.sin(a) * 6.50, 1.54))
        p_top = Vector((math.cos(a) * 5.88, math.sin(a) * 5.88, 4.76))
        vec = p_top - p_bot
        mid = (p_bot + p_top) * 0.5
        q = vec.normalized().to_track_quat("Z", "X")
        mat = Matrix.Translation(mid) @ q.to_matrix().to_4x4() @ Matrix.Diagonal((0.44, 0.68, vec.length, 1.0))
        res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
        vset = set(res["verts"])
        edges = [e for e in bm.edges if e.verts[0] in vset and e.verts[1] in vset]
        bev = bmesh.ops.bevel(bm, geom=edges, offset=0.04, segments=1, affect="EDGES", clamp_overlap=True)
        tag_faces(bm, list(vset) + list(bev.get("verts", [])), I_CL, smooth=False, uv_scale=0.22)

    add_cyl(bm, (0, 0, 4.94), 7.28, 7.18, 0.38, 36, I_CL, smooth=False, uv_scale=0.16)
    add_cyl(bm, (0, 0, 4.70), 6.84, 7.12, 0.16, 36, I_DBLU, smooth=False)

    dome_c = Vector((0.0, 0.0, 4.95))
    add_curved_shell_uv(bm, dome_c, 5.82, 6.18, 0.0, math.pi, 0.02, 1.48, 20, 10, I_DBLU, smooth=True)
    for k in range(8):
        ph = (k / 7) * math.pi
        add_curved_shell_uv(bm, dome_c, 6.12, 6.29, ph - 0.026, ph + 0.026, 0.02, 1.48, 2, 10, I_CL, smooth=False)

    # 3 Circular Interior Floor Slabs + Glowing Fish-Painted Aquarium Tanks (kept strictly inside dome shell!)
    for fz, fr, tr, th in ((1.65, 5.60, 4.88, 2.08), (5.05, 5.72, 4.95, 2.08), (7.95, 4.05, 2.75, 1.55)):
        add_cyl(bm, (0, 0, fz), fr, fr, 0.24, 32, I_CL, smooth=False)
        for tk in range(6):
            am = 0.25 + (tk / 5) * (math.pi - 0.50)
            px, py = math.cos(am) * tr, math.sin(am) * tr
            rot_t = Euler((0, 0, am - math.pi / 2))
            add_box(bm, (px, py, fz + th * 0.65), (1.56 if tr > 3.5 else 1.18, 0.52, th), I_CD, rot=rot_t, bevel=0.04)
            tc = Vector((math.cos(am) * (tr - 0.27), math.sin(am) * (tr - 0.27), fz + th * 0.66))
            rm = rot_t.to_matrix()
            hw, hh = (0.68 if tr > 3.5 else 0.50), th * 0.40
            ft = bm.faces.new((
                bm.verts.new(tc + rm @ Vector((-hw, 0, -hh))),
                bm.verts.new(tc + rm @ Vector((hw, 0, -hh))),
                bm.verts.new(tc + rm @ Vector((hw, 0, hh))),
                bm.verts.new(tc + rm @ Vector((-hw, 0, hh))),
            ))
            ft.material_index = I_AQ
            ft.smooth = False
            for lp, uv in zip(ft.loops, ((0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0))):
                lp[uv_layer].uv = uv

    # CLEAN INTERNAL SPIRAL STAIRCASE staying strictly inside Z = 1.8 .. 10.25 (ZERO protrusion into exterior dragon neck!)
    add_cyl(bm, (0.0, 0.2, 6.0), 0.42, 0.36, 8.6, 16, I_CD, smooth=True)
    n_steps = 34
    stair_pts = []
    for s in range(n_steps):
        u = s / (n_steps - 1)
        ang = -0.7 + u * (math.tau * 1.85)
        zs = 1.80 + u * 8.35
        r_st = 1.80 * (1.0 - 0.28 * u)
        px, py = math.cos(ang) * r_st, 0.2 + math.sin(ang) * r_st
        add_box(bm, (px, py, zs), (1.32, 0.48, 0.16), I_ST, rot=Euler((0, 0, ang)), bevel=0.02)
        rx, ry = math.cos(ang) * (r_st + 0.52), 0.2 + math.sin(ang) * (r_st + 0.52)
        stair_pts.append(Vector((rx, ry, zs + 0.72)))
        if s % 3 == 0:
            add_rod(bm, (rx, ry, zs), (rx, ry, zs + 0.72), 0.038, 0.038, 6, I_RL)
    add_swept_tube_uv(bm, stair_pts, 0.045, 8, I_RL, smooth=True)
    finish_obj("Aquarium_Core", bm, mats, root)

    # ------------------------------------------------------------------
    # 5. AQUARIUM_FRONTSHELL: PRECISION-CUT BLUE-WHITE RIBBED DOME
    # ------------------------------------------------------------------
    bm = bmesh.new()
    n_bays = 7
    for b in range(n_bays):
        ph0 = math.pi + (b / n_bays) * math.pi + 0.022
        ph1 = math.pi + ((b + 1) / n_bays) * math.pi - 0.022
        if b in (1, 5):
            add_curved_shell_uv(bm, dome_c, 5.84, 6.18, ph0, ph1, 0.02, 0.20, 3, 2, I_DBLU, smooth=True)
            add_curved_shell_uv(bm, dome_c, 5.84, 6.18, ph0, ph1, 1.18, 1.48, 3, 3, I_DBLU, smooth=True)
            for lv in (0.44, 0.68, 0.92, 1.14):
                add_curved_shell_uv(bm, dome_c, 5.90, 6.22, ph0, ph1, lv - 0.018, lv + 0.018, 3, 1, I_CL, smooth=False)
            phm = 0.5 * (ph0 + ph1)
            add_curved_shell_uv(bm, dome_c, 5.92, 6.16, phm - 0.012, phm + 0.012, 0.20, 1.18, 1, 6, I_RL, smooth=False)
        else:
            add_dome_bay_with_porthole(
                bm, dome_c, 5.84, 6.18, ph0, ph1, 0.02, 1.48,
                th_port=0.45, r_hole=0.56, m_panel=I_DBLU, m_trim=I_CL,
            )
        r_ph = math.pi + (b / n_bays) * math.pi
        add_curved_shell_uv(bm, dome_c, 6.10, 6.30, r_ph - 0.026, r_ph + 0.026, 0.02, 1.48, 2, 14, I_CL, smooth=False)
    add_curved_shell_uv(bm, dome_c, 6.10, 6.30, math.tau - 0.026, math.tau + 0.026, 0.02, 1.48, 2, 14, I_CL, smooth=False)
    add_cyl(bm, (0, 0, 11.02), 2.25, 2.15, 0.36, 24, I_CL, smooth=False)
    finish_obj("Aquarium_FrontShell", bm, mats, root)

    bm_g = bmesh.new()
    add_curved_shell_uv(bm_g, dome_c, 5.95, 6.01, math.pi + 0.05, math.tau - 0.05, 0.22, 1.15, 16, 6, I_GL, smooth=True)
    finish_obj("Aquarium_GlassIntact", bm_g, mats, root)

    bm_gb = bmesh.new()
    for b in (1, 5):
        ph0 = math.pi + (b / 7) * math.pi + 0.04
        ph1 = math.pi + ((b + 1) / 7) * math.pi - 0.04
        add_curved_shell_uv(bm_gb, dome_c, 5.95, 6.01, ph0, ph1, 0.21, 0.38, 3, 2, I_GL, smooth=False)
    finish_obj("Aquarium_GlassBroken", bm_gb, mats, root)

    # ------------------------------------------------------------------
    # 6. V4 PHOTO-FAITHFUL MASTER-SCULPTED DRAGON (`bvh_04.jpg` + `real_ref_02.jpg`!)
    #    - MASSIVE crouching cloud-carved haunch & broad muscular neck HUGGING DIRECTLY OVER the dome slope!
    #    - Tall, majestic, proportionally LARGER head resting proudly atop the antique-ochre cloud pedestal!
    #    - Zero bolted-on horizontal lip/beard pipes, zero skinny hose gap!
    # ------------------------------------------------------------------
    dragon_grp = bpy.data.objects.new("Dragon_BodyHead", None)
    bpy.context.collection.objects.link(dragon_grp)
    dragon_grp.parent = root

    # Tall heroic head perched right atop dome apex (X=0.35, Y=-0.55, Z=15.65 — matches real_ref_02.jpg height!)
    head_base = Vector((0.35, -0.55, 15.65))
    fwd = Vector((0.40, -0.916, 0.02)).normalized()
    up_h = Vector((0.0, 0.02, 1.0)).normalized()
    right_h = fwd.cross(up_h).normalized()
    up_h = right_h.cross(fwd).normalized()

    def HP(rx: float, fy: float, uz: float) -> Vector:
        return head_base + right_h * rx + fwd * fy + up_h * uz

    bm_org = bmesh.new()

    # A. MASSIVE STOCKY CROUCHING BODY & BROAD NECK HUGGING TIGHTLY OVER THE DOME (exact silhouette of real_ref_02.jpg & bvh_04.jpg!)
    ctrl_body = [
        Vector((10.6, -1.5, 6.6)),    # Tail base curving straight onto top of East gazebo dome!
        Vector((8.6, 0.2, 4.4)),      # Tail sweeping low right of dome
        Vector((6.4, 3.2, 3.5)),
        Vector((3.2, 6.2, 3.5)),      # Coiling snugly behind the dome
        Vector((-1.6, 6.5, 4.1)),
        Vector((-5.4, 4.4, 4.8)),     # Swelling into massive crouching haunch!
        Vector((-6.6, 1.2, 5.4)),     # Huge low broad cloud-carved haunch shoulder (HUGS dome, NOT far out left!)
        Vector((-5.5, 0.5, 7.6)),     # Broad muscular back pressed directly onto left dome slope!
        Vector((-4.0, 0.5, 10.1)),    # Thick arched upper back hugging dome tightly (ZERO gap!)
        Vector((-2.3, 0.6, 12.6)),    # Broad muscular neck curving cleanly behind jaw
        Vector((-0.8, 0.60, 14.65)),  # Thick upper nape meeting rear skull seamlessly
        HP(0.0, -0.35, 0.65),         # Sweep deep INSIDE cranium core so rear skull & nape are ONE continuous mesh!
    ]
    # Broad, monumental sculptural proportions matching real_ref_02.jpg & overhead flycam photo!
    ctrl_rx = [0.60, 0.95, 1.28, 1.48, 1.72, 2.28, 2.85, 2.55, 2.18, 1.92, 1.84, 1.78]
    ctrl_ry = [0.62, 0.98, 1.22, 1.38, 1.62, 2.18, 2.72, 2.42, 2.08, 1.84, 1.74, 1.56]

    smooth_body = catmull_rom(ctrl_body, samples_per_seg=3)
    body_rx = interp_list(ctrl_rx, len(smooth_body))
    body_ry = interp_list(ctrl_ry, len(smooth_body))
    body_rad = list(zip(body_rx, body_ry))

    add_swept_tube_uv(
        bm_org, smooth_body, body_rad, segs=20,
        m_idx=I_DSC, m_belly=I_DO,
        uv_u_rep=1.35, uv_v_per_m=0.19,
        smooth=True, cap_start=True, cap_end=False,
        sculpt_profile="dragon_body",
    )

    # B. MASSIVE CARVED CLOUD-SCROLL HAUNCH BASE grounding the left flank solidly onto the island (`bvh_04.jpg`!)
    for cx, cy, cz, rx, ry, rz in (
        (-6.7, 0.2, 3.2, 2.85, 2.95, 2.45),
        (-5.8, -1.8, 2.5, 2.10, 2.15, 1.75),
        (-7.4, 2.2, 3.0, 2.35, 2.45, 2.15),
        (-4.8, 4.4, 2.8, 2.15, 2.25, 1.90),
    ):
        add_sphere(bm_org, (cx, cy, cz), 1.0, I_DCLD, scale=(rx, ry, rz), segs=14, rings=9, uv_scale=0.16)

    # C. BROAD SCULPTED STONE NECK & CLOUD-SCROLL THROAT COLUMN sealing the dome apex (`Z = 10.95 .. 15.6`)!
    #    Completely encloses rear skull, jaw hinge & throat underside so NO joint gap is visible from overhead/rear/side flycam!
    ped_pts = catmull_rom([
        Vector((0.0, -0.05, 10.95)),
        Vector((-0.08, 0.05, 12.60)),
        Vector((-0.06, -0.02, 14.30)),
        HP(0.0, -0.45, 0.15),
    ], 3)
    ped_rx = interp_list([1.52, 1.46, 1.42, 1.45], len(ped_pts))
    ped_ry = interp_list([1.28, 1.24, 1.20, 1.22], len(ped_pts))
    add_swept_tube_uv(bm_org, ped_pts, list(zip(ped_rx, ped_ry)), 16, I_DSC, m_belly=I_DO, uv_u_rep=1.1, uv_v_per_m=0.28)
    for cz, rad_s in ((11.30, 0.62), (12.65, 0.56), (13.95, 0.58)):
        for sx in (-0.88, 0.0, 0.88):
            add_sphere(bm_org, (sx, -0.32, cz), rad_s, I_DCLD, scale=(1.18, 0.88, 0.78), segs=10, rings=7, uv_scale=0.30)
    # Rear skull-to-neck transition bolster sealing any seam behind ears, horns & jaw hinge (kept behind fy=0.10!)
    add_sphere(bm_org, HP(0.0, -0.95, 0.15), 1.0, I_DSC, scale=(1.88, 1.35, 1.55), segs=14, rings=10, uv_scale=0.20)
    add_sphere(bm_org, HP(0.0, -0.85, -0.55), 1.0, I_DO, scale=(1.58, 1.00, 1.05), segs=12, rings=8, uv_scale=0.22)

    # D. POWERFUL SCULPTED FORELEG sweeping cleanly down from the crouching shoulder & CLUTCHING the cloud parapet (`bvh_04.jpg` + `real_ref_02.jpg`!)
    leg_ctrl = [
        Vector((-6.0, -0.4, 6.4)),    # Thick shoulder socket
        Vector((-6.3, -2.4, 4.9)),    # Muscular upper arm
        Vector((-5.9, -3.7, 3.8)),    # Bent sculpted elbow
        Vector((-4.2, -5.4, 2.85)),   # Powerful scaly forearm
        Vector((-2.5, -6.9, 2.45)),   # Broad stone dragon wrist beside South bridge!
    ]
    leg_smooth = catmull_rom(leg_ctrl, 3)
    leg_r = interp_list([1.22, 1.06, 0.88, 0.76, 0.68], len(leg_smooth))
    add_swept_tube_uv(bm_org, leg_smooth, [(r, r * 0.92) for r in leg_r], 14, I_DSC, m_belly=I_DO, uv_u_rep=1.0, uv_v_per_m=0.28)
    paw = Vector((-2.5, -6.9, 2.45))
    add_sphere(bm_org, paw + Vector((0.0, -0.22, 0.04)), 0.78, I_DSC, scale=(1.22, 0.96, 0.74), segs=12, rings=8)
    for dx, dy_ext in ((-0.74, 0.72), (-0.25, 0.88), (0.25, 0.86), (0.72, 0.70)):
        knuckle_pts = catmull_rom([
            paw + Vector((dx * 0.50, -0.18, 0.10)),
            paw + Vector((dx * 0.86, -0.26 - dy_ext * 0.55, 0.24)),
            paw + Vector((dx * 0.98, -0.28 - dy_ext, -0.20)),
        ], 2)
        add_swept_tube_uv(bm_org, knuckle_pts, interp_list([0.30, 0.25, 0.18], len(knuckle_pts)), 9, I_DSC, uv_u_rep=0.8, uv_v_per_m=0.45)
        c_start = knuckle_pts[-1]
        claw_pts = catmull_rom([c_start, c_start + Vector((dx * 0.10, -0.16, -0.30)), c_start + Vector((dx * 0.08, -0.05, -0.58))], 2)
        add_swept_tube_uv(bm_org, claw_pts, interp_list([0.16, 0.10, 0.03], len(claw_pts)), 8, I_FG)

    # E. MONUMENTAL SEAMLESSLY SCULPTED DRAGON HEAD (~20% larger, ZERO bolted-on lip/beard pipes! Exact bvh_04.jpg + real_ref_02.jpg!)
    skull_ctrl = [
        HP(0.0, -1.65, 0.55),   # Back of cranium blending directly into thick arched neck!
        HP(0.0, -0.30, 1.00),   # Massive domed imperial crown
        HP(0.0, 1.10, 1.18),    # High brow ridge
        HP(0.0, 2.35, 0.98),    # Sculpted dip before flaring nose bridge
        HP(0.0, 3.65, 1.04),    # Broad flaring imperial muzzle
        HP(0.0, 4.55, 1.22),    # Upturned curled lion-dragon snout tip!
        HP(0.0, 4.95, 1.40),
    ]
    skull_rx = [1.82, 1.92, 1.76, 1.38, 1.34, 1.08, 0.48]
    skull_ry = [1.46, 1.54, 1.42, 1.02, 0.96, 0.84, 0.42]
    sk_smooth = catmull_rom(skull_ctrl, 3)
    sk_rad = list(zip(interp_list(skull_rx, len(sk_smooth)), interp_list(skull_ry, len(sk_smooth))))
    add_swept_tube_uv(
        bm_org, sk_smooth, sk_rad, segs=20, m_idx=I_DSC,
        uv_u_rep=1.0, uv_v_per_m=0.22, smooth=True, cap_start=False, sculpt_profile="muzzle",
    )

    # Sculpted flared nostrils, heavy arched stone brows & smooth eyelids (ALL unified silver-limestone harmony!)
    for s in (-1.0, 1.0):
        nos_pts = catmull_rom([
            HP(s * 0.56, 4.22, 1.36),
            HP(s * 1.00, 3.92, 1.56),
            HP(s * 1.14, 3.38, 1.40),
            HP(s * 0.92, 3.16, 1.22),
        ], 2)
        add_swept_tube_uv(bm_org, nos_pts, interp_list([0.20, 0.24, 0.19, 0.12], len(nos_pts)), 10, I_DCLD)
        add_sphere(bm_org, HP(s * 0.84, 3.76, 1.30), 0.17, I_CD, scale=(0.65, 1.15, 0.75), segs=9, rings=6)

        # Heavy sculpted stone supraorbital brow crest (matching pale silver-stone of real_ref_02.jpg & bvh_04.jpg!)
        brow_pts = catmull_rom([
            HP(s * 0.48, 2.48, 1.62),
            HP(s * 1.22, 2.02, 2.18),
            HP(s * 1.76, 1.10, 2.22),
            HP(s * 1.98, -0.05, 1.88),
        ], 2)
        add_swept_tube_uv(bm_org, brow_pts, interp_list([0.28, 0.42, 0.38, 0.26], len(brow_pts)), 10, I_DCLD)

        # Sculpted stone upper & lower eyelids framing the eye cleanly
        add_swept_tube_uv(
            bm_org,
            catmull_rom([HP(s * 1.34, 2.25, 1.60), HP(s * 1.60, 1.68, 1.82), HP(s * 1.56, 1.06, 1.54)], 2),
            [0.16] * 5, 8, I_DSC,
        )
        add_swept_tube_uv(
            bm_org,
            catmull_rom([HP(s * 1.34, 2.22, 1.24), HP(s * 1.60, 1.68, 1.12), HP(s * 1.56, 1.06, 1.26)], 2),
            [0.15] * 5, 8, I_DCLD,
        )

        # Carved cheek scroll tucked cleanly behind jaw hinge
        cheek_pts = catmull_rom([
            HP(s * 1.72, 0.46, 0.68),
            HP(s * 1.94, -0.32, 0.92),
            HP(s * 1.82, -0.92, 0.62),
            HP(s * 1.52, -0.58, 0.46),
        ], 2)
        add_swept_tube_uv(bm_org, cheek_pts, interp_list([0.28, 0.32, 0.25, 0.18], len(cheek_pts)), 9, I_DCLD)

    # WIDE OPEN SCULPTED LOWER JAW (built-in flat top floor + sculpted deep stone chin — ZERO glued-on bar!)
    jaw_ctrl = [
        HP(0.0, -1.00, -0.95),
        HP(0.0, 0.78, -1.42),
        HP(0.0, 2.60, -1.45),
        HP(0.0, 4.18, -1.30),
        HP(0.0, 4.78, -1.02),
    ]
    jaw_smooth = catmull_rom(jaw_ctrl, 3)
    jaw_rad = list(zip(
        interp_list([1.74, 1.56, 1.38, 1.14, 0.65], len(jaw_smooth)),
        interp_list([0.62, 0.56, 0.54, 0.48, 0.34], len(jaw_smooth)),
    ))
    add_swept_tube_uv(bm_org, jaw_smooth, jaw_rad, 16, I_DSC, m_belly=I_DO, uv_u_rep=1.0, uv_v_per_m=0.28, cap_start=False, sculpt_profile="lower_jaw")

    finish_obj("Dragon_OrganicSculpt", bm_org, mats, dragon_grp, subsurf=1)

    # ---- PART 6B: CRISP SCULPTED DETAILS (EYES, UNIFIED MANE COMB, CHIN FINS, TEETH, DORSAL & TAIL CRESTS) ----
    bm_det = bmesh.new()

    # 1. Shadowed concrete interior mouth floor & recessed rear throat wall sealing mouth interior from all angles!
    yaw_head = math.atan2(fwd.y, fwd.x) + math.pi / 2
    add_box(bm_det, HP(0.0, 1.80, -1.33), (1.42, 3.00, 0.14), I_DM, rot=Euler((0.02, 0, yaw_head)), bevel=0.02)
    add_box(bm_det, HP(0.0, 0.55, -0.28), (1.76, 0.90, 1.85), I_DM, rot=Euler((0.0, 0, yaw_head)), bevel=0.05)

    # 2. Refined Sculpted Dragon Eyes (subtle architectural golden-amber iris + dark slit pupil, NEVER neon!)
    for s in (-1.0, 1.0):
        e_pos = HP(s * 1.44, 1.69, 1.46)
        out_dir = (right_h * (s * 0.82) + fwd * 0.54 + up_h * 0.08).normalized()
        add_sphere(bm_det, e_pos, 0.38, I_ESCL, segs=14, rings=10)
        add_sphere(bm_det, e_pos + out_dir * 0.18, 0.26, I_EIRI, segs=14, rings=10)
        q_eye = out_dir.to_track_quat("Z", "X")
        add_sphere(bm_det, e_pos + out_dir * 0.33, 0.135, I_EPUP, scale=(0.42, 1.25, 0.45), rot=q_eye.to_euler(), segs=10, rings=8)
        add_sphere(bm_det, e_pos + out_dir * 0.37 + up_h * 0.09 + fwd * 0.07, 0.06, I_FG, segs=8, rings=6)

        # Twin swept curved crown horns (stag antlers matching bvh_04.jpg!)
        ant_main = catmull_rom([
            HP(s * 0.90, 0.75, 2.15),
            HP(s * 1.32, -0.65, 3.05),
            HP(s * 1.56, -2.25, 3.52),
            HP(s * 1.35, -3.35, 4.05),
        ], 3)
        add_swept_tube_uv(bm_det, ant_main, interp_list([0.32, 0.25, 0.18, 0.07], len(ant_main)), 10, I_DC)
        ant_tine1 = catmull_rom([HP(s * 1.32, -0.65, 3.05), HP(s * 1.36, 0.08, 3.72), HP(s * 1.25, 0.42, 4.18)], 2)
        add_swept_tube_uv(bm_det, ant_tine1, interp_list([0.18, 0.12, 0.045], len(ant_tine1)), 8, I_DC)

    # Graceful S-curved upturned nose horn/tendril (in bm_det with subsurf=0 like antlers so it never pinches!)
    nose_s = catmull_rom([
        HP(0.0, 4.52, 1.44),
        HP(0.0, 4.48, 1.98),
        HP(0.0, 4.78, 2.46),
        HP(0.0, 5.22, 2.66),
        HP(0.0, 5.52, 2.44),
    ], 3)
    add_swept_tube_uv(bm_det, nose_s, interp_list([0.21, 0.16, 0.125, 0.09, 0.052], len(nose_s)), 10, I_DC)

    # 3. MAJESTIC PARALLEL SWEEPING STONE FLAME MANE (dense center + nape mane blades sealing crown-to-spine!)
    mane_specs = [
        (0.00, 0.65, 2.22, 3.2, 1.30, 0.38, I_DCLD),
        (-0.98, 0.25, 2.14, 3.6, 1.25, 0.42, I_DCLD),
        (0.98, 0.25, 2.14, 3.6, 1.25, 0.42, I_DCLD),
        (-1.52, -0.15, 1.48, 4.3, 1.25, 0.48, I_DSC),
        (1.52, -0.15, 1.48, 4.3, 1.25, 0.48, I_DSC),
        (-1.74, -0.40, 0.72, 4.6, 1.05, 0.50, I_DCLD),
        (1.74, -0.40, 0.72, 4.6, 1.05, 0.50, I_DCLD),
        (-1.78, -0.65, -0.05, 4.3, 0.80, 0.46, I_DSC),
        (1.78, -0.65, -0.05, 4.3, 0.80, 0.46, I_DSC),
        (-1.62, -0.88, -0.78, 3.8, 0.50, 0.42, I_DO),
        (1.62, -0.88, -0.78, 3.8, 0.50, 0.42, I_DO),
        (-0.78, -1.00, 1.72, 4.0, 1.00, 0.44, I_DCLD),
        (0.78, -1.00, 1.72, 4.0, 1.00, 0.44, I_DCLD),
        (-1.28, -1.35, 0.90, 4.2, 0.75, 0.46, I_DSC),
        (1.28, -1.35, 0.90, 4.2, 0.75, 0.46, I_DSC),
        (-1.55, -1.15, -0.52, 3.6, 0.30, 0.44, I_DCLD),
        (1.55, -1.15, -0.52, 3.6, 0.30, 0.44, I_DCLD),
        (0.00, -1.25, 1.92, 3.8, 0.95, 0.42, I_DCLD),
        (-0.48, -1.38, 1.48, 3.4, 0.75, 0.42, I_DSC),
        (0.48, -1.38, 1.48, 3.4, 0.75, 0.42, I_DSC),
        (0.00, -1.68, 1.25, 3.0, 0.65, 0.44, I_DCLD),
    ]
    for rx0, fy0, uz0, mlen, lift, bw, m_i in mane_specs:
        sgn = 1.0 if rx0 >= 0 else -1.0
        pts_m = catmull_rom([
            HP(rx0, fy0, uz0),
            HP(rx0 * 1.10, fy0 - mlen * 0.36, uz0 + lift * 0.25),
            HP(rx0 * 1.04, fy0 - mlen * 0.72, uz0 + lift * 0.68),
            HP(rx0 * 0.88, fy0 - mlen, uz0 + lift * 1.08),
        ], 2)
        ws = interp_list([bw, bw * 0.84, bw * 0.46, 0.02], len(pts_m))
        ths = interp_list([0.16, 0.13, 0.08, 0.015], len(pts_m))
        add_sculpted_blade(bm_det, pts_m, ws, ths, right_h * sgn, m_i, smooth=True)

    # 4. ICONIC SCULPTED CHIN BEARD BLADES (9 slender curved stone spikes emerging cleanly from under-chin!)
    beard_specs = [
        (0.00, 4.38, 1.45, 0.42, 0.22),
        (-0.56, 3.96, 1.75, 0.56, 0.24),
        (0.56, 3.96, 1.75, 0.56, 0.24),
        (-0.84, 3.20, 2.15, 0.78, 0.26),
        (0.84, 3.20, 2.15, 0.78, 0.26),
        (-0.96, 2.36, 2.32, 0.92, 0.28),
        (0.96, 2.36, 2.32, 0.92, 0.28),
        (-0.98, 1.52, 1.98, 0.94, 0.24),
        (0.98, 1.52, 1.98, 0.94, 0.24),
    ]
    for rx, fy, drop, sweep, bw in beard_specs:
        sgn = 1.0 if rx >= 0 else -1.0
        b_pts = catmull_rom([
            HP(rx, fy, -1.56),
            HP(rx * 1.01, fy - sweep * 0.28, -1.56 - drop * 0.42),
            HP(rx * 0.96, fy - sweep * 0.72, -1.56 - drop * 0.78),
            HP(rx * 0.88, fy - sweep, -1.56 - drop),
        ], 2)
        ws = interp_list([bw, bw * 0.72, bw * 0.36, 0.02], len(b_pts))
        ths = interp_list([0.11, 0.085, 0.05, 0.015], len(b_pts))
        nh = right_h * sgn if abs(rx) > 0.1 else fwd
        add_sculpted_blade(bm_det, b_pts, ws, ths, nh, I_DCLD, smooth=True)

    # 5. BOLD CLOSE-SET INTERLOCKING TEETH + 4 CURVED SABRE FANGS EMBEDDED FLUSH INTO UPPER & LOWER JAWS!
    def sample_jaw_curve(pts_list, rx_list, ry_list, fy_target: float):
        for idx in range(len(pts_list) - 1):
            y0, y1 = pts_list[idx][0], pts_list[idx + 1][0]
            if (y0 <= fy_target <= y1) or (y1 <= fy_target <= y0):
                u = (fy_target - y0) / (y1 - y0) if abs(y1 - y0) > 1e-6 else 0.0
                return (
                    pts_list[idx][1] + u * (pts_list[idx + 1][1] - pts_list[idx][1]),
                    rx_list[idx] + u * (rx_list[idx + 1] - rx_list[idx]),
                    ry_list[idx] + u * (ry_list[idx + 1] - ry_list[idx]),
                )
        return pts_list[-1][1], rx_list[-1], ry_list[-1]

    sk_fy_z = [(-1.65, 0.55), (-0.30, 1.00), (1.10, 1.18), (2.35, 0.98), (3.65, 1.04), (4.55, 1.22), (4.95, 1.40)]
    jw_fy_z = [(-1.00, -0.95), (0.78, -1.42), (2.60, -1.45), (4.18, -1.30), (4.78, -1.02)]
    jw_rx = [1.74, 1.56, 1.38, 1.14, 0.65]
    jw_ry = [0.62, 0.56, 0.54, 0.48, 0.34]

    def upper_gum_at(fy_q: float):
        zc, rx, ry = sample_jaw_curve(sk_fy_z, skull_rx, skull_ry, fy_q)
        return (zc - 0.42 * ry + 0.36), rx * 0.70

    def lower_gum_at(fy_q: float):
        zc, rx, ry = sample_jaw_curve(jw_fy_z, jw_rx, jw_ry, fy_q)
        return (zc + 0.36 * ry - 0.32), rx * 0.70

    for s in (-1.0, 1.0):
        zu_f, rx_fu = upper_gum_at(4.02)
        fu = catmull_rom([HP(s * (rx_fu * 0.96), 4.02, zu_f), HP(s * (rx_fu * 0.98), 4.10, 0.14), HP(s * (rx_fu * 0.93), 4.00, -0.44)], 2)
        add_swept_tube_uv(bm_det, fu, interp_list([0.23, 0.15, 0.035], len(fu)), 9, I_FG)

        zl_f, rx_fl = lower_gum_at(3.82)
        fl = catmull_rom([HP(s * (rx_fl * 0.94), 3.82, zl_f), HP(s * (rx_fl * 0.95), 3.88, -0.72), HP(s * (rx_fl * 0.90), 3.78, -0.26)], 2)
        add_swept_tube_uv(bm_det, fl, interp_list([0.20, 0.13, 0.035], len(fl)), 9, I_FG)

        for k_t in range(5):
            fy_u = 3.42 - k_t * 0.44
            zu, lat_u = upper_gum_at(fy_u)
            add_rod(bm_det, HP(s * lat_u, fy_u, zu), HP(s * (lat_u - 0.03), fy_u, 0.18), 0.150, 0.062, 7, I_FG, smooth=True)

            fy_l = 3.24 - k_t * 0.43
            zl, lat_l = lower_gum_at(fy_l)
            add_rod(bm_det, HP(s * lat_l, fy_l, zl), HP(s * (lat_l - 0.03), fy_l, -0.76), 0.140, 0.058, 7, I_FG, smooth=True)

    zu_inc, rx_iu = upper_gum_at(4.28)
    zl_inc, rx_il = lower_gum_at(4.12)
    for frac in (-0.52, -0.17, 0.17, 0.52):
        add_rod(bm_det, HP(frac * rx_iu, 4.28, zu_inc), HP(frac * rx_iu, 4.34, 0.28), 0.135, 0.060, 6, I_FG, smooth=True)
        add_rod(bm_det, HP(frac * rx_il, 4.12, zl_inc), HP(frac * rx_il, 4.18, -0.70), 0.125, 0.055, 6, I_FG, smooth=True)

    # 6. ELBOW FLAME TUFT + UNIFIED SWEEPING DORSAL SPINE FINS + DRAMATIC VERTICAL 7-FLAME TAIL FAN OVER GAZEBO (`real_ref_02.jpg`!)
    elbow = Vector((-5.9, -3.7, 3.8))
    for dz_e, len_e, bw_e in ((0.18, 2.3, 0.36), (-0.25, 1.9, 0.30), (0.56, 1.7, 0.26)):
        ef_pts = catmull_rom([
            elbow + Vector((0.0, 0.0, dz_e)),
            elbow + Vector((-0.78, -0.45, dz_e + len_e * 0.45)),
            elbow + Vector((-1.52, -0.60, dz_e + len_e)),
        ], 2)
        add_sculpted_blade(bm_det, ef_pts, interp_list([bw_e, bw_e * 0.72, 0.02], len(ef_pts)), interp_list([0.12, 0.08, 0.015], len(ef_pts)), Vector((0.4, 0.9, 0.0)), I_DCLD)

    n_sb = len(smooth_body)
    for idx in range(4, n_sb - 4, 2):
        p = smooth_body[idx]
        tan = (smooth_body[idx + 1] - smooth_body[idx - 1]).normalized()
        side_d = tan.cross(Vector((0, 0, 1)))
        if side_d.length < 1e-4:
            side_d = Vector((0, 1, 0))
        side_d.normalize()
        up_d = side_d.cross(tan).normalized()
        base_f = p + up_d * (body_ry[idx] * 0.62)
        u_prog = idx / n_sb
        fh = 1.65 + 0.75 * math.sin(u_prog * math.pi)
        fin_pts = catmull_rom([
            base_f,
            base_f + up_d * (fh * 0.55) - tan * (fh * 0.28),
            base_f + up_d * fh - tan * (fh * 0.76),
        ], 2)
        add_sculpted_blade(
            bm_det, fin_pts,
            interp_list([0.52, 0.36, 0.02], len(fin_pts)),
            interp_list([0.15, 0.10, 0.015], len(fin_pts)),
            side_d, I_DCLD,
        )

    # TALL SCULPTURAL 7-FLAME TAIL CROWN arching directly over the little domed East gazebo (`real_ref_02.jpg` & `bvh_04.jpg`!)
    for k_t in range(7):
        u_t = k_t / 6.0
        base_t = Vector((8.6 + u_t * 3.6, 0.4 - u_t * 2.4, 4.4 + u_t * 2.5))
        fh = 2.4 + 2.1 * math.sin(u_t * math.pi)
        t_pts = catmull_rom([
            base_t,
            base_t + Vector((0.25 + u_t * 0.35, -0.10, fh * 0.55)),
            base_t + Vector((0.85 + u_t * 0.65, -0.25, fh)),
        ], 2)
        add_sculpted_blade(
            bm_det, t_pts,
            interp_list([0.52, 0.38, 0.02], len(t_pts)),
            interp_list([0.16, 0.10, 0.015], len(t_pts)),
            Vector((0.2, 1.0, 0.0)), I_DCLD,
        )

    finish_obj("Dragon_SculptedDetails", bm_det, mats, dragon_grp, subsurf=0)

    # ------------------------------------------------------------------
    # 7. DRAGON_MOSSVINES: ONLY ground-level island shrubs & delicate hanging bridge vines (ZERO floating moss blobs on dragon!)
    # ------------------------------------------------------------------
    bm = bmesh.new()
    for mx, my, mz, sc in (
        (-5.2, -5.8, 1.72, 0.95), (4.6, -5.8, 1.72, 0.90), (5.8, 2.8, 1.72, 1.05),
    ):
        add_sphere(bm, (mx, my, mz), 0.55 * sc, I_MOS, scale=(1.35, 1.15, 0.55), segs=9, rings=6)
    for va, vlen in (
        (Vector((-1.55, -13.0, 1.65)), 1.5),
        (Vector((1.55, -16.5, 1.65)), 1.3),
        (Vector((-3.4, -4.6, 4.78)), 1.8),
        (Vector((3.2, -4.8, 4.78)), 1.7),
    ):
        add_swept_tube_uv(bm, [va, va + Vector((0.16, -0.14, -vlen * 0.45)), va + Vector((-0.12, -0.18, -vlen))], [0.11, 0.07, 0.02], 6, I_MOS, smooth=True)
    finish_obj("Dragon_MossVines", bm, mats, root)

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
    print(f"OK built V4 photo-faithful {OUT_GLB.name} ({OUT_GLB.stat().st_size} bytes)")


if __name__ == "__main__":
    build_all()

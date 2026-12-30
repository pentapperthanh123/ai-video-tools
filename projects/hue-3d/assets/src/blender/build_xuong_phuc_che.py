"""Master-Grade Hero Asset 2 for EP13:
Xưởng phục chế Bảo tàng Cổ vật Cung đình Huế (s6):
Bàn gỗ lim thợ phục chế, đầu rồng chạm trổ tinh xảo + 14 mảnh vỡ gỗ hữu cơ sơn son thếp vàng,
hũ sơn ta (sơn sống), bát bột gỗ trộn sơn, tập quỳ vàng thật 24K + lá vàng bay xuống thếp (`Work_GoldLeafSheet`),
bộ đục chạm, bảng bản vẽ phục chế & đèn bàn đồng cổ ấm -> assets/public/models/xuong_phuc_che_ngai.glb
"""

from __future__ import annotations

import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else r"d:\ai-video-tools\projects\hue-3d\assets\src\blender"
PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", ".."))
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "xuong_phuc_che_ngai.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "xuong_phuc_che_ngai.glb")
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)


def reset_scene():
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.armatures, bpy.data.images, bpy.data.actions):
        for item in list(col):
            try:
                col.remove(item)
            except Exception:
                pass
    return scene.collection


def make_mat(name: str, hex_col: str, roughness=0.72, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    h = hex_col.lstrip("#")
    rgb = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in rgb) + (1.0,)
    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    mat.diffuse_color = lin
    return mat


def mat_idx(mesh, mat) -> int:
    if mat.name not in mesh.materials:
        mesh.materials.append(mat)
    return list(mesh.materials).index(mat)


def tag_faces(bm, verts, m_idx, smooth=False):
    vs = set(verts)
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_idx
            f.smooth = smooth


def add_box(bm, center, size, m_idx, rot=None, bevel=0.0):
    c, s = Vector(center), Vector(size)
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(c) @ rmat @ Matrix.Diagonal((s.x, s.y, s.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    verts = res["verts"]
    if bevel > 0.0:
        edges = list({e for v in verts for e in v.link_edges})
        bv = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)
        verts = list(set(verts) | set(bv.get("verts", [])))
    tag_faces(bm, verts, m_idx, smooth=False)


def add_box_bounds(bm, x0, x1, y0, y1, z0, z1, m_idx, bevel=0.0):
    add_box(bm, ((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5), (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)), m_idx, bevel=bevel)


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


def add_sphere(bm, center, r, m_idx, scale=(1.0, 1.0, 1.0), segs=14, rings=10, smooth=True):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth)


def add_swept_tube(bm, pts, radii, segs, m_idx, smooth=True, cap=True):
    pts = [Vector(p) for p in pts]
    n = len(pts)
    if n < 2:
        return
    rings = []
    prev_up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        tan = (pts[1] - pts[0]).normalized() if i == 0 else ((pts[-1] - pts[-2]).normalized() if i == n - 1 else (pts[i + 1] - pts[i - 1]).normalized())
        if abs(tan.dot(prev_up)) > 0.94:
            prev_up = Vector((1, 0, 0)) if abs(tan.x) < 0.8 else Vector((0, 1, 0))
        side = tan.cross(prev_up).normalized()
        up = side.cross(tan).normalized()
        prev_up = up
        r = radii[i] if isinstance(radii, (list, tuple)) else radii
        rx, ry = (r[0], r[1]) if isinstance(r, (list, tuple)) else (r, r)
        ring = [bm.verts.new(p + side * (math.cos(k * math.tau / segs) * rx) + up * (math.sin(k * math.tau / segs) * ry)) for k in range(segs)]
        rings.append(ring)
    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(segs):
            k2 = (k + 1) % segs
            try:
                f = bm.faces.new((r0[k], r0[k2], r1[k2], r1[k]))
                f.material_index = m_idx
                f.smooth = smooth
            except ValueError:
                pass
    if cap:
        for end_ring, rev in ((rings[0], True), (rings[-1], False)):
            verts = list(reversed(end_ring)) if rev else end_ring
            try:
                f = bm.faces.new(verts)
                f.material_index = m_idx
                f.smooth = False
            except ValueError:
                pass


def add_sculpted_dragon_head(bm, base_pos, fwd_dir, up_dir, scale, ig, igb, igd, ir, ip):
    fwd = Vector(fwd_dir).normalized()
    up = Vector(up_dir).normalized()
    right = fwd.cross(up).normalized()
    up = right.cross(fwd).normalized()
    base = Vector(base_pos)

    def P(rx, fy, uz):
        return base + right * (rx * scale) + fwd * (fy * scale) + up * (uz * scale)

    snout_pts = [P(0, -0.06, 0.04), P(0, 0.10, 0.07), P(0, 0.28, 0.05), P(0, 0.44, 0.09), P(0, 0.52, 0.17), P(0, 0.55, 0.21)]
    snout_r = [(0.16 * scale, 0.13 * scale), (0.15 * scale, 0.12 * scale), (0.115 * scale, 0.085 * scale), (0.092 * scale, 0.070 * scale), (0.056 * scale, 0.048 * scale), (0.022 * scale, 0.020 * scale)]
    add_swept_tube(bm, snout_pts, snout_r, 12, ig)
    add_sphere(bm, P(0, 0.50, 0.16), 0.052 * scale, igb, scale=(1.1, 0.9, 0.95), segs=10, rings=7)
    for s in (-1.0, 1.0):
        add_sphere(bm, P(s * 0.09, 0.40, 0.09), 0.042 * scale, igb, segs=10, rings=7)
        add_swept_tube(bm, [P(s * 0.09, 0.38, 0.05), P(s * 0.19, 0.26, 0.01), P(s * 0.23, 0.08, -0.02), P(s * 0.19, -0.08, 0.04)], [0.022 * scale, 0.018 * scale, 0.013 * scale, 0.007 * scale], 8, igb)
        add_swept_tube(bm, [P(s * 0.05, 0.24, 0.15), P(s * 0.14, 0.16, 0.17), P(s * 0.17, 0.05, 0.14)], [0.028 * scale, 0.032 * scale, 0.024 * scale], 8, igd)
        add_sphere(bm, P(s * 0.125, 0.16, 0.115), 0.032 * scale, ip, segs=10, rings=7)
        add_swept_tube(bm, [P(s * 0.09, 0.04, 0.16), P(s * 0.15, -0.10, 0.27), P(s * 0.19, -0.24, 0.36), P(s * 0.15, -0.34, 0.44)], [0.032 * scale, 0.024 * scale, 0.016 * scale, 0.008 * scale], 8, igd)
    for dy, dz, rm in ((-0.04, 0.18, 0.055), (-0.15, 0.15, 0.050)):
        for s in (-1.0, 0.0, 1.0):
            add_swept_tube(bm, [P(s * 0.11, dy, dz), P(s * 0.15, dy - 0.11, dz + 0.07), P(s * 0.13, dy - 0.20, dz + 0.12)], [rm * scale, rm * 0.72 * scale, rm * 0.25 * scale], 7, igb if s == 0 else ig)
    jaw_pts = [P(0, 0.02, -0.07), P(0, 0.22, -0.12), P(0, 0.39, -0.10), P(0, 0.45, -0.04)]
    add_swept_tube(bm, jaw_pts, [(0.11 * scale, 0.06 * scale), (0.095 * scale, 0.055 * scale), (0.08 * scale, 0.048 * scale), (0.055 * scale, 0.038 * scale)], 10, igd)
    add_sphere(bm, P(0, 0.22, -0.02), 0.085 * scale, ir, scale=(0.9, 1.2, 0.55), segs=10, rings=7)
    add_sphere(bm, P(0, 0.34, -0.01), 0.068 * scale, ip, segs=12, rings=8)


def add_organic_shard(bm, seed: int, size, ig: int, igb: int, ir: int, iw: int):
    rng = random.Random(seed * 73 + 29)
    sx, sy, sz = size
    mat = Matrix.Diagonal((sx, sy, sz, 1.0))
    res = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.58, matrix=mat)
    verts = res["verts"]
    for v in verts:
        if v.co.z > 0.15 * sz:
            v.co.z *= 0.84
        v.co.x += rng.uniform(-0.18, 0.18) * sx
        v.co.y += rng.uniform(-0.20, 0.20) * sy
        v.co.z += rng.uniform(-0.16, 0.16) * sz
    vs = set(verts)
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.smooth = False
            n = f.normal
            if n.z > 0.25:
                f.material_index = igb if seed % 2 == 0 else ig
            elif n.z < -0.20:
                f.material_index = iw
            else:
                f.material_index = ir if (f.calc_center_median().y > 0) else ig


def finish_obj(col, name, bm, mesh, loc=(0.0, 0.0, 0.0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    col.objects.link(obj)
    return obj


def build():
    col = reset_scene()

    mats = {
        "bench_wood": make_mat("WK_BenchWood", "#75482b", roughness=0.72),
        "bench_dark": make_mat("WK_BenchDark", "#472918", roughness=0.78),
        "felt_mat": make_mat("WK_FeltMat", "#1f3c42", roughness=0.90),
        "felt_trim": make_mat("WK_FeltTrim", "#c99b3b", roughness=0.60),
        "cradle_red": make_mat("WK_CradleRed", "#8c241e", roughness=0.82),
        "gold": make_mat("WK_Gold", "#edb938", roughness=0.30, metallic=0.28),
        "gold_bright": make_mat("WK_GoldBright", "#ffe066", roughness=0.20, metallic=0.36),
        "gold_dark": make_mat("WK_GoldDark", "#b87e1c", roughness=0.42, metallic=0.24),
        "lacquer_red": make_mat("WK_LacquerRed", "#a8241c", roughness=0.45),
        "raw_wood": make_mat("WK_RawWood", "#c99660", roughness=0.85),
        "lacquer_black": make_mat("WK_LacquerBlack", "#221918", roughness=0.22),
        "ceramic": make_mat("WK_Ceramic", "#593828", roughness=0.52),
        "paste": make_mat("WK_Paste", "#ad6e3b", roughness=0.65),
        "paper_dark": make_mat("WK_PaperDark", "#362824", roughness=0.85),
        "paper_cream": make_mat("WK_PaperCream", "#f2e4c4", roughness=0.85),
        "brass": make_mat("WK_Brass", "#d9a944", roughness=0.28, metallic=0.38),
        "steel": make_mat("WK_Steel", "#b0b8c2", roughness=0.30, metallic=0.42),
        "lamp_glow": make_mat("WK_LampGlow", "#ffe8a6", roughness=0.14),
        "wall_hue": make_mat("WK_WallHue", "#dec694", roughness=0.86),
        "floor_wood": make_mat("WK_FloorWood", "#75523a", roughness=0.82),
        "bamboo": make_mat("WK_Bamboo", "#d4a662", roughness=0.72),
    }

    TOP_Z = 1.40

    # 1. Workshop_Room — Xưởng phục chế Bảo tàng Cổ vật Cung đình Huế
    bm = bmesh.new()
    me = bpy.data.meshes.new("Workshop_Room_Mesh")
    ifl = mat_idx(me, mats["floor_wood"])
    iwl = mat_idx(me, mats["wall_hue"])
    ibd = mat_idx(me, mats["bench_dark"])
    ipc = mat_idx(me, mats["paper_cream"])
    icr = mat_idx(me, mats["ceramic"])
    ig = mat_idx(me, mats["gold"])
    ir = mat_idx(me, mats["lacquer_red"])

    add_box_bounds(bm, -16.0, 16.0, -14.0, 8.0, -0.2, 0.0, ifl)
    add_box_bounds(bm, -16.0, 16.0, 4.4, 4.8, 0.0, 9.0, iwl)
    add_box_bounds(bm, -16.0, 16.0, 4.25, 4.45, 0.0, 1.38, ibd)
    add_box_bounds(bm, -16.0, 16.0, 4.22, 4.45, 1.38, 1.48, ig)
    for sx in (-1.0, 1.0):
        add_box_bounds(bm, sx * 12.0 - 0.2, sx * 12.0 + 0.2, -14.0, 5.0, 0.0, 9.0, iwl)

    # Framed conservation blueprint chart on wall behind workbench
    add_box_bounds(bm, -2.15, 0.85, 4.26, 4.40, 2.25, 4.25, ibd, bevel=0.015)
    add_box_bounds(bm, -2.00, 0.70, 4.20, 4.28, 2.40, 4.10, ipc)
    add_box_bounds(bm, -1.65, 0.35, 4.16, 4.21, 3.22, 3.38, ig)
    add_box_bounds(bm, -1.35, 0.05, 4.16, 4.21, 2.86, 2.98, ir)
    add_box_bounds(bm, -1.65, -0.25, 4.16, 4.21, 2.60, 2.70, ibd)
    # Wall timber shelf holding antique lacquer bottles & pigment jars
    add_box_bounds(bm, 1.35, 4.35, 3.72, 4.40, 2.52, 2.66, ibd, bevel=0.015)
    for jx, jh, jm in ((1.75, 0.44, icr), (2.30, 0.52, ir), (2.88, 0.40, icr), (3.45, 0.48, ig)):
        add_rod(bm, (jx, 4.04, 2.66), (jx, 4.04, 2.66 + jh), 0.16, 0.12, 14, jm)

    finish_obj(col, "Workshop_Room", bm, me)

    # 2. Bench_Main — Bàn thợ gỗ lim + tấm nỉ xanh đậm viền chỉ vàng + đèn bàn cổ đồng
    bm = bmesh.new()
    me = bpy.data.meshes.new("Bench_Main_Mesh")
    ibw = mat_idx(me, mats["bench_wood"])
    ibd = mat_idx(me, mats["bench_dark"])
    ift = mat_idx(me, mats["felt_mat"])
    iftr = mat_idx(me, mats["felt_trim"])
    icr = mat_idx(me, mats["cradle_red"])
    ibr = mat_idx(me, mats["brass"])
    ilg = mat_idx(me, mats["lamp_glow"])

    add_box_bounds(bm, -2.85, 2.85, -1.30, 1.30, TOP_Z - 0.14, TOP_Z, ibw, bevel=0.018)
    add_box_bounds(bm, -2.65, 2.65, -1.12, 1.12, TOP_Z - 0.34, TOP_Z - 0.14, ibd)
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            add_box(bm, (sx * 2.52, sy * 1.02, (TOP_Z - 0.14) * 0.5), (0.20, 0.20, TOP_Z - 0.14), ibd)
        add_box(bm, (sx * 2.52, 0.0, 0.35), (0.14, 2.04, 0.14), ibd)
    add_box(bm, (0.0, 0.0, 0.35), (5.04, 0.16, 0.14), ibd)

    # Deep teal conservation felt mat with thin gold border trim
    add_box_bounds(bm, -1.78, 0.75, -0.98, 0.98, TOP_Z, TOP_Z + 0.022, iftr)
    add_box_bounds(bm, -1.74, 0.71, -0.94, 0.94, TOP_Z + 0.005, TOP_Z + 0.028, ift)
    for cx_c in (-1.05, 0.02):
        add_box(bm, (cx_c, 0.0, TOP_Z + 0.088), (0.22, 0.46, 0.12), icr, bevel=0.015)

    # Articulated brass museum lamp arching warmly over the restoration work
    lx, ly = -2.30, 0.90
    add_rod(bm, (lx, ly, TOP_Z), (lx, ly, TOP_Z + 0.12), 0.20, 0.18, 14, ibr)
    add_rod(bm, (lx, ly, TOP_Z + 0.12), (lx + 0.38, ly - 0.18, TOP_Z + 1.56), 0.045, 0.042, 10, ibr)
    add_sphere(bm, (lx + 0.38, ly - 0.18, TOP_Z + 1.56), 0.075, ibr, segs=10, rings=7)
    add_rod(bm, (lx + 0.38, ly - 0.18, TOP_Z + 1.56), (-0.42, 0.16, TOP_Z + 2.26), 0.040, 0.036, 10, ibr)
    add_rod(bm, (-0.42, 0.16, TOP_Z + 2.29), (-0.39, 0.12, TOP_Z + 1.90), 0.12, 0.38, 16, ibr)
    add_sphere(bm, (-0.39, 0.12, TOP_Z + 1.92), 0.16, ilg, segs=12, rings=8)

    finish_obj(col, "Bench_Main", bm, me)

    # 3. Work_ArmBase — Lõi tay ngai trái gãy trên gối nỉ (có chốt gỗ đồng chất)
    bm = bmesh.new()
    me = bpy.data.meshes.new("Work_ArmBase_Mesh")
    ig = mat_idx(me, mats["gold"])
    igd = mat_idx(me, mats["gold_dark"])
    ir = mat_idx(me, mats["lacquer_red"])
    iw = mat_idx(me, mats["raw_wood"])

    az = TOP_Z + 0.24
    add_swept_tube(bm, [(0.48, 0.0, az + 0.04), (0.04, 0.0, az + 0.01)], [0.12, 0.108], 12, ig)
    add_swept_tube(bm, [(0.06, 0.0, az), (-0.84, 0.0, az + 0.02)], [0.080, 0.075], 10, iw)
    add_box(bm, (-0.36, 0.0, az - 0.10), (0.86, 0.07, 0.14), ir)
    for bx in (-0.70, -0.32, 0.06):
        add_rod(bm, (bx, 0.0, az - 0.16), (bx, 0.0, az + 0.02), 0.052, 0.048, 10, igd)
    # Small timber dowels ("gỗ cùng chất") protruding along fracture joint!
    for dx in (-0.64, -0.36, -0.10):
        add_rod(bm, (dx, 0.0, az + 0.02), (dx, 0.0, az + 0.12), 0.022, 0.020, 8, iw)

    finish_obj(col, "Work_ArmBase", bm, me)

    # 4. Work_Shard_01 .. Work_Shard_14 — Đầu rồng chạm tinh xảo + 13 mảnh vỡ hữu cơ
    work_shards = [
        (1, (-1.04, 0.0, az + 0.05), (0.34, 0.26, 0.26), True),
        (2, (-0.76, -0.05, az + 0.08), (0.24, 0.16, 0.16), False),
        (3, (-0.50, 0.04, az + 0.09), (0.25, 0.17, 0.15), False),
        (4, (-0.22, -0.04, az + 0.08), (0.26, 0.16, 0.15), False),
        (5, (0.04, 0.04, az + 0.08), (0.22, 0.16, 0.14), False),
        (6, (-0.78, 0.06, az - 0.05), (0.22, 0.14, 0.14), False),
        (7, (-0.52, -0.06, az - 0.06), (0.23, 0.14, 0.14), False),
        (8, (-0.24, 0.05, az - 0.05), (0.22, 0.14, 0.14), False),
        (9, (0.02, -0.05, az - 0.05), (0.20, 0.14, 0.13), False),
        (10, (-0.64, -0.08, az - 0.12), (0.20, 0.12, 0.11), False),
        (11, (-0.36, 0.08, az - 0.12), (0.21, 0.12, 0.11), False),
        (12, (-0.10, -0.07, az - 0.12), (0.19, 0.12, 0.11), False),
        (13, (-0.88, 0.02, az + 0.14), (0.18, 0.12, 0.11), False),
        (14, (-0.38, -0.02, az + 0.13), (0.17, 0.11, 0.10), False),
    ]
    for num, pos, sz, is_head in work_shards:
        bm = bmesh.new()
        name = f"Work_Shard_{num:02d}"
        me = bpy.data.meshes.new(f"{name}_Mesh")
        ig = mat_idx(me, mats["gold"])
        igb = mat_idx(me, mats["gold_bright"])
        igd = mat_idx(me, mats["gold_dark"])
        ir = mat_idx(me, mats["lacquer_red"])
        iw = mat_idx(me, mats["raw_wood"])
        ip = mat_idx(me, mats["lamp_glow"])

        if is_head:
            add_sculpted_dragon_head(bm, (0.08, 0.0, 0.0), fwd_dir=(-1, 0, 0.08), up_dir=(0, 0, 1), scale=0.88, ig=ig, igb=igb, igd=igd, ir=ir, ip=ip)
            add_box(bm, (0.20, 0.0, -0.02), (0.12, 0.15, 0.15), iw)
        else:
            add_organic_shard(bm, num, sz, ig, igb, ir, iw)

        finish_obj(col, name, bm, me, loc=pos)

    # 5. Work_GoldLeafSheet — Lá vàng thật 24K hạ nhẹ xuống thếp lên mối nối tay ngai!
    bm = bmesh.new()
    me = bpy.data.meshes.new("Work_GoldLeafSheet_Mesh")
    igb = mat_idx(me, mats["gold_bright"])
    add_box(bm, (0.0, 0.0, 0.0), (0.34, 0.34, 0.008), igb)
    finish_obj(col, "Work_GoldLeafSheet", bm, me, loc=(-0.45, 0.0, az + 0.18))

    # 6. Tool_LacquerPot — Hũ sơn ta + bát bột gỗ trộn sơn sống + cọ tre
    bm = bmesh.new()
    me = bpy.data.meshes.new("Tool_LacquerPot_Mesh")
    icr = mat_idx(me, mats["ceramic"])
    ilb = mat_idx(me, mats["lacquer_black"])
    ips = mat_idx(me, mats["paste"])
    ibm = mat_idx(me, mats["bamboo"])
    ibd = mat_idx(me, mats["bench_dark"])

    px, py = 1.12, -0.32
    add_rod(bm, (px, py, TOP_Z), (px, py, TOP_Z + 0.14), 0.21, 0.25, 16, icr)
    add_rod(bm, (px, py, TOP_Z + 0.14), (px, py, TOP_Z + 0.34), 0.25, 0.20, 16, icr)
    add_rod(bm, (px, py, TOP_Z + 0.32), (px, py, TOP_Z + 0.37), 0.22, 0.22, 16, icr)
    add_rod(bm, (px, py, TOP_Z + 0.33), (px, py, TOP_Z + 0.35), 0.18, 0.18, 16, ilb)
    add_rod(bm, (px - 0.05, py + 0.04, TOP_Z + 0.28), (px + 0.36, py - 0.14, TOP_Z + 0.88), 0.024, 0.018, 8, ibm)
    add_box(bm, (px - 0.05, py + 0.04, TOP_Z + 0.28), (0.075, 0.03, 0.12), ilb, Euler((0.2, 0.5, -0.4)))

    bx, by = 1.16, 0.42
    add_rod(bm, (bx, by, TOP_Z), (bx, by, TOP_Z + 0.19), 0.17, 0.26, 16, ibd)
    add_rod(bm, (bx, by, TOP_Z + 0.15), (bx, by, TOP_Z + 0.18), 0.23, 0.23, 16, ips)
    add_sphere(bm, (bx, by, TOP_Z + 0.18), 0.19, ips, scale=(1.0, 1.0, 0.34), segs=12, rings=6)
    add_rod(bm, (bx - 0.04, by, TOP_Z + 0.19), (bx + 0.34, by + 0.16, TOP_Z + 0.42), 0.024, 0.016, 8, ibm)

    finish_obj(col, "Tool_LacquerPot", bm, me)

    # 7. Tool_GoldLeaf — Tập quỳ vàng thật 24K + nhíp tre + bộ đục gỗ
    bm = bmesh.new()
    me = bpy.data.meshes.new("Tool_GoldLeaf_Mesh")
    ipd = mat_idx(me, mats["paper_dark"])
    igb = mat_idx(me, mats["gold_bright"])
    ibm = mat_idx(me, mats["bamboo"])
    ibw = mat_idx(me, mats["bench_wood"])
    ist = mat_idx(me, mats["steel"])

    gx, gy = 1.72, -0.02
    add_box(bm, (gx, gy, TOP_Z + 0.02), (0.60, 0.58, 0.036), ipd, Euler((0, 0, -0.14)))
    add_box(bm, (gx - 0.02, gy, TOP_Z + 0.046), (0.44, 0.44, 0.010), igb, Euler((0, 0, -0.14)))
    add_box(bm, (gx + 0.24, gy + 0.04, TOP_Z + 0.13), (0.48, 0.54, 0.012), ipd, Euler((0, -0.48, -0.14)))
    add_box(bm, (gx - 0.04, gy + 0.58, TOP_Z + 0.016), (0.36, 0.36, 0.012), igb, Euler((0, 0, 0.22)))
    add_rod(bm, (gx - 0.24, gy - 0.45, TOP_Z + 0.02), (gx + 0.18, gy - 0.56, TOP_Z + 0.025), 0.015, 0.008, 6, ibm)
    add_rod(bm, (gx - 0.24, gy - 0.45, TOP_Z + 0.02), (gx + 0.18, gy - 0.48, TOP_Z + 0.025), 0.015, 0.008, 6, ibm)

    for idx, cy_t in enumerate((-0.52, -0.26, 0.0)):
        cx_t = -2.18
        add_rod(bm, (cx_t, cy_t, TOP_Z + 0.032), (cx_t + 0.32, cy_t + 0.04, TOP_Z + 0.032), 0.030, 0.024, 8, ibw)
        add_box(bm, (cx_t + 0.44, cy_t + 0.055, TOP_Z + 0.028), (0.24, 0.038 - idx * 0.006, 0.014), ist, Euler((0, 0, 0.12)))

    finish_obj(col, "Tool_GoldLeaf", bm, me)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_materials="EXPORT",
    )
    print(f"SAVED BLEND: {BLEND_OUT}")
    print(f"EXPORTED GLB: {GLB_OUT} ({os.path.getsize(GLB_OUT):,} bytes)")
    print(f"OBJECTS ({len(bpy.data.objects)}): {[o.name for o in bpy.data.objects]}")


if __name__ == "__main__":
    build()

"""Build watertight stylized Huế hero landmark: Đình Hương Nguyện (pre-1904 pavilion)
in Blender 5.3.1 and export a clean GLB ready for Three.js / Remotion (hue-3d).

Exact animation parity with dinh() in thienMuParts.ts (DINH = { H: 4.5, WHEEL_Y: 10.35, WHEEL_R: 1.15 }):
  - Blender +Z up, -Y forward -> glTF export_yup=True maps to Three.js +Y up, +Z forward.
  - Dinh_Base       : stone plinth + front steps (origin Z=0)
  - Dinh_Col_01..12 : 12 red lacquer columns with stone drum bases (each pivot at foot Z=0.8)
  - Dinh_Top        : empty pivot at (0, 0, 4.5) (column tops)
      - Dinh_Frame  : bare light-timber structure + curved hip beams/rafters strictly underneath roof tiles
      - Dinh_Roof   : 2-tier glazed golden curved tile roof + soffits + clerestory + golden finial post
      - Dinh_Wheel  : 8-spoke golden Dharma wheel with crimson lotus gems (pivot at (0, 0, 5.85) -> world 10.35)
"""

from __future__ import annotations

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))  # projects/hue-3d
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "dinh_huong_nguyen.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "dinh_huong_nguyen.glb")
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)


def srgb_to_linear(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), 1.0)


def reset_scene():
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for item in list(col):
            col.remove(item)
    return scene.collection


def make_mat(name, hex_col, roughness=0.75, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    lin = srgb_to_linear(hex_col)
    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    mat.diffuse_color = lin
    return mat


def mat_idx(mesh, mat):
    if mat.name not in mesh.materials:
        mesh.materials.append(mat)
    return list(mesh.materials).index(mat)


def add_box(bm, center, size, m_idx, rot=None):
    mat = (
        Matrix.Translation(center)
        @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4))
        @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    )
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_idx
            f.smooth = False


def add_beam(bm, p0, p1, w, h, m_idx):
    p0, p1 = Vector(p0), Vector(p1)
    vec = p1 - p0
    if vec.length < 1e-5:
        return
    mid = (p0 + p1) * 0.5
    q = vec.normalized().to_track_quat("Z", "X")
    mat = Matrix.Translation(mid) @ q.to_matrix().to_4x4() @ Matrix.Diagonal((w, h, vec.length, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_idx
            f.smooth = False


def add_rod(bm, p0, p1, r0, r1, segs, m_idx, smooth=True):
    p0, p1 = Vector(p0), Vector(p1)
    vec = p1 - p0
    if vec.length < 1e-5:
        return
    mid = (p0 + p1) * 0.5
    q = vec.normalized().to_track_quat("Z", "X")
    mat = Matrix.Translation(mid) @ q.to_matrix().to_4x4()
    res = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r0,
        radius2=r1,
        depth=vec.length,
        matrix=mat,
    )
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_idx
            f.smooth = smooth and len(f.verts) == 4


def add_lathe(bm, profile, segs, m_idx, offset=Vector((0, 0, 0)), rot_z=0.0, smooth=True, cap_bottom=True, cap_top=True):
    rm = Euler((0, 0, rot_z)).to_matrix()
    rings = []
    for r, z in profile:
        ring = [
            bm.verts.new(rm @ Vector((math.cos(2 * math.pi * s / segs) * r, math.sin(2 * math.pi * s / segs) * r, z)) + offset)
            for s in range(segs)
        ]
        rings.append(ring)
    for i in range(len(rings) - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            f = bm.faces.new((rings[i][s], rings[i][sn], rings[i + 1][sn], rings[i + 1][s]))
            f.material_index = m_idx
            f.smooth = smooth
    if cap_bottom and profile[0][0] > 1e-4:
        f = bm.faces.new(list(reversed(rings[0])))
        f.material_index = m_idx
        f.smooth = False
    if cap_top and profile[-1][0] > 1e-4:
        f = bm.faces.new(rings[-1])
        f.material_index = m_idx
        f.smooth = False


def add_torus(bm, major_r, minor_r, maj_segs, min_segs, m_idx, xform=Matrix.Identity(4)):
    rings = []
    for i in range(maj_segs):
        theta = 2.0 * math.pi * i / maj_segs
        ct, st = math.cos(theta), math.sin(theta)
        ring = []
        for j in range(min_segs):
            phi = 2.0 * math.pi * j / min_segs
            cp, sp = math.cos(phi), math.sin(phi)
            rr = major_r + minor_r * cp
            p = xform @ Vector((rr * ct, minor_r * sp, rr * st))
            ring.append(bm.verts.new(p))
        rings.append(ring)
    for i in range(maj_segs):
        inxt = (i + 1) % maj_segs
        for j in range(min_segs):
            jnxt = (j + 1) % min_segs
            f = bm.faces.new((rings[i][j], rings[inxt][j], rings[inxt][jnxt], rings[i][jnxt]))
            f.material_index = m_idx
            f.smooth = True


def add_square_roof(bm, ap_eave, ap_top, h, z0, m_tile, m_soffit, m_ridge, m_gold):
    """Concave imperial 4-sided Huế roof with upturned hip corners, closed lacquer soffit & raised hip ribs."""
    rot_z = math.pi / 4.0
    SQ = math.sqrt(2.0)
    r_eave = ap_eave * SQ
    r_top = ap_top * SQ
    steps = [0.0, 0.16, 0.36, 0.60, 0.82, 1.0]
    prof = [(r_eave + (r_top - r_eave) * (u ** 0.80), z0 + h * (u ** 1.45)) for u in steps]
    # Add upturned rim skirt so eave reads thick and solid from below
    prof_full = [(r_eave * 0.99, z0 - 0.12), (r_eave * 1.015, z0 - 0.03)] + prof
    add_lathe(bm, prof_full, 4, m_tile, rot_z=rot_z, smooth=False, cap_bottom=False, cap_top=True)
    # Closed crimson lacquer soffit plate strictly underneath eaves
    add_lathe(bm, [(r_top * 0.55, z0 - 0.14), (r_eave * 0.985, z0 - 0.14), (r_eave * 0.995, z0 - 0.09)], 4, m_soffit, rot_z=rot_z, smooth=False, cap_bottom=True, cap_top=False)
    # Stone/terracotta hip ribs proudly riding each corner ridge
    for k in range(4):
        a = rot_z + k * math.pi / 2.0
        for i in range(len(prof) - 1):
            r0, zz0 = prof[i]
            r1, zz1 = prof[i + 1]
            p0 = Vector((math.cos(a) * (r0 + 0.03), math.sin(a) * (r0 + 0.03), zz0 + 0.05))
            p1 = Vector((math.cos(a) * (r1 + 0.03), math.sin(a) * (r1 + 0.03), zz1 + 0.05))
            add_beam(bm, p0, p1, 0.16, 0.14, m_ridge)
        # Upturned corner tip accent
        re, ze = prof[0]
        p_tip = Vector((math.cos(a) * (re + 0.10), math.sin(a) * (re + 0.10), ze + 0.14))
        add_box(bm, p_tip, Vector((0.22, 0.22, 0.20)), m_gold, rot=Euler((0, 0, a)))


def finish_obj(col, name, bm, me, parent=None, loc=(0, 0, 0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.update()
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    col.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def build():
    col = reset_scene()
    mats = {
        "stone": make_mat("DHN_Stone", "#d4cbbd", 0.80),
        "stone_d": make_mat("DHN_StoneDark", "#b6ada0", 0.84),
        "lacquer": make_mat("DHN_Lacquer", "#a3352b", 0.62),
        "wood": make_mat("DHN_Wood", "#c07a3c", 0.72),
        "wood_l": make_mat("DHN_WoodLight", "#dd9a52", 0.70),
        "ochre": make_mat("DHN_Ochre", "#ecd9ae", 0.76),
        "tile": make_mat("DHN_RoofGold", "#dda82e", 0.60),
        "ridge": make_mat("DHN_Ridge", "#c9723f", 0.70),
        "dark": make_mat("DHN_Dark", "#2d1f22", 0.90),
        "gold": make_mat("DHN_Gold", "#f2be35", 0.34, metallic=0.76),
        "gem": make_mat("DHN_GemRed", "#c0353a", 0.45),
    }

    root = bpy.data.objects.new("DinhHuongNguyen", None)
    col.objects.link(root)

    # 1. Dinh_Base (grounded Z=0, front = -Y in Blender -> +Z in Three.js)
    bm = bmesh.new()
    me = bpy.data.meshes.new("Dinh_BaseMesh")
    ist, isd = mat_idx(me, mats["stone"]), mat_idx(me, mats["stone_d"])
    add_box(bm, Vector((0, 0, 0.36)), Vector((9.6, 9.6, 0.72)), ist)
    add_box(bm, Vector((0, 0, 0.76)), Vector((9.36, 9.36, 0.12)), isd)
    # Front stone step (-Y) with side cheek blocks
    add_box(bm, Vector((0, -5.12, 0.22)), Vector((3.5, 0.94, 0.44)), ist)
    add_box(bm, Vector((0, -5.56, 0.11)), Vector((3.6, 0.42, 0.22)), isd)
    for sx in (-1.92, 1.92):
        add_box(bm, Vector((sx, -5.20, 0.34)), Vector((0.34, 1.05, 0.68)), isd)
    finish_obj(col, "Dinh_Base", bm, me, parent=root)

    # 2. 12 red lacquer columns (exact parity with P in thienMuParts.ts; each pivot at foot Z=0.80)
    H_COL = 3.7
    Y0 = 0.80
    coords = []
    for x in (-3.6, -1.3, 1.3, 3.6):
        for y in (-3.6, -1.3, 1.3, 3.6):
            if abs(x) > 2.0 or abs(y) > 2.0:
                coords.append((x, y))

    for i, (cx, cy) in enumerate(coords, start=1):
        bm = bmesh.new()
        me = bpy.data.meshes.new(f"Dinh_Col_{i:02d}_Mesh")
        ilac = mat_idx(me, mats["lacquer"])
        ist = mat_idx(me, mats["stone"])
        igo = mat_idx(me, mats["gold"])
        # Carved stone drum plinth
        add_lathe(bm, [(0.42, 0.0), (0.39, 0.12), (0.33, 0.22)], 14, ist, smooth=True)
        # Tapered smooth red lacquer shaft
        add_rod(bm, (0, 0, 0.18), (0, 0, H_COL), 0.215, 0.195, 14, ilac, smooth=True)
        # Brass collar ring at column neck
        add_lathe(bm, [(0.23, H_COL - 0.18), (0.24, H_COL - 0.12), (0.21, H_COL - 0.06)], 14, igo, smooth=True)
        finish_obj(col, f"Dinh_Col_{i:02d}", bm, me, parent=root, loc=(cx, cy, Y0))

    # 3. Dinh_Top empty pivot at (0, 0, 4.5) = exact top of columns
    top = bpy.data.objects.new("Dinh_Top", None)
    top.location = (0, 0, Y0 + H_COL)
    top.parent = root
    col.objects.link(top)

    # 3a. Dinh_Frame (light timber bare frame — curved hip beams & rafters strictly underneath roof!)
    bm = bmesh.new()
    me = bpy.data.meshes.new("Dinh_FrameMesh")
    iw = mat_idx(me, mats["wood"])
    iw2 = mat_idx(me, mats["wood_l"])
    ilac = mat_idx(me, mats["lacquer"])

    for s in (-1, 1):
        # Main perimeter plates and inner tie beams
        add_box(bm, Vector((0, s * 3.6, 0.12)), Vector((8.0, 0.30, 0.30)), iw)
        add_box(bm, Vector((s * 3.6, 0, 0.12)), Vector((0.30, 8.0, 0.30)), iw)
        add_box(bm, Vector((0, s * 1.3, 0.12)), Vector((7.4, 0.24, 0.24)), iw2)
        add_box(bm, Vector((s * 1.3, 0, 0.12)), Vector((0.24, 7.4, 0.24)), iw2)
        # Upper clerestory frame beams
        add_box(bm, Vector((0, s * 1.3, 2.05)), Vector((3.0, 0.24, 0.24)), iw)
        add_box(bm, Vector((s * 1.3, 0, 2.05)), Vector((0.24, 3.0, 0.24)), iw)
        add_box(bm, Vector((0, s * 1.3, 2.90)), Vector((3.0, 0.22, 0.22)), iw)
        add_box(bm, Vector((s * 1.3, 0, 2.90)), Vector((0.22, 3.0, 0.22)), iw)
        for q in (-1, 1):
            # Curved 2-segment hip beams strictly beneath lower roof (apothem 4.65 -> 3.25 -> 1.52, Z 0.14 -> 0.44 -> 1.52)
            add_beam(bm, (s * 4.62, q * 4.62, 0.14), (s * 3.22, q * 3.22, 0.44), 0.18, 0.18, iw)
            add_beam(bm, (s * 3.22, q * 3.22, 0.44), (s * 1.52, q * 1.52, 1.52), 0.18, 0.18, iw)
            # Inner upper lacquer corner post + hip rafter under upper roof
            add_rod(bm, (s * 1.3, q * 1.3, 0.08), (s * 1.3, q * 1.3, 2.92), 0.16, 0.15, 10, ilac, smooth=True)
            add_beam(bm, (s * 1.85, q * 1.85, 2.86), (0.0, 0.0, 4.46), 0.16, 0.16, iw)
        # Curved 2-segment rafters on all 4 sides strictly underneath concave roof
        for k in range(-3, 4):
            x0, x1, x2 = k * 1.24, k * 0.79, k * 0.36
            add_beam(bm, (x0, s * 4.62, 0.14), (x1, s * 3.22, 0.48), 0.09, 0.11, iw2)
            add_beam(bm, (x1, s * 3.22, 0.48), (x2, s * 1.52, 1.52), 0.09, 0.11, iw2)
            add_beam(bm, (s * 4.62, x0, 0.14), (s * 3.22, x1, 0.48), 0.09, 0.11, iw2)
            add_beam(bm, (s * 3.22, x1, 0.48), (s * 1.52, x2, 1.52), 0.09, 0.11, iw2)
    finish_obj(col, "Dinh_Frame", bm, me, parent=top)

    # 3b. Dinh_Roof (2-tier curved golden tile roofs + closed soffits + clerestory + golden finial post)
    bm = bmesh.new()
    me = bpy.data.meshes.new("Dinh_RoofMesh")
    iti = mat_idx(me, mats["tile"])
    iso = mat_idx(me, mats["lacquer"])
    irg = mat_idx(me, mats["ridge"])
    igo = mat_idx(me, mats["gold"])
    ioc = mat_idx(me, mats["ochre"])
    idk = mat_idx(me, mats["dark"])
    # Lower concave golden roof (ap=5.25 -> 1.50, z=0.38..2.23)
    add_square_roof(bm, 5.25, 1.50, 1.85, 0.38, iti, iso, irg, igo)
    # Upper ochre clerestory box + subtle recessed dark window slots on all 4 sides
    add_box(bm, Vector((0, 0, 2.52)), Vector((2.74, 2.74, 0.94)), ioc)
    for k in range(4):
        ang = k * math.pi / 2.0
        rm = Euler((0, 0, ang)).to_matrix()
        add_box(bm, rm @ Vector((0, -1.39, 2.52)), Vector((1.24, 0.08, 0.48)), idk)
    # Upper concave golden roof (ap=2.62 -> 0.18, z=3.00..5.02)
    add_square_roof(bm, 2.62, 0.18, 2.02, 3.00, iti, iso, irg, igo)
    # Golden pedestal lotus base & finial post up to wheel center (z=5.85)
    add_lathe(bm, [(0.42, 4.94), (0.30, 5.12), (0.14, 5.28), (0.12, 5.82)], 14, igo, smooth=True)
    finish_obj(col, "Dinh_Roof", bm, me, parent=top)

    # 3c. Dinh_Wheel (pivot at (0, 0, 5.85) -> world Z = 10.35 = DINH.WHEEL_Y)
    WR = 1.15
    bm = bmesh.new()
    me = bpy.data.meshes.new("Dinh_WheelMesh")
    igo = mat_idx(me, mats["gold"])
    igm = mat_idx(me, mats["gem"])
    # Main rim lying in XZ plane (front faces -Y in Blender -> +Z in Three.js)
    add_torus(bm, WR, 0.15, 36, 12, igo)
    add_torus(bm, WR * 0.42, 0.055, 24, 10, igo)
    # Sculpted double hub boss
    add_rod(bm, (0, -0.18, 0), (0, 0.18, 0), 0.28, 0.28, 18, igo, smooth=True)
    add_rod(bm, (0, -0.24, 0), (0, 0.24, 0), 0.16, 0.16, 14, igm, smooth=True)
    # 8 tapered spokes + outer crimson lotus pearls
    for k in range(8):
        a = k * math.pi / 4.0
        ca, sa = math.cos(a), math.sin(a)
        add_rod(bm, (0, 0, 0), (ca * WR, 0, sa * WR), 0.075, 0.06, 8, igo, smooth=True)
        xf_gem = Matrix.Translation((ca * (WR + 0.18), 0, sa * (WR + 0.18)))
        res = bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=10, radius=0.14, matrix=xf_gem)
        vs = set(res["verts"])
        for f in bm.faces:
            if all(v in vs for v in f.verts):
                f.material_index = igm
                f.smooth = True
    finish_obj(col, "Dinh_Wheel", bm, me, parent=top, loc=(0, 0, 5.85))

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_materials="EXPORT",
    )
    print(f"Exported {GLB_OUT} ({os.path.getsize(GLB_OUT):,} bytes)")
    print(f"Objects: {[o.name for o in bpy.data.objects]}")


build()

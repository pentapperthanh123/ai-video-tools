"""Build rich stylized Huế scholar's desk props for EP09 (archive set) in Blender 5.3.1
and export a clean GLB ready for Three.js / Remotion (hue-3d).

Run inside Blender MCP (`execute_blender_code`) or CLI:
    blender --background --python build_scholar_props.py

Coordinate conventions:
  - Blender world: +Z up, -Y forward (front facing camera), +X right
  - Placed directly on the archive desk plane (Z = 0.0 -> Three.js Y = AR.DESK = 1.0)
  - glTF export (`export_yup=True`) maps to Three.js +Y up, +Z forward.
"""

from __future__ import annotations

import math
import os
import json
import struct
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", ".."))
BLEND_OUT = os.path.join(SCRIPT_DIR, "scholar_props.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "scholar_props.glb")
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)


def srgb_to_linear(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (lin(r), lin(g), lin(b), 1.0)


def reset_scene() -> bpy.types.Collection:
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for item in list(col):
            col.remove(item)
    return scene.collection


def make_mat(name: str, hex_col: str, roughness: float = 0.72, metallic: float = 0.0, emission: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    lin = srgb_to_linear(hex_col)
    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = lin
        bsdf.inputs["Emission Strength"].default_value = emission
    mat.diffuse_color = lin
    return mat


def mat_idx(mesh: bpy.types.Mesh, mat: bpy.types.Material) -> int:
    if mat.name not in mesh.materials:
        mesh.materials.append(mat)
    return list(mesh.materials).index(mat)


def add_lathe(bm: bmesh.types.BMesh, profile: list[tuple[float, float]], segs: int, m_idx: int, offset: Vector = Vector((0, 0, 0)), rot: Euler | None = None, cap_bottom: bool = True, cap_top: bool = True) -> None:
    rm = rot.to_matrix() if rot else Matrix.Identity(3)
    rings = []
    for r, z in profile:
        ring = []
        for s in range(segs):
            a = 2.0 * math.pi * s / segs
            p = rm @ Vector((math.cos(a) * r, math.sin(a) * r, z)) + offset
            ring.append(bm.verts.new(p))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            f = bm.faces.new((rings[i][s], rings[i][sn], rings[i + 1][sn], rings[i + 1][s]))
            f.material_index = m_idx
            f.smooth = True
    if cap_bottom and profile[0][0] > 1e-4:
        f = bm.faces.new(list(reversed(rings[0])))
        f.material_index = m_idx
        f.smooth = False
    if cap_top and profile[-1][0] > 1e-4:
        f = bm.faces.new(rings[-1])
        f.material_index = m_idx
        f.smooth = False


def add_box(bm: bmesh.types.BMesh, center: Vector, size: Vector, m_idx: int, rot: Euler | None = None, bevel: float = 0.0) -> None:
    mat = Matrix.Translation(center) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    verts = res["verts"]
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = m_idx
        f.smooth = bevel > 0
    if bevel > 0:
        edges = list({e for v in verts for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)


def add_tube(bm: bmesh.types.BMesh, pts: list[Vector], radii: list[float], segs: int, m_idx: int, cap: bool = True) -> None:
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        if i == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif i == len(pts) - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            tan = (pts[i + 1] - pts[i - 1]).normalized()
        if prev_n is None:
            up = Vector((0, 0, 1)) if abs(tan.dot(Vector((0, 0, 1)))) < 0.9 else Vector((1, 0, 0))
            n1 = tan.cross(up).normalized()
        else:
            n1 = prev_n - tan * prev_n.dot(tan)
            n1 = n1.normalized() if n1.length > 1e-5 else tan.cross(Vector((0, 1, 0))).normalized()
        n2 = tan.cross(n1).normalized()
        prev_n = n1
        r = radii[i]
        ring = [bm.verts.new(p + n1 * (math.cos(2 * math.pi * s / segs) * r) + n2 * (math.sin(2 * math.pi * s / segs) * r)) for s in range(segs)]
        rings.append(ring)
    for i in range(len(rings) - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            f = bm.faces.new((rings[i][s], rings[i][sn], rings[i + 1][sn], rings[i + 1][s]))
            f.material_index = m_idx
            f.smooth = True
    if cap:
        bm.faces.new(list(reversed(rings[0]))).material_index = m_idx
        bm.faces.new(rings[-1]).material_index = m_idx


def new_obj(name: str, col: bpy.types.Collection) -> tuple[bpy.types.Object, bpy.types.Mesh, bmesh.types.BMesh]:
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    return obj, mesh, bmesh.new()


def finish_obj(obj: bpy.types.Object, mesh: bpy.types.Mesh, bm: bmesh.types.BMesh) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return obj


def build_all() -> None:
    col = reset_scene()

    m_mahog = make_mat("SP_Mahogany", "#5e3322", roughness=0.58)
    m_wood = make_mat("SP_WoodWarm", "#8c5234", roughness=0.68)
    m_bamboo = make_mat("SP_Bamboo", "#c8a45c", roughness=0.70)
    m_brass = make_mat("SP_Brass", "#e0a938", roughness=0.32, metallic=0.65)
    m_bronze = make_mat("SP_Bronze", "#6e5238", roughness=0.45, metallic=0.55)
    m_porc = make_mat("SP_Porcelain", "#f2efe6", roughness=0.22)
    m_blue = make_mat("SP_HueBlue", "#2c5b8c", roughness=0.28)
    m_crimson = make_mat("SP_Crimson", "#a62c22", roughness=0.62)
    m_jade = make_mat("SP_Jade", "#4f8f72", roughness=0.35)
    m_paper = make_mat("SP_Paper", "#f4e3bd", roughness=0.88)
    m_shade = make_mat("SP_LampShade", "#fff0c4", roughness=0.85, emission=0.35)
    m_flame = make_mat("SP_Flame", "#ffd26a", roughness=0.2, emission=2.6)
    m_ink = make_mat("SP_Ink", "#1e1c24", roughness=0.30)

    # 1. Ornate Brass Oil Lamp (placed right side of book on desk)
    o_lamp, me, bm = new_obj("Scholar_Lamp", col)
    ib, ih, ifl, ic = mat_idx(me, m_brass), mat_idx(me, m_shade), mat_idx(me, m_flame), mat_idx(me, m_mahog)
    add_lathe(bm, [
        (0.56, 0.00), (0.58, 0.04), (0.48, 0.12), (0.36, 0.16),
        (0.24, 0.24), (0.14, 0.34), (0.10, 0.52), (0.15, 0.64),
        (0.11, 0.72), (0.16, 0.90), (0.36, 1.04), (0.42, 1.18),
        (0.32, 1.32), (0.24, 1.36), (0.28, 1.44),
    ], 24, ib)
    # Paper lantern shade with warm upper/lower wooden rings
    add_lathe(bm, [(0.36, 1.44), (0.44, 1.66), (0.38, 1.96), (0.26, 2.22)], 24, ih, cap_bottom=False, cap_top=False)
    add_lathe(bm, [(0.37, 1.42), (0.39, 1.46), (0.34, 1.46), (0.34, 1.42)], 24, ic)
    add_lathe(bm, [(0.27, 2.20), (0.29, 2.26), (0.23, 2.26), (0.23, 2.20)], 24, ic)
    # Glowing inner flame core
    add_lathe(bm, [(0.02, 1.56), (0.14, 1.68), (0.12, 1.84), (0.04, 2.02), (0.005, 2.08)], 14, ifl)
    # 3 subtle brass vertical struts around shade
    for k in range(3):
        a = k * 2.0 * math.pi / 3.0 + 0.35
        add_tube(bm, [
            Vector((math.cos(a) * 0.37, math.sin(a) * 0.37, 1.44)),
            Vector((math.cos(a) * 0.45, math.sin(a) * 0.45, 1.68)),
            Vector((math.cos(a) * 0.27, math.sin(a) * 0.27, 2.23)),
        ], [0.022, 0.022, 0.022], 8, ib)
    finish_obj(o_lamp, me, bm)
    o_lamp.location = Vector((2.65, 0.78, 0.0))
    o_lamp.scale = Vector((0.88, 0.88, 0.88))

    # 2. Bamboo Calligraphy Brush Pot + 3 Brushes
    o_pot, me, bm = new_obj("Scholar_BrushPot", col)
    ibam, iwd, iink, ij = mat_idx(me, m_bamboo), mat_idx(me, m_wood), mat_idx(me, m_ink), mat_idx(me, m_jade)
    add_lathe(bm, [
        (0.32, 0.00), (0.34, 0.06), (0.31, 0.14), (0.30, 0.48),
        (0.33, 0.54), (0.30, 0.60), (0.31, 0.92), (0.34, 0.98),
        (0.31, 1.04), (0.25, 1.04), (0.25, 0.16),
    ], 20, ibam)
    for bx, by, ang_x, ang_y, bh in ((-0.08, 0.04, 0.24, -0.18, 1.82), (0.10, -0.05, -0.22, 0.20, 1.68), (0.01, 0.09, 0.16, 0.25, 1.54)):
        rot = Euler((ang_x, ang_y, 0.0), "XYZ").to_matrix()
        p0 = Vector((bx, by, 0.22))
        p1 = p0 + rot @ Vector((0, 0, bh))
        p2 = p1 + rot @ Vector((0, 0, 0.22))
        add_tube(bm, [p0, p1], [0.036, 0.030], 10, iwd)
        add_tube(bm, [p1, p1 + rot @ Vector((0, 0, 0.05))], [0.040, 0.040], 10, ij)
        add_tube(bm, [p1 + rot @ Vector((0, 0, 0.05)), p2], [0.038, 0.006], 10, iink)
    finish_obj(o_pot, me, bm)
    o_pot.location = Vector((2.98, -0.78, 0.0))
    o_pot.scale = Vector((0.82, 0.82, 0.82))

    # 3. Huế Blue-and-White Porcelain Teapot + Teacups on Dark Wooden Tray
    o_tea, me, bm = new_obj("Scholar_TeaSet", col)
    ip, ibl, ima, ig = mat_idx(me, m_porc), mat_idx(me, m_blue), mat_idx(me, m_mahog), mat_idx(me, m_brass)
    add_box(bm, Vector((0, 0, 0.04)), Vector((1.55, 1.02, 0.08)), ima, bevel=0.025)
    # Teapot
    tp = Vector((-0.26, 0.02, 0.08))
    add_lathe(bm, [
        (0.24, 0.00), (0.28, 0.06), (0.40, 0.24), (0.42, 0.38),
        (0.32, 0.56), (0.24, 0.62), (0.20, 0.66), (0.24, 0.72),
        (0.18, 0.78), (0.06, 0.84), (0.08, 0.90), (0.02, 0.94),
    ], 22, ip, offset=tp)
    add_lathe(bm, [(0.425, 0.28), (0.432, 0.36), (0.425, 0.42)], 22, ibl, offset=tp, cap_bottom=False, cap_top=False)
    # Curved S-spout
    add_tube(bm, [
        tp + Vector((0.36, 0.0, 0.28)),
        tp + Vector((0.56, 0.0, 0.40)),
        tp + Vector((0.64, 0.0, 0.62)),
        tp + Vector((0.72, 0.0, 0.68)),
    ], [0.095, 0.072, 0.056, 0.044], 12, ip)
    # Handle
    add_tube(bm, [
        tp + Vector((-0.28, 0.0, 0.56)),
        tp + Vector((-0.56, 0.0, 0.54)),
        tp + Vector((-0.60, 0.0, 0.32)),
        tp + Vector((-0.34, 0.0, 0.22)),
    ], [0.048, 0.044, 0.044, 0.048], 10, ibl)
    # 2 Teacups
    for cx, cy in ((0.44, -0.22), (0.48, 0.24)):
        cp = Vector((cx, cy, 0.08))
        add_lathe(bm, [(0.11, 0.0), (0.14, 0.05), (0.19, 0.22), (0.18, 0.26), (0.15, 0.26), (0.12, 0.08)], 18, ip, offset=cp)
        add_lathe(bm, [(0.192, 0.21), (0.194, 0.24)], 18, ibl, offset=cp, cap_bottom=False, cap_top=False)
    finish_obj(o_tea, me, bm)
    o_tea.location = Vector((-3.95, -1.35, 0.0))
    o_tea.rotation_euler = Euler((0, 0, math.radians(22)), "XYZ")
    o_tea.scale = Vector((0.76, 0.76, 0.76))

    # 4. Carved Scroll with Silk Ribbon & Jade End-Knobs
    o_scr, me, bm = new_obj("Scholar_Scroll", col)
    ipa, icr, ijd = mat_idx(me, m_paper), mat_idx(me, m_crimson), mat_idx(me, m_jade)
    rot_s = Euler((0, math.pi / 2.0, math.radians(18)), "XYZ")
    add_lathe(bm, [(0.19, -0.82), (0.20, 0.0), (0.19, 0.82)], 22, ipa, offset=Vector((0, 0, 0.20)), rot=rot_s)
    add_lathe(bm, [(0.208, -0.10), (0.212, 0.0), (0.208, 0.10)], 22, icr, offset=Vector((0, 0, 0.20)), rot=rot_s)
    for sgn in (-1.0, 1.0):
        add_lathe(bm, [(0.08, sgn * 0.82), (0.11, sgn * 0.90), (0.13, sgn * 0.98), (0.04, sgn * 1.06)], 16, ijd, offset=Vector((0, 0, 0.20)), rot=rot_s)
    finish_obj(o_scr, me, bm)
    o_scr.location = Vector((-1.55, -2.18, 0.0))
    o_scr.scale = Vector((0.85, 0.85, 0.85))

    # 5. Small Bronze Tripod Incense Burner (Lư hương)
    o_inc, me, bm = new_obj("Scholar_Incense", col)
    ibrz, ibs = mat_idx(me, m_bronze), mat_idx(me, m_brass)
    add_lathe(bm, [
        (0.24, 0.20), (0.36, 0.30), (0.42, 0.48), (0.38, 0.64),
        (0.32, 0.72), (0.36, 0.78), (0.28, 0.84), (0.18, 0.94),
        (0.08, 1.00), (0.10, 1.08), (0.02, 1.14),
    ], 22, ibrz)
    for k in range(3):
        a = k * 2.0 * math.pi / 3.0 + 0.5
        add_tube(bm, [
            Vector((math.cos(a) * 0.22, math.sin(a) * 0.22, 0.24)),
            Vector((math.cos(a) * 0.30, math.sin(a) * 0.30, 0.12)),
            Vector((math.cos(a) * 0.28, math.sin(a) * 0.28, 0.00)),
        ], [0.068, 0.056, 0.046], 10, ibrz)
    for sgn in (-1.0, 1.0):
        add_tube(bm, [
            Vector((sgn * 0.38, 0.0, 0.56)),
            Vector((sgn * 0.54, 0.0, 0.66)),
            Vector((sgn * 0.52, 0.0, 0.80)),
            Vector((sgn * 0.35, 0.0, 0.76)),
        ], [0.036, 0.038, 0.036, 0.034], 10, ibs)
    finish_obj(o_inc, me, bm)
    o_inc.location = Vector((-2.15, 1.55, 0.0))
    o_inc.scale = Vector((0.84, 0.84, 0.84))

    # 6. Staggered Stack of 4 Thread-Bound Ancient Volumes
    o_stk, me, bm = new_obj("Scholar_BookStack", col)
    icovs = [mat_idx(me, make_mat("SP_CovRed", "#9e3c30", 0.76)), mat_idx(me, make_mat("SP_CovBlue", "#2f5678", 0.76)), mat_idx(me, make_mat("SP_CovGreen", "#466e46", 0.76)), mat_idx(me, make_mat("SP_CovAmber", "#b57c32", 0.76))]
    ipap, igd = mat_idx(me, m_paper), mat_idx(me, m_brass)
    for i in range(4):
        z = 0.11 + i * 0.21
        yaw = (i % 2 * 2 - 1) * math.radians(4.5 + i * 1.8)
        ox = (i % 2 - 0.5) * 0.12
        rot = Euler((0, 0, yaw), "XYZ")
        add_box(bm, Vector((ox, 0.0, z)), Vector((1.62, 1.18, 0.19)), icovs[i], rot=rot, bevel=0.015)
        add_box(bm, Vector((ox, -0.05, z)), Vector((1.52, 1.14, 0.13)), ipap, rot=rot, bevel=0.008)
        # Gold corner trim on front edge
        for sgn in (-1.0, 1.0):
            cp = Vector((ox, 0.0, z)) + rot.to_matrix() @ Vector((sgn * 0.74, -0.53, 0.0))
            add_box(bm, cp, Vector((0.14, 0.14, 0.20)), igd, rot=rot, bevel=0.01)
    finish_obj(o_stk, me, bm)
    o_stk.location = Vector((-3.85, 1.88, 0.0))
    o_stk.scale = Vector((0.88, 0.88, 0.88))

    # 7. Inkstone with dark glossy ink pool
    o_ink, me, bm = new_obj("Scholar_Inkstone", col)
    ist, ipool = mat_idx(me, make_mat("SP_Slate", "#383a44", 0.52)), mat_idx(me, m_ink)
    add_box(bm, Vector((0, 0, 0.09)), Vector((0.96, 0.68, 0.18)), ist, bevel=0.03)
    add_box(bm, Vector((0.12, 0.0, 0.17)), Vector((0.56, 0.44, 0.04)), ipool, bevel=0.01)
    finish_obj(o_ink, me, bm)
    o_ink.location = Vector((2.10, -1.55, 0.0))
    o_ink.rotation_euler = Euler((0, 0, math.radians(-14)), "XYZ")
    o_ink.scale = Vector((0.85, 0.85, 0.85))

    # Save & Export
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    all_objs = [o_lamp, o_pot, o_tea, o_scr, o_inc, o_stk, o_ink]
    for o in bpy.context.scene.objects:
        o.select_set(o in all_objs)
    bpy.context.view_layer.objects.active = o_lamp
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_lights=False,
        export_cameras=False,
    )
    verts = sum(len(o.data.vertices) for o in all_objs)
    polys = sum(len(o.data.polygons) for o in all_objs)
    print(f"OK ScholarProps -> {GLB_OUT} ({os.path.getsize(GLB_OUT):,} bytes, verts={verts}, polys={polys})")


if __name__ == "__main__":
    build_all()

"""Build watertight stylized antique Huế book & ornate mahogany desk rest (old_book_desk.glb)
in Blender 5.3.1 with EXACT coordinate parity with archive.ts:
  AR = { DESK: 1, TILT: 0.46, PW: 1.62, PH: 2.24, Z: -0.1 }

Mapping for glTF export_yup=True:
  Blender (x, y, z) -> Three.js (x, z, -y)
  - DeskRest  : built in desk-top frame (Z=0 in Blender -> Y=AR.DESK=1 in Three.js, front = -Y -> +Z)
  - BookBack  : built in book B-frame (origin = spine bottom, front = -Y -> +Z)
  - BookCover : built in book B-frame (origin = spine bottom hinge so rotation.y = PI*o opens smoothly)
  - BookLeaf  : built in book B-frame (origin = spine bottom hinge)
"""

from __future__ import annotations

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))  # projects/hue-3d
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "old_book_desk.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "old_book_desk.glb")
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)

PW = 1.62
PH = 2.24
TILT = 0.46
COS_T = math.cos(TILT)
SIN_T = math.sin(TILT)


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


def add_box_bounds(bm, x0, x1, y0, y1, z0, z1, m_idx):
    c = Vector(((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5))
    s = Vector((abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)))
    add_box(bm, c, s, m_idx)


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


def add_sphere(bm, center, r, m_idx):
    res = bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=r, matrix=Matrix.Translation(center))
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_idx
            f.smooth = True


def finish_obj(col, name, bm, me, loc=(0, 0, 0), rot=(0, 0, 0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.update()
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    obj.rotation_euler = rot
    col.objects.link(obj)
    return obj


def build():
    col = reset_scene()
    mats = {
        "dark_wood": make_mat("OB_DarkWood", "#4a281a", 0.62),
        "mid_wood": make_mat("OB_MidWood", "#73422a", 0.65),
        "brass": make_mat("OB_Brass", "#e2b240", 0.32, metallic=0.78),
        "cover": make_mat("OB_CoverNavy", "#243e56", 0.72),
        "paper": make_mat("OB_PaperLight", "#f5e3ba", 0.85),
        "paper_edge": make_mat("OB_PaperEdge", "#dfc082", 0.86),
        "cord": make_mat("OB_Cord", "#f3e7ca", 0.80),
        "ribbon": make_mat("OB_Ribbon", "#a92c22", 0.68),
        "ink": make_mat("OB_Ink", "#3d2f2a", 0.88),
        "gold_trim": make_mat("OB_GoldTrim", "#bd9a59", 0.45, metallic=0.55),
    }

    # 1. DeskRest — built in desk surface frame (Z=0 in Blender -> Y=AR.DESK in Three.js, front = -Y -> +Z)
    # Matches book rest footprint: rail at Three.js z=+0.78 -> Blender y=-0.78, back struts at z=-1.78 -> y=+1.78
    bm = bmesh.new()
    me = bpy.data.meshes.new("DeskRestMesh")
    idw = mat_idx(me, mats["dark_wood"])
    imw = mat_idx(me, mats["mid_wood"])
    ibr = mat_idx(me, mats["brass"])

    # Heavy beveled front apron base + side feet + scrolled lip
    add_box(bm, Vector((0, -0.32, 0.085)), Vector((3.34, 0.92, 0.17)), idw)
    add_box(bm, Vector((0, -0.78, 0.11)), Vector((3.42, 0.18, 0.22)), idw)
    # Book bottom ledge cradle under the tilted spine & lower cover edge (zero floating gap)
    add_box(bm, Vector((0, -0.02, 0.21)), Vector((3.30, 0.44, 0.10)), imw)
    add_box(bm, Vector((0, -0.20, 0.25)), Vector((3.24, 0.10, 0.09)), idw)
    # Sculpted rear crossbar
    add_box(bm, Vector((0, 1.54, 0.08)), Vector((2.64, 0.28, 0.16)), idw)
    # Thick brass book-stop rail along front lip + end caps
    add_box(bm, Vector((0, -0.79, 0.275)), Vector((3.22, 0.15, 0.12)), ibr)
    for sx in (-1.0, 1.0):
        # Sloped backrest rails matching TILT = 0.46 (starts near book hinge Z=0.30, Y=0.10)
        p_bot = (sx * 0.98, -0.02, 0.06)
        p_top = (sx * 0.98, 0.10 + 1.98 * SIN_T + 0.12, 0.28 + 1.98 * COS_T)
        add_beam(bm, p_bot, p_top, 0.20, 0.11, imw)
        # Rear hinged A-frame support legs
        p_rbot = (sx * 0.98, 1.58, 0.06)
        p_rtop = (sx * 0.98, 0.10 + 1.72 * SIN_T + 0.20, 0.24 + 1.72 * COS_T)
        add_beam(bm, p_rbot, p_rtop, 0.16, 0.10, idw)
        # Decorative scrolled brass side stops & turned finials on front rail
        add_box(bm, Vector((sx * 0.98, -0.79, 0.30)), Vector((0.18, 0.14, 0.34)), imw)
        add_sphere(bm, Vector((sx * 0.98, -0.84, 0.48)), 0.085, ibr)
        add_sphere(bm, Vector((sx * 1.66, -0.79, 0.275)), 0.095, ibr)
    # Cross backrest stretcher behind the book so silhouettes read solid & handcrafted
    for frac in (0.35, 0.72):
        yy = 0.10 + (1.98 * frac) * SIN_T + 0.14
        zz = 0.28 + (1.98 * frac) * COS_T
        add_box(bm, Vector((0, yy, zz)), Vector((2.24, 0.09, 0.16)), imw, rot=Euler((-TILT, 0, 0)))

    finish_obj(col, "DeskRest", bm, me, loc=(0, 0, 0))

    # Helper for preview transform in Blender matching Three.js B at (0, 1.3, -0.1) tilted by -TILT:
    # In local book coordinates: x_bl = x_b, y_bl = -z_b, z_bl = y_b.
    # For actual GLB export, BookBack/BookCover/BookLeaf MUST sit at local origin (0,0,0) with rot (0,0,0)!
    # We'll keep them at origin so Three.js mounts them cleanly inside Group B; preview tilt is optional.

    # 2. BookBack (local B-frame, origin = spine bottom)
    bm = bmesh.new()
    me = bpy.data.meshes.new("BookBackMesh")
    icv = mat_idx(me, mats["cover"])
    ipa = mat_idx(me, mats["paper"])
    ipe = mat_idx(me, mats["paper_edge"])
    igp = mat_idx(me, mats["gold_trim"])
    irb = mat_idx(me, mats["ribbon"])
    ibr = mat_idx(me, mats["brass"])

    # Thick navy silk back cover board
    add_box_bounds(bm, -PW - 0.06, 0.06, -0.020, 0.050, -0.05, PH + 0.05, icv)
    # Rounded spine cloth cylinder on x = 0.04
    add_rod(bm, (0.04, -0.12, -0.045), (0.04, -0.12, PH + 0.045), 0.135, 0.135, 14, icv, smooth=True)
    # Stacked warm aged paper block
    add_box_bounds(bm, -PW, 0.0, -0.212, -0.022, 0.03, PH, ipe)
    # Crisp flat reading sheet on top (front y_bl = -0.238 -> z_book = 0.238)
    add_box_bounds(bm, -PW + 0.01, -0.005, -0.236, -0.214, 0.035, PH - 0.01, ipa)
    # Brass corner caps on back cover outer edge
    for cz in (-0.01, PH + 0.01):
        add_box(bm, Vector((-PW - 0.02, 0.015, cz)), Vector((0.18, 0.08, 0.18)), ibr)
    # Horizontal gilded edge bands visible from the left side
    for k in range(3):
        yb = -(0.055 + k * 0.055)
        add_box_bounds(bm, -PW - 0.022, -PW - 0.001, yb - 0.012, yb + 0.012, 0.04 + k * 0.006, PH - 0.02, igp)
    # Crimson silk bookmark ribbon draping cleanly onto the cradle ledge (zero piercing)
    add_box_bounds(bm, -0.10, -0.02, -0.195, -0.165, -0.14, 0.08, irb)
    add_box_bounds(bm, -0.11, -0.01, -0.205, -0.165, -0.19, -0.13, ibr)

    finish_obj(col, "BookBack", bm, me, loc=(0, 0, 0))

    # 3. BookCover (local B-frame, pivot at spine x=0 so rotation.y = PI*o opens smoothly in Three.js!)
    bm = bmesh.new()
    me = bpy.data.meshes.new("BookCoverMesh")
    icv = mat_idx(me, mats["cover"])
    ipa = mat_idx(me, mats["paper"])
    ibr = mat_idx(me, mats["brass"])
    ico = mat_idx(me, mats["cord"])
    iik = mat_idx(me, mats["ink"])

    # Front cover board (z_book 0.0 .. 0.054 -> y_bl -0.054 .. 0.0)
    add_box_bounds(bm, -PW - 0.06, 0.06, -0.054, 0.0, -0.05, PH + 0.05, icv)
    # Inner cream endpaper facing viewer when opened to the right (z_book -0.018 .. -0.002 -> y_bl +0.002 .. +0.018)
    add_box_bounds(bm, -PW, -0.01, 0.002, 0.018, 0.03, PH - 0.01, ipa)
    # Recessed title slip on front navy cover (y_bl = -0.072 .. -0.055)
    add_box_bounds(bm, -PW + 0.16, -PW + 0.64, -0.072, -0.055, PH * 0.40, PH - 0.14, ipa)
    add_box_bounds(bm, -PW + 0.14, -PW + 0.66, -0.064, -0.055, PH * 0.39, PH - 0.13, ibr)
    # Bold vertical ink calligraphy strokes on title slip
    for k in range(5):
        z_lo = PH * 0.49 + k * 0.19
        x_mid = -PW + 0.40 + ((k % 2) - 0.5) * 0.04
        w_st = 0.22 - (k % 2) * 0.06
        add_box_bounds(bm, x_mid - w_st * 0.5, x_mid + w_st * 0.5, -0.080, -0.072, z_lo, z_lo + 0.11, iik)
    # Sculpted brass corner protectors (front outer edge)
    for cz in (-0.01, PH + 0.01):
        add_box(bm, Vector((-PW - 0.02, -0.030, cz)), Vector((0.20, 0.085, 0.20)), ibr)
    # Traditional Vietnamese thread-bound white cord stitches (5 thick crisp bars + vertical spine cord)
    for k in range(5):
        zk = 0.18 + k * (PH - 0.36) / 4.0
        add_rod(bm, (-0.19, -0.070, zk), (0.04, -0.070, zk), 0.026, 0.026, 10, ico, smooth=True)
    add_rod(bm, (-0.19, -0.070, 0.18), (-0.19, -0.070, PH - 0.18), 0.026, 0.026, 10, ico, smooth=True)

    finish_obj(col, "BookCover", bm, me, loc=(0, 0, 0))

    # 4. BookLeaf (local B-frame, pivot at spine x=0)
    bm = bmesh.new()
    me = bpy.data.meshes.new("BookLeafMesh")
    ipa = mat_idx(me, mats["paper"])
    add_box_bounds(bm, -PW + 0.02, 0.0, -0.014, 0.0, 0.05, PH - 0.02, ipa)
    finish_obj(col, "BookLeaf", bm, me, loc=(0, 0, 0))

    # Save .blend with clean un-offset origin parts AND export GLB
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

"""Build watertight stylized Huế hero landmark: Cổng Tam Quan + Trụ Biểu Hoa Sen
in Blender 5.3.1 and export a clean GLB ready for Three.js / Remotion (hue-3d).

Objects exported in tam_quan.glb (all grounded at local Z=0, front = -Y in Blender -> +Z in Three.js):
  - TamQuanGate (placed at TM.GATE = [0, 9, -42])
  - Pillar_Tall (reusable 7.0 m inner trụ biểu, cloned to x = +-4.4, z = 43.6)
  - Pillar_Short (reusable 5.2 m outer trụ biểu, cloned to x = +-9.6, z = 43.6)
"""

from __future__ import annotations

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))  # projects/hue-3d
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "tam_quan.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "tam_quan.glb")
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
    mat = Matrix.Translation(center) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_idx
            f.smooth = False


def add_arch_slab(bm, w, h, depth, m_idx, xform, segs=14):
    r = w * 0.5
    pts = [(-r, 0.0), (r, 0.0)]
    for i in range(segs + 1):
        a = math.pi * i / segs
        pts.append((math.cos(a) * r, h - r + math.sin(a) * r))
    front = [bm.verts.new(xform @ Vector((px, -depth * 0.5, pz))) for px, pz in pts]
    back = [bm.verts.new(xform @ Vector((px, depth * 0.5, pz))) for px, pz in pts]
    f1 = bm.faces.new(front); f1.material_index = m_idx; f1.smooth = False
    f2 = bm.faces.new(list(reversed(back))); f2.material_index = m_idx; f2.smooth = False
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((front[i], back[i], back[j], front[j]))
        f.material_index = m_idx
        f.smooth = 1 <= i < n - 1


def add_lathe(bm, profile, segs, m_idx, offset=Vector((0, 0, 0)), smooth=True):
    rings = []
    for r, z in profile:
        ring = [bm.verts.new(Vector((math.cos(2 * math.pi * s / segs) * r, math.sin(2 * math.pi * s / segs) * r, z)) + offset) for s in range(segs)]
        rings.append(ring)
    for i in range(len(rings) - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            f = bm.faces.new((rings[i][s], rings[i][sn], rings[i + 1][sn], rings[i + 1][s]))
            f.material_index = m_idx
            f.smooth = smooth
    if profile[0][0] > 1e-4:
        f = bm.faces.new(list(reversed(rings[0]))); f.material_index = m_idx; f.smooth = False
    if profile[-1][0] > 1e-4:
        f = bm.faces.new(rings[-1]); f.material_index = m_idx; f.smooth = False


def add_hip_roof(bm, cx, w, d, ridge, h, z0, m_tile, m_soffit, m_ridge, m_gold):
    """Curved imperial hipped tile roof with lifted upturned corners and closed lacquer soffit."""
    NU, NS = 6, 8

    def pt(side, s, u):
        X = (w * 0.5) * (1.0 - u) + (ridge * 0.5) * u
        Y = (d * 0.5) * (1.0 - u)
        k = 2.0 * s - 1.0
        up = h * (u ** 1.42) + 0.11 * h * ((1.0 - u) ** 3) * (abs(k) ** 4.5)
        if side == 0: return Vector((cx + k * X, -Y, z0 + up))
        if side == 1: return Vector((cx + X, -k * Y, z0 + up))
        if side == 2: return Vector((cx - k * X, Y, z0 + up))
        return Vector((cx - X, k * Y, z0 + up))

    for side in range(4):
        grid = [[bm.verts.new(pt(side, j / NS, i / NU)) for j in range(NS + 1)] for i in range(NU + 1)]
        for i in range(NU):
            for j in range(NS):
                f = bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
                f.material_index = m_tile
                f.smooth = False

    # Solid closed soffit plate slightly below eaves
    add_box(bm, Vector((cx, 0, z0 - 0.08)), Vector((w * 0.96, d * 0.96, 0.18)), m_soffit)
    # Main horizontal ridge bar & upturned end finials (kìm nóc)
    add_box(bm, Vector((cx, 0, z0 + h + 0.10)), Vector((ridge + 0.3, 0.34, 0.26)), m_ridge)
    for sx in (-1, 1):
        add_box(bm, Vector((cx + sx * (ridge * 0.5 + 0.06), 0, z0 + h + 0.34)), Vector((0.28, 0.24, 0.34)), m_gold)
    add_lathe(bm, [(0.24, z0 + h + 0.18), (0.30, z0 + h + 0.38), (0.14, z0 + h + 0.62), (0.02, z0 + h + 0.72)], 12, m_gold, offset=Vector((cx, 0, 0)))


def build_pillar(col, name, h, mats, loc):
    bm = bmesh.new()
    me = bpy.data.meshes.new(f"{name}Mesh")
    ic = mat_idx(me, mats["cream"])
    ig = mat_idx(me, mats["gold_panel"])
    ist = mat_idx(me, mats["stone"])
    isd = mat_idx(me, mats["stone_d"])
    ilot = mat_idx(me, mats["lotus_bud"])

    # Stepped lotus stone plinth
    add_box(bm, Vector((0, 0, 0.24)), Vector((1.62, 1.62, 0.48)), ist)
    add_box(bm, Vector((0, 0, 0.60)), Vector((1.30, 1.30, 0.24)), isd)
    # Main solid cream shaft
    add_box(bm, Vector((0, 0, 0.72 + h * 0.5)), Vector((0.94, 0.94, h)), ic)
    # Bold deep relief panel on front & back (0.12 m proud -> zero sub-pixel flashing at 25 m!)
    for sy in (-1, 1):
        add_box(bm, Vector((0, sy * 0.485, 0.72 + h * 0.5)), Vector((0.56, 0.12, h * 0.76)), ig)
    # Overhanging stone cornice cap
    add_box(bm, Vector((0, 0, 0.78 + h)), Vector((1.34, 1.34, 0.28)), ist)
    add_box(bm, Vector((0, 0, 0.98 + h)), Vector((1.10, 1.10, 0.14)), isd)
    # Smooth sculpted pink lotus bud finial
    add_lathe(
        bm,
        [(0.02, 0.0), (0.36, 0.05), (0.52, 0.32), (0.44, 0.66), (0.18, 0.98), (0.02, 1.22)],
        16,
        ilot,
        offset=Vector((0, 0, 1.04 + h)),
        smooth=True,
    )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    mesh_obj = bpy.data.objects.new(name, me)
    mesh_obj.location = loc
    col.objects.link(mesh_obj)
    return mesh_obj


def build():
    col = reset_scene()
    mats = {
        "brick": make_mat("TQ_Brick", "#d89278", 0.78),
        "stone": make_mat("TQ_Stone", "#d5ccc0", 0.80),
        "stone_d": make_mat("TQ_StoneDark", "#b6ada0", 0.82),
        "ochre": make_mat("TQ_Ochre", "#eedbb0", 0.76),
        "tile": make_mat("TQ_RoofGold", "#dda82e", 0.62),
        "soffit": make_mat("TQ_Lacquer", "#9d2f26", 0.65),
        "door": make_mat("TQ_DoorRed", "#6f2e26", 0.72),
        "dark": make_mat("TQ_Dark", "#2d1f21", 0.90),
        "gold": make_mat("TQ_Gold", "#f2be35", 0.35, metallic=0.72),
        "ridge": make_mat("TQ_Ridge", "#c9723f", 0.72),
        "cream": make_mat("TQ_Cream", "#ecdfc0", 0.78),
        "gold_panel": make_mat("TQ_GoldPanel", "#d6ad62", 0.72),
        "lotus_bud": make_mat("TQ_LotusBud", "#e58c78", 0.65),
    }

    bm = bmesh.new()
    me = bpy.data.meshes.new("TamQuanGateMesh")
    ib = mat_idx(me, mats["brick"])
    ist = mat_idx(me, mats["stone"])
    isd = mat_idx(me, mats["stone_d"])
    ioc = mat_idx(me, mats["ochre"])
    iti = mat_idx(me, mats["tile"])
    iso = mat_idx(me, mats["soffit"])
    idr = mat_idx(me, mats["door"])
    idk = mat_idx(me, mats["dark"])
    ig = mat_idx(me, mats["gold"])
    irg = mat_idx(me, mats["ridge"])

    # Base plinth + brick gate wall + cornice
    add_box(bm, Vector((0, 0, 0.22)), Vector((22.4, 6.6, 0.44)), ist)
    add_box(bm, Vector((0, 0, 3.05)), Vector((21.2, 5.2, 5.6)), ib)
    for sx in (-10.6, 10.6):
        add_box(bm, Vector((sx, 0, 3.05)), Vector((0.46, 5.42, 5.6)), ist)
    add_box(bm, Vector((0, 0, 6.0)), Vector((22.1, 6.1, 0.36)), ist)

    # 3 Arched portals (front & back, strictly staggered depths!)
    for px, pw, ph in ((-6.8, 2.9, 4.0), (0.0, 3.8, 4.8), (6.8, 2.9, 4.0)):
        for sy in (-1, 1):
            xf_st = Matrix.Translation((px, sy * 2.68, 0.44))
            add_arch_slab(bm, pw + 0.56, ph + 0.28, 0.22, ist, xf_st, segs=14)
            xf_dr = Matrix.Translation((px, sy * 2.75, 0.44))
            add_arch_slab(bm, pw, ph, 0.22, idr, xf_dr, segs=14)
            # Solid central golden meeting bar (proud by 0.14m)
            add_box(bm, Vector((px, sy * 2.89, 0.44 + ph * 0.38)), Vector((0.18, 0.12, ph * 0.74)), ig)

    # Main lower curved imperial roof
    add_hip_roof(bm, 0.0, 23.0, 7.6, 17.6, 1.55, 6.18, iti, iso, irg, ig)

    # 3 upper pavilions deeply seated into main roof (zero floating gaps!)
    for px, pw, pd, ph, pz in ((0.0, 7.4, 4.4, 3.2, 6.8), (-7.4, 4.4, 3.4, 2.3, 6.65), (7.4, 4.4, 3.4, 2.3, 6.65)):
        add_box(bm, Vector((px, 0, pz + ph * 0.5)), Vector((pw, pd, ph)), ioc)
        add_box(bm, Vector((px, 0, pz + 0.12)), Vector((pw + 0.24, pd + 0.24, 0.24)), ist)
        for sy in (-1, 1):
            xf_w = Matrix.Translation((px, sy * (pd * 0.5 + 0.08), pz + 0.38))
            add_arch_slab(bm, pw * 0.36, ph * 0.66, 0.18, idk, xf_w, segs=12)
        add_hip_roof(bm, px, pw + 2.2, pd + 2.2, pw * 0.62, 1.75, pz + ph, iti, iso, irg, ig)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    gate_obj = bpy.data.objects.new("TamQuanGate", me)
    col.objects.link(gate_obj)

    # Reusable pillars placed off to the side in the .blend preview (Three.js clones them to exact TM coordinates)
    build_pillar(col, "Pillar_Tall", 7.0, mats, (-15.0, 0, 0))
    build_pillar(col, "Pillar_Short", 5.2, mats, (15.0, 0, 0))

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

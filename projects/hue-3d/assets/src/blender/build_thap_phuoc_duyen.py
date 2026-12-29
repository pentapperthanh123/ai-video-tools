"""Build watertight stylized Huế hero landmark: Tháp Phước Duyên (7-storey octagonal pagoda)
in Blender 5.3.1 and export a clean GLB ready for Three.js / Remotion (hue-3d).

Coordinate conventions:
  - Blender world: +Z up, -Y forward (front doorway faces camera), +X right
  - glTF export (`export_yup=True`) maps to Three.js +Y up, +Z forward (matches TM.TOWER exactly).
  - Separate objects: Base, Tier_01..Tier_07, Tier_01_Lit..Tier_07_Lit (exact parity with tower() API).
"""

from __future__ import annotations

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))  # projects/hue-3d
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "thap_phuoc_duyen.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "thap_phuoc_duyen.glb")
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


def add_lathe(bm, profile, segs, m_idx, offset=Vector((0, 0, 0)), rot_z=0.0, smooth=True, cap_bottom=True, cap_top=True):
    rm = Euler((0, 0, rot_z)).to_matrix()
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
            f.smooth = smooth
    if cap_bottom and profile[0][0] > 1e-4:
        f = bm.faces.new(list(reversed(rings[0])))
        f.material_index = m_idx
        f.smooth = False
    if cap_top and profile[-1][0] > 1e-4:
        f = bm.faces.new(rings[-1])
        f.material_index = m_idx
        f.smooth = False


def add_box(bm, center, size, m_idx, rot=None):
    mat = Matrix.Translation(center) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    verts = set(res["verts"])
    for f in bm.faces:
        if all(v in verts for v in f.verts):
            f.material_index = m_idx
            f.smooth = False


def add_arch_slab(bm, w, h, depth, m_idx, xform, segs=12):
    """Solid extruded round-headed arch lying on local XZ plane, extruding along -Y -> +Y (centered on local 0)."""
    r = w * 0.5
    pts = [(-r, 0.0), (r, 0.0)]
    for i in range(segs + 1):
        a = math.pi * i / segs
        pts.append((math.cos(a) * r, h - r + math.sin(a) * r))
    front = [bm.verts.new(xform @ Vector((px, -depth * 0.5, pz))) for px, pz in pts]
    back = [bm.verts.new(xform @ Vector((px, depth * 0.5, pz))) for px, pz in pts]
    f_fr = bm.faces.new(front)
    f_fr.material_index = m_idx
    f_fr.smooth = False
    f_bk = bm.faces.new(list(reversed(back)))
    f_bk.material_index = m_idx
    f_bk.smooth = False
    n = len(pts)
    for i in range(n):
        inxt = (i + 1) % n
        f = bm.faces.new((front[i], back[i], back[inxt], front[inxt]))
        f.material_index = m_idx
        f.smooth = i >= 1 and i < n - 1


def add_buddha(bm, xform, s, m_gold, m_lotus):
    """Sculpted smooth seated golden Buddha on a crimson lotus pedestal."""
    # Lotus base
    add_lathe(bm, [(0.44 * s, 0.0), (0.50 * s, 0.08 * s), (0.42 * s, 0.16 * s)], 14, m_lotus, xform.to_translation(), smooth=True)
    # Crossed legs (squashed smooth dome)
    m_leg = xform @ Matrix.Translation((0, -0.02 * s, 0.25 * s)) @ Matrix.Diagonal((0.40 * s, 0.26 * s, 0.15 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=1.0, matrix=m_leg)
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_gold
            f.smooth = True
    # Torso + shoulders
    add_lathe(bm, [(0.16 * s, 0.28 * s), (0.21 * s, 0.45 * s), (0.24 * s, 0.62 * s), (0.14 * s, 0.72 * s), (0.08 * s, 0.75 * s)], 14, m_gold, xform.to_translation(), smooth=True)
    # Head
    m_head = xform @ Matrix.Translation((0, 0.0, 0.86 * s)) @ Matrix.Diagonal((0.14 * s, 0.14 * s, 0.155 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=1.0, matrix=m_head)
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_gold
            f.smooth = True
    # Ushnisha topknot
    m_kn = xform @ Matrix.Translation((0, 0.0, 1.02 * s)) @ Matrix.Diagonal((0.068 * s, 0.068 * s, 0.072 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0, matrix=m_kn)
    vs = set(res["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = m_gold
            f.smooth = True


def add_octa_roof(bm, r_eave, r_top, h, z0, m_tile, m_soffit, m_ridge):
    """Graceful concave octagonal Huế tile roof with upturned corner eaves and closed lacquer soffit."""
    rot_z = math.pi / 8.0
    # Concave upper slope
    steps = [0.0, 0.16, 0.36, 0.62, 0.86, 1.0]
    prof = [(r_eave + (r_top - r_eave) * (u ** 0.82), z0 + h * (u ** 1.48)) for u in steps]
    # Add upturned corner lip slightly below outer edge for thick architectural rim
    prof_full = [(r_eave * 0.99, z0 - 0.11), (r_eave * 1.015, z0 - 0.03)] + prof
    add_lathe(bm, prof_full, 8, m_tile, rot_z=rot_z, smooth=False, cap_bottom=False, cap_top=True)
    # Closed soffit plate strictly underneath eaves
    add_lathe(bm, [(r_top * 0.65, z0 - 0.13), (r_eave * 0.985, z0 - 0.13), (r_eave * 0.995, z0 - 0.09)], 8, m_soffit, rot_z=rot_z, smooth=False, cap_bottom=True, cap_top=False)
    # Subtle stone/lacquer ridge ribs on all 8 octagonal hips (strictly proud by 0.06m, zero z-fighting)
    for k in range(8):
        a = rot_z + k * math.pi / 4.0
        for i in range(len(prof) - 1):
            r0, zz0 = prof[i]
            r1, zz1 = prof[i + 1]
            p0 = Vector((math.cos(a) * (r0 + 0.03), math.sin(a) * (r0 + 0.03), zz0 + 0.04))
            p1 = Vector((math.cos(a) * (r1 + 0.03), math.sin(a) * (r1 + 0.03), zz1 + 0.04))
            mid = (p0 + p1) * 0.5
            vec = p1 - p0
            q = vec.normalized().to_track_quat("Z", "X")
            mat = Matrix.Translation(mid) @ q.to_matrix().to_4x4() @ Matrix.Diagonal((0.12, 0.12, vec.length + 0.08, 1.0))
            res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
            vs = set(res["verts"])
            for f in bm.faces:
                if all(v in vs for v in f.verts):
                    f.material_index = m_ridge
                    f.smooth = False


def build():
    col = reset_scene()

    m_brick = make_mat("TM_Brick", "#d98f74", roughness=0.78)
    m_stone = make_mat("TM_Stone", "#d4cbbd", roughness=0.80)
    m_stone_d = make_mat("TM_StoneDark", "#b7ae9f", roughness=0.84)
    m_tile = make_mat("TM_RoofTile", "#b34730", roughness=0.68)
    m_soffit = make_mat("TM_Lacquer", "#8f2c24", roughness=0.65)
    m_gold = make_mat("TM_Gold", "#f2be35", roughness=0.35, metallic=0.75)
    m_lotus = make_mat("TM_Lotus", "#c0453a", roughness=0.70)
    m_dark = make_mat("TM_DarkNiche", "#2e1f22", roughness=0.92)
    m_glow = make_mat("TM_LitGlow", "#ffc862", roughness=0.3, emission=1.6)

    def finish(name, bm, mesh, parent=None, loc=(0, 0, 0)):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        obj.location = loc
        col.objects.link(obj)
        if parent:
            obj.parent = parent
        return obj

    # Root empty at origin
    root = bpy.data.objects.new("ThapPhuocDuyen", None)
    col.objects.link(root)

    # 1. Base octagonal plinth + wide front stairs + cheek walls
    bm = bmesh.new()
    me = bpy.data.meshes.new("BaseMesh")
    ib, ist, isd = mat_idx(me, m_brick), mat_idx(me, m_stone), mat_idx(me, m_stone_d)
    it, isof, ig, ilot, idk = mat_idx(me, m_tile), mat_idx(me, m_soffit), mat_idx(me, m_gold), mat_idx(me, m_lotus), mat_idx(me, m_dark)

    add_lathe(bm, [(6.85, 0.0), (6.52, 0.72), (6.42, 0.80)], 8, ist, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm, [(6.05, 0.78), (5.82, 1.44), (5.72, 1.52)], 8, ist, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm, [(5.78, 1.48), (5.82, 1.56), (5.72, 1.58)], 8, isd, rot_z=math.pi / 8.0, smooth=False)
    # Front stone stairs (-Y forward in Blender)
    for s in range(4):
        z_top = 1.50 - s * 0.36
        y_ctr = -(6.05 + s * 0.42)
        add_box(bm, Vector((0, y_ctr, z_top * 0.5)), Vector((2.7, 0.48, z_top)), ist)
    # Stair side cheek rails
    for sx in (-1.48, 1.48):
        add_box(bm, Vector((sx, -6.78, 0.62)), Vector((0.32, 2.0, 1.24)), isd)
        add_box(bm, Vector((sx, -7.70, 0.42)), Vector((0.40, 0.40, 0.84)), ist)
    finish("Base", bm, me, parent=root)

    # 2. Seven octagonal tiers (Tier_01..Tier_07) + matching Tier_0X_Lit
    tiers = []
    y_acc = 1.50
    for i in range(7):
        r = 4.9 - 0.5 * i
        h = 2.8 - 0.17 * i
        tiers.append((r, h, y_acc))
        y_acc += h + 0.28

    for i, (r, h, z_base) in enumerate(tiers):
        ap = r * math.cos(math.pi / 8.0)
        bm = bmesh.new()
        me = bpy.data.meshes.new(f"Tier_{i+1:02d}_Mesh")
        i_br, i_st, i_sd = mat_idx(me, m_brick), mat_idx(me, m_stone), mat_idx(me, m_stone_d)
        i_ti, i_so, i_go, i_lo, i_dk = mat_idx(me, m_tile), mat_idx(me, m_soffit), mat_idx(me, m_gold), mat_idx(me, m_lotus), mat_idx(me, m_dark)

        # Solid octagonal brick core (slightly tapered)
        add_lathe(bm, [(r, 0.0), (r * 0.968, h)], 8, i_br, rot_z=math.pi / 8.0, smooth=False)
        # Base trim ring & top cornice belt
        add_lathe(bm, [(r * 1.03, 0.0), (r * 1.03, 0.18), (r * 0.995, 0.22)], 8, i_st, rot_z=math.pi / 8.0, smooth=False)
        add_lathe(bm, [(r * 0.99, h - 0.12), (r * 1.08, h - 0.02), (r * 1.08, h + 0.14)], 8, i_st, rot_z=math.pi / 8.0, smooth=False)

        # Corner stone pilasters (proud by 0.10m, crisp bevelled look)
        for k in range(8):
            c_ang = k * math.pi / 4.0 + math.pi / 8.0
            px, py = math.cos(c_ang) * (r * 0.99), math.sin(c_ang) * (r * 0.99)
            add_box(bm, Vector((px, py, h * 0.5)), Vector((0.24, 0.24, h)), i_st, rot=Euler((0, 0, c_ang)))

        # Curved octagonal tile roof + ridge hips
        add_octa_roof(bm, r * 1.32, r * 0.86, 0.68, h + 0.12, i_ti, i_so, i_sd)

        # 4 main sides (door/shrine niches) & 4 diagonal sides (round medallion windows)
        bm_lit = bmesh.new()
        me_lit = bpy.data.meshes.new(f"Tier_{i+1:02d}_LitMesh")
        i_gl = mat_idx(me_lit, m_glow)

        for k in range(8):
            # k=0 faces -Y (front in Three.js +Z)
            ang = k * math.pi / 4.0
            xf_base = Euler((0, 0, ang)).to_matrix().to_4x4()
            if k % 2 == 0:
                is_front_door = (i == 0 and k == 0)
                nw = 1.76 if is_front_door else max(0.84, 1.38 - i * 0.09)
                nh = min(h - 0.52, 2.24 if is_front_door else 1.88 - i * 0.10)
                nz = 0.02 if is_front_door else 0.34
                # Stone surround arch proud by 0.12m, dark recessed back arch proud by 0.18m (zero coplanar!)
                xf_st = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.07), nz))
                add_arch_slab(bm, nw + 0.34, nh + 0.18, 0.18, i_st, xf_st, segs=12)
                xf_dk = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.12), nz))
                add_arch_slab(bm, nw, nh, 0.18, i_dk, xf_dk, segs=12)
                # Lit warm card slightly proud of dark back (hidden by default unless towerLit toggles)
                xf_gl = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.22), nz + 0.02))
                add_arch_slab(bm_lit, nw * 0.92, nh * 0.95, 0.05, i_gl, xf_gl, segs=10)
                if not is_front_door:
                    xf_b = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.29), nz + 0.06))
                    add_buddha(bm, xf_b, nh * 0.62, i_go, i_lo)
            else:
                # Medallion round window on diagonal faces
                xf_ring = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.06), h * 0.54)) @ Euler((math.pi / 2.0, 0, 0)).to_matrix().to_4x4()
                res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=16, radius1=0.38, radius2=0.36, depth=0.16, matrix=xf_ring)
                vs = set(res["verts"])
                for f in bm.faces:
                    if all(v in vs for v in f.verts):
                        f.material_index = i_st
                        f.smooth = False
                xf_hole = xf_base @ Matrix.Translation((0, -(ap * 0.985 + 0.12), h * 0.54)) @ Euler((math.pi / 2.0, 0, 0)).to_matrix().to_4x4()
                res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=16, radius1=0.25, radius2=0.25, depth=0.16, matrix=xf_hole)
                vs = set(res["verts"])
                for f in bm.faces:
                    if all(v in vs for v in f.verts):
                        f.material_index = i_dk
                        f.smooth = False

        # Top tier crown roof + gilded lotus finial
        if i == 6:
            add_octa_roof(bm, r * 1.04, 0.34, 1.05, h + 0.55, i_ti, i_so, i_go)
            add_lathe(
                bm,
                [
                    (0.46, h + 1.56),
                    (0.32, h + 1.72),
                    (0.18, h + 1.88),
                    (0.38, h + 2.12),
                    (0.36, h + 2.34),
                    (0.16, h + 2.54),
                    (0.20, h + 2.74),
                    (0.06, h + 3.15),
                    (0.01, h + 3.55),
                ],
                16,
                i_go,
                smooth=True,
            )

        tier_obj = finish(f"Tier_{i+1:02d}", bm, me, parent=root, loc=(0, 0, z_base))
        finish(f"Tier_{i+1:02d}_Lit", bm_lit, me_lit, parent=tier_obj, loc=(0, 0, 0))

    # Save .blend and export GLB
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

"""Build detailed, historically-inspired cutaway interior of Tháp Phước Duyên (7 storeys, octagonal)
in Blender 5.3.1 and export a clean GLB ready for Three.js / Remotion (hue-3d).

Coordinate conventions (exact parity with build_thap_phuoc_duyen.py):
  - Blender world: +Z up, -Y forward (front 3 octagonal faces cleanly sliced open), +X right
  - glTF export (`export_yup=True`) maps to Three.js +Y up, +Z forward (matches TM.TOWER = [0, 9, -8]).

Dynamic objects exported separately for Three.js animation:
  - Ladder_6_7: removable mortised wooden ladder (tier 6 -> tier 7 hatch)
  - Tier_01_Lit .. Tier_07_Lit: warm sconces/lantern glow per tier
  - Tier_01_Halo .. Tier_07_Halo: sculpted golden lotus halo behind each Buddha
  - Tier_07_Aura: soft golden backdrop behind Thích Ca Mâu Ni
  - Stair_Dot_01 .. Stair_Dot_20: step guide dots climbing the spiral stairs 1->6
  - StopMark_T6: red stop ring/X on floor 6 where the spiral staircase ends
"""

from __future__ import annotations

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))  # projects/hue-3d
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "thap_phuoc_duyen_cut.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "thap_phuoc_duyen_cut.glb")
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


def tag_faces(bm, verts_set, m_idx, smooth=False):
    for f in bm.faces:
        if all(v in verts_set for v in f.verts):
            f.material_index = m_idx
            f.smooth = smooth


def add_box(bm, center, size, m_idx, rot=None, smooth=False):
    rm = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else (rot if rot else Matrix.Identity(4))
    mat = Matrix.Translation(center) @ rm @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    tag_faces(bm, set(res["verts"]), m_idx, smooth=smooth)


def add_cyl_between(bm, p0: Vector, p1: Vector, r0: float, r1: float, segs: int, m_idx: int, smooth=True):
    vec = p1 - p0
    length = vec.length
    if length < 1e-5:
        return
    mid = (p0 + p1) * 0.5
    q = vec.normalized().to_track_quat("Z", "X")
    xf = Matrix.Translation(mid) @ q.to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r0, radius2=r1, depth=length, matrix=xf)
    tag_faces(bm, set(res["verts"]), m_idx, smooth=smooth)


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


def add_partial_octa_slab(bm, r: float, z0: float, thick: float, m_top: int, m_edge: int):
    """Octagonal floor slab with clean beveled rim (slightly recessed front edge)."""
    add_lathe(bm, [(r * 0.995, z0), (r * 0.995, z0 + thick)], 8, m_edge, rot_z=math.pi / 8.0, smooth=False, cap_bottom=False, cap_top=False)
    # Top and bottom caps
    verts_b, verts_t = [], []
    for s in range(8):
        a = math.pi / 8.0 + s * math.pi / 4.0
        verts_b.append(bm.verts.new(Vector((math.cos(a) * r * 0.995, math.sin(a) * r * 0.995, z0))))
        verts_t.append(bm.verts.new(Vector((math.cos(a) * r * 0.995, math.sin(a) * r * 0.995, z0 + thick))))
    fb = bm.faces.new(list(reversed(verts_b)))
    fb.material_index = m_edge
    ft = bm.faces.new(verts_t)
    ft.material_index = m_top


def add_torus_ring(bm, center: Vector, major_r: float, minor_r: float, maj_seg: int, min_seg: int, m_idx: int, rot: Euler | None = None):
    rm = rot.to_matrix() if rot else Matrix.Identity(3)
    rings = []
    for i in range(maj_seg):
        u = 2.0 * math.pi * i / maj_seg
        cu, su = math.cos(u), math.sin(u)
        ring = []
        for j in range(min_seg):
            v = 2.0 * math.pi * j / min_seg
            cv, sv = math.cos(v), math.sin(v)
            local = Vector(((major_r + minor_r * cv) * cu, minor_r * sv, (major_r + minor_r * cv) * su))
            ring.append(bm.verts.new(center + rm @ local))
        rings.append(ring)
    for i in range(maj_seg):
        inxt = (i + 1) % maj_seg
        for j in range(min_seg):
            jnxt = (j + 1) % min_seg
            f = bm.faces.new((rings[i][j], rings[inxt][j], rings[inxt][jnxt], rings[i][jnxt]))
            f.material_index = m_idx
            f.smooth = True


def add_arch_slab(bm, w, h, depth, m_idx, xform, segs=12):
    r = w * 0.5
    pts = [(-r, 0.0), (r, 0.0)]
    for i in range(segs + 1):
        a = math.pi * i / segs
        pts.append((math.cos(a) * r, h - r + math.sin(a) * r))
    front = [bm.verts.new(xform @ Vector((px, -depth * 0.5, pz))) for px, pz in pts]
    back = [bm.verts.new(xform @ Vector((px, depth * 0.5, pz))) for px, pz in pts]
    f_fr = bm.faces.new(front)
    f_fr.material_index = m_idx
    f_bk = bm.faces.new(list(reversed(back)))
    f_bk.material_index = m_idx
    n = len(pts)
    for i in range(n):
        inxt = (i + 1) % n
        f = bm.faces.new((front[i], back[i], back[inxt], front[inxt]))
        f.material_index = m_idx
        f.smooth = 1 <= i < n - 1


def add_buddha_hd(bm, pos: Vector, s: float, m_gold: int, m_lotus: int, m_lotus_tip: int):
    """Detailed stylized seated Buddha on sculpted multi-petal crimson lotus pedestal."""
    # Stepped lotus base
    add_lathe(
        bm,
        [(0.48 * s, 0.0), (0.52 * s, 0.05 * s), (0.44 * s, 0.11 * s), (0.50 * s, 0.17 * s), (0.42 * s, 0.22 * s)],
        16,
        m_lotus,
        pos,
        smooth=True,
    )
    # Actual sculpted lotus petals around pedestal
    for k in range(10):
        a = k * 2.0 * math.pi / 10.0
        px, py = math.cos(a) * 0.45 * s, math.sin(a) * 0.45 * s
        xf = Matrix.Translation(pos + Vector((px, py, 0.13 * s))) @ Euler((0.35 * math.sin(a), -0.35 * math.cos(a), a)).to_matrix().to_4x4() @ Matrix.Diagonal((0.06 * s, 0.13 * s, 0.10 * s, 1.0))
        res = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf)
        tag_faces(bm, set(res["verts"]), m_lotus_tip if k % 2 == 0 else m_lotus, smooth=True)
    # Crossed lotus legs + knees
    xf_leg = Matrix.Translation(pos + Vector((0, -0.02 * s, 0.30 * s))) @ Matrix.Diagonal((0.40 * s, 0.25 * s, 0.13 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.0, matrix=xf_leg)
    tag_faces(bm, set(res["verts"]), m_gold, smooth=True)
    for sx in (-0.28, 0.28):
        xf_kn = Matrix.Translation(pos + Vector((sx * s, -0.07 * s, 0.31 * s))) @ Matrix.Diagonal((0.16 * s, 0.17 * s, 0.12 * s, 1.0))
        res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0, matrix=xf_kn)
        tag_faces(bm, set(res["verts"]), m_gold, smooth=True)
    # Meditating hands folded on lap
    xf_hd_lap = Matrix.Translation(pos + Vector((0, -0.18 * s, 0.36 * s))) @ Matrix.Diagonal((0.12 * s, 0.08 * s, 0.05 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=1.0, matrix=xf_hd_lap)
    tag_faces(bm, set(res["verts"]), m_gold, smooth=True)
    # Draped torso + broad shoulders + neck
    add_lathe(
        bm,
        [(0.18 * s, 0.32 * s), (0.21 * s, 0.44 * s), (0.25 * s, 0.60 * s), (0.23 * s, 0.68 * s), (0.11 * s, 0.75 * s), (0.085 * s, 0.79 * s)],
        16,
        m_gold,
        pos,
        smooth=True,
    )
    # Arms resting softly along sides to lap
    for sx in (-1.0, 1.0):
        add_cyl_between(bm, pos + Vector((sx * 0.23 * s, 0.0, 0.61 * s)), pos + Vector((sx * 0.27 * s, -0.05 * s, 0.42 * s)), 0.068 * s, 0.058 * s, 10, m_gold)
        add_cyl_between(bm, pos + Vector((sx * 0.27 * s, -0.05 * s, 0.42 * s)), pos + Vector((sx * 0.10 * s, -0.16 * s, 0.36 * s)), 0.055 * s, 0.044 * s, 10, m_gold)
    # Head
    xf_h = Matrix.Translation(pos + Vector((0, -0.01 * s, 0.90 * s))) @ Matrix.Diagonal((0.135 * s, 0.138 * s, 0.155 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=12, radius=1.0, matrix=xf_h)
    tag_faces(bm, set(res["verts"]), m_gold, smooth=True)
    # Elongated earlobes
    for sx in (-1.0, 1.0):
        xf_ear = Matrix.Translation(pos + Vector((sx * 0.145 * s, 0.0, 0.87 * s))) @ Matrix.Diagonal((0.028 * s, 0.032 * s, 0.092 * s, 1.0))
        res = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf_ear)
        tag_faces(bm, set(res["verts"]), m_gold, smooth=True)
    # Ushnisha topknot + small flame finial
    xf_kn2 = Matrix.Translation(pos + Vector((0, 0.0, 1.055 * s))) @ Matrix.Diagonal((0.072 * s, 0.072 * s, 0.065 * s, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1.0, matrix=xf_kn2)
    tag_faces(bm, set(res["verts"]), m_gold, smooth=True)
    add_cyl_between(bm, pos + Vector((0, 0, 1.09 * s)), pos + Vector((0, 0, 1.18 * s)), 0.035 * s, 0.004 * s, 8, m_gold)


def add_altar(bm, pos: Vector, w: float, d: float, h: float, m_lac: int, m_gold: int, m_bronze: int):
    """Multi-tier vermilion-lacquered Huế altar with gilded apron trim, censer and candlesticks."""
    # Base plinth
    add_box(bm, pos + Vector((0, 0, h * 0.14)), Vector((w * 1.08, d * 1.08, h * 0.28)), m_lac)
    # Body
    add_box(bm, pos + Vector((0, 0, h * 0.52)), Vector((w * 0.96, d * 0.92, h * 0.56)), m_lac)
    # Gilded front decorative frame panel
    add_box(bm, pos + Vector((0, -d * 0.47, h * 0.52)), Vector((w * 0.72, 0.04, h * 0.34)), m_gold)
    add_box(bm, pos + Vector((0, -d * 0.49, h * 0.52)), Vector((w * 0.62, 0.03, h * 0.24)), m_lac)
    # Molded overhanging altar top
    add_box(bm, pos + Vector((0, 0, h * 0.90)), Vector((w * 1.12, d * 1.12, h * 0.20)), m_lac)
    add_box(bm, pos + Vector((0, -d * 0.57, h * 0.90)), Vector((w * 1.12, 0.03, h * 0.10)), m_gold)
    # Tiny bronze censer centered on the front edge + 2 candlesticks
    cz = pos.z + h
    add_lathe(bm, [(0.05, 0.0), (0.09, 0.05), (0.08, 0.12), (0.10, 0.15), (0.07, 0.15)], 12, m_bronze, Vector((pos.x, pos.y - d * 0.38, cz)), smooth=True)
    for sx in (-1.0, 1.0):
        add_lathe(bm, [(0.055, 0.0), (0.025, 0.08), (0.045, 0.14), (0.022, 0.18), (0.022, 0.24)], 10, m_gold, Vector((pos.x + sx * w * 0.38, pos.y - d * 0.34, cz)), smooth=True)


def add_octa_roof(bm, r_eave, r_top, h, z0, m_tile, m_soffit, m_ridge):
    rot_z = math.pi / 8.0
    steps = [0.0, 0.16, 0.36, 0.62, 0.86, 1.0]
    prof = [(r_eave + (r_top - r_eave) * (u ** 0.82), z0 + h * (u ** 1.48)) for u in steps]
    prof_full = [(r_eave * 0.99, z0 - 0.11), (r_eave * 1.015, z0 - 0.03)] + prof
    add_lathe(bm, prof_full, 8, m_tile, rot_z=rot_z, smooth=False, cap_bottom=False, cap_top=True)
    add_lathe(bm, [(r_top * 0.65, z0 - 0.13), (r_eave * 0.985, z0 - 0.13), (r_eave * 0.995, z0 - 0.09)], 8, m_soffit, rot_z=rot_z, smooth=False, cap_bottom=True, cap_top=False)
    for k in range(8):
        a = rot_z + k * math.pi / 4.0
        for i in range(len(prof) - 1):
            r0, zz0 = prof[i]
            r1, zz1 = prof[i + 1]
            p0 = Vector((math.cos(a) * (r0 + 0.03), math.sin(a) * (r0 + 0.03), zz0 + 0.04))
            p1 = Vector((math.cos(a) * (r1 + 0.03), math.sin(a) * (r1 + 0.03), zz1 + 0.04))
            add_box(bm, (p0 + p1) * 0.5, Vector((0.12, 0.12, (p1 - p0).length + 0.08)), m_ridge, rot=(p1 - p0).normalized().to_track_quat("Z", "X").to_euler())


def add_wall_eave_segment(bm, side_w: float, ap: float, h: float, ang_z: float, m_tile: int, m_soffit: int, m_ridge: int):
    """Downward-sloping tiled roof eave attached ONLY to one intact back/side octagonal face (flush hip ribs)."""
    xf = Euler((0, 0, ang_z)).to_matrix().to_4x4()
    y0, y1 = -(ap - 0.04), -(ap + 1.02)
    z0, z1 = h + 0.28, h - 0.14
    dy = y1 - y0
    dz = z1 - z0
    slope_len = math.hypot(dy, dz)
    # In local space (+Z up, -Y outward): positive X rotation tilts -Y downward (-Z)
    pitch = math.atan2(z0 - z1, abs(dy))
    rot = Euler((pitch, 0, ang_z))
    mid = xf @ Vector((0, (y0 + y1) * 0.5, (z0 + z1) * 0.5))
    add_box(bm, mid, Vector((side_w * 1.14, slope_len, 0.13)), m_tile, rot=rot)
    add_box(bm, mid + Vector((0, 0, -0.085)), Vector((side_w * 1.10, slope_len - 0.04, 0.06)), m_soffit, rot=rot)
    # Flush ridge ribs resting cleanly on top of the sloped eave edges
    for sx in (-1.0, 1.0):
        hp0 = xf @ Vector((sx * side_w * 0.50, y0, z0 + 0.08))
        hp1 = xf @ Vector((sx * side_w * 0.56, y1, z1 + 0.08))
        add_cyl_between(bm, hp0, hp1, 0.055, 0.065, 6, m_ridge, smooth=False)


def build():
    col = reset_scene()

    m_brick = make_mat("TM_Brick", "#d98f74", roughness=0.78)
    m_stone = make_mat("TM_Stone", "#d4cbbd", roughness=0.80)
    m_stone_d = make_mat("TM_StoneDark", "#b7ae9f", roughness=0.84)
    m_inner = make_mat("TM_PlasterInner", "#ecd9b8", roughness=0.86)
    m_wood_d = make_mat("TM_WoodDark", "#5a3425", roughness=0.72)
    m_wood_w = make_mat("TM_WoodWarm", "#a8643a", roughness=0.68)
    m_ladder = make_mat("TM_LadderWood", "#dfa149", roughness=0.62)
    m_tile = make_mat("TM_RoofTile", "#b34730", roughness=0.68)
    m_soffit = make_mat("TM_Lacquer", "#8f2c24", roughness=0.65)
    m_gold = make_mat("TM_Gold", "#f2be35", roughness=0.35, metallic=0.75)
    m_bronze = make_mat("TM_Bronze", "#7d613b", roughness=0.42, metallic=0.72)
    m_lotus = make_mat("TM_Lotus", "#c0453a", roughness=0.70)
    m_lotus_tip = make_mat("TM_LotusTip", "#e27664", roughness=0.64)
    m_dark = make_mat("TM_DarkNiche", "#2e1f22", roughness=0.92)
    m_glow = make_mat("TM_LitGlow", "#ffc862", roughness=0.3, emission=1.8)
    m_stop = make_mat("TM_StopRed", "#e64539", roughness=0.4, emission=1.35)
    m_iron = make_mat("TM_Iron", "#413d42", roughness=0.5, metallic=0.65)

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

    root = bpy.data.objects.new("ThapPhuocDuyenCut", None)
    col.objects.link(root)

    # ---- 1. Base octagonal plinth (exact parity with thap_phuoc_duyen.glb)
    bm_base = bmesh.new()
    me_base = bpy.data.meshes.new("BaseMesh")
    b_st, b_sd = mat_idx(me_base, m_stone), mat_idx(me_base, m_stone_d)
    add_lathe(bm_base, [(6.85, 0.0), (6.52, 0.72), (6.42, 0.80)], 8, b_st, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_base, [(6.05, 0.78), (5.82, 1.44), (5.72, 1.52)], 8, b_st, rot_z=math.pi / 8.0, smooth=False)
    add_lathe(bm_base, [(5.78, 1.48), (5.82, 1.56), (5.72, 1.58)], 8, b_sd, rot_z=math.pi / 8.0, smooth=False)
    finish("Base", bm_base, me_base, parent=root)

    # ---- 2. Main cutaway body (walls, slabs, rafters, spiral stairs 1->5, altars, Buddhas, roof)
    bm = bmesh.new()
    me = bpy.data.meshes.new("CutBodyMesh")
    i_br = mat_idx(me, m_brick)
    i_st = mat_idx(me, m_stone)
    i_sd = mat_idx(me, m_stone_d)
    i_in = mat_idx(me, m_inner)
    i_wd = mat_idx(me, m_wood_d)
    i_ww = mat_idx(me, m_wood_w)
    i_ti = mat_idx(me, m_tile)
    i_so = mat_idx(me, m_soffit)
    i_go = mat_idx(me, m_gold)
    i_bz = mat_idx(me, m_bronze)
    i_lo = mat_idx(me, m_lotus)
    i_lt = mat_idx(me, m_lotus_tip)
    i_dk = mat_idx(me, m_dark)
    i_ir = mat_idx(me, m_iron)

    tiers = []
    z_acc = 1.50
    for i in range(7):
        r = 4.9 - 0.5 * i
        h = 2.8 - 0.17 * i
        tiers.append((r, h, z_acc))
        z_acc += h + 0.28

    # Separate removable ladder mesh
    bm_lad = bmesh.new()
    me_lad = bpy.data.meshes.new("LadderMesh")
    la_w, la_i = mat_idx(me_lad, m_ladder), mat_idx(me_lad, m_iron)

    # Separate stair-dot positions (to export cleanly)
    dot_positions: list[Vector] = []
    stop_pos = Vector((0, 0, 0))

    for i, (r, h, z0) in enumerate(tiers):
        ap = r * math.cos(math.pi / 8.0)
        side = 2.0 * r * math.sin(math.pi / 8.0)
        wall_t = 0.42
        big = i == 6

        # Floor slab (stone rim + warm interior floor)
        add_partial_octa_slab(bm, r, z0 - 0.24, 0.24, i_st, i_sd)

        # Back & side octagonal walls (keep k=2..6, leaving front 3 faces k=7, 0, 1 wide open!)
        # In Blender coords where k=0 faces -Y: ang = k * pi/4
        for k in range(2, 7):
            ang = k * math.pi / 4.0
            xf = Euler((0, 0, ang)).to_matrix().to_4x4()
            # Outer brick wall
            add_box(bm, xf @ Vector((0, -(ap - wall_t * 0.25), z0 + h * 0.5)), Vector((side + 0.08, wall_t * 0.5, h)), i_br, rot=Euler((0, 0, ang)))
            # Inner cream plaster wall (distinct material so cutaway walls read clearly!)
            add_box(bm, xf @ Vector((0, -(ap - wall_t * 0.72), z0 + h * 0.5)), Vector((side - 0.06, wall_t * 0.44, h - 0.02)), i_in, rot=Euler((0, 0, ang)))
            # Outer stone base plinth & top cornice per face
            add_box(bm, xf @ Vector((0, -(ap + 0.05), z0 + 0.12)), Vector((side + 0.12, 0.14, 0.24)), i_st, rot=Euler((0, 0, ang)))
            add_box(bm, xf @ Vector((0, -(ap + 0.08), z0 + h - 0.04)), Vector((side + 0.18, 0.20, 0.18)), i_st, rot=Euler((0, 0, ang)))
            # Exterior arched back/side niche or diagonal medallion window
            if k % 2 == 0:
                nw, nh = max(0.75, 1.25 - i * 0.08), min(h - 0.55, 1.75 - i * 0.10)
                add_arch_slab(bm, nw + 0.28, nh + 0.14, 0.12, i_st, xf @ Matrix.Translation((0, -(ap + 0.06), z0 + 0.34)), segs=10)
                add_arch_slab(bm, nw, nh, 0.12, i_dk, xf @ Matrix.Translation((0, -(ap + 0.10), z0 + 0.36)), segs=10)
            else:
                xf_w = xf @ Matrix.Translation((0, -(ap + 0.06), z0 + h * 0.55)) @ Euler((math.pi / 2.0, 0, 0)).to_matrix().to_4x4()
                res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14, radius1=0.34, radius2=0.32, depth=0.14, matrix=xf_w)
                tag_faces(bm, set(res["verts"]), i_st, smooth=False)
                xf_h = xf @ Matrix.Translation((0, -(ap + 0.11), z0 + h * 0.55)) @ Euler((math.pi / 2.0, 0, 0)).to_matrix().to_4x4()
                res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14, radius1=0.22, radius2=0.22, depth=0.14, matrix=xf_h)
                tag_faces(bm, set(res["verts"]), i_dk, smooth=False)
            # Thick tile eave segment on intact wall
            add_wall_eave_segment(bm, side, ap, z0 + h, ang, i_ti, i_so, i_sd)

        # Clean masonry cut-end pilasters at the two sliced edges (between k=1/2 and k=6/7)
        for cut_ang in (math.pi * 0.375, math.pi * 1.625):
            px = math.sin(cut_ang) * (r * 0.96)
            py = -math.cos(cut_ang) * (r * 0.96)
            add_box(bm, Vector((px, py, z0 + h * 0.5)), Vector((0.36, 0.36, h + 0.04)), i_st, rot=Euler((0, 0, cut_ang)))
            # Thin warm brick core stripe on the cut face
            add_box(bm, Vector((px, py - 0.02, z0 + h * 0.5)), Vector((0.22, 0.39, h - 0.02)), i_br, rot=Euler((0, 0, cut_ang)))

        # Interior ceiling timber beams (adds huge architectural depth!)
        for bx_f in (-0.38, 0.0, 0.38):
            add_box(bm, Vector((bx_f * ap, 0.15 * ap, z0 + h - 0.08)), Vector((0.14, ap * 1.25, 0.16)), i_wd)

        # Left side: carved spiral staircase (tiers 1..5 -> stops at floor 6!)
        sx = -ap * 0.35
        sy = 0.20
        rs = min(1.88, ap * 0.46)
        if i < 5:
            # Dark floor hatch shadow right above staircase to read as a real stairwell opening
            add_lathe(bm, [(rs * 0.88, z0 + h - 0.01), (rs * 0.88, z0 + h + 0.01)], 12, i_dk, Vector((sx, sy, 0)), smooth=False)
            # Turned central mahogany newel post + collars
            add_cyl_between(bm, Vector((sx, sy, z0)), Vector((sx, sy, z0 + h + 0.30)), 0.16, 0.14, 14, i_wd)
            add_lathe(bm, [(0.24, z0), (0.22, z0 + 0.14), (0.16, z0 + 0.22)], 12, i_go, Vector((sx, sy, 0)), smooth=True)
            add_lathe(bm, [(0.16, z0 + h + 0.12), (0.21, z0 + h + 0.20), (0.15, z0 + h + 0.30)], 12, i_go, Vector((sx, sy, 0)), smooth=True)
            n_steps = 14
            prev_rail = None
            for q in range(n_steps):
                a = -0.25 + (q / n_steps) * math.pi * 1.88
                step_z = z0 + ((q + 1) / n_steps) * (h + 0.24)
                # Wedge-like thick wooden tread + riser trim
                tread_x = sx + math.cos(a) * (rs * 0.56)
                tread_y = sy + math.sin(a) * (rs * 0.56)
                add_box(bm, Vector((tread_x, tread_y, step_z - 0.06)), Vector((rs * 0.92, 0.52, 0.12)), i_ww if q % 2 == 0 else i_wd, rot=Euler((0, 0, a)))
                # Turned wooden baluster + outer curving handrail
                bal_x = sx + math.cos(a) * (rs * 0.94)
                bal_y = sy + math.sin(a) * (rs * 0.94)
                p_bal_top = Vector((bal_x, bal_y, step_z + 0.68))
                add_cyl_between(bm, Vector((bal_x, bal_y, step_z)), p_bal_top, 0.032, 0.028, 6, i_wd)
                if prev_rail is not None:
                    add_cyl_between(bm, prev_rail, p_bal_top, 0.052, 0.052, 8, i_so)
                prev_rail = p_bal_top
                # Collect 4 guide-dot positions per tier (total 20 dots from tier 1 -> floor 6)
                if q in (1, 5, 9, 13):
                    dot_positions.append(Vector((sx + math.cos(a) * (rs * 0.62), sy + math.sin(a) * (rs * 0.62), step_z + 0.24)))

        if i == 5:
            # Floor 6: NO fixed spiral stairs! Dark hatch cutout in the ceiling of Tier 6 + stop mark position
            stop_pos = Vector((sx, sy - 0.10, z0 + 0.06))
            # Timber-framed square ceiling hatch up into Tier 7 (kept clear left of Tier 7 altar!)
            hx, hy, hz = sx * 1.18, -0.18, z0 + h + 0.02
            add_box(bm, Vector((hx, hy, hz - 0.02)), Vector((0.92, 0.88, 0.08)), i_dk)
            for dx_f in (-0.49, 0.49):
                add_box(bm, Vector((hx + dx_f, hy, hz)), Vector((0.10, 1.02, 0.13)), i_wd)
            for dy_f in (-0.46, 0.46):
                add_box(bm, Vector((hx, hy + dy_f, hz)), Vector((1.10, 0.10, 0.13)), i_wd)
            # Removable mortised wooden ladder (separate object Ladder_6_7)
            p_bot_l = Vector((sx - 0.28, sy - 0.78, z0 + 0.02))
            p_bot_r = Vector((sx + 0.28, sy - 0.78, z0 + 0.02))
            p_top_l = Vector((hx - 0.26, hy + 0.04, z0 + h + 0.72))
            p_top_r = Vector((hx + 0.26, hy + 0.04, z0 + h + 0.72))
            add_cyl_between(bm_lad, p_bot_l, p_top_l, 0.058, 0.050, 10, la_w)
            add_cyl_between(bm_lad, p_bot_r, p_top_r, 0.058, 0.050, 10, la_w)
            # Iron foot shoes
            add_cyl_between(bm_lad, p_bot_l, p_bot_l + Vector((0, 0.04, 0.14)), 0.064, 0.062, 8, la_i)
            add_cyl_between(bm_lad, p_bot_r, p_bot_r + Vector((0, 0.04, 0.14)), 0.064, 0.062, 8, la_i)
            for q in range(1, 8):
                u = q / 8.0
                rl = p_bot_l.lerp(p_top_l, u)
                rr = p_bot_r.lerp(p_top_r, u)
                add_cyl_between(bm_lad, rl, rr, 0.036, 0.036, 8, la_w)
                add_cyl_between(bm_lad, rl + Vector((-0.08, 0, 0)), rl + Vector((0.02, 0, 0)), 0.022, 0.022, 6, la_i)
                add_cyl_between(bm_lad, rr + Vector((-0.02, 0, 0)), rr + Vector((0.08, 0, 0)), 0.022, 0.022, 6, la_i)

        # Right side (slightly right of center on Tier 7 so hatch stays completely clear!): sculpted Huế altar + lotus throne + Buddha
        bx = 0.24 if big else ap * 0.39
        by = ap * (0.42 if big else 0.36)
        altar_h = 0.44
        add_altar(bm, Vector((bx, by, z0)), 1.32 if big else 1.18, 0.66 if big else 0.62, altar_h, i_so, i_go, i_bz)
        add_buddha_hd(bm, Vector((bx, by + 0.04, z0 + altar_h)), 1.04 if big else 0.96, i_go, i_lo, i_lt)

        # Tier 7 carved gilded sanctuary back-screen (aligned with altar)
        if big:
            add_box(bm, Vector((bx, by + 0.56, z0 + 0.94)), Vector((1.78, 0.10, 1.66)), i_so)
            add_box(bm, Vector((bx, by + 0.50, z0 + 0.94)), Vector((1.56, 0.04, 1.44)), i_go)
            add_box(bm, Vector((bx, by + 0.47, z0 + 0.94)), Vector((1.38, 0.04, 1.26)), i_so)
            # Crown roof + gilded lotus finial (matches thap_phuoc_duyen.glb top silhouette!)
            add_lathe(bm, [(r * 1.06, z0 + h), (r * 1.12, z0 + h + 0.18), (r * 1.04, z0 + h + 0.24)], 8, i_st, rot_z=math.pi / 8.0, smooth=False)
            add_octa_roof(bm, r * 1.32, 0.34, 1.50, z0 + h + 0.24, i_ti, i_so, i_go)
            add_lathe(
                bm,
                [
                    (0.46, z0 + h + 1.72),
                    (0.32, z0 + h + 1.88),
                    (0.18, z0 + h + 2.04),
                    (0.38, z0 + h + 2.28),
                    (0.36, z0 + h + 2.50),
                    (0.16, z0 + h + 2.70),
                    (0.20, z0 + h + 2.90),
                    (0.06, z0 + h + 3.30),
                    (0.01, z0 + h + 3.70),
                ],
                16,
                i_go,
                smooth=True,
            )

        # ---- Separate per-tier lit sconces/lanterns (Tier_01_Lit .. Tier_07_Lit)
        bm_lit = bmesh.new()
        me_lit = bpy.data.meshes.new(f"Tier_{i+1:02d}_LitMesh")
        lg_i = mat_idx(me_lit, m_glow)
        lb_i = mat_idx(me_lit, m_bronze)
        for sx_l in (-ap * 0.56, ap * 0.56):
            lp = Vector((sx_l, ap * 0.36, z0 + h - 0.42))
            add_cyl_between(bm_lit, Vector((sx_l, ap * 0.36, z0 + h - 0.08)), lp + Vector((0, 0, 0.14)), 0.02, 0.02, 6, lb_i)
            res = bmesh.ops.create_uvsphere(bm_lit, u_segments=12, v_segments=8, radius=0.14, matrix=Matrix.Translation(lp))
            tag_faces(bm_lit, set(res["verts"]), lg_i, smooth=True)
        finish(f"Tier_{i+1:02d}_Lit", bm_lit, me_lit, parent=root)

        # ---- Separate sculpted golden halo ring behind each Buddha (Tier_01_Halo .. Tier_07_Halo)
        bm_ha = bmesh.new()
        me_ha = bpy.data.meshes.new(f"Tier_{i+1:02d}_HaloMesh")
        ha_i = mat_idx(me_ha, m_glow)
        halo_c = Vector((bx, by + 0.24, z0 + altar_h + (0.86 if big else 0.72)))
        add_torus_ring(bm_ha, halo_c, 0.64 if big else 0.48, 0.055 if big else 0.045, 24, 10, ha_i)
        finish(f"Tier_{i+1:02d}_Halo", bm_ha, me_ha, parent=root)

    # ---- Tier_07_Aura (large soft golden backdrop disc)
    r6, h6, z6 = tiers[6]
    bm_au = bmesh.new()
    me_au = bpy.data.meshes.new("Tier_07_AuraMesh")
    au_i = mat_idx(me_au, m_glow)
    xf_au = Matrix.Translation(Vector((0.24, r6 * math.cos(math.pi / 8.0) * 0.42 + 0.34, z6 + 1.16))) @ Euler((math.pi / 2.0, 0, 0)).to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm_au, cap_ends=True, cap_tris=False, segments=28, radius1=1.35, radius2=1.35, depth=0.04, matrix=xf_au)
    tag_faces(bm_au, set(res["verts"]), au_i, smooth=False)
    finish("Tier_07_Aura", bm_au, me_au, parent=root)

    # ---- Finish CutBody & Ladder_6_7
    finish("CutBody", bm, me, parent=root)
    finish("Ladder_6_7", bm_lad, me_lad, parent=root)

    # ---- Stair guide dots (Stair_Dot_01 .. N)
    for idx, dp in enumerate(dot_positions):
        bm_d = bmesh.new()
        me_d = bpy.data.meshes.new(f"StairDot_{idx+1:02d}_Mesh")
        di = mat_idx(me_d, m_glow)
        res = bmesh.ops.create_uvsphere(bm_d, u_segments=10, v_segments=8, radius=0.13, matrix=Matrix.Translation(dp))
        tag_faces(bm_d, set(res["verts"]), di, smooth=True)
        finish(f"Stair_Dot_{idx+1:02d}", bm_d, me_d, parent=root)

    # ---- Red stop mark on floor 6 (StopMark_T6)
    bm_sm = bmesh.new()
    me_sm = bpy.data.meshes.new("StopMarkMesh")
    si = mat_idx(me_sm, m_stop)
    add_torus_ring(bm_sm, stop_pos, 0.72, 0.08, 24, 10, si, rot=Euler((math.pi / 2.0, 0, 0)))
    for ang_x in (math.pi / 4.0, -math.pi / 4.0):
        add_box(bm_sm, stop_pos + Vector((0, 0, 0.02)), Vector((1.16, 0.16, 0.12)), si, rot=Euler((0, 0, ang_x)))
    finish("StopMark_T6", bm_sm, me_sm, parent=root)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_materials="EXPORT",
    )
    print(f"Exported {GLB_OUT} ({os.path.getsize(GLB_OUT):,} bytes)")
    print(f"Stair dots: {len(dot_positions)}, Objects: {len(bpy.data.objects)}")


build()

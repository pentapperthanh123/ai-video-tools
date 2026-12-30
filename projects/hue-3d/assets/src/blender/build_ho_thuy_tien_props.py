"""Build V3 TEXTURE-PAINTED Hero Asset 3 for EP13 (Hồ Thủy Tiên):
  - Park_Gate         : Photo-exact entrance portal (`commons_02.jpg`) with packed weathered
                        moss-streaked cream-yellow concrete UVs (`htt_gate_cream.png`), faded
                        cyan top billboard UVs (`htt_gate_billboard.png`), 3D royal-blue block
                        letters "HỒ THỦY T  ÊN" (iconic missing I!), mullioned ticket booth
                        windows, red-white barrier arms & sawhorses!
  - MV_FilmRig        : Cinema tripod spotlights with glowing cones + dolly camera on South promenade
  - Crane_System      : Construction crane on East barge + swinging iron wrecking ball hovering
                        inches from the newly sculpted roaring dragon snout!

Output:
  projects/hue-3d/assets/src/blender/ho_thuy_tien_props.blend
  projects/hue-3d/assets/public/models/ho_thuy_tien_props.glb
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

OUT_BLEND = HERE / "ho_thuy_tien_props.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "ho_thuy_tien_props.glb"


def reset_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.images):
        for item in list(col):
            try:
                col.remove(item)
            except Exception:
                pass


def make_mat(name: str, rgba: tuple[float, float, float, float], rough=0.70, metal=0.15):
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return m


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


def add_cyl(bm, center, r1, r2, depth, segs, m_idx, rot=None, smooth=True):
    c = Vector(center)
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(c) @ rmat
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=depth, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth)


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


def add_sphere(bm, center, r, m_idx, segs=16, rings=10, smooth=True):
    mat = Matrix.Translation(Vector(center))
    res = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth)


def finish_obj(name: str, bm, mats, parent=None, loc=(0.0, 0.0, 0.0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for m in mats:
        mesh.materials.append(m)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    bpy.context.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def add_3d_text_mesh(name: str, text_str: str, size: float, extrude: float, loc, mat, parent):
    bpy.ops.object.text_add(location=loc, rotation=(math.pi / 2, 0, 0))
    txt_obj = bpy.context.active_object
    txt_obj.name = name
    txt_obj.data.body = text_str
    txt_obj.data.size = size
    txt_obj.data.extrude = extrude
    txt_obj.data.align_x = "CENTER"
    txt_obj.data.align_y = "CENTER"
    txt_obj.data.resolution_u = 4
    for fpath in (r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeuib.ttf"):
        if Path(fpath).is_file():
            txt_obj.data.font = bpy.data.fonts.load(fpath)
            break
    bpy.context.view_layer.objects.active = txt_obj
    txt_obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mesh_obj = bpy.context.active_object
    mesh_obj.data.materials.clear()
    mesh_obj.data.materials.append(mat)
    mesh_obj.parent = parent
    mesh_obj.select_set(False)
    return mesh_obj


def build_all():
    reset_scene()

    img_gate = texgen.gen_gate_cream(1024)
    img_bill = texgen.gen_gate_billboard(1024)

    m_cream = texgen.make_textured_mat("HT_GateCream", img_gate, rough=0.84, metal=0.0)
    m_cream_dk = make_mat("HT_GateConcreteDk", (0.52, 0.51, 0.45, 1.0), rough=0.88, metal=0.0)
    m_sign_cyan = texgen.make_textured_mat("HT_GateBillboard", img_bill, rough=0.55, metal=0.0)
    m_letter_blue = make_mat("HT_LetterBlue", (0.09, 0.28, 0.66, 1.0), rough=0.42, metal=0.15)
    m_rust = make_mat("HT_RustIron", (0.42, 0.22, 0.14, 1.0), rough=0.82, metal=0.45)
    m_steel = make_mat("HT_DarkSteel", (0.16, 0.18, 0.22, 1.0), rough=0.48, metal=0.65)
    m_crane_y = make_mat("HT_CraneYellow", (0.94, 0.70, 0.12, 1.0), rough=0.45, metal=0.20)
    m_tape_red = make_mat("HT_BarrierRed", (0.88, 0.18, 0.16, 1.0), rough=0.55, metal=0.0)
    m_tape_w = make_mat("HT_BarrierWhite", (0.94, 0.94, 0.92, 1.0), rough=0.55, metal=0.0)
    m_glass = make_mat("HT_Glass", (0.46, 0.68, 0.80, 1.0), rough=0.18, metal=0.0)
    m_spot_glow = make_mat("HT_SpotGlow", (1.0, 0.92, 0.66, 1.0), rough=0.10, metal=0.0)
    m_spot_beam = make_mat("HT_SpotBeam", (1.0, 0.92, 0.66, 1.0), rough=0.10, metal=0.0)
    m_warn_red = make_mat("HT_WarnRedGlow", (1.0, 0.20, 0.16, 1.0), rough=0.15, metal=0.0)

    mats = [
        m_cream, m_cream_dk, m_sign_cyan, m_letter_blue, m_rust, m_steel,
        m_crane_y, m_tape_red, m_tape_w, m_glass, m_spot_glow, m_spot_beam, m_warn_red,
    ]
    (I_CR, I_CRD, I_CY, I_LB, I_RST, I_STL, I_CRN, I_TR, I_TW, I_GL, I_SGL, I_SBM, I_WRN) = range(len(mats))

    root = bpy.data.objects.new("HoThuyTien_PropsRoot", None)
    bpy.context.collection.objects.link(root)

    # ------------------------------------------------------------------
    # 1. PARK_GATE: Photo-accurate entrance portal (`commons_02.jpg`)!
    # ------------------------------------------------------------------
    gate_grp = bpy.data.objects.new("Park_Gate", None)
    gate_grp.location = Vector((-24.0, -45.0, 1.48))
    bpy.context.collection.objects.link(gate_grp)
    gate_grp.parent = root

    bm_gp = bmesh.new()
    # Left square columns
    add_box(bm_gp, (-4.1, 0, 2.2), (0.95, 0.95, 4.4), I_CR, bevel=0.05, uv_scale=0.18)
    add_box(bm_gp, (-6.8, 0, 2.2), (0.85, 0.85, 4.4), I_CR, bevel=0.05, uv_scale=0.18)
    # Right ticket booth pavilion with recessed dark glass windows + steel mullions + stone planter curb!
    add_box(bm_gp, (4.4, 0.4, 1.85), (3.4, 3.2, 3.7), I_CR, bevel=0.06, uv_scale=0.22)
    add_box(bm_gp, (4.4, -1.24, 1.95), (2.4, 0.12, 1.55), I_STL)
    add_box(bm_gp, (4.4, -1.27, 1.95), (2.22, 0.08, 1.38), I_GL)
    for mx in (3.65, 4.40, 5.15):
        add_box(bm_gp, (mx, -1.30, 1.95), (0.06, 0.08, 1.42), I_STL)
    add_box(bm_gp, (4.4, -1.30, 1.95), (2.28, 0.08, 0.06), I_STL)
    add_box(bm_gp, (2.68, 0.4, 1.95), (0.12, 2.2, 1.55), I_STL)
    add_box(bm_gp, (2.65, 0.4, 1.95), (0.08, 2.02, 1.38), I_GL)
    add_box(bm_gp, (4.4, 0.4, 0.25), (3.8, 3.6, 0.50), I_CRD, bevel=0.04)
    add_box(bm_gp, (8.8, 0, 2.2), (0.85, 0.85, 4.4), I_CR, bevel=0.05, uv_scale=0.18)

    # Wide horizontal cream-yellow portal lintel with weathered drip UVs
    add_box(bm_gp, (0.5, 0, 4.55), (17.5, 1.25, 1.45), I_CR, bevel=0.06, uv_scale=0.16)
    # Angled modernist concrete wing fins
    for sx, tilt in ((-4.3, -0.35), (4.3, 0.35)):
        add_box(bm_gp, (sx, 0, 6.25), (0.55, 1.45, 2.85), I_CR, rot=Euler((0, tilt, 0)), bevel=0.05, uv_scale=0.22)
    # Faded bright-cyan billboard panel on rusted truss with exact 0..1 front UV!
    add_box(bm_gp, (0.0, -0.10, 7.15), (7.6, 0.16, 1.55), I_RST, bevel=0.02)
    uv_gp = bm_gp.loops.layers.uv.verify()
    v0 = bm_gp.verts.new((-3.75, -0.20, 6.40))
    v1 = bm_gp.verts.new((3.75, -0.20, 6.40))
    v2 = bm_gp.verts.new((3.75, -0.20, 7.90))
    v3 = bm_gp.verts.new((-3.75, -0.20, 7.90))
    fb = bm_gp.faces.new((v0, v1, v2, v3))
    fb.material_index = I_CY
    fb.smooth = False
    for lp, uv in zip(fb.loops, ((0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0))):
        lp[uv_gp].uv = uv
    for bx in (-3.2, -1.6, 0.0, 1.6, 3.2):
        add_cyl(bm_gp, (bx, -0.15, 5.85), 0.06, 0.06, 1.4, 6, I_RST)
    add_box(bm_gp, (0.0, -0.15, 5.75), (7.5, 0.14, 0.14), I_RST)

    # Small white "NO VISITORS" notice board
    add_box(bm_gp, (5.8, -1.55, 1.45), (0.85, 0.10, 1.05), I_TW, bevel=0.02)
    add_box(bm_gp, (5.8, -1.61, 1.70), (0.68, 0.04, 0.24), I_TR)
    finish_obj("Gate_PortalArch", bm_gp, mats, gate_grp)

    add_3d_text_mesh("Gate_TitleTop", "TRUNG TÂM VUI CHƠI GIẢI TRÍ", 0.42, 0.08, (0.0, -0.66, 5.02), m_cream_dk, gate_grp)
    add_3d_text_mesh("Gate_TitleMain", "HỒ THỦY T  ÊN", 0.92, 0.14, (0.0, -0.68, 4.30), m_letter_blue, gate_grp)

    # AUTHENTIC DOUBLE SWINGING RUSTED-IRON PARK GATES (`Gate_LeafL` + `Gate_LeafR`) that swing shut
    # cleanly from open (±1.35 rad) to closed (0 rad) meeting flush at X = -0.46 right under "HỒ THỦY T ÊN"!
    bm_bl = bmesh.new()
    leaf_w = 3.12
    add_box(bm_bl, (leaf_w * 0.5, 0.0, 2.32), (leaf_w, 0.12, 0.14), I_RST, bevel=0.015)
    add_box(bm_bl, (leaf_w * 0.5, 0.0, 0.28), (leaf_w, 0.12, 0.14), I_RST, bevel=0.015)
    add_box(bm_bl, (leaf_w * 0.5, 0.0, 1.32), (leaf_w, 0.10, 0.12), I_RST, bevel=0.01)
    add_box(bm_bl, (0.08, 0.0, 1.30), (0.14, 0.14, 2.22), I_RST, bevel=0.015)
    add_box(bm_bl, (leaf_w - 0.06, 0.0, 1.30), (0.12, 0.14, 2.22), I_RST, bevel=0.015)
    for k in range(10):
        px = 0.28 + k * 0.285
        add_cyl(bm_bl, (px, 0.0, 1.32), 0.032, 0.032, 2.15, 6, I_RST)
        add_cyl(bm_bl, (px, 0.0, 2.48), 0.055, 0.008, 0.22, 6, I_STL)
    for k in range(4):
        add_box(bm_bl, (0.42 + k * 0.72, -0.08, 1.32), (0.72, 0.06, 0.22), I_TR if k % 2 == 0 else I_TW)
    finish_obj("Gate_LeafL", bm_bl, mats, gate_grp, loc=(-3.62, -0.15, 0.0))

    bm_br = bmesh.new()
    add_box(bm_br, (-leaf_w * 0.5, 0.0, 2.32), (leaf_w, 0.12, 0.14), I_RST, bevel=0.015)
    add_box(bm_br, (-leaf_w * 0.5, 0.0, 0.28), (leaf_w, 0.12, 0.14), I_RST, bevel=0.015)
    add_box(bm_br, (-leaf_w * 0.5, 0.0, 1.32), (leaf_w, 0.10, 0.12), I_RST, bevel=0.01)
    add_box(bm_br, (-0.08, 0.0, 1.30), (0.14, 0.14, 2.22), I_RST, bevel=0.015)
    add_box(bm_br, (-leaf_w + 0.06, 0.0, 1.30), (0.12, 0.14, 2.22), I_RST, bevel=0.015)
    for k in range(10):
        px = -0.28 - k * 0.285
        add_cyl(bm_br, (px, 0.0, 1.32), 0.032, 0.032, 2.15, 6, I_RST)
        add_cyl(bm_br, (px, 0.0, 2.48), 0.055, 0.008, 0.22, 6, I_STL)
    for k in range(4):
        add_box(bm_br, (-0.42 - k * 0.72, -0.08, 1.32), (0.72, 0.06, 0.22), I_TW if k % 2 == 0 else I_TR)
    finish_obj("Gate_LeafR", bm_br, mats, gate_grp, loc=(2.70, -0.15, 0.0))

    # HEAVY STEEL CHAIN + BRASS PADLOCK + BOLD RED CLOSURE SIGN + TWIN BARRICADES snapping onto closed gate!
    bm_ch = bmesh.new()
    cx_lock = -0.46
    for k in range(7):
        add_box(bm_ch, (cx_lock - 0.36 + k * 0.12, -0.26, 1.32 + (k % 2) * 0.04), (0.16, 0.10, 0.14), I_STL, rot=Euler((0, 0.4 * (k % 2), 0)))
    add_box(bm_ch, (cx_lock, -0.32, 1.05), (0.34, 0.16, 0.38), I_CRN, bevel=0.04)
    add_cyl(bm_ch, (cx_lock - 0.09, -0.32, 1.30), 0.04, 0.04, 0.22, 6, I_STL)
    add_cyl(bm_ch, (cx_lock + 0.09, -0.32, 1.30), 0.04, 0.04, 0.22, 6, I_STL)
    add_box(bm_ch, (cx_lock, -0.32, 1.40), (0.22, 0.08, 0.07), I_STL)
    add_box(bm_ch, (cx_lock, -0.30, 1.88), (2.25, 0.08, 0.68), I_TW, bevel=0.02)
    add_box(bm_ch, (cx_lock, -0.34, 1.88), (2.06, 0.05, 0.50), I_TR, bevel=0.015)
    for sx in (-1.95, 1.05):
        add_box(bm_ch, (sx, -1.25, 0.62), (1.35, 0.12, 0.22), I_TR)
        add_box(bm_ch, (sx, -1.25, 0.90), (1.35, 0.12, 0.22), I_TW)
        for lx in (-0.54, 0.54):
            add_rod(bm_ch, (sx + lx, -1.25, 1.05), (sx + lx, -1.52, 0.0), 0.045, 0.04, 6, I_RST)
            add_rod(bm_ch, (sx + lx, -1.25, 1.05), (sx + lx, -0.98, 0.0), 0.045, 0.04, 6, I_RST)
    finish_obj("Gate_Chain", bm_ch, mats, gate_grp)

    # ------------------------------------------------------------------
    # 2. MV_FILMRIG (Cinema spotlights + dolly rig for s08 night shoot)
    # ------------------------------------------------------------------
    mv_grp = bpy.data.objects.new("MV_FilmRig", None)
    mv_grp.location = Vector((-6.5, -34.5, 1.56))
    bpy.context.collection.objects.link(mv_grp)
    mv_grp.parent = root

    bm_mv = bmesh.new()
    # Aim twin golden cinema searchlights crisscrossing UP into the night sky behind/above the dragon (never washing out dragon face!)
    for sx, sy, yaw in ((-4.4, 0.4, -0.36), (4.6, 0.8, 0.34)):
        for a in (0, 2.09, 4.18):
            add_rod(bm_mv, (sx, sy, 1.5), (sx + math.cos(a) * 0.95, sy + math.sin(a) * 0.95, 0.0), 0.045, 0.038, 6, I_STL)
        add_cyl(bm_mv, (sx, sy, 2.3), 0.05, 0.045, 2.4, 8, I_STL)
        add_box(bm_mv, (sx, sy, 3.55), (0.82, 0.92, 0.72), I_STL, rot=Euler((0.56, 0, yaw)), bevel=0.04)
        add_box(bm_mv, (sx, sy + 0.46, 3.82), (0.64, 0.10, 0.56), I_SGL, rot=Euler((0.56, 0, yaw)))
        beam_dir = Vector((-math.sin(yaw) * 0.82, math.cos(yaw) * 0.82, 0.57)).normalized()
        add_rod(bm_mv, Vector((sx, sy, 3.72)) + beam_dir * 0.6, Vector((sx, sy, 3.72)) + beam_dir * 38.0, 0.34, 2.6, 16, I_SBM, smooth=True)

    for dy in (-0.50, 0.50):
        add_rod(bm_mv, (-2.0, dy, 0.06), (2.0, dy, 0.06), 0.045, 0.045, 6, I_STL)
    add_box(bm_mv, (0.0, 0.0, 0.30), (1.35, 1.12, 0.24), I_STL, bevel=0.03)
    add_cyl(bm_mv, (0.0, 0.0, 1.05), 0.095, 0.085, 1.35, 8, I_STL)
    add_box(bm_mv, (0.0, 0.0, 1.88), (0.52, 0.94, 0.48), I_STL, rot=Euler((0.28, 0, -0.14)), bevel=0.03)
    add_cyl(bm_mv, (0.10, 0.60, 2.08), 0.18, 0.24, 0.45, 12, I_STL, rot=Euler((math.pi / 2 + 0.28, 0, -0.14)))
    add_cyl(bm_mv, (0.0, -0.24, 2.26), 0.26, 0.26, 0.18, 14, I_STL, rot=Euler((0, math.pi / 2, -0.14)))
    finish_obj("MV_Equipment", bm_mv, mats, mv_grp)

    # ------------------------------------------------------------------
    # 3. CRANE & SWINGING WRECKING BALL (s09: Year of the Dragon 2024 climax!)
    # ------------------------------------------------------------------
    crane_grp = bpy.data.objects.new("Crane_System", None)
    bpy.context.collection.objects.link(crane_grp)
    crane_grp.parent = root

    bm_cr = bmesh.new()
    base_c = Vector((13.5, -11.5, 0.2))
    add_box(bm_cr, base_c, (6.5, 5.4, 1.2), I_STL, bevel=0.08)
    add_box(bm_cr, base_c + Vector((0, 0, 1.75)), (3.6, 4.0, 2.3), I_CRN, bevel=0.08)
    add_box(bm_cr, base_c + Vector((-1.25, 0.85, 1.95)), (1.15, 1.45, 1.15), I_STL)
    add_sphere(bm_cr, base_c + Vector((0, 0, 3.10)), 0.34, I_WRN, segs=12, rings=8)
    tip_c = Vector((6.6, -6.0, 22.0))
    p_start = base_c + Vector((-0.6, 0.4, 2.7))
    for off in (Vector((-0.48, -0.48, 0)), Vector((0.48, -0.48, 0)), Vector((0.0, 0.48, 0))):
        add_rod(bm_cr, p_start + off, tip_c + off * 0.45, 0.15, 0.11, 6, I_CRN)
    for k in range(9):
        u = (k + 0.5) / 9
        pm = p_start.lerp(tip_c, u)
        add_box(bm_cr, pm, (0.90 * (1 - u * 0.4), 0.90 * (1 - u * 0.4), 0.18), I_CRN)
    finish_obj("Crane_Base", bm_cr, mats, crane_grp)

    bm_wb = bmesh.new()
    add_rod(bm_wb, (0, 0, 0), (0, 0, -4.9), 0.09, 0.09, 8, I_STL)
    for k in range(11):
        add_box(bm_wb, (0, 0, -0.42 * k - 0.3), (0.25, 0.12, 0.30), I_STL, rot=Euler((0, 0, (k % 2) * 1.57)))
    add_sphere(bm_wb, (0, 0, -5.8), 1.35, I_STL, segs=18, rings=12)
    add_cyl(bm_wb, (0, 0, -5.8), 1.38, 1.38, 0.36, 18, I_CRN, smooth=True)
    finish_obj("Wrecking_Pendulum", bm_wb, mats, crane_grp, loc=(6.6, -6.0, 22.0))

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

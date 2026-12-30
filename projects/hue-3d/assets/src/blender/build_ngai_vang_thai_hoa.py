"""Master-Grade Hero Asset 1 for EP13 (and reusable for EP14/EP15):
Ngai vàng triều Nguyễn, Bửu tán 1923 mái cong chạm Cửu Long, Nội thất Điện Thái Hòa
(cột lim sơn son chạm rồng mây, đố bản nhất thi nhất họa, đèn lồng cung đình, nền gạch Bát Tràng),
14 mảnh vỡ gỗ hữu cơ có vát cạnh, Dây chắn nhung (2025), Hàng rào kính cường lực + camera an ninh (2026),
và Thùng gỗ bảo quản bảo tàng -> assets/public/models/ngai_vang_thai_hoa.glb

Art Direction: Rich architectural contrast (aged dark ironwood + warm ivory plaster + muted terracotta tiles
so the crimson-and-24K-gold Nguyen Dynasty Throne glows like a jewel in the center!).
Coordinate mapping (glTF export_yup=True): Blender (X, Y, Z) -> Three.js (X, Z, -Y).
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
BLEND_OUT = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "ngai_vang_thai_hoa.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "ngai_vang_thai_hoa.glb")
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


def make_mat(name: str, hex_col: str, roughness=0.72, metallic=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    h = hex_col.lstrip("#")
    rgb = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in rgb)
    bsdf.inputs["Base Color"].default_value = (*lin, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 0.99:
        bsdf.inputs["Alpha"].default_value = alpha
    mat.diffuse_color = (*lin, alpha)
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
    c = Vector(center)
    s = Vector(size)
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else (rot if rot is not None else Matrix.Identity(4))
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


def add_sphere(bm, center, r, m_idx, scale=(1.0, 1.0, 1.0), rot=None, segs=14, rings=10, smooth=True):
    c = Vector(center)
    rmat = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else Matrix.Identity(4)
    mat = Matrix.Translation(c) @ rmat @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r, matrix=mat)
    tag_faces(bm, res["verts"], m_idx, smooth=smooth)


def add_swept_tube(bm, pts, radii, segs, m_idx, smooth=True, cap=True):
    """Build a continuous watertight sculpted tube along 3D curve `pts` with varying `radii` (zero ball-joint seams!)."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    if n < 2:
        return
    rings = []
    prev_up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        if i == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            tan = (pts[i + 1] - pts[i - 1]).normalized()
        if abs(tan.dot(prev_up)) > 0.94:
            prev_up = Vector((1, 0, 0)) if abs(tan.x) < 0.8 else Vector((0, 1, 0))
        side = tan.cross(prev_up).normalized()
        up = side.cross(tan).normalized()
        prev_up = up
        r = radii[i] if isinstance(radii, (list, tuple)) else radii
        rx, ry = (r[0], r[1]) if isinstance(r, (list, tuple)) else (r, r)
        ring = []
        for k in range(segs):
            a = (k / segs) * math.tau
            v = bm.verts.new(p + side * (math.cos(a) * rx) + up * (math.sin(a) * ry))
            ring.append(v)
        rings.append(ring)

    new_faces = []
    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(segs):
            k2 = (k + 1) % segs
            try:
                f = bm.faces.new((r0[k], r0[k2], r1[k2], r1[k]))
                f.material_index = m_idx
                f.smooth = smooth
                new_faces.append(f)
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


def add_curved_roof_panel(bm, x0, x1, y0, y1, z_eave, z_top, sag, m_idx, nx=6, ny=6, thick=0.08):
    """Build a gracefully curved Vietnamese palace concave eave slope with real thickness."""
    # Pyramid/hipped concave roof spanning [-x1..x1, -y1..y1] at eave tapering to [-x0..x0, -y0..y0] at top
    def grid_pt(u, v, z_off=0.0):
        # u in [0,1] from top to eave; v in [0,4) around 4 sides
        pass

    # Build 4 trapezoidal curved roof slopes (front -Y, back +Y, left -X, right +X)
    sides = [
        ((-x0, -y0), (x0, -y0), (-x1, -y1), (x1, -y1)),
        ((x0, y0), (-x0, y0), (x1, y1), (-x1, y1)),
        ((-x0, y0), (-x0, -y0), (-x1, y1), (-x1, -y1)),
        ((x0, -y0), (x0, y0), (x1, -y1), (x1, y1)),
    ]
    for (tx0, ty0), (tx1, ty1), (bx0, by0), (bx1, by1) in sides:
        top_grid = []
        bot_grid = []
        for iu in range(ny + 1):
            u = iu / ny
            # Concave sweeping Vietnamese roofline: drops faster near top, flares gently upward at eave!
            z = z_top * (1 - u) + z_eave * u - sag * math.sin(u * math.pi)
            row_t, row_b = [], []
            for iv in range(nx + 1):
                v = iv / nx
                px_t = tx0 + (tx1 - tx0) * v
                py_t = ty0 + (ty1 - ty0) * v
                px_b = bx0 + (bx1 - bx0) * v
                py_b = by0 + (by1 - by0) * v
                # Slight corner eave upturn (đao cong vút) near v=0 and v=1 at the eave!
                corner_lift = 0.22 * (u ** 2.2) * ((2 * v - 1) ** 4)
                px = px_t + (px_b - px_t) * u
                py = py_t + (py_b - py_t) * u
                row_t.append(bm.verts.new((px, py, z + corner_lift)))
                row_b.append(bm.verts.new((px, py, z + corner_lift - thick)))
            top_grid.append(row_t)
            bot_grid.append(row_b)
        for iu in range(ny):
            for iv in range(nx):
                for grid, rev in ((top_grid, False), (bot_grid, True)):
                    quad = (grid[iu][iv], grid[iu][iv + 1], grid[iu + 1][iv + 1], grid[iu + 1][iv])
                    if rev:
                        quad = tuple(reversed(quad))
                    try:
                        f = bm.faces.new(quad)
                        f.material_index = m_idx
                        f.smooth = True
                    except ValueError:
                        pass
        # Stitch outer eave edge so roof has crisp thickness
        for iv in range(nx):
            try:
                f = bm.faces.new((top_grid[ny][iv], top_grid[ny][iv + 1], bot_grid[ny][iv + 1], bot_grid[ny][iv]))
                f.material_index = m_idx
                f.smooth = False
            except ValueError:
                pass


def add_sculpted_dragon_head(bm, base_pos, fwd_dir, up_dir, scale, ig, igb, igd, ir, ip):
    """Sculpt an unmistakable Nguyen-Dynasty imperial dragon head (đầu rồng triều Nguyễn):
    tapered curved snout, flaring nostrils, prominent carved brow ridge, curved antler horns,
    swept flame mane, open jaws holding a glowing flaming pearl — ZERO balloon-sphere look!
    """
    fwd = Vector(fwd_dir).normalized()
    up = Vector(up_dir).normalized()
    right = fwd.cross(up).normalized()
    up = right.cross(fwd).normalized()
    base = Vector(base_pos)

    def P(r_x, f_y, u_z):
        return base + right * (r_x * scale) + fwd * (f_y * scale) + up * (u_z * scale)

    # 1. Sculpted upper cranium -> tapered dragon snout -> rounded upturned imperial nose curl (mũi rồng uốn mây)
    snout_pts = [P(0, -0.06, 0.04), P(0, 0.10, 0.07), P(0, 0.28, 0.05), P(0, 0.44, 0.09), P(0, 0.52, 0.17), P(0, 0.55, 0.21)]
    snout_r = [(0.16 * scale, 0.13 * scale), (0.15 * scale, 0.12 * scale), (0.115 * scale, 0.085 * scale), (0.092 * scale, 0.070 * scale), (0.056 * scale, 0.048 * scale), (0.022 * scale, 0.020 * scale)]
    add_swept_tube(bm, snout_pts, snout_r, 12, ig)
    add_sphere(bm, P(0, 0.50, 0.16), 0.052 * scale, igb, scale=(1.1, 0.9, 0.95), segs=10, rings=7)

    # 2. Flaring carved nostrils & whisker curls (râu rồng uốn sóng)
    for s in (-1.0, 1.0):
        add_sphere(bm, P(s * 0.09, 0.40, 0.09), 0.042 * scale, igb, segs=10, rings=7)
        # Sweeping sinuous dragon whiskers trailing backward & outward
        w_pts = [P(s * 0.09, 0.38, 0.05), P(s * 0.19, 0.26, 0.01), P(s * 0.23, 0.08, -0.02), P(s * 0.19, -0.08, 0.04)]
        add_swept_tube(bm, w_pts, [0.022 * scale, 0.018 * scale, 0.013 * scale, 0.007 * scale], 8, igb)
        # Carved brow ridge & fierce dragon eye socket
        b_pts = [P(s * 0.05, 0.24, 0.15), P(s * 0.14, 0.16, 0.17), P(s * 0.17, 0.05, 0.14)]
        add_swept_tube(bm, b_pts, [0.028 * scale, 0.032 * scale, 0.024 * scale], 8, igd)
        add_sphere(bm, P(s * 0.125, 0.16, 0.115), 0.032 * scale, ip, segs=10, rings=7)
        # Swept S-curved imperial stag-like dragon horns (sừng rồng)
        h_pts = [P(s * 0.09, 0.04, 0.16), P(s * 0.15, -0.10, 0.27), P(s * 0.19, -0.24, 0.36), P(s * 0.15, -0.34, 0.44)]
        add_swept_tube(bm, h_pts, [0.032 * scale, 0.024 * scale, 0.016 * scale, 0.008 * scale], 8, igd)
        # Small horn tine branch
        add_swept_tube(bm, [P(s * 0.15, -0.10, 0.27), P(s * 0.13, -0.04, 0.36)], [0.016 * scale, 0.007 * scale], 6, igd)

    # 3. Flowing flame mane crest (bờm rồng lửa) cascading back along neck
    for k, (dy, dz, r_m) in enumerate([(-0.04, 0.18, 0.055), (-0.15, 0.15, 0.050), (-0.26, 0.11, 0.044)]):
        for s in (-1.0, 0.0, 1.0):
            m_pts = [P(s * 0.11, dy, dz), P(s * 0.15, dy - 0.11, dz + 0.07), P(s * 0.13, dy - 0.20, dz + 0.12)]
            add_swept_tube(bm, m_pts, [r_m * scale, r_m * 0.72 * scale, r_m * 0.25 * scale], 7, igb if s == 0 else ig)

    # 4. Open sculpted lower jaw + crimson palate + glowing flaming pearl (rồng ngậm ngọc)
    jaw_pts = [P(0, 0.02, -0.07), P(0, 0.22, -0.12), P(0, 0.39, -0.10), P(0, 0.45, -0.04), P(0, 0.48, -0.01)]
    jaw_r = [(0.11 * scale, 0.06 * scale), (0.095 * scale, 0.055 * scale), (0.078 * scale, 0.046 * scale), (0.048 * scale, 0.032 * scale), (0.018 * scale, 0.015 * scale)]
    add_swept_tube(bm, jaw_pts, jaw_r, 10, igd)
    # Lower beard tuft (râu cằm)
    add_swept_tube(bm, [P(0, 0.34, -0.13), P(0, 0.24, -0.22), P(0, 0.12, -0.25)], [0.045 * scale, 0.032 * scale, 0.012 * scale], 7, igb)
    # Crimson inner mouth & gleaming pearl
    add_sphere(bm, P(0, 0.22, -0.02), 0.085 * scale, ir, scale=(0.9, 1.2, 0.55), segs=10, rings=7)
    add_sphere(bm, P(0, 0.34, -0.01), 0.068 * scale, ip, segs=12, rings=8)


def build_sculpted_armrest(bm, side: float, ig: int, igb: int, igd: int, ir: int, ird: int, ip: int):
    """Build a museum-grade sculpted Nguyen Dynasty dragon armrest on side (+1 right, -1 left)."""
    x = side * 1.06

    def pt(dx, y, z):
        return Vector((x + side * dx, y, z))

    # Graceful S-curved dragon body rail sweeping seamlessly from backrest (Y=1.20) to dragon neck (Y=-0.28)
    spine = [
        pt(0.0, 1.20, 3.20),
        pt(0.02, 0.96, 3.10),
        pt(0.05, 0.66, 3.00),
        pt(0.06, 0.34, 2.97),
        pt(0.04, 0.06, 3.03),
        pt(0.01, -0.16, 3.12),
        pt(0.0, -0.32, 3.18),
    ]
    radii = [
        (0.115, 0.105),
        (0.110, 0.100),
        (0.105, 0.095),
        (0.108, 0.098),
        (0.115, 0.105),
        (0.125, 0.115),
        (0.130, 0.120),
    ]
    add_swept_tube(bm, spine, radii, 14, ig)

    # Dorsal sculpted dragon scale ridge running cleanly along the top of the armrest!
    for k in range(8):
        u = 0.08 + k * 0.11
        idx = min(len(spine) - 2, int(u * (len(spine) - 1)))
        frac = u * (len(spine) - 1) - idx
        p = spine[idx].lerp(spine[idx + 1], frac)
        add_box(bm, p + Vector((0, 0, 0.11)), (0.042, 0.11, 0.065), igb, Euler((0.25, 0, 0)))

    # Sculpted curved lower rail + deep crimson carved openwork side panel
    low_pts = [pt(0.0, 1.15, 2.50), pt(0.03, 0.56, 2.48), pt(0.01, -0.12, 2.50)]
    add_swept_tube(bm, low_pts, [0.068, 0.062, 0.072], 10, igd)
    add_box(bm, pt(0.0, 0.52, 2.74), (0.065, 1.18, 0.42), ird, bevel=0.012)

    # Carved cloud-scroll medallions & tapered balusters along the armrest side
    for yb in (0.94, 0.58, 0.22):
        add_rod(bm, pt(0.0, yb, 2.42), pt(0.0, yb, 3.00), 0.052, 0.046, 10, ig)
        add_sphere(bm, pt(0.0, yb, 2.74), 0.075, igb, scale=(1.15, 1.0, 0.65), segs=10, rings=7)
    # Cloud-scroll S-volute brackets connecting balusters
    for ym in (0.76, 0.40, 0.04):
        c_pts = [pt(0.04, ym + 0.12, 2.62), pt(0.05, ym, 2.78), pt(0.04, ym - 0.12, 2.86)]
        add_swept_tube(bm, c_pts, [0.026, 0.030, 0.024], 8, igb)

    # Curved front supporting dragon-leg column (chân đỡ đầu rồng uốn cong)
    leg_pts = [pt(0.0, -0.14, 2.38), pt(0.02, -0.22, 2.68), pt(0.01, -0.24, 2.94), pt(0.0, -0.26, 3.12)]
    add_swept_tube(bm, leg_pts, [0.105, 0.088, 0.082, 0.090], 12, ig)
    add_sphere(bm, pt(0.0, -0.15, 2.44), 0.125, igd, scale=(1.05, 1.1, 0.65), segs=12, rings=8)

    # Sculpted Nguyen-Dynasty Dragon Head at front tip (-Y)!
    add_sculpted_dragon_head(bm, pt(0.0, -0.34, 3.18), fwd_dir=(0, -1, 0.08), up_dir=(0, 0.08, 1), scale=0.92, ig=ig, igb=igb, igd=igd, ir=ir, ip=ip)


def add_organic_shard(bm, seed: int, size, ig: int, igb: int, ir: int, iw: int):
    """Build a realistic jagged, faceted antique wood-lacquer-gold fragment (NEVER a plain rectangular brick!)."""
    rng = random.Random(seed * 97 + 13)
    sx, sy, sz = size
    # Start with a subdivided beveled prism and splinter the bottom/end faces organically
    mat = Matrix.Diagonal((sx, sy, sz, 1.0))
    res = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.58, matrix=mat)
    verts = res["verts"]
    for v in verts:
        # Flatten top slightly (gilded carved exterior) and roughen jagged wooden fracture underside
        if v.co.z > 0.15 * sz:
            v.co.z *= 0.85
        v.co.x += rng.uniform(-0.18, 0.18) * sx
        v.co.y += rng.uniform(-0.22, 0.22) * sy
        v.co.z += rng.uniform(-0.16, 0.16) * sz
    vs = set(verts)
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.smooth = False
            n = f.normal
            if n.z > 0.25:
                f.material_index = igb if seed % 2 == 0 else ig
            elif n.z < -0.20:
                f.material_index = iw  # raw pale splintered heartwood underside!
            else:
                f.material_index = ir if (f.calc_center_median().x > 0) else ig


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

    # Master Hue Imperial Palette: high-contrast jewel-like crimson & 24K gold throne set against
    # dark aged ironwood beams, warm Huế ochre-ivory walls, and muted aged terracotta Bát Tràng tiles!
    mats = {
        "gold": make_mat("TH_Gold", "#edb938", roughness=0.30, metallic=0.28),
        "gold_bright": make_mat("TH_GoldBright", "#ffd861", roughness=0.22, metallic=0.35),
        "gold_dark": make_mat("TH_GoldDark", "#b87e1c", roughness=0.42, metallic=0.24),
        "lacquer_red": make_mat("TH_LacquerRed", "#a8241c", roughness=0.42),
        "lacquer_dark": make_mat("TH_LacquerDark", "#631514", roughness=0.52),
        "brocade_red": make_mat("TH_BrocadeRed", "#c22d22", roughness=0.68),
        "carpet_red": make_mat("TH_CarpetRed", "#7d1c1c", roughness=0.84),
        "raw_wood": make_mat("TH_RawWood", "#c99660", roughness=0.85),
        "ironwood": make_mat("TH_Ironwood", "#3c2219", roughness=0.72),
        "ironwood_mid": make_mat("TH_IronwoodMid", "#593426", roughness=0.75),
        "wall_ivory": make_mat("TH_WallIvory", "#dfd0b0", roughness=0.86),
        "panel_teal": make_mat("TH_PanelTeal", "#27474c", roughness=0.78),
        "floor_tile": make_mat("TH_FloorTile", "#7a5e52", roughness=0.82),
        "floor_grout": make_mat("TH_FloorGrout", "#5c453c", roughness=0.88),
        "stone": make_mat("TH_Stone", "#b3aa9c", roughness=0.84),
        "velvet_rope": make_mat("TH_VelvetRope", "#8a1826", roughness=0.78),
        "brass": make_mat("TH_Brass", "#d9a944", roughness=0.28, metallic=0.38),
        "glass": make_mat("TH_Glass", "#bfe8ff", roughness=0.08, metallic=0.0, alpha=0.26),
        "glass_glint": make_mat("TH_GlassGlint", "#eef9ff", roughness=0.05, alpha=0.55),
        "seam_glow": make_mat("TH_SeamGlow", "#fff5b0", roughness=0.12),
        "pearl_glow": make_mat("TH_PearlGlow", "#ffe074", roughness=0.18),
        "lantern_glow": make_mat("TH_LanternGlow", "#ffd070", roughness=0.20),
        "crate_wood": make_mat("TH_CrateWood", "#cca36b", roughness=0.80),
        "crate_iron": make_mat("TH_CrateIron", "#343840", roughness=0.52, metallic=0.28),
        "crate_seal": make_mat("TH_CrateSeal", "#edb938", roughness=0.45),
        "sky_out": make_mat("TH_SkyOut", "#a6d4f2", roughness=0.95),
    }

    # =========================================================================
    # 1. Platform_3Tier — Bệ ngai tam cấp chạm lọng sơn son thếp vàng (vát cạnh bevel sắc nét)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Platform_3Tier_Mesh")
    ir = mat_idx(me, mats["lacquer_red"])
    ird = mat_idx(me, mats["lacquer_dark"])
    ig = mat_idx(me, mats["gold"])
    igb = mat_idx(me, mats["gold_bright"])
    igd = mat_idx(me, mats["gold_dark"])
    ic = mat_idx(me, mats["carpet_red"])
    iiw = mat_idx(me, mats["ironwood"])

    tiers = [
        (4.35, -3.15, 3.65, 0.00, 0.48),
        (3.40, -2.35, 3.05, 0.48, 0.96),
        (2.48, -1.58, 2.48, 0.96, 1.48),
    ]
    for hx, yf, yb, z0, z1 in tiers:
        add_box_bounds(bm, -hx, hx, yf, yb, z0 + 0.05, z1 - 0.05, ir, bevel=0.02)
        add_box_bounds(bm, -hx - 0.07, hx + 0.07, yf - 0.07, yb + 0.07, z1 - 0.07, z1, ig, bevel=0.015)
        add_box_bounds(bm, -hx - 0.06, hx + 0.06, yf - 0.06, yb + 0.06, z0, z0 + 0.06, iiw, bevel=0.01)
        add_box_bounds(bm, -hx + 0.14, hx - 0.14, yf + 0.12, yb - 0.12, z1 - 0.005, z1 + 0.026, ic)
        # Framed imperial relief medallions along front risers
        n_pan = max(4, int(hx * 1.5))
        for k in range(n_pan):
            px = -hx + 0.42 + k * ((2 * hx - 0.84) / max(1, n_pan - 1))
            if abs(px) < 1.38:
                continue
            add_box(bm, (px, yf - 0.025, (z0 + z1) * 0.5), (0.64, 0.04, (z1 - z0) * 0.58), igd, bevel=0.008)
            add_box(bm, (px, yf - 0.040, (z0 + z1) * 0.5), (0.48, 0.03, (z1 - z0) * 0.40), ird)
            add_sphere(bm, (px, yf - 0.052, (z0 + z1) * 0.5), 0.10, igb, scale=(1.5, 0.3, 0.72), segs=10, rings=6)

    # Central ceremonial 3-step stairs with gilded cheek-balustrades & lotus newels
    for k in range(3):
        z0, z1 = k * 0.48, (k + 1) * 0.48
        yf = -3.50 + k * 0.74
        yb = yf + 0.80
        add_box_bounds(bm, -1.20, 1.20, yf, yb, z0, z1 - 0.03, ir, bevel=0.015)
        add_box_bounds(bm, -1.24, 1.24, yf - 0.03, yb, z1 - 0.05, z1 + 0.015, ig, bevel=0.01)
        add_box_bounds(bm, -0.88, 0.88, yf + 0.02, yb, z1 + 0.005, z1 + 0.032, ic)
    for s in (-1.0, 1.0):
        rail_pts = [(s * 1.28, -3.56, 0.46), (s * 1.28, -2.55, 1.02), (s * 1.28, -1.54, 1.62)]
        add_swept_tube(bm, rail_pts, [0.105, 0.105, 0.105], 12, ig)
        add_box(bm, (s * 1.28, -3.56, 0.25), (0.26, 0.28, 0.50), igd, bevel=0.015)
        add_sphere(bm, (s * 1.28, -3.56, 0.60), 0.145, igb, scale=(1.0, 1.0, 1.22), segs=12, rings=8)

    finish_obj(col, "Platform_3Tier", bm, me)

    # =========================================================================
    # 2. Throne_Body — Ngai vàng triều Nguyễn chạm trổ tinh xảo (tỉ lệ thực 101×72×87 cm)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Throne_Body_Mesh")
    ig = mat_idx(me, mats["gold"])
    igb = mat_idx(me, mats["gold_bright"])
    igd = mat_idx(me, mats["gold_dark"])
    ir = mat_idx(me, mats["lacquer_red"])
    ird = mat_idx(me, mats["lacquer_dark"])
    ibr = mat_idx(me, mats["brocade_red"])
    ip = mat_idx(me, mats["pearl_glow"])

    # Waisted carved imperial base plinth (Đế ngai thắt cổ bồng chạm cánh sen)
    add_box_bounds(bm, -1.42, 1.42, -0.52, 1.56, 1.48, 1.61, igd, bevel=0.02)
    add_box_bounds(bm, -1.28, 1.28, -0.40, 1.44, 1.61, 1.76, ird)
    add_box_bounds(bm, -1.36, 1.36, -0.48, 1.52, 1.76, 1.89, ig, bevel=0.02)
    # Sculpted gilded lotus petals wrapping front & sides of base
    for px in (-1.08, -0.72, -0.36, 0.0, 0.36, 0.72, 1.08):
        add_sphere(bm, (px, -0.43, 1.68), 0.13, igb, scale=(1.25, 0.32, 0.62), segs=10, rings=6)
    for py in (-0.10, 0.32, 0.74, 1.16):
        for sx in (-1.0, 1.0):
            add_sphere(bm, (sx * 1.30, py, 1.68), 0.13, ig, scale=(0.32, 1.25, 0.62), segs=10, rings=6)

    # 4 Carved Lion-Paw Cabriole Legs (chân quỳ dạ cá uốn cong)
    for sx in (-1.0, 1.0):
        for sy_p in (-0.30, 1.34):
            cab = [(sx * 1.14, sy_p, 1.89), (sx * 1.20, sy_p - (0.04 if sy_p < 0 else -0.04), 2.12), (sx * 1.12, sy_p, 2.38)]
            add_swept_tube(bm, cab, [0.145, 0.125, 0.115], 12, ig)
            add_sphere(bm, (sx * 1.16, sy_p, 1.94), 0.155, igd, scale=(1.1, 1.15, 0.72), segs=12, rings=8)

    # Ornate Royal Footstool (Bệ kê chân)
    add_box_bounds(bm, -0.62, 0.62, -1.10, -0.56, 1.48, 1.65, ird, bevel=0.015)
    add_box_bounds(bm, -0.66, 0.66, -1.14, -0.52, 1.64, 1.73, ig, bevel=0.015)
    add_box_bounds(bm, -0.54, 0.54, -1.02, -0.62, 1.72, 1.76, ibr)

    # Seat box with carved imperial dragon apron & plump silk brocade cushion
    add_box_bounds(bm, -1.14, 1.14, -0.24, 1.38, 2.02, 2.38, ird, bevel=0.015)
    add_box_bounds(bm, -1.22, 1.22, -0.32, 1.46, 2.32, 2.43, ig, bevel=0.02)
    add_box_bounds(bm, -1.18, 1.18, -0.28, 1.42, 1.97, 2.05, igd, bevel=0.012)
    # Sculpted cloud-dragon filigree across front apron
    apron_pts = [(-0.92, -0.28, 2.16), (-0.48, -0.29, 2.24), (0.0, -0.30, 2.15), (0.48, -0.29, 2.24), (0.92, -0.28, 2.16)]
    add_swept_tube(bm, apron_pts, [0.045, 0.055, 0.068, 0.055, 0.045], 10, igb)
    add_sphere(bm, (0.0, -0.31, 2.18), 0.11, ip, scale=(1.1, 0.4, 0.9), segs=10, rings=7)
    # Imperial brocade cushion with corner tassels
    add_box_bounds(bm, -0.98, 0.98, -0.18, 1.18, 2.41, 2.55, ibr, bevel=0.04)
    add_box_bounds(bm, -1.00, 1.00, -0.20, 1.20, 2.41, 2.45, igb)

    # Grand Sculpted Imperial Backrest (Lưng ngai chạm Lưỡng Long Chầu Nhật)
    for sx in (-1.0, 1.0):
        # Tapered curved stiles with cloud ear-flanges (tai ngai uốn mây)
        stile_pts = [(sx * 1.08, 1.26, 2.38), (sx * 1.11, 1.28, 3.28), (sx * 1.14, 1.30, 4.12)]
        add_swept_tube(bm, stile_pts, [0.115, 0.105, 0.098], 12, ig)
        # Sculpted sweeping cloud ears (tai mây) along outer stiles
        for zc, w_c in ((3.92, 0.24), (3.56, 0.20), (3.22, 0.16)):
            ear_pts = [(sx * 1.12, 1.28, zc - 0.10), (sx * (1.14 + w_c), 1.26, zc), (sx * (1.10 + w_c * 0.6), 1.26, zc + 0.12)]
            add_swept_tube(bm, ear_pts, [0.055, 0.062, 0.038], 10, igb)

    # Recessed crimson imperial backrest panel with triple-stepped gilded frame
    add_box_bounds(bm, -1.04, 1.04, 1.22, 1.38, 2.42, 4.06, ird)
    add_box_bounds(bm, -0.94, 0.94, 1.17, 1.23, 2.52, 3.96, ir)
    add_box_bounds(bm, -1.00, 1.00, 1.15, 1.25, 3.94, 4.08, ig, bevel=0.015)
    add_box_bounds(bm, -1.00, 1.00, 1.15, 1.25, 2.44, 2.54, igd, bevel=0.012)

    # SCULPTED IMPERIAL COILED DRAGON RELIEF IN CENTER OF BACKREST (NO ZIGZAG STICKS!)
    # Outer gilded sun-cloud medallion ring (torus-like swept circle)
    ring_pts = [(0.56 * math.cos(k * math.tau / 24), 1.15, 3.24 + 0.56 * math.sin(k * math.tau / 24)) for k in range(25)]
    add_swept_tube(bm, ring_pts, 0.055, 10, ig, cap=False)
    add_sphere(bm, (0.0, 1.16, 3.24), 0.52, ird, scale=(1.0, 0.08, 1.0), segs=20, rings=8)
    # Graceful coiled S-dragon body wrapping around the glowing central sun pearl
    coil_pts = [
        (-0.34, 1.11, 2.94),
        (-0.10, 1.10, 2.86),
        (0.24, 1.10, 2.96),
        (0.32, 1.10, 3.16),
        (0.14, 1.09, 3.30),
        (-0.18, 1.09, 3.28),
        (-0.30, 1.09, 3.44),
        (-0.12, 1.09, 3.58),
        (0.10, 1.08, 3.54),
    ]
    coil_r = [0.025, 0.042, 0.056, 0.064, 0.068, 0.066, 0.060, 0.058, 0.068]
    add_swept_tube(bm, coil_pts, coil_r, 10, igb)
    # Mini dragon head & glowing sun pearl inside backrest medallion
    add_sculpted_dragon_head(bm, (0.10, 1.06, 3.52), fwd_dir=(0.8, -0.5, -0.3), up_dir=(0, 0, 1), scale=0.34, ig=ig, igb=igb, igd=igd, ir=ir, ip=ip)
    add_sphere(bm, (0.0, 1.06, 3.22), 0.085, ip, segs=12, rings=8)

    # Grand Sweeping Crown Arch (Chương ngai chạm Lưỡng Long Chầu Nhật)
    arch_pts = [
        (-1.14, 1.30, 4.10),
        (-0.88, 1.28, 4.30),
        (-0.52, 1.26, 4.46),
        (0.00, 1.24, 4.54),
        (0.52, 1.26, 4.46),
        (0.88, 1.28, 4.30),
        (1.14, 1.30, 4.10),
    ]
    add_swept_tube(bm, arch_pts, [0.10, 0.115, 0.125, 0.135, 0.125, 0.115, 0.10], 12, ig)
    # Central Flaming Imperial Sun Pearl (Mặt nhật rực lửa) crowning the arch
    add_sphere(bm, (0.0, 1.20, 4.72), 0.15, ip, segs=14, rings=10)
    for k in range(7):
        ang = -1.1 + k * (2.2 / 6.0)
        p0 = (math.sin(ang) * 0.14, 1.22, 4.72 + math.cos(ang) * 0.14)
        p1 = (math.sin(ang) * 0.34, 1.22, 4.72 + math.cos(ang) * 0.34)
        add_rod(bm, p0, p1, 0.032, 0.008, 6, igb)
    # Twin Sculpted Crown Dragons facing inward toward the Flaming Sun!
    for sx in (-1.0, 1.0):
        add_sculpted_dragon_head(
            bm,
            (sx * 0.56, 1.22, 4.50),
            fwd_dir=(-sx * 0.92, -0.25, 0.25),
            up_dir=(0, 0, 1),
            scale=0.52,
            ig=ig,
            igb=igb,
            igd=igd,
            ir=ir,
            ip=ip,
        )

    # INTACT RIGHT ARMREST (side = +1)
    build_sculpted_armrest(bm, side=1.0, ig=ig, igb=igb, igd=igd, ir=ir, ird=ird, ip=ip)

    finish_obj(col, "Throne_Body", bm, me)

    # =========================================================================
    # 3. Throne_LeftArm_Intact — Tay ngai trái nguyên vẹn (đối xứng hoàn hảo)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Throne_LeftArm_Intact_Mesh")
    ig = mat_idx(me, mats["gold"])
    igb = mat_idx(me, mats["gold_bright"])
    igd = mat_idx(me, mats["gold_dark"])
    ir = mat_idx(me, mats["lacquer_red"])
    ird = mat_idx(me, mats["lacquer_dark"])
    ip = mat_idx(me, mats["pearl_glow"])
    build_sculpted_armrest(bm, side=-1.0, ig=ig, igb=igb, igd=igd, ir=ir, ird=ird, ip=ip)
    finish_obj(col, "Throne_LeftArm_Intact", bm, me)

    # =========================================================================
    # 4. Throne_LeftArm_Stump — Gốc tay ngai trái gãy nham nhở lộ lõi gỗ gõ
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Throne_LeftArm_Stump_Mesh")
    ig = mat_idx(me, mats["gold"])
    igb = mat_idx(me, mats["gold_bright"])
    ird = mat_idx(me, mats["lacquer_dark"])
    iw = mat_idx(me, mats["raw_wood"])

    add_swept_tube(bm, [(-1.06, 1.20, 3.20), (-1.08, 0.90, 3.09)], [0.115, 0.102], 12, ig)
    # Jagged wooden splinters projecting from the fractured socket
    for k, (dx, dy, dz, sz, rot) in enumerate([
        (0.0, 0.80, 3.08, (0.09, 0.24, 0.08), Euler((0.18, 0.1, 0.12))),
        (-0.04, 0.74, 3.12, (0.06, 0.22, 0.06), Euler((-0.14, 0.25, -0.18))),
        (0.04, 0.77, 3.02, (0.06, 0.19, 0.07), Euler((0.22, -0.18, 0.08))),
    ]):
        add_box(bm, (-1.07 + dx, dy, dz), sz, iw, rot)
    add_rod(bm, (-1.06, 0.94, 2.42), (-1.06, 0.94, 2.66), 0.052, 0.045, 10, ig)
    add_box(bm, (-1.06, 0.99, 2.58), (0.065, 0.22, 0.28), ird)
    add_box(bm, (-1.06, 0.85, 2.56), (0.055, 0.14, 0.24), iw, Euler((0.12, 0.18, -0.1)))
    # Front leg broken stub on seat edge
    add_swept_tube(bm, [(-1.06, -0.14, 2.38), (-1.08, -0.19, 2.58)], [0.105, 0.084], 12, ig)
    add_box(bm, (-1.08, -0.20, 2.62), (0.09, 0.10, 0.16), iw, Euler((-0.22, 0.18, 0.3)))
    add_box(bm, (-1.04, -0.17, 2.64), (0.06, 0.07, 0.14), iw, Euler((0.15, -0.22, -0.2)))

    finish_obj(col, "Throne_LeftArm_Stump", bm, me)

    # =========================================================================
    # 5. Shard_01 .. Shard_14 — 14 MẢNH VỠ HỮU CƠ (đầu rồng chạm + 13 mảnh gỗ sơn son thếp vàng sắc cạnh)
    # =========================================================================
    shard_specs = [
        (1, (-1.06, -0.44, 3.18), (0.30, 0.42, 0.30), True),  # Sculpted Dragon Head!
        (2, (-1.07, -0.12, 3.10), (0.20, 0.30, 0.19), False),
        (3, (-1.09, 0.16, 3.01), (0.21, 0.32, 0.18), False),
        (4, (-1.10, 0.48, 2.98), (0.20, 0.34, 0.17), False),
        (5, (-1.08, 0.76, 3.05), (0.18, 0.25, 0.16), False),
        (6, (-1.08, -0.18, 2.84), (0.15, 0.18, 0.28), False),
        (7, (-1.06, 0.18, 2.78), (0.14, 0.24, 0.24), False),
        (8, (-1.07, 0.46, 2.76), (0.13, 0.26, 0.21), False),
        (9, (-1.05, 0.70, 2.78), (0.13, 0.22, 0.19), False),
        (10, (-1.06, -0.02, 2.58), (0.14, 0.26, 0.14), False),
        (11, (-1.07, 0.32, 2.54), (0.15, 0.28, 0.13), False),
        (12, (-1.05, 0.62, 2.56), (0.13, 0.24, 0.13), False),
        (13, (-1.12, -0.26, 3.30), (0.11, 0.22, 0.11), False),
        (14, (-1.00, 0.04, 2.94), (0.10, 0.20, 0.12), False),
    ]
    for num, pos, sz, is_head in shard_specs:
        bm = bmesh.new()
        name = f"Shard_{num:02d}"
        me = bpy.data.meshes.new(f"{name}_Mesh")
        ig = mat_idx(me, mats["gold"])
        igb = mat_idx(me, mats["gold_bright"])
        igd = mat_idx(me, mats["gold_dark"])
        ir = mat_idx(me, mats["lacquer_red"])
        iw = mat_idx(me, mats["raw_wood"])
        ip = mat_idx(me, mats["pearl_glow"])

        if is_head:
            add_sculpted_dragon_head(bm, (0.0, 0.10, 0.0), fwd_dir=(0, -1, 0.08), up_dir=(0, 0.08, 1), scale=0.92, ig=ig, igb=igb, igd=igd, ir=ir, ip=ip)
            add_box(bm, (0.0, 0.24, -0.02), (0.16, 0.14, 0.16), iw, Euler((0.2, 0.15, -0.1)))
        else:
            add_organic_shard(bm, num, sz, ig, igb, ir, iw)

        finish_obj(col, name, bm, me, loc=pos)

    # =========================================================================
    # 6. Repair_Seam — Đường mạch ghép ánh vàng mảnh kiểu kintsugi (s8)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Repair_Seam_Mesh")
    isg = mat_idx(me, mats["seam_glow"])
    add_swept_tube(bm, [(-1.19, 0.88, 3.09), (-1.08, 0.86, 3.21), (-0.96, 0.88, 3.09), (-1.08, 0.86, 2.97), (-1.19, 0.88, 3.09)], 0.018, 8, isg, cap=False)
    add_swept_tube(bm, [(-1.18, 0.86, 3.09), (-1.20, 0.48, 2.99), (-1.19, 0.14, 3.02), (-1.19, -0.20, 3.13), (-1.06, -0.26, 3.26), (-0.94, -0.20, 3.13)], 0.017, 8, isg)
    add_swept_tube(bm, [(-1.17, 0.20, 2.99), (-1.16, 0.18, 2.74), (-1.16, -0.16, 2.58)], 0.016, 8, isg)
    finish_obj(col, "Repair_Seam", bm, me)

    # =========================================================================
    # 7. BuuTan_Canopy — Bửu tán gỗ thếp vàng 1923 mái cong đao rồng treo từ xà điện
    # =========================================================================
    cy = 0.45
    bm = bmesh.new()
    me = bpy.data.meshes.new("BuuTan_Canopy_Mesh")
    ig = mat_idx(me, mats["gold"])
    igb = mat_idx(me, mats["gold_bright"])
    igd = mat_idx(me, mats["gold_dark"])
    ir = mat_idx(me, mats["lacquer_red"])
    ird = mat_idx(me, mats["lacquer_dark"])
    ip = mat_idx(me, mats["pearl_glow"])

    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            rx, ry = sx * 2.15, sy * 1.65
            add_rod(bm, (rx, ry, 6.25), (rx, ry, 10.2), 0.048, 0.048, 10, igd)
            for zb in (7.1, 8.5):
                add_sphere(bm, (rx, ry, zb), 0.085, igb, segs=10, rings=7)

    add_box_bounds(bm, -2.55, 2.55, -2.02, 2.02, 5.76, 6.12, ird)
    add_box_bounds(bm, -2.66, 2.66, -2.12, 2.12, 6.02, 6.16, ig, bevel=0.02)
    add_box_bounds(bm, -2.62, 2.62, -2.08, 2.08, 5.70, 5.82, igb)
    add_box_bounds(bm, -2.25, 2.25, -1.75, 1.75, 5.78, 5.88, ird)
    add_sphere(bm, (0.0, 0.0, 5.76), 0.62, igb, scale=(1.0, 1.0, 0.16), segs=18, rings=8)

    for k in range(11):
        tx = -2.35 + k * (4.70 / 10.0)
        for ye in (-2.08, 2.08):
            add_rod(bm, (tx, ye, 5.70), (tx, ye, 5.26), 0.036, 0.018, 8, igb)
            add_sphere(bm, (tx, ye, 5.22), 0.046, ig, segs=8, rings=6)
            if k < 10:
                add_sphere(bm, (tx + 0.235, ye, 5.62), 0.13, ir, scale=(1.55, 0.35, 0.78), segs=10, rings=6)
                add_sphere(bm, (tx + 0.235, ye - (0.02 if ye < 0 else -0.02), 5.62), 0.075, igb, scale=(1.2, 0.3, 0.6), segs=8, rings=5)
    for k in range(7):
        ty = -1.72 + k * (3.44 / 6.0)
        for xe in (-2.60, 2.60):
            add_rod(bm, (xe, ty, 5.70), (xe, ty, 5.28), 0.035, 0.018, 8, igb)
            add_sphere(bm, (xe, ty, 5.24), 0.044, ig, segs=8, rings=6)

    # Concave sweeping gilded 2-tier roof!
    add_curved_roof_panel(bm, 1.62, 2.78, 1.28, 2.24, z_eave=6.12, z_top=6.68, sag=0.14, m_idx=ig)
    add_box_bounds(bm, -1.62, 1.62, -1.28, 1.28, 6.62, 6.94, ird)
    add_curved_roof_panel(bm, 0.32, 1.98, 0.25, 1.56, z_eave=6.92, z_top=7.55, sag=0.12, m_idx=igb)
    # 4 Sweeping Carved Corner Dragons on the lower eaves + central flaming pearl finial
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            ridge_pts = [(sx * 1.62, sy * 1.28, 6.68), (sx * 2.22, sy * 1.78, 6.32), (sx * 2.78, sy * 2.24, 6.36), (sx * 2.96, sy * 2.38, 6.68)]
            add_swept_tube(bm, ridge_pts, [0.095, 0.088, 0.082, 0.065], 10, igb)
            add_sculpted_dragon_head(bm, ridge_pts[-1], fwd_dir=(sx * 0.75, sy * 0.65, 0.45), up_dir=(0, 0, 1), scale=0.42, ig=ig, igb=igb, igd=igd, ir=ir, ip=ip)
            u_pts = [(sx * 0.42, sy * 0.32, 7.52), (sx * 1.25, sy * 0.98, 7.12), (sx * 2.02, sy * 1.60, 7.16), (sx * 2.15, sy * 1.70, 7.38)]
            add_swept_tube(bm, u_pts, [0.07, 0.065, 0.06, 0.045], 8, ig)
    # Central crowned dragon pearl apex
    add_sphere(bm, (0.0, 0.0, 7.64), 0.28, ig, scale=(1.2, 1.0, 0.72), segs=14, rings=10)
    add_sphere(bm, (0.0, 0.0, 7.96), 0.16, ip, segs=12, rings=8)

    finish_obj(col, "BuuTan_Canopy", bm, me, loc=(0.0, cy, 0.0))

    # =========================================================================
    # 8. Barrier_VelvetRope — Cột đồng & dây nhung đỏ mỏng (trước 24/5/2025)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Barrier_VelvetRope_Mesh")
    ibrs = mat_idx(me, mats["brass"])
    irv = mat_idx(me, mats["velvet_rope"])

    rope_y = -4.65
    post_xs = [-3.8, -1.9, 0.0, 1.9, 3.8]
    for px in post_xs:
        add_rod(bm, (px, rope_y, 0.0), (px, rope_y, 0.07), 0.20, 0.16, 16, ibrs)
        add_rod(bm, (px, rope_y, 0.07), (px, rope_y, 0.98), 0.044, 0.038, 12, ibrs)
        add_sphere(bm, (px, rope_y, 1.03), 0.076, ibrs, segs=12, rings=8)
    for i in range(len(post_xs) - 1):
        x0, x1 = post_xs[i], post_xs[i + 1]
        pts = [(x0 + (x1 - x0) * (k / 10.0), rope_y, 0.94 - 0.24 * math.sin((k / 10.0) * math.pi)) for k in range(11)]
        add_swept_tube(bm, pts, 0.036, 10, irv)

    finish_obj(col, "Barrier_VelvetRope", bm, me)

    # =========================================================================
    # 9. Barrier_GlassFence — Hàng rào kính cường lực viền đồng + vệt phản quang kính + camera an ninh (4/6/2026)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Barrier_GlassFence_Mesh")
    ibrs = mat_idx(me, mats["brass"])
    iiw = mat_idx(me, mats["ironwood"])
    igl = mat_idx(me, mats["glass"])
    iglt = mat_idx(me, mats["glass_glint"])
    ici = mat_idx(me, mats["crate_iron"])

    gf_y = -4.55
    gf_h = 1.52
    gf_xs = [-4.8, -3.2, -1.6, 0.0, 1.6, 3.2, 4.8]
    for gx in gf_xs:
        add_box(bm, (gx, gf_y, 0.06), (0.19, 0.19, 0.12), iiw, bevel=0.012)
        add_rod(bm, (gx, gf_y, 0.10), (gx, gf_y, gf_h), 0.048, 0.044, 12, ibrs)
        add_sphere(bm, (gx, gf_y, gf_h + 0.035), 0.062, ibrs, segs=10, rings=7)
    add_box_bounds(bm, -4.8, 4.8, gf_y - 0.03, gf_y + 0.03, 0.14, 0.21, ibrs)
    add_box_bounds(bm, -4.8, 4.8, gf_y - 0.038, gf_y + 0.038, gf_h - 0.055, gf_h, ibrs)
    add_box_bounds(bm, -4.76, 4.76, gf_y - 0.015, gf_y + 0.015, 0.21, gf_h - 0.055, igl)
    # Crisp diagonal glass sheen ribbons so tempered glass reads unmistakably in cartoon 3D!
    for gx0 in (-4.1, -2.5, -0.9, 0.7, 2.3, 3.9):
        add_box(bm, (gx0, gf_y - 0.022, 0.85), (0.14, 0.008, 1.05), iglt, Euler((0, 0.38, 0)))
        add_box(bm, (gx0 + 0.22, gf_y - 0.022, 0.85), (0.05, 0.008, 0.95), iglt, Euler((0, 0.38, 0)))
    # Side glass returns
    for sx in (-1.0, 1.0):
        xs = sx * 4.8
        for sy_p in (-2.4, -0.2, 2.0):
            add_rod(bm, (xs, sy_p, 0.0), (xs, sy_p, gf_h), 0.045, 0.045, 10, ibrs)
        add_box_bounds(bm, xs - 0.03, xs + 0.03, gf_y, 2.0, gf_h - 0.05, gf_h, ibrs)
        add_box_bounds(bm, xs - 0.015, xs + 0.015, gf_y + 0.04, 2.0, 0.21, gf_h - 0.05, igl)
    # Twin security cameras mounted on front inner ironwood columns pointing toward the throne
    for sx in (-1.0, 1.0):
        add_rod(bm, (sx * 5.25, -1.6, 5.2), (sx * 4.72, -1.45, 5.05), 0.04, 0.035, 8, ici)
        add_box(bm, (sx * 4.62, -1.35, 5.0), (0.24, 0.42, 0.20), ici, Euler((-0.35, 0, sx * 0.55)), bevel=0.02)

    finish_obj(col, "Barrier_GlassFence", bm, me)

    # =========================================================================
    # 10. Museum_Crate — Thùng gỗ bảo quản chuyên dụng (s5)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Museum_Crate_Mesh")
    icw = mat_idx(me, mats["crate_wood"])
    ici = mat_idx(me, mats["crate_iron"])
    ics = mat_idx(me, mats["crate_seal"])
    ir = mat_idx(me, mats["lacquer_red"])

    cx, cy_c = -3.30, -3.55
    cw, cd, ch = 1.95, 1.65, 2.25
    add_box_bounds(bm, cx - cw / 2, cx + cw / 2, cy_c - cd / 2, cy_c + cd / 2, 0.14, ch, icw, bevel=0.015)
    for sx in (-0.78, 0.0, 0.78):
        add_box_bounds(bm, cx + sx - 0.11, cx + sx + 0.11, cy_c - cd / 2, cy_c + cd / 2, 0.0, 0.14, ici)
    for sz in (0.22, ch * 0.52, ch - 0.10):
        add_box(bm, (cx, cy_c, sz), (cw + 0.10, cd + 0.10, 0.13), icw, bevel=0.01)
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            add_box(bm, (cx + sx * (cw / 2 + 0.02), cy_c + sy * (cd / 2 + 0.02), ch * 0.54), (0.14, 0.14, ch - 0.12), ici)
    add_box(bm, (cx, cy_c - cd / 2 - 0.06, ch * 0.62), (1.35, 0.03, 0.44), ics, bevel=0.008)
    add_box(bm, (cx, cy_c - cd / 2 - 0.078, ch * 0.62), (1.12, 0.02, 0.20), ir)

    finish_obj(col, "Museum_Crate", bm, me)

    # =========================================================================
    # 11. Hall_Interior — Nội thất Điện Thái Hòa giàu tương phản kiến trúc cung đình Huế
    # (Nền gạch Bát Tràng nâu trầm, cột lim sơn son rồng vàng, đố bản nhất thi nhất họa,
    #  tường vôi vàng ngà, xà lim nâu đậm, đèn lồng cung đình ấm áp!)
    # =========================================================================
    bm = bmesh.new()
    me = bpy.data.meshes.new("Hall_Interior_Mesh")
    ift = mat_idx(me, mats["floor_tile"])
    ifg = mat_idx(me, mats["floor_grout"])
    ic = mat_idx(me, mats["carpet_red"])
    ig = mat_idx(me, mats["gold"])
    igb = mat_idx(me, mats["gold_bright"])
    igd = mat_idx(me, mats["gold_dark"])
    ir = mat_idx(me, mats["lacquer_red"])
    ird = mat_idx(me, mats["lacquer_dark"])
    ist = mat_idx(me, mats["stone"])
    iiw = mat_idx(me, mats["ironwood"])
    iiwm = mat_idx(me, mats["ironwood_mid"])
    iwi = mat_idx(me, mats["wall_ivory"])
    ipt = mat_idx(me, mats["panel_teal"])
    ilg = mat_idx(me, mats["lantern_glow"])

    # Muted aged terracotta Bát Tràng palace floor with subtle stone border grid & central dark-crimson carpet
    add_box_bounds(bm, -26.0, 26.0, -24.0, 14.0, -0.22, 0.0, ift)
    for gx in range(-14, 15, 2):
        add_box_bounds(bm, gx - 0.03, gx + 0.03, -20.0, 10.0, -0.002, 0.004, ifg)
    for gy in range(-18, 10, 2):
        add_box_bounds(bm, -16.0, 16.0, gy - 0.03, gy + 0.03, -0.002, 0.004, ifg)
    add_box_bounds(bm, -2.55, 2.55, -20.0, -3.15, -0.005, 0.026, ic)
    for sx in (-2.42, 2.42):
        add_box_bounds(bm, sx - 0.11, sx + 0.11, -20.0, -3.15, 0.0, 0.032, ig)

    # 12 Monumental Ironwood Columns (chân tảng đá Thanh chạm sen + thân đỏ son + rồng vàng quấn cột)
    col_xs = [-10.4, -5.6, 5.6, 10.4]
    col_ys = [5.8, -1.6, -8.8]
    for cx_p in col_xs:
        for cy_p in col_ys:
            add_box(bm, (cx_p, cy_p, 0.16), (1.32, 1.32, 0.32), ist, bevel=0.025)
            add_rod(bm, (cx_p, cy_p, 0.32), (cx_p, cy_p, 0.58), 0.56, 0.46, 16, ist)
            add_rod(bm, (cx_p, cy_p, 0.58), (cx_p, cy_p, 11.4), 0.44, 0.40, 18, ir)
            # Spiraling sculpted golden dragon-cloud ribbon wrapping around each column!
            coil = []
            for k in range(25):
                u = k / 24.0
                a = u * math.tau * 2.5
                coil.append((cx_p + math.cos(a) * 0.445, cy_p + math.sin(a) * 0.445, 1.2 + u * 8.2))
            add_swept_tube(bm, coil, 0.048, 8, igb)
            for zb in (0.62, 9.45):
                add_rod(bm, (cx_p, cy_p, zb), (cx_p, cy_p, zb + 0.24), 0.46, 0.46, 16, ig)
            add_box(bm, (cx_p, cy_p, 10.8), (1.20, 1.20, 0.38), iiw, bevel=0.02)

    # Dark Aged Ironwood Overhead Beams + Nhất Thi Nhất Họa Frieze Panels (contrasts richly against the golden throne!)
    for cy_p in col_ys:
        add_box_bounds(bm, -12.5, 12.5, cy_p - 0.34, cy_p + 0.34, 9.75, 10.45, iiw)
        add_box_bounds(bm, -12.5, 12.5, cy_p - 0.38, cy_p + 0.38, 9.68, 9.80, igd)
    for cx_p in (-5.6, 5.6):
        add_box_bounds(bm, cx_p - 0.32, cx_p + 0.32, -12.0, 9.0, 9.75, 10.45, iiw)

    # Ornate Gilded Openwork Archway (Cửa võng) & Hoành Phi above the Bửu tán
    add_box_bounds(bm, -5.2, 5.2, -1.75, -1.45, 8.35, 9.68, iiw)
    add_box_bounds(bm, -5.0, 5.0, -1.80, -1.42, 8.50, 9.52, igd)
    add_box_bounds(bm, -4.7, 4.7, -1.84, -1.40, 8.65, 9.38, ird)
    for k in range(11):
        ax = -4.6 + k * (9.2 / 10.0)
        add_sphere(bm, (ax, -1.62, 8.30), 0.22, igb, scale=(1.35, 0.42, 0.85), segs=10, rings=6)
    # Imperial Hoành Phi ("Thái Hòa Điện") framed in bright gold
    add_box_bounds(bm, -2.55, 2.55, -1.96, -1.78, 8.52, 9.58, igb, bevel=0.02)
    add_box_bounds(bm, -2.35, 2.35, -2.01, -1.80, 8.66, 9.44, iiw)
    for k in range(3):
        gx = -1.22 + k * 1.22
        add_box(bm, (gx, -2.04, 9.05), (0.64, 0.04, 0.54), igb)
        add_box(bm, (gx, -2.065, 9.05), (0.40, 0.03, 0.30), iiw)
        add_box(bm, (gx, -2.085, 9.05), (0.18, 0.03, 0.44), igb)

    # Warm Imperial Hexagonal Palace Lanterns (Đèn lồng cung đình Huế) hanging between columns!
    for sx in (-1.0, 1.0):
        for ly_l in (-1.6, 5.2):
            lx_l = sx * 4.25
            add_rod(bm, (lx_l, ly_l, 9.72), (lx_l, ly_l, 6.45), 0.025, 0.025, 6, igd)
            add_rod(bm, (lx_l, ly_l, 6.32), (lx_l, ly_l, 6.48), 0.36, 0.22, 6, ird)
            add_rod(bm, (lx_l, ly_l, 5.42), (lx_l, ly_l, 6.34), 0.32, 0.36, 6, ilg)
            add_rod(bm, (lx_l, ly_l, 5.30), (lx_l, ly_l, 5.44), 0.24, 0.34, 6, ig)
            add_rod(bm, (lx_l, ly_l, 4.78), (lx_l, ly_l, 5.30), 0.045, 0.02, 8, ir)

    # Rich Multi-Layered Back Palace Wall (Y = 8.4):
    # Dark ironwood structural frame + warm Huế ivory-ochre plaster + Nhất Thi Nhất Họa poetry panels!
    add_box_bounds(bm, -22.0, -3.4, 8.15, 8.75, 0.0, 11.6, iwi)
    add_box_bounds(bm, 3.4, 22.0, 8.15, 8.75, 0.0, 11.6, iwi)
    # Dark aged ironwood wainscoting (lower 1.5m) & horizontal wall rails
    for x0, x1 in ((-22.0, -3.4), (3.4, 22.0)):
        add_box_bounds(bm, x0, x1, 8.02, 8.22, 0.0, 1.55, iiw)
        add_box_bounds(bm, x0, x1, 7.98, 8.24, 1.55, 1.68, igd)
        add_box_bounds(bm, x0, x1, 8.02, 8.22, 6.65, 7.05, iiw)
        add_box_bounds(bm, x0, x1, 7.98, 8.24, 6.55, 6.68, ig)
    # Upper transom above central grand doors (Z = 6.7..11.6) with dark ironwood & teal-gold lattice
    add_box_bounds(bm, -3.55, 3.55, 8.05, 8.75, 6.75, 11.6, iiw)
    add_box_bounds(bm, -3.55, 3.55, 7.96, 8.80, 6.60, 6.86, ig)
    # Signature Điện Thái Hòa "Nhất thi nhất họa" framed decorative panels flanking the grand doors
    for sx in (-1.0, 1.0):
        for gx, panel_mat in ((5.3, ipt), (8.2, ird)):
            add_box_bounds(bm, sx * gx - 1.18, sx * gx + 1.18, 8.04, 8.18, 2.05, 6.15, iiw, bevel=0.015)
            add_box_bounds(bm, sx * gx - 1.06, sx * gx + 1.06, 8.00, 8.12, 2.18, 6.02, igd)
            add_box_bounds(bm, sx * gx - 0.96, sx * gx + 0.96, 7.96, 8.06, 2.28, 5.92, panel_mat)
            # Subtle golden inner poetic cartouche lines
            add_box_bounds(bm, sx * gx - 0.62, sx * gx + 0.62, 7.92, 7.98, 3.45, 5.25, igb)
            add_box_bounds(bm, sx * gx - 0.54, sx * gx + 0.54, 7.90, 7.96, 3.53, 5.17, panel_mat)
            add_box_bounds(bm, sx * gx - 0.28, sx * gx + 0.28, 7.88, 7.94, 3.85, 4.85, ig)

    # Side palace walls in warm Huế ivory plaster with dark ironwood pilasters
    for sx in (-1.0, 1.0):
        add_box_bounds(bm, sx * 15.8 - 0.3, sx * 15.8 + 0.3, -20.0, 9.0, 0.0, 11.6, iwi)
        add_box_bounds(bm, sx * 15.55 - 0.15, sx * 15.55 + 0.15, -20.0, 9.0, 0.0, 1.55, iiw)

    finish_obj(col, "Hall_Interior", bm, me)

    # =========================================================================
    # 12. Hall_Door_L & Hall_Door_R — Hai cánh cửa gỗ cung đình chạm lọng (mở đón nắng ở s7)
    # =========================================================================
    for side, name in ((-1.0, "Hall_Door_L"), (1.0, "Hall_Door_R")):
        bm = bmesh.new()
        me = bpy.data.meshes.new(f"{name}_Mesh")
        ir = mat_idx(me, mats["lacquer_red"])
        ird = mat_idx(me, mats["lacquer_dark"])
        iiw = mat_idx(me, mats["ironwood"])
        ig = mat_idx(me, mats["gold"])
        x0, x1 = (0.0, 3.36) if side < 0 else (-3.36, 0.0)
        add_box_bounds(bm, x0, x1, -0.14, 0.14, 0.02, 6.62, iiw, bevel=0.015)
        add_box_bounds(bm, x0 + 0.18, x1 - 0.18, -0.18, 0.18, 0.32, 3.05, ird)
        add_box_bounds(bm, x0 + 0.24, x1 - 0.24, -0.20, 0.20, 0.42, 2.95, ir)
        add_box_bounds(bm, x0 + 0.18, x1 - 0.18, -0.18, 0.18, 3.35, 6.22, ig)
        add_box_bounds(bm, x0 + 0.34, x1 - 0.34, -0.21, 0.21, 3.50, 6.08, ird)
        hx = 3.02 if side < 0 else -3.02
        add_sphere(bm, (hx, -0.22, 2.75), 0.14, ig, segs=12, rings=8)
        finish_obj(col, name, bm, me, loc=(side * 3.4, 8.4, 0.0))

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

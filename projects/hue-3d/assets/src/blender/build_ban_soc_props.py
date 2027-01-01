"""Build Master-Grade Hero Props GLB for EP14 (Lễ Ban Sóc tại Ngọ Môn — Triều Nguyễn).

Coordinate system:
  - Blender: +X = Right, -Y = Front (+Z in Three.js), +Z = Up (+Y in Three.js)
  - glTF export (`export_yup=True`): Three.js receives (X, Z, -Y).

Hero assets exported (all centered cleanly at local origin, ground z=0 unless noted):
  1. `BS_HomLichBody` + `BS_HomLichLid` (pivot at back hinge (0, +0.51, 0.85)):
     Imperial vermilion lacquer calendar chest (1.70 x 1.02 x 0.85m) with stepped lotus
     plinth, brass corner fittings, royal lockplate, TRUE 3D sculpted golden Nguyễn dragon
     + flaming pearl + cloud relief on front, and arched domed lid with gold ribs.
  2. `BS_KieuVua`:
     Imperial gilded palanquin (2-tier concave curved roof, lotus finial, carved balustrades,
     draped golden silk curtains with pleats, crimson carrying poles with sculpted dragon-head
     finials).
  3. `BS_AnVang`:
     Ceremonial golden altar table (2.50 x 1.25 x 0.95m) with sculpted draped silk skirt,
     corner tassels, and 3-legged bronze incense burner (Đỉnh đồng) + twin lotus candlesticks.
  4. `BS_NgoiBac1842`:
     Imperial lacquered presentation tray holding 3 curved boat-shaped Nguyễn silver ingots
     (Nén bạc hình thuyền) tied with crimson silk ribbons (for 1842 reward scene).
  5. `BS_ConDauVua`:
     Imperial golden dragon seal (Kim Bảo) with coiled dragon handle + crimson ink stamp pad.
  6. `BS_VanKhacGo`:
     Carved Nguyễn woodblock printing plate (Mộc bản) with relief rows, frame, ink roller & chisel.
  7. `BS_ChuongLau` + `BS_TrongLau`:
     High-detail bronze temple bell (quai rồng 2 đầu, lotus rim, dragon-end timber gantry)
     and barrel-curved ceremonial drum (brass studs, sculpted trestle stand).
  8. `BS_SmartphoneHand`:
     Beveled modern smartphone held by a stylized toon hand (eliminates awkward floating monolith).
  9. `BS_Lich1945Stand`:
     Ornate wooden-and-gold calendar frame / historical stand for the 1945 ending transition.

Output:
  projects/hue-3d/assets/src/blender/ban_soc_props.blend
  projects/hue-3d/assets/public/models/ban_soc_props.glb
"""
from __future__ import annotations

import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

HERE = Path(__file__).resolve().parent
OUT_BLEND = HERE / "ban_soc_props.blend"
OUT_GLB = HERE.parents[1] / "public" / "models" / "ban_soc_props.glb"


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name: str, rgba: tuple[float, float, float, float], rough: float = 0.65, metal: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metal
    return mat


def make_empty(name: str, parent=None, loc=(0.0, 0.0, 0.0)):
    obj = bpy.data.objects.new(name, None)
    obj.location = loc
    bpy.context.scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def _tag_faces(bm: bmesh.types.BMesh, verts, mi: int, smooth: bool = False):
    vset = set(verts)
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mi
            f.smooth = smooth


def add_box(bm, x, y, z, sx, sy, sz, mi: int, rot=(0.0, 0.0, 0.0), bevel: float = 0.0):
    m = Matrix.Translation((x, y, z)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((sx, sy, sz, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    verts = res["verts"]
    if bevel > 0.0:
        vset = set(verts)
        edges = [e for e in bm.edges if e.verts[0] in vset and e.verts[1] in vset]
        bev = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)
        verts = list(vset | set(bev.get("verts", [])))
    _tag_faces(bm, verts, mi, smooth=bevel > 0.0)


def add_cyl(bm, x, y, z, r1, r2, h, seg, mi: int, rot=(0.0, 0.0, 0.0), smooth: bool = True):
    m = Matrix.Translation((x, y, z)) @ Euler(rot).to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=h, matrix=m)
    _tag_faces(bm, res["verts"], mi, smooth=smooth)


def add_sphere(bm, x, y, z, rx, ry, rz, seg, mi: int, rot=(0.0, 0.0, 0.0), smooth: bool = True):
    m = Matrix.Translation((x, y, z)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((rx, ry, rz, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg // 2), radius=1.0, matrix=m)
    _tag_faces(bm, res["verts"], mi, smooth=smooth)


def add_lathe(bm, profile: list[tuple[float, float]], seg: int, mi: int, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0), smooth: bool = True):
    """Build a surface of revolution around local Z axis from list of (radius, z)."""
    m = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
    rings = []
    for r, pz in profile:
        ring = []
        for j in range(seg):
            a = (j / seg) * math.tau
            v = bm.verts.new(m @ Vector((math.cos(a) * r, math.sin(a) * r, pz)))
            ring.append(v)
        rings.append(ring)
    created_faces = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(seg):
            jn = (j + 1) % seg
            try:
                f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
                f.material_index = mi
                f.smooth = smooth
                created_faces.append(f)
            except ValueError:
                pass
    # Cap bottom & top if radius > 0.002
    if profile[0][0] > 0.002:
        try:
            f = bm.faces.new(list(reversed(rings[0])))
            f.material_index = mi
            f.smooth = False
        except ValueError:
            pass
    if profile[-1][0] > 0.002:
        try:
            f = bm.faces.new(rings[-1])
            f.material_index = mi
            f.smooth = False
        except ValueError:
            pass


def add_tube_along(bm, pts: list[tuple[float, float, float]], radii: list[float], seg: int, mi: int, cap=True, smooth=True):
    """Sweep a circular cross-section along 3D polyline points with variable radius."""
    rings = []
    n = len(pts)
    prev_up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        p_vec = Vector(p)
        if i == 0:
            tang = (Vector(pts[1]) - p_vec).normalized()
        elif i == n - 1:
            tang = (p_vec - Vector(pts[i - 1])).normalized()
        else:
            tang = (Vector(pts[i + 1]) - Vector(pts[i - 1])).normalized()
        if tang.length < 1e-6:
            tang = Vector((1, 0, 0))
        side = tang.cross(prev_up)
        if side.length < 1e-4:
            side = tang.cross(Vector((0, 1, 0)))
        side.normalize()
        up = side.cross(tang).normalized()
        prev_up = up
        r = radii[i]
        ring = []
        for j in range(seg):
            a = (j / seg) * math.tau
            v = bm.verts.new(p_vec + (side * math.cos(a) + up * math.sin(a)) * r)
            ring.append(v)
        rings.append(ring)
    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(seg):
            jn = (j + 1) % seg
            try:
                f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
                f.material_index = mi
                f.smooth = smooth
            except ValueError:
                pass
    if cap and len(rings) >= 2:
        try:
            f0 = bm.faces.new(list(reversed(rings[0])))
            f0.material_index = mi
        except ValueError:
            pass
        try:
            f1 = bm.faces.new(rings[-1])
            f1.material_index = mi
        except ValueError:
            pass


def add_curved_hip_roof(bm, cx, cy, z0, w, d, h, w_top, d_top, up, mi_tile: int, mi_trim: int, nu=14, nv=6):
    """Authentic Huế concave hip roof with upturned eaves & golden ridges."""
    def pt(side_k, u, v):
        s = 2.0 * u - 1.0
        along = d if side_k % 2 else w
        along1 = d_top if side_k % 2 else w_top
        out = w if side_k % 2 else d
        out1 = w_top if side_k % 2 else d_top
        a = (along + (along1 - along) * v) * 0.5 * s
        q = (out + (out1 - out) * v) * 0.5
        hz = z0 + h * (0.40 * v + 0.60 * v * v) + up * (abs(s) ** 4.5) * ((1.0 - v) ** 2)
        if side_k == 0:
            return Vector((cx + a, cy - q, hz))
        elif side_k == 1:
            return Vector((cx + q, cy + a, hz))
        elif side_k == 2:
            return Vector((cx - a, cy + q, hz))
        else:
            return Vector((cx - q, cy - a, hz))

    for k in range(4):
        grid = []
        for i in range(nu + 1):
            col = []
            for j in range(nv + 1):
                col.append(bm.verts.new(pt(k, i / nu, j / nv)))
            grid.append(col)
        for i in range(nu):
            for j in range(nv):
                try:
                    f = bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
                    f.material_index = mi_tile
                    f.smooth = True
                except ValueError:
                    pass
        # Curved corner ridge tube (đao mái)
        ridge_pts = [tuple(pt(k, 0.0, j / nv)) for j in range(nv + 1)]
        add_tube_along(bm, ridge_pts, [0.055 - 0.015 * (j / nv) for j in range(nv + 1)], 8, mi_trim)
        # Golden upturned corner horn finial
        tip = pt(k, 0.0, 0.0)
        tip2 = tip + Vector((tip.x - cx, tip.y - cy, 0.0)).normalized() * 0.14 + Vector((0, 0, 0.18))
        add_tube_along(bm, [tuple(tip), tuple(tip2)], [0.045, 0.015], 8, mi_trim)
    # Underside soffit + top ridge bar
    add_box(bm, cx, cy, z0 + 0.03, w * 0.90, d * 0.90, 0.06, mi_trim)
    if w_top > 0.05 or d_top > 0.05:
        add_box(bm, cx, cy, z0 + h + 0.05, max(0.14, w_top + 0.16), max(0.14, d_top + 0.16), 0.14, mi_trim, bevel=0.02)


def finish_obj(name: str, bm: bmesh.types.BMesh, mats: dict[str, bpy.types.Material], keys: list[str], parent, loc=(0.0, 0.0, 0.0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for k in keys:
        mesh.materials.append(mats[k])
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# 1. HÒM LỊCH CHẠM RỒNG 3D (BS_HomLichBody + BS_HomLichLid)
# ---------------------------------------------------------------------------
def build_hom_lich(mats, keys, MI, root):
    w, d, h = 1.70, 1.02, 0.85
    bm = bmesh.new()
    # Stepped gilded plinth & carved lotus bracket feet (chân quỳ)
    add_box(bm, 0, 0, 0.045, w + 0.14, d + 0.14, 0.09, MI["BS_Gold"], bevel=0.015)
    add_box(bm, 0, 0, 0.105, w + 0.06, d + 0.06, 0.05, MI["BS_CrimsonDark"], bevel=0.01)
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box(bm, sx * (w * 0.49), sy * (d * 0.49), 0.05, 0.16, 0.16, 0.10, MI["BS_Gold"], bevel=0.02)

    # Thick vermilion walls (open top so calendars glow inside!)
    t_wall = 0.075
    add_box(bm, 0, 0, 0.16, w, d, 0.07, MI["BS_CrimsonDark"])  # floor
    add_box(bm, 0, -d / 2 + t_wall / 2, h / 2 + 0.06, w, t_wall, h - 0.12, MI["BS_Crimson"], bevel=0.012)  # front (-Y)
    add_box(bm, 0, d / 2 - t_wall / 2, h / 2 + 0.06, w, t_wall, h - 0.12, MI["BS_Crimson"], bevel=0.012)   # back (+Y)
    for sx in (-1, 1):
        add_box(bm, sx * (w / 2 - t_wall / 2), 0, h / 2 + 0.06, t_wall, d, h - 0.12, MI["BS_Crimson"], bevel=0.012)

    # Gilded corner pillars & recessed decorative molding rails on front + sides
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box(bm, sx * (w / 2 + 0.008), sy * (d / 2 + 0.008), h / 2 + 0.05, 0.11, 0.11, h - 0.08, MI["BS_Gold"], bevel=0.015)
            # Corner brass studs
            for kz in (0.24, 0.48, 0.72):
                add_sphere(bm, sx * (w / 2 + 0.05), sy * (d / 2 + 0.05), kz, 0.024, 0.024, 0.024, 8, MI["BS_Bronze"])
    # Front molding frame
    fy = -d / 2 - 0.014
    add_box(bm, 0, fy, 0.18, w - 0.16, 0.035, 0.055, MI["BS_Gold"], bevel=0.008)
    add_box(bm, 0, fy, h - 0.03, w - 0.16, 0.035, 0.055, MI["BS_Gold"], bevel=0.008)
    # Side brass carrying rings (quai đồng)
    for sx in (-1, 1):
        add_sphere(bm, sx * (w / 2 + 0.02), 0, 0.50, 0.03, 0.09, 0.09, 12, MI["BS_Gold"])
        ring_pts = [
            (sx * (w / 2 + 0.05), math.cos(a) * 0.11, 0.44 + math.sin(a) * 0.11)
            for a in [k * math.tau / 16 for k in range(17)]
        ]
        add_tube_along(bm, ring_pts, [0.018] * len(ring_pts), 8, MI["BS_Bronze"], cap=False)

    # Ornate front brass lockplate (mặt khóa đồng hình khánh)
    add_box(bm, 0, fy - 0.012, h - 0.08, 0.24, 0.03, 0.16, MI["BS_Gold"], bevel=0.01)
    add_cyl(bm, 0, fy - 0.026, h - 0.09, 0.035, 0.035, 0.03, 12, MI["BS_Bronze"], rot=(math.pi / 2, 0, 0))

    # TRUE 3D SCULPTED GOLDEN NGUYỄN DRAGON RELIEF ON FRONT FACE (-Y)
    dy = fy - 0.022
    dragon_pts = []
    dragon_rad = []
    for i in range(28):
        u = i / 27.0
        px = -0.34 + u * 0.98
        pz = 0.47 + math.sin(u * 2.55 * math.pi + 0.4) * 0.135 * (1.0 - 0.22 * u)
        py = dy - 0.012 * math.sin(u * math.pi)
        dragon_pts.append((px, py, pz))
        # Tapered sinusoidal body: thicker neck/chest, graceful tapering tail
        dragon_rad.append(0.052 * (1.0 - 0.68 * (u ** 1.4)) + 0.012)
    add_tube_along(bm, dragon_pts, dragon_rad, 10, MI["BS_Gold"])
    # Dorsal dorsal-fin ridge spikes along dragon spine
    for i in range(2, 24, 2):
        px, py, pz = dragon_pts[i]
        add_sphere(bm, px, py - 0.01, pz + dragon_rad[i] + 0.018, 0.018, 0.016, 0.032, 8, MI["BS_GoldBright"])
    # Dragon Head (facing flaming pearl on -X left!)
    hx, hy, hz = dragon_pts[0]
    add_sphere(bm, hx - 0.06, hy - 0.012, hz + 0.01, 0.095, 0.055, 0.072, 12, MI["BS_Gold"])
    add_box(bm, hx - 0.14, hy - 0.012, hz + 0.02, 0.09, 0.06, 0.05, MI["BS_Gold"], bevel=0.012)  # snout
    add_box(bm, hx - 0.13, hy - 0.012, hz - 0.038, 0.07, 0.05, 0.028, MI["BS_Gold"], bevel=0.008)  # lower jaw
    add_sphere(bm, hx - 0.09, hy - 0.052, hz + 0.032, 0.020, 0.018, 0.020, 8, MI["BS_Ink"])       # eye
    # Sweeping horns & flowing whiskers
    add_tube_along(bm, [(hx - 0.02, hy - 0.01, hz + 0.06), (hx + 0.06, hy - 0.02, hz + 0.15), (hx + 0.14, hy - 0.01, hz + 0.18)], [0.016, 0.012, 0.006], 6, MI["BS_GoldBright"])
    add_tube_along(bm, [(hx - 0.16, hy - 0.02, hz), (hx - 0.24, hy - 0.025, hz - 0.06), (hx - 0.22, hy - 0.02, hz - 0.13)], [0.012, 0.009, 0.005], 6, MI["BS_GoldBright"])
    # 4 Dragon legs with claws
    for idx, sx_dir in ((6, -1), (16, 1)):
        lx, ly, lz = dragon_pts[idx]
        add_tube_along(bm, [(lx, ly, lz - 0.03), (lx + 0.04 * sx_dir, ly - 0.01, lz - 0.11), (lx + 0.10 * sx_dir, ly - 0.015, lz - 0.13)], [0.026, 0.020, 0.015], 6, MI["BS_Gold"])
    # Flaming Pearl (Châu Lửa) on left (-0.60, dy, 0.54)
    add_sphere(bm, -0.60, dy - 0.018, 0.54, 0.062, 0.042, 0.062, 12, MI["BS_GoldBright"])
    for fa in (-0.5, 0.0, 0.5):
        add_tube_along(bm, [(-0.60 + fa * 0.05, dy - 0.01, 0.59), (-0.60 + fa * 0.09, dy - 0.015, 0.68)], [0.018, 0.005], 6, MI["BS_Gold"])
    # Stylized cloud scrolls (mây ngũ sắc) in corners
    for cx_m, cz_m in ((0.58, 0.66), (-0.56, 0.30), (0.50, 0.29)):
        add_sphere(bm, cx_m, dy - 0.008, cz_m, 0.065, 0.022, 0.035, 10, MI["BS_Gold"])
        add_sphere(bm, cx_m + 0.05, dy - 0.008, cz_m + 0.02, 0.045, 0.020, 0.028, 10, MI["BS_Gold"])

    # Stacked crimson-gold imperial calendars tucked neatly inside the chest
    for ix in (-0.48, 0.0, 0.48):
        for iz in range(3):
            add_box(bm, ix, 0.0, 0.30 + iz * 0.125, 0.42, 0.62, 0.09, MI["BS_Paper"], bevel=0.006)
            add_box(bm, ix, 0.0, 0.35 + iz * 0.125, 0.43, 0.63, 0.022, MI["BS_SilkYellow"], bevel=0.004)
            add_box(bm, ix, -0.04, 0.365 + iz * 0.125, 0.18, 0.28, 0.008, MI["BS_Crimson"])

    finish_obj("BS_HomLichBody", bm, mats, keys, root)

    # Hinged Arched Domed Lid (origin at exact back hinge (0, +d/2, h))
    bm = bmesh.new()
    seg_arch = 18
    arch_r = d * 0.5
    arch_h = 0.26
    # Build smooth arched barrel dome extending from y=0 (hinge) to y=-d (front)
    rings = []
    for ix_i, px in enumerate((-w / 2, -w / 2 + 0.06, w / 2 - 0.06, w / 2)):
        ring = []
        for j in range(seg_arch + 1):
            u = j / seg_arch
            ang = u * math.pi
            py = -u * d
            pz = math.sin(ang) * arch_h
            ring.append(bm.verts.new((px, py, pz)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(seg_arch):
            f = bm.faces.new((r0[j], r1[j], r1[j + 1], r0[j + 1]))
            f.material_index = MI["BS_Crimson"]
            f.smooth = True
    # End caps of domed lid
    for side_ring, rev in ((rings[0], True), (rings[-1], False)):
        verts = list(reversed(side_ring)) if rev else side_ring
        try:
            f = bm.faces.new(verts)
            f.material_index = MI["BS_Crimson"]
        except ValueError:
            pass
    # Underside dark red lid base plate
    add_box(bm, 0, -d / 2, 0.015, w, d, 0.035, MI["BS_CrimsonDark"])
    # 3 raised curved golden brass strap bands across the domed lid
    for bx in (-w * 0.455, 0.0, w * 0.455):
        strap_pts = [
            (bx, -(j / 14) * d, math.sin((j / 14) * math.pi) * (arch_h + 0.016) + 0.008)
            for j in range(15)
        ]
        add_tube_along(bm, strap_pts, [0.038] * len(strap_pts), 8, MI["BS_Gold"])
    # Front latch clasp tongue hanging down on lid front edge
    add_box(bm, 0, -d - 0.025, -0.02, 0.16, 0.045, 0.16, MI["BS_Gold"], bevel=0.01)
    finish_obj("BS_HomLichLid", bm, mats, keys, root, loc=(0.0, d / 2, h))


# ---------------------------------------------------------------------------
# 2. KIỆU VUA 2 TẦNG MÁI CONG (BS_KieuVua) — Shoulder-height poles (z=1.32m!)
# ---------------------------------------------------------------------------
def build_kieu_vua(mats, keys, MI, root):
    bm = bmesh.new()
    # Twin long carrying poles at EXACT bearer shoulder height (z = 1.32m, x = +/-0.76m!)
    for sx in (-0.76, 0.76):
        add_cyl(bm, sx, 0, 1.32, 0.056, 0.056, 5.70, 14, MI["BS_WoodDark"], rot=(math.pi / 2, 0, 0))
        # Crimson padded shoulder wraps where front & rear bearers carry the poles (y = +/-2.15)
        for sy_p in (-2.15, 2.15):
            add_cyl(bm, sx, sy_p, 1.32, 0.072, 0.072, 0.34, 14, MI["BS_Crimson"], rot=(math.pi / 2, 0, 0))
            for dy_r in (-0.18, 0.18):
                add_cyl(bm, sx, sy_p + dy_r, 1.32, 0.078, 0.078, 0.035, 14, MI["BS_Gold"], rot=(math.pi / 2, 0, 0))
        # Sculpted golden dragon-head finials at front & back pole tips (y = +/-2.92)
        for sy_s in (-1, 1):
            y_tip = sy_s * 2.94
            add_cyl(bm, sx, sy_s * 2.78, 1.32, 0.070, 0.064, 0.18, 12, MI["BS_Gold"], rot=(math.pi / 2, 0, 0))
            add_sphere(bm, sx, y_tip, 1.36, 0.078, 0.125, 0.088, 12, MI["BS_GoldBright"])
            add_sphere(bm, sx, y_tip + sy_s * 0.07, 1.43, 0.042, 0.055, 0.042, 10, MI["BS_Gold"])
    # Gilded cross-beams tying poles cleanly under cabin platform
    for sy in (-0.75, 0.0, 0.75):
        add_box(bm, 0, sy, 1.34, 1.66, 0.12, 0.09, MI["BS_Gold"], bevel=0.015)

    # Platform deck resting cleanly ON TOP of carrying poles (z = 1.40..1.58)
    add_box(bm, 0, 0, 1.44, 1.48, 1.74, 0.12, MI["BS_Crimson"], bevel=0.018)
    add_box(bm, 0, 0, 1.53, 1.56, 1.82, 0.08, MI["BS_Gold"], bevel=0.015)
    # Carved red-gold lower balustrade rails around seat
    for sy in (-0.82, 0.82):
        add_box(bm, 0, sy, 1.72, 1.38, 0.065, 0.28, MI["BS_Crimson"], bevel=0.01)
        add_box(bm, 0, sy, 1.88, 1.42, 0.085, 0.055, MI["BS_Gold"], bevel=0.01)
    for sx in (-0.68, 0.68):
        add_box(bm, sx, 0, 1.72, 0.065, 1.58, 0.28, MI["BS_Crimson"], bevel=0.01)
        add_box(bm, sx, 0, 1.88, 0.085, 1.62, 0.055, MI["BS_Gold"], bevel=0.01)

    # 4 corner vermilion pillars with gilded lotus capitals & bases
    for sx in (-0.66, 0.66):
        for sy in (-0.78, 0.78):
            add_cyl(bm, sx, sy, 1.62, 0.090, 0.070, 0.10, 12, MI["BS_Gold"])
            add_cyl(bm, sx, sy, 2.26, 0.056, 0.054, 1.38, 12, MI["BS_Crimson"])
            add_cyl(bm, sx, sy, 2.92, 0.082, 0.102, 0.10, 12, MI["BS_Gold"])

    # Draped bright imperial yellow silk curtains with gentle pleats + crimson tiebacks
    for sy in (-0.74, 0.74):
        add_box(bm, 0, sy, 2.30, 1.24, 0.042, 1.14, MI["BS_SilkYellow"])
        for k in range(-3, 4):
            add_cyl(bm, k * 0.17, sy + (-0.022 if sy < 0 else 0.022), 2.30, 0.026, 0.036, 1.14, 8, MI["BS_GoldBright"])
    for sx in (-0.62, 0.62):
        add_box(bm, sx, 0, 2.30, 0.042, 1.44, 1.14, MI["BS_SilkYellow"])
        for k in range(-3, 4):
            add_cyl(bm, sx + (-0.022 if sx < 0 else 0.022), k * 0.20, 2.30, 0.026, 0.036, 1.14, 8, MI["BS_GoldBright"])
    # Crimson scalloped valance frieze + corner hanging silk tassels
    for sy in (-0.80, 0.80):
        add_box(bm, 0, sy, 2.86, 1.46, 0.08, 0.15, MI["BS_Crimson"], bevel=0.01)
    for sx in (-0.68, 0.68):
        add_box(bm, sx, 0, 2.86, 0.08, 1.66, 0.15, MI["BS_Crimson"], bevel=0.01)
    for sx in (-0.72, 0.72):
        for sy in (-0.84, 0.84):
            add_cyl(bm, sx, sy, 2.62, 0.032, 0.022, 0.34, 8, MI["BS_Crimson"])
            add_sphere(bm, sx, sy, 2.79, 0.042, 0.042, 0.042, 8, MI["BS_GoldBright"])

    # Double-tier concave imperial curved roof (mái chồng diêm 2 tầng!)
    add_curved_hip_roof(bm, 0, 0, 2.94, 2.24, 2.48, 0.56, 1.16, 1.30, 0.28, MI["BS_Gold"], MI["BS_Crimson"])
    add_box(bm, 0, 0, 3.56, 1.04, 1.18, 0.26, MI["BS_Crimson"], bevel=0.01)
    add_curved_hip_roof(bm, 0, 0, 3.66, 1.54, 1.70, 0.54, 0.24, 0.32, 0.24, MI["BS_GoldBright"], MI["BS_Gold"])
    # Flaming golden lotus gourd finial (hồ lô đỉnh kiệu)
    add_lathe(
        bm,
        [(0.01, 0.0), (0.16, 0.04), (0.12, 0.12), (0.18, 0.24), (0.09, 0.36), (0.11, 0.44), (0.04, 0.56), (0.005, 0.66)],
        16,
        MI["BS_GoldBright"],
        loc=(0, 0, 4.20),
    )
    finish_obj("BS_KieuVua", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 3. ÁN VÀNG & ĐỈNH ĐỒNG TAM TÚC (BS_AnVang)
# ---------------------------------------------------------------------------
def build_an_vang(mats, keys, MI, root):
    w, d, h = 2.50, 1.25, 0.95
    bm = bmesh.new()
    # Sculpted bevel tabletop
    add_box(bm, 0, 0, h - 0.03, w + 0.16, d + 0.16, 0.08, MI["BS_Gold"], bevel=0.015)
    add_box(bm, 0, 0, h - 0.09, w + 0.06, d + 0.06, 0.06, MI["BS_Crimson"], bevel=0.01)
    # Draped imperial yellow silk altar cloth with gentle vertical folds & bottom crimson hem
    add_box(bm, 0, 0, 0.45, w - 0.06, d - 0.06, 0.80, MI["BS_SilkYellow"], bevel=0.02)
    add_box(bm, 0, 0, 0.09, w - 0.02, d - 0.02, 0.08, MI["BS_Crimson"], bevel=0.008)
    # Front embroidered golden cloud medallion panel on silk skirt
    add_box(bm, 0, -d / 2 + 0.01, 0.50, 1.25, 0.04, 0.46, MI["BS_Gold"], bevel=0.01)
    add_box(bm, 0, -d / 2 - 0.005, 0.50, 1.05, 0.03, 0.32, MI["BS_Crimson"], bevel=0.008)
    add_sphere(bm, 0, -d / 2 - 0.015, 0.50, 0.18, 0.03, 0.12, 12, MI["BS_GoldBright"])
    # 4 Corner crimson silk tassels (tua rua 4 góc)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * (w / 2 + 0.04), sy * (d / 2 + 0.04)
            add_sphere(bm, cx, cy, h - 0.11, 0.072, 0.072, 0.072, 10, MI["BS_Crimson"])
            add_cyl(bm, cx, cy, h - 0.32, 0.048, 0.028, 0.38, 10, MI["BS_Crimson"])
            add_cyl(bm, cx, cy, h - 0.15, 0.05, 0.05, 0.04, 10, MI["BS_Gold"])
    # Carved wooden corner legs peeking below cloth
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box(bm, sx * (w / 2 - 0.12), sy * (d / 2 - 0.12), 0.06, 0.12, 0.12, 0.12, MI["BS_WoodDark"], bevel=0.01)
    finish_obj("BS_AnVang", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 4. KHAY THỎI VÀNG TRIỀU NGUYỄN 1842 (BS_NgoiBac1842 -> Gleaming Imperial Gold Ingots!)
# ---------------------------------------------------------------------------
def _add_gold_ingot(bm, cx: float, cy: float, cz: float, w: float, d: float, h: float, MI, rot=(0.0, 0.0, 0.0), ribbon=False):
    """Build one unmistakable curved boat-shaped imperial gold ingot (Thỏi vàng / Kim nguyên bảo)."""
    m_tr = Matrix.Translation((cx, cy, cz)) @ Euler(rot).to_matrix().to_4x4()

    def P(lx, ly, lz):
        v = m_tr @ Vector((lx, ly, lz))
        return (v.x, v.y, v.z)

    # Compact oval pedestal foot (đế thỏi thuôn)
    add_sphere(bm, *P(0, 0, h * 0.22), w * 0.28, d * 0.32, h * 0.24, 12, MI["BS_GoldDark"], rot=rot)
    # Curved boat-shaped hull sweeping up into tall flared wings on both ends!
    wing_pts = [
        P(-w * 0.48, 0, h * 0.88),
        P(-w * 0.28, 0, h * 0.44),
        P(0.0, 0, h * 0.34),
        P(w * 0.28, 0, h * 0.44),
        P(w * 0.48, 0, h * 0.88),
    ]
    add_tube_along(bm, wing_pts, [d * 0.26, d * 0.38, d * 0.44, d * 0.38, d * 0.26], 12, MI["BS_Gold"])
    # Upper upturned bright-gold boat rim flare
    rim_pts = [
        P(-w * 0.50, 0, h * 0.94),
        P(-w * 0.28, 0, h * 0.55),
        P(0.0, 0, h * 0.46),
        P(w * 0.28, 0, h * 0.55),
        P(w * 0.50, 0, h * 0.94),
    ]
    add_tube_along(bm, rim_pts, [d * 0.20, d * 0.34, d * 0.40, d * 0.34, d * 0.20], 12, MI["BS_GoldBright"])
    # Classic round gold dome "belly" nestled cleanly in center of the boat ingot!
    add_sphere(bm, *P(0, 0, h * 0.68), w * 0.20, d * 0.28, h * 0.26, 14, MI["BS_GoldBright"], rot=rot)
    if ribbon:
        add_box(bm, *P(0, 0, h * 0.45), w * 0.11, d * 0.84, h * 0.60, MI["BS_Crimson"], rot=rot, bevel=0.008)


def build_ngoi_bac_1842(mats, keys, MI, root):
    bm = bmesh.new()
    # Ornate lacquered crimson-and-gold royal presentation tray (1.46 x 0.84m) with rich dark velvet cushion
    add_box(bm, 0, 0, 0.04, 1.44, 0.82, 0.06, MI["BS_Crimson"], bevel=0.012)
    add_box(bm, 0, 0, 0.078, 1.34, 0.72, 0.024, MI["BS_CrimsonDark"])
    for sy in (-0.40, 0.40):
        add_box(bm, 0, sy, 0.095, 1.48, 0.055, 0.085, MI["BS_Gold"], bevel=0.012)
    for sx in (-0.73, 0.73):
        add_box(bm, sx, 0, 0.095, 0.055, 0.84, 0.085, MI["BS_Gold"], bevel=0.012)
    # Velvet-lined angled display riser cushion (tilted forward toward camera so tops & bevels gleam!)
    add_box(bm, 0, 0.06, 0.135, 1.24, 0.56, 0.11, MI["BS_CrimsonDark"], rot=(0.24, 0.0, 0.0), bevel=0.014)
    add_box(bm, 0, 0.06, 0.182, 1.20, 0.52, 0.018, MI["BS_SilkYellow"], rot=(0.24, 0.0, 0.0))

    # Tier 1: 3 large gleaming 24K imperial gold ingots arrayed along front display slope!
    for idx, ix in enumerate((-0.40, 0.0, 0.40)):
        _add_gold_ingot(bm, ix, -0.05, 0.175, 0.34, 0.21, 0.145, MI, rot=(0.26, 0.0, (idx - 1) * 0.04), ribbon=(idx == 1))
    # Tier 2: 2 gleaming stacked gold ingots nestled behind Tier 1
    for ix in (-0.21, 0.21):
        _add_gold_ingot(bm, ix, 0.14, 0.275, 0.33, 0.20, 0.14, MI, rot=(0.20, 0.0, 0.0), ribbon=False)
    # Crowning central 6th gold ingot at summit of royal pyramid!
    _add_gold_ingot(bm, 0.0, 0.14, 0.405, 0.34, 0.21, 0.145, MI, rot=(0.18, 0.0, 0.0), ribbon=True)
    finish_obj("BS_NgoiBac1842", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 4B. NGAI VÀNG TRIỀU NGUYỄN TRÊN LẦU NGŨ PHỤNG (`BS_NgaiVang`)
# ---------------------------------------------------------------------------
def _add_dragon_head_bs(bm, origin, fwd_dir, up_dir, scale: float, MI):
    fwd = Vector(fwd_dir).normalized()
    up = (Vector(up_dir) - fwd * Vector(up_dir).dot(fwd)).normalized()
    right = fwd.cross(up).normalized()
    ori = Vector(origin)

    def P(rx, fy, uz):
        v = ori + right * (rx * scale) + fwd * (fy * scale) + up * (uz * scale)
        return (v.x, v.y, v.z)

    # Snout & brow
    add_tube_along(bm, [P(0, -0.06, 0.03), P(0, 0.12, 0.10), P(0, 0.28, 0.08), P(0, 0.39, 0.14)],
                   [0.12 * scale, 0.10 * scale, 0.08 * scale, 0.05 * scale], 10, MI["BS_GoldBright"])
    for s in (-1.0, 1.0):
        add_sphere(bm, *P(s * 0.08, 0.34, 0.10), 0.038 * scale, 0.038 * scale, 0.038 * scale, 10, MI["BS_GoldBright"])
        add_tube_along(bm, [P(s * 0.08, 0.32, 0.06), P(s * 0.17, 0.20, 0.01), P(s * 0.18, 0.02, 0.05)],
                       [0.020 * scale, 0.015 * scale, 0.008 * scale], 8, MI["BS_Gold"])
        add_tube_along(bm, [P(s * 0.08, 0.04, 0.14), P(s * 0.14, -0.10, 0.24), P(s * 0.12, -0.26, 0.36)],
                       [0.028 * scale, 0.020 * scale, 0.008 * scale], 8, MI["BS_GoldDark"])
        add_sphere(bm, *P(s * 0.10, 0.14, 0.11), 0.028 * scale, 0.028 * scale, 0.028 * scale, 8, MI["BS_Crimson"])
    # Open lower jaw & bright pearl
    add_tube_along(bm, [P(0, 0.02, -0.05), P(0, 0.20, -0.09), P(0, 0.36, -0.04)],
                   [0.08 * scale, 0.065 * scale, 0.032 * scale], 8, MI["BS_GoldDark"])
    add_sphere(bm, *P(0, 0.26, 0.01), 0.060 * scale, 0.060 * scale, 0.060 * scale, 10, MI["BS_GoldBright"])


def build_ngai_vang(mats, keys, MI, root):
    """Master-grade compact Nguyen Dynasty Golden Dragon Throne (`BS_NgaiVang`) — rich front & back carvings!"""
    bm = bmesh.new()
    # 1. Two-tier Imperial Vermilion & Gold Dais (Bệ nhị cấp: base z=0..0.54m)
    add_box(bm, 0, 0, 0.15, 2.36, 1.80, 0.28, MI["BS_Crimson"], bevel=0.015)
    add_box(bm, 0, 0, 0.29, 2.46, 1.90, 0.05, MI["BS_Gold"], bevel=0.012)
    add_box(bm, 0, 0, 0.03, 2.44, 1.88, 0.06, MI["BS_WoodDark"], bevel=0.01)
    add_box(bm, 0, 0, 0.43, 1.88, 1.44, 0.24, MI["BS_Crimson"], bevel=0.015)
    add_box(bm, 0, 0, 0.55, 1.98, 1.54, 0.05, MI["BS_Gold"], bevel=0.012)
    add_box(bm, 0, 0, 0.585, 1.76, 1.32, 0.025, MI["BS_CrimsonDark"])
    # Ornamental gold filigree plaques wrapping both front & back risers
    for ry in (-0.90, 0.90):
        for rx in (-0.82, -0.30, 0.30, 0.82):
            add_box(bm, rx, ry, 0.15, 0.34, 0.03, 0.16, MI["BS_GoldDark"], bevel=0.006)
            add_sphere(bm, rx, ry + (0.015 if ry > 0 else -0.015), 0.15, 0.065, 0.025, 0.045, 10, MI["BS_GoldBright"])
    # Front 2 ceremonial steps + flanking golden cheek balustrades & lotus finials (-Y = Three.js +Z front)
    for k, (yf, zc, h) in enumerate(((-1.12, 0.14, 0.28), (-0.94, 0.27, 0.52))):
        add_box(bm, 0, yf, zc, 0.96, 0.36, h, MI["BS_Crimson"], bevel=0.012)
        add_box(bm, 0, yf, zc + h * 0.5, 1.02, 0.40, 0.04, MI["BS_Gold"], bevel=0.008)
    for sx in (-1.0, 1.0):
        add_tube_along(bm, [(sx * 0.56, -1.24, 0.30), (sx * 0.56, -0.76, 0.68)], [0.06, 0.06], 10, MI["BS_Gold"])
        add_box(bm, sx * 0.56, -1.24, 0.18, 0.16, 0.18, 0.34, MI["BS_GoldDark"], bevel=0.01)
        add_sphere(bm, sx * 0.56, -1.24, 0.42, 0.095, 0.095, 0.11, 10, MI["BS_GoldBright"])

    # 2. Waisted Lotus Throne Plinth (Đế thắt cổ bồng: z=0.60..0.90) + 4 Cabriole Legs + Seat Cushion (z=1.18)
    add_box(bm, 0, 0.04, 0.66, 1.38, 1.10, 0.10, MI["BS_GoldDark"], bevel=0.015)
    add_box(bm, 0, 0.04, 0.77, 1.24, 0.96, 0.13, MI["BS_CrimsonDark"])
    add_box(bm, 0, 0.04, 0.87, 1.34, 1.06, 0.09, MI["BS_Gold"], bevel=0.015)
    for px in (-0.46, -0.16, 0.16, 0.46):
        for py in (-0.45, 0.53):
            add_sphere(bm, px, py, 0.77, 0.10, 0.038, 0.055, 10, MI["BS_GoldBright"])
    for sx in (-1.0, 1.0):
        for py in (-0.36, 0.44):
            add_tube_along(bm, [(sx * 0.56, py, 0.88), (sx * 0.60, py, 1.02), (sx * 0.56, py, 1.16)], [0.085, 0.072, 0.068], 10, MI["BS_Gold"])
    # Seat box + brocade silk cushion (top ~ z = 1.22)
    add_box(bm, 0, 0.04, 1.06, 1.18, 0.92, 0.20, MI["BS_CrimsonDark"], bevel=0.015)
    add_box(bm, 0, 0.04, 1.14, 1.24, 0.98, 0.07, MI["BS_Gold"], bevel=0.012)
    add_box(bm, 0, 0.02, 1.20, 1.04, 0.82, 0.08, MI["BS_Crimson"], bevel=0.025)

    # 3. Sculpted Dragon Armrests on both sides (x = +/-0.58)
    for sx in (-1.0, 1.0):
        arm_pts = [(sx * 0.58, 0.48, 1.72), (sx * 0.60, 0.18, 1.56), (sx * 0.60, -0.16, 1.52), (sx * 0.58, -0.44, 1.62)]
        add_tube_along(bm, arm_pts, [0.072, 0.068, 0.068, 0.080], 12, MI["BS_Gold"])
        add_box(bm, sx * 0.58, 0.04, 1.38, 0.048, 0.80, 0.28, MI["BS_CrimsonDark"], bevel=0.008)
        for yb in (0.34, 0.04, -0.26):
            add_cyl(bm, sx * 0.58, yb, 1.38, 0.036, 0.032, 0.38, 10, MI["BS_Gold"])
            add_sphere(bm, sx * 0.58, yb, 1.38, 0.055, 0.055, 0.045, 10, MI["BS_GoldBright"])
        add_tube_along(bm, [(sx * 0.58, -0.38, 1.14), (sx * 0.58, -0.42, 1.40), (sx * 0.58, -0.42, 1.58)], [0.07, 0.058, 0.062], 10, MI["BS_Gold"])
        _add_dragon_head_bs(bm, (sx * 0.58, -0.45, 1.63), (0, -1, 0.08), (0, 0.08, 1), 0.55, MI)

    # 4. Towering Sculpted Dragon Backrest (Lưng ngai chạm lọng 2 mặt + Chương rồng chầu nhật: up to z = 2.94m!)
    for sx in (-1.0, 1.0):
        add_tube_along(bm, [(sx * 0.58, 0.52, 1.16), (sx * 0.60, 0.54, 1.85), (sx * 0.61, 0.55, 2.48)], [0.075, 0.068, 0.062], 12, MI["BS_Gold"])
        for zc, wc in ((2.35, 0.19), (2.06, 0.16), (1.76, 0.13)):
            add_tube_along(bm, [(sx * 0.60, 0.54, zc - 0.08), (sx * (0.62 + wc), 0.53, zc), (sx * (0.58 + wc * 0.6), 0.53, zc + 0.09)],
                           [0.040, 0.045, 0.028], 10, MI["BS_GoldBright"])
    # Backrest frame + crimson lacquer panel + ornate dragon medallions on BOTH front AND back faces!
    add_box(bm, 0, 0.54, 1.84, 1.16, 0.09, 1.30, MI["BS_CrimsonDark"], bevel=0.01)
    add_box(bm, 0, 0.54, 1.84, 0.98, 0.11, 1.10, MI["BS_Crimson"], bevel=0.008)
    add_box(bm, 0, 0.54, 2.44, 1.20, 0.12, 0.08, MI["BS_Gold"], bevel=0.01)
    add_box(bm, 0, 0.54, 1.24, 1.20, 0.12, 0.08, MI["BS_GoldDark"], bevel=0.01)
    for face_y in (0.48, 0.60):  # front (-Y) AND rear (+Y -> visible from behind in vua_ngoi!)
        fy = 1.0 if face_y > 0.54 else -1.0
        ring_pts = [(0.34 * math.cos(k * math.tau / 20), face_y, 1.86 + 0.34 * math.sin(k * math.tau / 20)) for k in range(21)]
        add_tube_along(bm, ring_pts, [0.036] * len(ring_pts), 8, MI["BS_GoldBright"], cap=False)
        coil = [(-0.20, face_y + fy * 0.01, 1.66), (0.14, face_y + fy * 0.01, 1.68), (0.18, face_y + fy * 0.02, 1.86),
                (-0.16, face_y + fy * 0.02, 1.92), (-0.12, face_y + fy * 0.02, 2.08), (0.10, face_y + fy * 0.03, 2.04)]
        add_tube_along(bm, coil, [0.022, 0.034, 0.042, 0.042, 0.038, 0.045], 8, MI["BS_Gold"])
        add_sphere(bm, 0.0, face_y + fy * 0.03, 1.86, 0.06, 0.035, 0.06, 10, MI["BS_GoldBright"])
    # Crown Arch + Twin Dragon Heads + Flaming Imperial Pearl (z = 2.48 .. 2.94m)
    arch_pts = [(-0.61, 0.55, 2.48), (-0.42, 0.54, 2.66), (0.0, 0.53, 2.75), (0.42, 0.54, 2.66), (0.61, 0.55, 2.48)]
    add_tube_along(bm, arch_pts, [0.065, 0.078, 0.086, 0.078, 0.065], 12, MI["BS_Gold"])
    add_sphere(bm, 0.0, 0.52, 2.90, 0.095, 0.085, 0.095, 14, MI["BS_GoldBright"])
    for k in range(5):
        ang = -0.9 + k * 0.45
        add_cyl(bm, math.sin(ang) * 0.14, 0.52, 2.90 + math.cos(ang) * 0.14, 0.022, 0.005, 0.13, 6, MI["BS_GoldBright"], rot=(0, ang, 0))
    for sx in (-1.0, 1.0):
        _add_dragon_head_bs(bm, (sx * 0.34, 0.52, 2.77), (-sx, -0.15, 0.15), (0, 0, 1), 0.46, MI)
    finish_obj("BS_NgaiVang", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 5. ẤN RỒNG KIM BẢO (BS_ConDauVua)
# ---------------------------------------------------------------------------
def build_con_dau_vua(mats, keys, MI, root):
    bm = bmesh.new()
    # Authentic compact square Nguyễn Imperial Seal (Ấn Triện Kim Bảo: 0.15 x 0.15m)
    add_box(bm, 0, 0, 0.006, 0.152, 0.152, 0.012, MI["BS_Crimson"], bevel=0.003)  # vermilion ink bottom edge
    add_box(bm, 0, 0, 0.028, 0.154, 0.154, 0.034, MI["BS_GoldDark"], bevel=0.006)
    add_box(bm, 0, 0, 0.052, 0.134, 0.134, 0.018, MI["BS_GoldBright"], bevel=0.005)
    # Compact solid sculpted dragon-finial grip knob (núm rồng cầm tay chắc gọn, không rỗng)
    add_cyl(bm, 0, 0, 0.088, 0.044, 0.030, 0.055, 14, MI["BS_Gold"])
    add_sphere(bm, 0, 0, 0.125, 0.044, 0.052, 0.040, 14, MI["BS_GoldBright"])
    add_sphere(bm, 0, -0.042, 0.132, 0.026, 0.024, 0.022, 10, MI["BS_Gold"])  # front dragon snout
    finish_obj("BS_ConDauVua", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 6. MỘC BẢN KHẮC LỊCH (BS_VanKhacGo)
# ---------------------------------------------------------------------------
def build_van_khac_go(mats, keys, MI, root):
    bm = bmesh.new()
    # Thick pear-wood printing block with end handles (0.94 x 0.64m)
    add_box(bm, 0, 0, 0.04, 0.90, 0.62, 0.075, MI["BS_WoodCarve"], bevel=0.01)
    for sx in (-0.47, 0.47):
        add_box(bm, sx, 0, 0.045, 0.06, 0.58, 0.085, MI["BS_WoodDark"], bevel=0.01)
    # Raised outer printing border + vertical carved text columns (relief strips!)
    add_box(bm, 0, -0.26, 0.082, 0.78, 0.024, 0.016, MI["BS_Ink"])
    add_box(bm, 0, 0.26, 0.082, 0.78, 0.024, 0.016, MI["BS_Ink"])
    for ix in range(7):
        px = -0.30 + ix * 0.10
        add_box(bm, px, 0.0, 0.081, 0.014, 0.50, 0.014, MI["BS_Ink"])
        for iy in range(4):
            py = -0.17 + iy * 0.11
            add_box(bm, px + 0.045, py, 0.082, 0.052, 0.062, 0.014, MI["BS_Ink"], bevel=0.003)
    # Wooden ink brayer / dabber beside the block
    add_cyl(bm, 0.60, -0.12, 0.06, 0.065, 0.065, 0.11, 14, MI["BS_Ink"])
    add_cyl(bm, 0.60, -0.12, 0.14, 0.022, 0.026, 0.10, 10, MI["BS_WoodDark"])
    finish_obj("BS_VanKhacGo", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 7. CHUÔNG ĐỒNG (TÁCH KHUNG & THÂN CHUÔNG ĐỂ LẮC KHÔNG NGHIÊNG KHUNG!) & TRỐNG ĐẠI
# ---------------------------------------------------------------------------
def build_chuong_trong(mats, keys, MI, root):
    # --- Chuông Frame (STATIC gantry planted firmly on deck!) ---
    bm = bmesh.new()
    for sx in (-1.08, 1.08):
        add_box(bm, sx, 0, 0.08, 0.34, 1.18, 0.16, MI["BS_WoodDark"], bevel=0.02)
        add_box(bm, sx, 0, 1.44, 0.18, 0.20, 2.66, MI["BS_Crimson"], bevel=0.015)
        add_sphere(bm, sx, 0, 2.86, 0.12, 0.12, 0.12, 12, MI["BS_Gold"])
    add_box(bm, 0, 0, 2.74, 2.76, 0.24, 0.22, MI["BS_Crimson"], bevel=0.02)
    add_box(bm, 0, 0, 2.87, 2.84, 0.18, 0.08, MI["BS_Gold"], bevel=0.01)
    finish_obj("BS_ChuongFrame", bm, mats, keys, root)

    # --- Chuông Body (PIVOT AT EXACT SUSPENSION HOOK (0, 0, 2.72)!) ---
    bm = bmesh.new()
    bell_profile = [
        (0.01, -0.20), (0.34, -0.22), (0.48, -0.34), (0.55, -0.64),
        (0.58, -1.10), (0.64, -1.40), (0.76, -1.62), (0.72, -1.66), (0.62, -1.60),
    ]
    add_lathe(bm, bell_profile, 28, MI["BS_Bronze"])
    for bz, br in ((-0.64, 0.565), (-1.12, 0.595), (-1.40, 0.655)):
        ring_pts = [(math.cos(a) * br, math.sin(a) * br, bz) for a in [k * math.tau / 24 for k in range(25)]]
        add_tube_along(bm, ring_pts, [0.024] * len(ring_pts), 8, MI["BS_Gold"], cap=False)
    for a in (0, math.pi / 2, math.pi, 1.5 * math.pi):
        add_sphere(bm, math.cos(a) * 0.66, math.sin(a) * 0.66, -1.34, 0.12, 0.12, 0.12, 12, MI["BS_GoldBright"])
    add_tube_along(bm, [(-0.18, 0, -0.22), (-0.12, 0, 0.02), (0.12, 0, 0.02), (0.18, 0, -0.22)], [0.055, 0.06, 0.06, 0.055], 10, MI["BS_Gold"])
    finish_obj("BS_ChuongBody", bm, mats, keys, root, loc=(0.0, 0.0, 2.72))

    # --- Trống Đại (Barrel Drum + Trestle Stand) ---
    bm = bmesh.new()
    for sx in (-1.06, 1.06):
        add_box(bm, sx, 0, 0.08, 0.30, 1.38, 0.16, MI["BS_WoodDark"], bevel=0.02)
        add_box(bm, sx, 0, 1.08, 0.16, 0.22, 1.98, MI["BS_WoodDark"], bevel=0.015)
        add_sphere(bm, sx, 0, 2.16, 0.12, 0.12, 0.12, 12, MI["BS_Gold"])
    add_box(bm, 0, 0, 0.56, 2.08, 0.18, 0.16, MI["BS_WoodDark"], bevel=0.015)
    # Barrel drum shell oriented along Y (= Z in Three.js)
    drum_prof = [(0.80, -0.72), (0.94, -0.42), (1.00, 0.0), (0.94, 0.42), (0.80, 0.72)]
    add_lathe(bm, drum_prof, 28, MI["BS_Crimson"], loc=(0, 0, 1.75), rot=(math.pi / 2, 0, 0))
    for sy in (-0.725, 0.725):
        add_cyl(bm, 0, sy, 1.75, 0.81, 0.81, 0.035, 28, MI["BS_DrumSkin"], rot=(math.pi / 2, 0, 0))
        rim_pts = [(math.cos(a) * 0.82, sy, 1.75 + math.sin(a) * 0.82) for a in [k * math.tau / 28 for k in range(29)]]
        add_tube_along(bm, rim_pts, [0.042] * len(rim_pts), 8, MI["BS_Gold"], cap=False)
        for k in range(18):
            a = k * math.tau / 18
            add_sphere(bm, math.cos(a) * 0.90, sy * 0.80, 1.75 + math.sin(a) * 0.90, 0.032, 0.032, 0.032, 8, MI["BS_GoldBright"])
    finish_obj("BS_TrongLau", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 8. ĐIỆN THOẠI HIỆN ĐẠI CÓ BÀN TAY CẦM (BS_SmartphoneHand)
# ---------------------------------------------------------------------------
def add_rounded_slab(bm, x, y, z, sx, sy, sz, radius, mi: int, seg: int = 8):
    """Smooth rounded-corner vertical slab facing Y (-Y/+Y front/back, X width, Z height)."""
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    r = min(radius, hx * 0.9, hz * 0.9)
    pts2d = []
    corners = [
        (hx - r, hz - r, 0.0),
        (-hx + r, hz - r, math.pi * 0.5),
        (-hx + r, -hz + r, math.pi),
        (hx - r, -hz + r, math.pi * 1.5),
    ]
    for cx, cz, a0 in corners:
        for k in range(seg + 1):
            a = a0 + (k / seg) * (math.pi * 0.5)
            pts2d.append((x + cx + math.cos(a) * r, z + cz + math.sin(a) * r))
    front_v = [bm.verts.new((px, y - hy, pz)) for px, pz in pts2d]
    back_v = [bm.verts.new((px, y + hy, pz)) for px, pz in pts2d]
    n = len(pts2d)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((front_v[i], front_v[j], back_v[j], back_v[i]))
        f.material_index = mi
        f.smooth = True
    f_front = bm.faces.new(front_v)
    f_front.material_index = mi
    f_front.smooth = False
    f_back = bm.faces.new(list(reversed(back_v)))
    f_back.material_index = mi
    f_back.smooth = False


def build_smartphone_hand(mats, keys, MI, root):
    bm = bmesh.new()
    # Sleek wooden-and-gold minimalist desk dock base planted flush at z = 0 (NO hand/fingers!)
    add_rounded_slab(bm, 0, 0.04, 0.035, 0.88, 0.62, 0.07, 0.14, MI["BS_WoodDark"], seg=8)
    add_rounded_slab(bm, 0, 0.04, 0.075, 0.78, 0.52, 0.02, 0.11, MI["BS_Gold"], seg=8)
    # Tilted pedestal cradle supporting smartphone cleanly upright above desk
    add_tube_along(
        bm,
        [(0.0, 0.18, 0.06), (0.0, 0.14, 0.28), (0.0, 0.05, 0.52)],
        [0.095, 0.080, 0.085],
        14,
        MI["BS_PhoneBody"],
    )
    add_box(bm, 0.0, -0.02, 0.29, 0.64, 0.14, 0.07, MI["BS_WoodDark"], bevel=0.012)
    add_box(bm, 0.0, -0.075, 0.34, 0.64, 0.03, 0.09, MI["BS_Gold"], bevel=0.006)
    # Clean dark titanium unibody smartphone with smooth rounded corners (centered z = 1.38)
    add_rounded_slab(bm, 0, 0.0, 1.38, 1.08, 0.095, 2.14, 0.145, MI["BS_PhoneBody"], seg=10)
    add_rounded_slab(bm, 0, -0.044, 1.38, 1.00, 0.022, 2.04, 0.115, MI["BS_Ink"], seg=10)
    # Subtle silver side power & volume buttons
    add_box(bm, 0.55, 0.0, 1.66, 0.024, 0.032, 0.22, MI["BS_Silver"], bevel=0.004)
    add_box(bm, -0.55, 0.0, 1.78, 0.022, 0.028, 0.15, MI["BS_Silver"], bevel=0.004)
    finish_obj("BS_SmartphoneHand", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 9. KHUNG LỊCH CỔ 1945 (BS_Lich1945Stand)
# ---------------------------------------------------------------------------
def build_lich_1945_stand(mats, keys, MI, root):
    bm = bmesh.new()
    # Ornate dark-wood & gold historical wall/desk calendar plaque (1.70 x 2.25m)
    add_box(bm, 0, 0, 0.0, 1.72, 0.14, 2.24, MI["BS_Crimson"], bevel=0.03)
    add_box(bm, 0, -0.06, 0.0, 1.56, 0.05, 2.08, MI["BS_Gold"], bevel=0.018)
    add_box(bm, 0, -0.09, -0.14, 1.38, 0.12, 1.62, MI["BS_Paper"], bevel=0.012)
    # Ornate top gilded header clamp with hanging ring
    add_box(bm, 0, -0.11, 0.82, 1.56, 0.18, 0.26, MI["BS_GoldBright"], bevel=0.02)
    add_sphere(bm, 0, -0.18, 0.82, 0.09, 0.05, 0.09, 12, MI["BS_Crimson"])
    ring_pts = [(math.cos(a) * 0.14, 0.0, 1.24 + math.sin(a) * 0.14) for a in [k * math.tau / 16 for k in range(17)]]
    add_tube_along(bm, ring_pts, [0.025] * len(ring_pts), 8, MI["BS_Gold"], cap=False)
    finish_obj("BS_Lich1945Stand", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 10. TẬP GIẤY VÀNG PHÂN LỚP, HỘP SON TRIỆN & SÁCH LỊCH ĐÓNG CHỈ (Tháng 9 & 10!)
# ---------------------------------------------------------------------------
def build_giay_va_trien(mats, keys, MI, root):
    # --- BS_GiayVangStack: pile of yellow covers, drawn as four bundles with cream paper between them (single sheets are thinner than an ink line) ---
    bm = bmesh.new()
    for i, (ox, oy, rz) in enumerate([(-0.012, 0.008, -0.035), (0.010, -0.006, 0.025), (-0.006, 0.010, -0.015), (0.0, 0.0, 0.0)]):
        add_box(bm, ox, oy, 0.011 + i * 0.030, 0.50, 0.66, 0.022, MI["BS_SilkYellow"], rot=(0.0, 0.0, rz))
        if i < 3:
            add_box(bm, ox, oy, 0.026 + i * 0.030, 0.47, 0.63, 0.008, MI["BS_Paper"], rot=(0.0, 0.0, rz))
    add_box(bm, 0.0, 0.0, 0.114, 0.42, 0.58, 0.004, MI["BS_Crimson"])
    add_box(bm, 0.0, 0.0, 0.1165, 0.37, 0.53, 0.004, MI["BS_GoldBright"])
    finish_obj("BS_GiayVangStack", bm, mats, keys, root)

    # --- BS_HopSonTrien: Open round porcelain vermilion ink stamp pad box ---
    bm = bmesh.new()
    add_cyl(bm, 0, 0, 0.032, 0.135, 0.145, 0.064, 22, MI["BS_Porcelain"])
    add_cyl(bm, 0, 0, 0.060, 0.115, 0.115, 0.018, 22, MI["BS_Crimson"])  # bright vermilion ink cushion!
    # Porcelain lid resting tilted beside the ink box
    add_cyl(bm, 0.21, 0.04, 0.024, 0.142, 0.132, 0.044, 22, MI["BS_Porcelain"], rot=(0.0, -0.18, 0.0))
    add_sphere(bm, 0.21, 0.04, 0.056, 0.032, 0.032, 0.024, 12, MI["BS_Gold"])
    finish_obj("BS_HopSonTrien", bm, mats, keys, root)

    # --- BS_LichDongQuyen: Stack of 4 stitched imperial calendars with 4-hole spine thread ---
    bm = bmesh.new()
    for k in range(4):
        bz = k * 0.095
        rz = (k - 1.5) * 0.045
        add_box(bm, 0, 0, bz + 0.040, 0.44, 0.60, 0.068, MI["BS_Paper"], rot=(0, 0, rz), bevel=0.004)
        add_box(bm, 0, 0, bz + 0.078, 0.455, 0.615, 0.012, MI["BS_SilkYellow"], rot=(0, 0, rz))
        add_box(bm, 0, 0, bz + 0.006, 0.455, 0.615, 0.010, MI["BS_Crimson"], rot=(0, 0, rz))
        # Red spine & 4 white stitched thread bindings along left edge (-X)
        add_box(bm, -0.215, 0, bz + 0.044, 0.028, 0.615, 0.082, MI["BS_Crimson"], rot=(0, 0, rz))
        for sy in (-0.21, -0.07, 0.07, 0.21):
            add_box(bm, -0.20, sy, bz + 0.085, 0.06, 0.014, 0.012, MI["BS_Paper"], rot=(0, 0, rz))
        # Front title label cartouche + red royal seal mark on top book!
        add_box(bm, 0.02, -0.02, bz + 0.086, 0.17, 0.29, 0.006, MI["BS_Paper"], rot=(0, 0, rz))
        add_box(bm, 0.02, -0.02, bz + 0.089, 0.11, 0.11, 0.005, MI["BS_Crimson"], rot=(0, 0, rz))
    finish_obj("BS_LichDongQuyen", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 11. NGHIÊN MỰC ĐÁ & ỐNG BÚT GỐM SỨ (Thay thế cái cốc xanh nhựa trên bàn!)
# ---------------------------------------------------------------------------
def build_nghien_ong_but(mats, keys, MI, root):
    bm = bmesh.new()
    # Carved rectangular slate inkstone (nghiên mực) on far left (-0.58) completely clear of drafting sheet!
    add_box(bm, -0.58, 0.05, 0.026, 0.24, 0.34, 0.052, MI["BS_Ink"], bevel=0.008)
    add_box(bm, -0.58, 0.02, 0.053, 0.17, 0.24, 0.008, MI["BS_PhoneBody"])
    # Inkstick resting diagonally across top rim of inkstone
    add_box(bm, -0.53, 0.14, 0.068, 0.045, 0.19, 0.028, MI["BS_Ink"], rot=(0.0, 0.0, 0.55), bevel=0.004)
    # Authentic Celadon Porcelain Brush Pot (Ống bút gốm men ngọc) on right (+0.62)
    pot_prof = [(0.01, 0.0), (0.095, 0.005), (0.105, 0.04), (0.112, 0.15), (0.118, 0.24), (0.102, 0.25), (0.092, 0.23), (0.088, 0.04)]
    add_lathe(bm, pot_prof, 20, MI["BS_Porcelain"], loc=(0.62, 0.12, 0.0))
    # Decorative jade-blue porcelain band around pot waist
    band_pts = [(0.62 + math.cos(a) * 0.116, 0.12 + math.sin(a) * 0.116, 0.16) for a in [k * math.tau / 20 for k in range(21)]]
    add_tube_along(bm, band_pts, [0.012] * len(band_pts), 6, MI["BS_TealAccent"], cap=False)
    # 3 Traditional calligraphy brushes standing inside the brush pot!
    for bx, by, rx, ry in ((-0.03, -0.02, 0.14, -0.10), (0.03, 0.01, -0.10, 0.16), (0.0, 0.03, 0.08, 0.12)):
        add_cyl(bm, 0.62 + bx, 0.12 + by, 0.25, 0.012, 0.014, 0.28, 8, MI["BS_WoodDark"], rot=(rx, ry, 0.0))
        add_cyl(bm, 0.62 + bx + ry * 0.15, 0.12 + by - rx * 0.15, 0.39, 0.022, 0.004, 0.08, 8, MI["BS_Paper"], rot=(rx, ry, 0.0))
    finish_obj("BS_NghienMucOngBut", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 12. GẬY TRƯỢNG GỖ CÔNG ĐƯỜNG, CHIẾU CÓI & CUỘN TẤU SỚ DÂNG VUA
# ---------------------------------------------------------------------------
def build_roi_va_chieu(mats, keys, MI, root):
    # --- BS_GayTruong: Authentic heavy wooden Nguyễn court beating staff/trượng (gậy gỗ công đường, NOT a thin whip!) ---
    # Origin at lower handle grip (z=0), total length ~1.38m extending along +Z
    bm = bmesh.new()
    # Sturdy hardwood two-handed grip handle (z = -0.14 .. +0.44)
    add_cyl(bm, 0, 0, 0.15, 0.032, 0.032, 0.58, 14, MI["BS_WoodDark"])
    add_cyl(bm, 0, 0, -0.14, 0.036, 0.036, 0.04, 14, MI["BS_Gold"])  # pommel cap
    add_cyl(bm, 0, 0, 0.44, 0.038, 0.038, 0.045, 14, MI["BS_Gold"])  # brass collar ferrule
    # Thick flattened lacquered crimson wooden beating blade/paddle (bản gậy trượng gỗ dày!)
    add_box(bm, 0, 0, 0.64, 0.064, 0.042, 0.40, MI["BS_WoodCarve"], bevel=0.012)
    add_box(bm, 0, 0, 1.02, 0.088, 0.044, 0.44, MI["BS_Crimson"], bevel=0.015)
    # Gilded warning band around upper trượng blade
    add_box(bm, 0, 0, 0.84, 0.082, 0.048, 0.042, MI["BS_Gold"], bevel=0.006)
    add_box(bm, 0, 0, 1.24, 0.082, 0.042, 0.045, MI["BS_CrimsonDark"], bevel=0.012)
    finish_obj("BS_GayTruong", bm, mats, keys, root)

    # --- BS_ToSoDang: Rolled imperial yellow-silk memorial scroll (Cuộn tấu sớ dâng vua cầm 2 tay!) ---
    # Oriented horizontally along X (width ~0.58m) so it rests cleanly across BOTH raised hands!
    bm = bmesh.new()
    add_cyl(bm, 0, 0, 0, 0.052, 0.052, 0.54, 18, MI["BS_SilkYellow"], rot=(0, math.pi / 2, 0))
    # Visible cream paper rolled edge rings at both ends
    for sx in (-0.275, 0.275):
        add_cyl(bm, sx, 0, 0, 0.046, 0.046, 0.02, 16, MI["BS_Paper"], rot=(0, math.pi / 2, 0))
        add_cyl(bm, sx + (0.045 if sx > 0 else -0.045), 0, 0, 0.022, 0.022, 0.09, 12, MI["BS_WoodDark"], rot=(0, math.pi / 2, 0))
        add_sphere(bm, sx + (0.095 if sx > 0 else -0.095), 0, 0, 0.032, 0.032, 0.032, 12, MI["BS_GoldBright"])
    # Crimson imperial silk tie ribbon around center + hanging ribbon tails
    add_cyl(bm, 0, 0, 0, 0.058, 0.058, 0.075, 18, MI["BS_Crimson"], rot=(0, math.pi / 2, 0))
    add_box(bm, -0.02, -0.05, -0.06, 0.032, 0.018, 0.12, MI["BS_Crimson"], rot=(0.2, 0, 0.22), bevel=0.004)
    add_box(bm, 0.025, -0.05, -0.055, 0.032, 0.018, 0.11, MI["BS_Crimson"], rot=(0.2, 0, -0.25), bevel=0.004)
    finish_obj("BS_ToSoDang", bm, mats, keys, root)

    # --- BS_ChieuPhat: Woven golden straw court mat with crimson border ---
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.018, 1.45, 1.95, 0.032, MI["BS_Bamboo"], bevel=0.006)
    for sx in (-0.71, 0.71):
        add_box(bm, sx, 0, 0.022, 0.07, 1.97, 0.036, MI["BS_Crimson"], bevel=0.005)
    for sy in (-0.96, 0.96):
        add_box(bm, 0, sy, 0.022, 1.47, 0.07, 0.036, MI["BS_Crimson"], bevel=0.005)
    finish_obj("BS_ChieuPhat", bm, mats, keys, root)


# ---------------------------------------------------------------------------
# 13. BÀN TÍNH, BÀN TAY GẢY HẠT / ĐÈ GIẤY / CẦM BÚT LÔNG (KHÂM THIÊN GIÁM)
# ---------------------------------------------------------------------------
def build_hand(name: str, palms, tubes, mats, root, voxel: float = 0.0034):
    """One seamless toon hand: palm ellipsoids + finger / wrist tubes fused by a voxel remesh, then smoothed.

    A hand made of separate joints gets an ink line at every joint; a fused one reads as a hand.
    palms: (centre, radii) · tubes: (points, radii), rounded at both ends. Origin = the point that touches the prop."""
    bm = bmesh.new()
    for (x, y, z), (rx, ry, rz) in palms:
        add_sphere(bm, x, y, z, rx, ry, rz, 24, 0)
    for pts, radii in tubes:
        for i, (p, r) in enumerate(zip(pts, radii)):
            add_sphere(bm, *p, r, r, r, 14, 0)
            if i:
                a, b = Vector(pts[i - 1]), Vector(p)
                d = b - a
                m = (a + b) * 0.5
                add_cyl(bm, m.x, m.y, m.z, radii[i - 1], r, d.length, 14, 0, rot=d.to_track_quat("Z", "Y").to_euler())
    obj = finish_obj(name, bm, mats, ["BS_Skin"], root)
    bpy.context.view_layer.objects.active = obj
    for kind, kw in (
        ("REMESH", {"mode": "VOXEL", "voxel_size": voxel, "use_smooth_shade": True}),
        ("SMOOTH", {"factor": 0.5, "iterations": 5}),
        ("DECIMATE", {"ratio": 0.22}),
    ):
        mod = obj.modifiers.new(kind, kind)
        for k, v in kw.items():
            setattr(mod, k, v)
        with bpy.context.temp_override(object=obj, active_object=obj, selected_objects=[obj]):
            bpy.ops.object.modifier_apply(modifier=mod.name)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def build_ban_tinh_va_tay(mats, keys, MI, root):
    # --- BS_BanTinhFrame: Detailed 2-over-5 wooden abacus frame + brass corner plates + 9 bamboo rods ---
    # Note: +Y Blender maps to -Z Three.js (heaven deck at y_bl = +0.056..+0.178 -> z_3js = -0.056..-0.178).
    bm = bmesh.new()
    for sx in (-1, 1):
        add_box(bm, sx * 0.268, 0.0, 0.022, 0.028, 0.382, 0.044, MI["BS_WoodDark"], bevel=0.0045)
        add_box(bm, 0.0, sx * 0.179, 0.022, 0.564, 0.026, 0.044, MI["BS_WoodDark"], bevel=0.0045)
        add_box(bm, sx * 0.224, 0.056, 0.042, 0.096, 0.027, 0.006, MI["BS_Gold"], bevel=0.002)
        add_box(bm, sx * 0.268, 0.056, 0.044, 0.030, 0.074, 0.006, MI["BS_Gold"], bevel=0.002)
        for ry in (-0.024, 0.024):
            add_sphere(bm, sx * 0.268, 0.056 + ry, 0.048, 0.0045, 0.0045, 0.003, 8, MI["BS_GoldBright"])
    add_box(bm, 0.0, 0.056, 0.022, 0.514, 0.024, 0.038, MI["BS_WoodCarve"], bevel=0.0035)
    for i in range(9):
        rx = (i - 4) * 0.054
        add_cyl(bm, rx, 0.0, 0.022, 0.0045, 0.0045, 0.336, 10, MI["BS_Bamboo"], rot=(math.pi / 2, 0.0, 0.0))
    finish_obj("BS_BanTinhFrame", bm, mats, keys, root)

    # Hands: Blender -Y = forward (away from the scholar), +Z = up. Wrist end points are mirrored in phatLichPeople.ts (HAND_WRIST).
    # --- BS_TayGay: RIGHT hand, index finger down on a bead. Origin = index fingertip ---
    build_hand("BS_TayGay", [((-0.030, 0.112, 0.060), (0.044, 0.046, 0.026))], [
        ([(-0.002, 0.082, 0.062), (0.000, 0.050, 0.064), (0.001, 0.018, 0.042), (0.0, 0.0, 0.012)], [0.0140, 0.0135, 0.0125, 0.0115]),
        ([(-0.024, 0.080, 0.062), (-0.024, 0.046, 0.058), (-0.024, 0.036, 0.036), (-0.024, 0.052, 0.024)], [0.0140, 0.0135, 0.0125, 0.0115]),
        ([(-0.046, 0.084, 0.058), (-0.047, 0.054, 0.054), (-0.047, 0.045, 0.034), (-0.046, 0.060, 0.022)], [0.0135, 0.0130, 0.0120, 0.0110]),
        ([(-0.066, 0.094, 0.052), (-0.068, 0.068, 0.047), (-0.067, 0.060, 0.030), (-0.065, 0.072, 0.020)], [0.0120, 0.0115, 0.0105, 0.0100]),
        ([(0.004, 0.122, 0.050), (0.027, 0.094, 0.042), (0.022, 0.064, 0.030)], [0.0165, 0.0145, 0.0125]),
        ([(-0.032, 0.135, 0.062), (-0.036, 0.190, 0.070), (-0.038, 0.240, 0.076)], [0.0290, 0.0270, 0.0280]),
    ], mats, root)

    # --- BS_TayDe: LEFT hand lying flat (holds the sheet, the abacus frame). Origin = under the palm, on the surface ---
    build_hand("BS_TayDe", [((0.0, 0.0, 0.025), (0.046, 0.050, 0.023))], [
        ([(-0.031, -0.030, 0.028), (-0.033, -0.062, 0.026), (-0.033, -0.088, 0.015)], [0.0155, 0.0148, 0.0135]),
        ([(-0.010, -0.036, 0.030), (-0.010, -0.072, 0.028), (-0.010, -0.100, 0.015)], [0.0155, 0.0148, 0.0135]),
        ([(0.011, -0.034, 0.029), (0.012, -0.068, 0.027), (0.012, -0.094, 0.015)], [0.0155, 0.0148, 0.0135]),
        ([(0.031, -0.024, 0.026), (0.033, -0.052, 0.024), (0.034, -0.074, 0.014)], [0.0145, 0.0135, 0.0125]),
        ([(-0.030, 0.022, 0.024), (-0.054, -0.006, 0.020), (-0.058, -0.034, 0.015)], [0.0180, 0.0155, 0.0135]),
        ([(0.0, 0.025, 0.030), (0.002, 0.085, 0.044), (0.004, 0.135, 0.056)], [0.0290, 0.0270, 0.0280]),
    ], mats, root)

    # --- BS_TayCamBut + BS_ButLong: RIGHT hand round an upright brush. Origin = tip of the brush on the paper ---
    build_hand("BS_TayCamBut", [((-0.046, 0.066, 0.116), (0.036, 0.042, 0.040))], [
        ([(-0.034, 0.046, 0.146), (-0.026, 0.004, 0.150), (0.008, -0.006, 0.138)], [0.0140, 0.0130, 0.0118]),
        ([(-0.040, 0.038, 0.122), (-0.032, -0.006, 0.122), (0.006, -0.010, 0.112)], [0.0140, 0.0130, 0.0118]),
        ([(-0.046, 0.040, 0.098), (-0.040, 0.000, 0.096), (-0.006, -0.008, 0.088)], [0.0135, 0.0125, 0.0112]),
        ([(-0.052, 0.050, 0.078), (-0.048, 0.016, 0.073), (-0.020, 0.006, 0.068)], [0.0120, 0.0110, 0.0100]),
        ([(-0.034, 0.090, 0.132), (0.006, 0.076, 0.144), (0.018, 0.040, 0.138)], [0.0165, 0.0145, 0.0125]),
        ([(-0.050, 0.090, 0.112), (-0.060, 0.145, 0.108), (-0.068, 0.195, 0.104)], [0.0290, 0.0270, 0.0280]),
    ], mats, root)
    bm = bmesh.new()
    lean = -0.16  # the top of the brush leans back to the writer

    def on_brush(h):
        return (0.0, -math.sin(lean) * h, math.cos(lean) * h)

    for h, r1, r2, length, key in (
        (0.022, 0.0015, 0.0125, 0.044, "BS_Ink"),
        (0.052, 0.0135, 0.0125, 0.018, "BS_Gold"),
        (0.170, 0.0098, 0.0098, 0.222, "BS_WoodCarve"),
        (0.288, 0.0125, 0.0105, 0.020, "BS_Gold"),
    ):
        add_cyl(bm, *on_brush(h), r1, r2, length, 14, MI[key], rot=(lean, 0.0, 0.0))
    finish_obj("BS_ButLong", bm, mats, keys, root)


def main():
    reset_scene()
    mats = {
        "BS_Gold": make_mat("BS_Gold", (0.94, 0.72, 0.18, 1.0), 0.34, 0.25),
        "BS_GoldBright": make_mat("BS_GoldBright", (0.98, 0.82, 0.26, 1.0), 0.26, 0.35),
        "BS_GoldDark": make_mat("BS_GoldDark", (0.72, 0.48, 0.10, 1.0), 0.42, 0.25),
        "BS_SilkYellow": make_mat("BS_SilkYellow", (0.96, 0.79, 0.24, 1.0), 0.65, 0.0),
        "BS_Crimson": make_mat("BS_Crimson", (0.76, 0.16, 0.14, 1.0), 0.50, 0.0),
        "BS_CrimsonDark": make_mat("BS_CrimsonDark", (0.48, 0.11, 0.10, 1.0), 0.60, 0.0),
        "BS_WoodDark": make_mat("BS_WoodDark", (0.34, 0.18, 0.10, 1.0), 0.70, 0.0),
        "BS_WoodCarve": make_mat("BS_WoodCarve", (0.64, 0.34, 0.18, 1.0), 0.68, 0.0),
        "BS_Bronze": make_mat("BS_Bronze", (0.68, 0.50, 0.22, 1.0), 0.38, 0.30),
        "BS_Silver": make_mat("BS_Silver", (0.86, 0.89, 0.94, 1.0), 0.25, 0.45),
        "BS_SilverBright": make_mat("BS_SilverBright", (0.95, 0.97, 1.0, 1.0), 0.18, 0.55),
        "BS_DrumSkin": make_mat("BS_DrumSkin", (0.96, 0.89, 0.72, 1.0), 0.78, 0.0),
        "BS_Paper": make_mat("BS_Paper", (0.98, 0.93, 0.80, 1.0), 0.85, 0.0),
        "BS_Porcelain": make_mat("BS_Porcelain", (0.90, 0.95, 0.92, 1.0), 0.28, 0.0),
        "BS_Bamboo": make_mat("BS_Bamboo", (0.85, 0.68, 0.34, 1.0), 0.65, 0.0),
        "BS_Ink": make_mat("BS_Ink", (0.12, 0.11, 0.15, 1.0), 0.60, 0.0),
        "BS_PhoneBody": make_mat("BS_PhoneBody", (0.16, 0.17, 0.22, 1.0), 0.30, 0.25),
        "BS_Skin": make_mat("BS_Skin", (0.95, 0.79, 0.65, 1.0), 0.75, 0.0),
        "BS_Nail": make_mat("BS_Nail", (0.99, 0.91, 0.86, 1.0), 0.35, 0.0),
        "BS_TealAccent": make_mat("BS_TealAccent", (0.18, 0.58, 0.55, 1.0), 0.60, 0.0),
    }
    keys = list(mats.keys())
    MI = {k: i for i, k in enumerate(keys)}

    root = make_empty("BS_Root")
    build_hom_lich(mats, keys, MI, root)
    build_kieu_vua(mats, keys, MI, root)
    build_an_vang(mats, keys, MI, root)
    build_ngoi_bac_1842(mats, keys, MI, root)
    build_ngai_vang(mats, keys, MI, root)
    build_con_dau_vua(mats, keys, MI, root)
    build_van_khac_go(mats, keys, MI, root)
    build_chuong_trong(mats, keys, MI, root)
    build_smartphone_hand(mats, keys, MI, root)
    build_lich_1945_stand(mats, keys, MI, root)
    build_giay_va_trien(mats, keys, MI, root)
    build_nghien_ong_but(mats, keys, MI, root)
    build_roi_va_chieu(mats, keys, MI, root)
    build_ban_tinh_va_tay(mats, keys, MI, root)

    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    OUT_GLB.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_yup=True,
        export_materials="EXPORT",
    )
    print(f"OK built master-grade {OUT_GLB.name} ({OUT_GLB.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

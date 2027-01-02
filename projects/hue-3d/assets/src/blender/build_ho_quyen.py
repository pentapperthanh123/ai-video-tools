"""EP15: Hổ Quyền (1830) và điện Voi Ré, dựng theo ảnh hiện trạng (xem docs/ep15_ho_quyen_reference_spec.md).

  blender --background --python build_ho_quyen.py

Ra `ho_quyen.glb` (đấu trường) và `dien_voi_re.glb` (điện Voi Ré). Đơn vị mét. Tọa độ viết theo Three.js: y lên, tâm lòng chảo ở gốc,
năm chuồng hổ ở +z, khán đài ở -z; `put()` đổi sang trục Blender. Vật liệu chỉ mang tên (HQ_*, VR_*), cảnh gán màu toon trong src/three/sets/hoQuyenModels.ts.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "models"
TAU, RAD = math.tau, math.pi / 180
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))

# ---- số đo (m), khớp HQ trong src/three/sets/hoQuyen.ts
R, H_IN, H_OUT, H_STAND = 22.0, 5.9, 4.75, 6.0
R_PAR, R_CURB, R_FOOT = 23.75, 27.35, 28.7
CAGES = ((-27.0, 0.95, 2.35, False), (-12.5, 0.5, 1.25, True), (0.0, 0.5, 1.25, True), (12.5, 0.5, 1.25, True), (27.0, 0.95, 2.35, False))  # góc, nửa bề rộng, cao, vòm
GATE_DEG, GATE_W, GATE_SPRING = 216.0, 1.35, 2.75
STAIR_KING_X, STAIR_DEG = 6.7, 236.0
UV_T = {"HQ_Brick": 3.2, "HQ_Pave": 2.4, "HQ_TileFloor": 2.4, "VR_Roof": 2.6, "VR_Old": 5.0, "VR_Yellow": 6.0, "HQ_Plaster": 5.0, "VR_Brick": 3.2}

r_in = lambda y: R + 0.2 * y
r_out = lambda y: R_FOOT - 0.2 * y


def rot(deg: float) -> Matrix:
    return Matrix.Rotation(deg * RAD, 4, "Y")


def at(x: float, y: float, z: float, deg: float = 0.0, s: float = 1.0) -> Matrix:
    return Matrix.Translation((x, y, z)) @ rot(deg) @ Matrix.Scale(s, 4)


class Part:
    """Một object: gom khối theo vật liệu, tự chỉnh chiều mặt và UV theo mét."""

    def __init__(self, name: str, ring: bool = False):
        self.name, self.ring, self.bm, self.mats = name, ring, bmesh.new(), []

    def slot(self, mat: str) -> int:
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def solid(self, verts, faces, mat: str, M: Matrix | None = None, closed: bool = True, smooth: bool = False, bevel: float = 0.0) -> None:
        bm = bmesh.new()
        vs = [bm.verts.new(Vector(v)) for v in verts]
        for f in faces:
            try:
                bm.faces.new([vs[i] for i in f])
            except ValueError:
                pass
        if bevel:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, profile=0.6, affect="EDGES")
        if M is not None:
            bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
        if closed:
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        k = self.slot(mat)
        for f in bm.faces:
            f.material_index, f.smooth = k, smooth
        me = bpy.data.meshes.new("tmp")
        bm.to_mesh(me)
        bm.free()
        self.bm.from_mesh(me)
        bpy.data.meshes.remove(me)

    def box(self, cx, cy, cz, w, h, d, mat, M=None, bevel=0.0):
        x, y, z = w / 2, h / 2, d / 2
        v = [(cx + a * x, cy + b * y, cz + c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
        self.solid(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, M, bevel=bevel)

    def prism(self, poly, z0, z1, mat, M=None, bevel=0.0):
        """Đa giác (x, y) kéo dài theo z."""
        n = len(poly)
        v = [(x, y, z0) for x, y in poly] + [(x, y, z1) for x, y in poly]
        self.solid(v, [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, M, bevel=bevel)

    def lathe(self, prof, mat, M=None, seg=28, smooth=True):
        v = [(r * math.sin(TAU * i / seg), y, r * math.cos(TAU * i / seg)) for r, y in prof for i in range(seg)]
        f = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for k in range(len(prof) - 1) for i in range(seg)]
        f += [tuple(range(seg - 1, -1, -1)), tuple(range((len(prof) - 1) * seg, len(prof) * seg))]
        self.solid(v, f, mat, M, smooth=smooth)

    def tube(self, pts, rad, mat, M=None, seg=10, smooth=True):
        """Ống qua các điểm; rad là số hoặc dãy bán kính."""
        P = [Vector(p) for p in pts]
        rs = [rad] * len(P) if isinstance(rad, (int, float)) else list(rad)
        v, ref = [], Vector((0, 0, 1))
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if abs(d.dot(ref)) > 0.95:
                ref = Vector((1, 0, 0)) if abs(d.x) < 0.9 else Vector((0, 1, 0))
            a = d.cross(ref).normalized()
            b = d.cross(a)
            ref = a.cross(d)
            v += [tuple(p + rs[i] * (math.cos(TAU * k / seg) * a + math.sin(TAU * k / seg) * b)) for k in range(seg)]
        n = len(P)
        f = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(n - 1) for k in range(seg)]
        f += [tuple(range(seg - 1, -1, -1)), tuple(range((n - 1) * seg, n * seg))]
        self.solid(v, f, mat, M, smooth=smooth)

    def ball(self, c, r, mat, M=None, u=20, w=12):
        prof = [(max(1e-3, math.sin(math.pi * k / w)), -math.cos(math.pi * k / w)) for k in range(w + 1)]
        self.lathe(prof, mat, (M or Matrix()) @ Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)), seg=u)

    def arc(self, prof, d0, d1, mat, step=3.0):
        """Tiết diện khép kín [(bán kính, cao)] quét theo vòng từ góc d0 tới d1 (0 = +z, tăng về +x)."""
        full = abs(d1 - d0) >= 359.9
        n, m = max(1, math.ceil(abs(d1 - d0) / step)), len(prof)
        rows = n if full else n + 1
        v = [(r * math.sin((d0 + (d1 - d0) * i / n) * RAD), y, r * math.cos((d0 + (d1 - d0) * i / n) * RAD)) for i in range(rows) for r, y in prof]
        f = [(i * m + k, i * m + (k + 1) % m, ((i + 1) % rows) * m + (k + 1) % m, ((i + 1) % rows) * m + k) for i in range(n) for k in range(m)]
        if not full:
            f += [tuple(range(m)), tuple(range((rows - 1) * m, rows * m))]
        self.solid(v, f, mat)

    def uv(self, bm) -> None:
        lay = bm.loops.layers.uv.verify()
        for f in bm.faces:
            name = self.mats[f.material_index] if self.mats else ""
            T, n = UV_T.get(name, 4.0), f.normal
            c = f.calc_center_median()
            a0 = math.atan2(c.x, c.z)
            for lp in f.loops:
                p = lp.vert.co
                if name == "HQ_Plaque":
                    continue
                if name == "VR_Roof":
                    k = 1 / max(0.35, abs(n.y))
                    u, v = (p.z, -abs(p.x) * k) if abs(n.x) > abs(n.z) else (p.x, -p.z * math.copysign(1, n.z or 1) * k)
                elif abs(n.y) > 0.72:
                    u, v = p.x, p.z
                elif self.ring:
                    a = math.atan2(p.x, p.z)
                    while a - a0 > math.pi:
                        a -= TAU
                    while a - a0 < -math.pi:
                        a += TAU
                    u, v = (a * 24, p.y) if abs(n.x * math.sin(a) + n.z * math.cos(a)) > 0.5 else (math.hypot(p.x, p.z), p.y)
                else:
                    u, v = (p.z, p.y) if abs(n.x) > abs(n.z) else (p.x, p.y)
                lp[lay].uv = (u / T, v / T)

    def done(self, parent=None, cut: list["Part"] | None = None, turn: bool = True):
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        for m in self.mats:
            me.materials.append(mat_of(m))
        for c in cut or []:
            tool = c.done(turn=False)  # khối khoét phải cùng hệ trục với tường, chưa xoay sang trục Blender
            mod = ob.modifiers.new("cut", "BOOLEAN")
            mod.operation, mod.solver, mod.object = "DIFFERENCE", "EXACT", tool
            mod.material_mode = "TRANSFER"
            new = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            ob.modifiers.clear()
            ob.data = new
            bpy.data.objects.remove(tool)
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        self.mats = [m.name for m in ob.data.materials]
        bm.normal_update()
        self.uv(bm)
        if turn:
            bmesh.ops.transform(bm, matrix=TO_BLENDER, verts=bm.verts)
        bm.normal_update()
        bm.to_mesh(ob.data)
        bm.free()
        ob.parent = parent
        return ob


def mat_of(name: str):
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name)
        m.diffuse_color = {"HQ_Brick": (0.6, 0.3, 0.2, 1), "VR_Yellow": (0.9, 0.7, 0.1, 1), "VR_Roof": (0.5, 0.2, 0.15, 1)}.get(name, (0.7, 0.68, 0.6, 1))
    return m


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def empty(name: str):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    return o


def arch(hw: float, spring: float, seg: int = 14, foot: float = 0.0):
    """Ô cửa vòm: đa giác (x, y) ngược chiều kim đồng hồ."""
    return [(-hw, foot), (hw, foot)] + [(hw * math.cos(math.pi * i / seg), spring + hw * math.sin(math.pi * i / seg)) for i in range(seg + 1)]


def arch_wall(p: Part, w: float, h: float, hw: float, spring: float, z0: float, z1: float, mat: str, M=None, seg=14):
    """Mảng tường có một cửa vòm ở giữa."""
    top = [(-w / 2, 0), (-hw, 0)] + [(-hw * math.cos(math.pi * i / seg), spring + hw * math.sin(math.pi * i / seg)) for i in range(seg + 1)] + [(hw, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)]
    p.prism(top, z0, z1, mat, M)


def post(p: Part, x, y0, z, h, s, mat, M=None):
    """Trụ lan can: thân vuông, mũ giật cấp, chóp vát."""
    p.box(x, y0 + h / 2, z, s, h, s, mat, M)
    p.box(x, y0 + h + 0.04, z, s * 1.35, 0.08, s * 1.35, mat, M)
    p.box(x, y0 + h + 0.13, z, s * 1.1, 0.1, s * 1.1, mat, M)
    t, b, y = s * 0.45, s * 0.72, y0 + h + 0.18
    v = [(x + a * b, y, z + c * b) for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(x + a * t, y + 0.16, z + c * t) for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    p.solid(v, [(0, 1, 2, 3), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mat, M)


def lattice(p: Part, x0, z0, x1, z1, y, mat, M=None, h=0.86, t=0.2):
    """Lan can hoa gạch: bệ, ba hàng ô so le, tay vịn."""
    L = math.hypot(x1 - x0, z1 - z0)
    Q = (M or Matrix()) @ Matrix.Translation((x0, y, z0)) @ Matrix.Rotation(math.atan2(-(z1 - z0), x1 - x0), 4, "Y")
    p.box(L / 2, 0.07, 0, L, 0.14, t * 1.25, mat, Q)
    p.box(L / 2, h - 0.08, 0, L, 0.16, t * 1.35, mat, Q)
    n, rh = max(2, round(L / 0.27)), (h - 0.3) / 3
    for row in range(3):
        for i in range(row % 2, n, 2):
            p.box((i + 0.5) * L / n, 0.14 + (row + 0.5) * rh, 0, L / n * 1.04, rh * 1.02, t * 0.62, mat, Q)


# ================================================================ HỔ QUYỀN
def ho_quyen() -> None:
    root = empty("HoQuyen")
    G, K = rot(GATE_DEG), at(0, 0, 0)

    # khối tường vành khăn: mặt trong nghiêng, tường chắn phía lòng chảo cao hơn mặt thành, mặt ngoài nghiêng
    wall = Part("HQ_Wall", ring=True)
    wall.arc([(r_in(0), -0.4), (r_in(H_IN), H_IN), (R_PAR, H_IN), (R_PAR, H_OUT), (r_out(H_OUT), H_OUT), (r_out(0), -0.4)], 0, 360, "HQ_Brick", 2.0)
    cuts = []
    for i, (deg, w, h, vault) in enumerate(CAGES):
        M = rot(deg)
        c = Part(f"cut{i}")
        c.prism(arch(w, h - w, foot=-0.02) if vault else [(-w, -0.02), (w, -0.02), (w, h), (-w, h)], 20.5, 24.2, "HQ_Dark", M)
        cuts.append(c)
        c = Part(f"room{i}")  # buồng chuồng, trên nóc hở có chấn song gỗ
        rw = max(w + 0.25, 1.15)
        c.box(0, 1.35, 25.05, 2 * rw, 2.74, 2.7, "HQ_Dark", M)
        cuts.append(c)
        c = Part(f"vent{i}")
        c.box(0, 4, 25.3, 1.5, 4.0, 1.3, "HQ_Dark", M)
        cuts.append(c)
    g = Part("tunnel")
    g.prism(arch(GATE_W, GATE_SPRING, foot=-0.02), 20.5, 30.5, "HQ_Plaster", G)
    cuts.append(g)
    wall.done(root, cuts)

    trim = Part("HQ_Trim", ring=True)
    trim.arc([(r_in(H_IN) - 0.1, H_IN - 0.16), (r_in(H_IN) - 0.1, H_IN + 0.06), (R_PAR + 0.1, H_IN + 0.06), (R_PAR + 0.1, H_IN - 0.16)], 0, 360, "HQ_Stone", 2.0)
    trim.arc([(R_PAR, H_OUT), (R_PAR, H_IN - 0.16), (R_PAR + 0.04, H_IN - 0.16), (R_PAR + 0.04, H_OUT)], 0, 360, "HQ_Plaster", 2.0)
    stand, gate, stair = (168.5, 191.5), (GATE_DEG - 5.4, GATE_DEG + 5.4), (STAIR_DEG - 3.0, STAIR_DEG + 3.0)
    king_stair = (180 - 17.0, 168.5)
    for a, b in ((gate[1], stair[0]), (stair[1], 360 + king_stair[0]), (stand[1], gate[0])):
        # gờ đá và lan can hoa gạch trên mép ngoài, trụ cách đều
        trim.arc([(r_out(4.55), 4.5), (r_out(4.55) + 0.14, 4.6), (r_out(4.55) + 0.14, 4.82), (R_CURB - 0.1, 4.82), (R_CURB - 0.1, 4.5)], a, b, "HQ_Stone", 2.0)
        n = max(1, round((b - a) / 10.5))
        rr = R_CURB + 0.16
        for i in range(n):
            s0, s1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n
            m = max(1, round((s1 - s0) / 3.5))
            for k in range(m):
                u0, u1 = s0 + (s1 - s0) * k / m, s0 + (s1 - s0) * (k + 1) / m
                lattice(trim, rr * math.sin(u0 * RAD), rr * math.cos(u0 * RAD), rr * math.sin(u1 * RAD), rr * math.cos(u1 * RAD), 4.82, "HQ_Stone")
        for i in range(n + 1):
            post(trim, 0, 4.8, rr, 0.98, 0.42, "HQ_Stone", rot(a + (b - a) * i / n))
    trim.done(root)
    walk = Part("HQ_Walk", ring=True)  # mặt thành lát gạch
    walk.arc([(R_PAR, H_OUT), (R_PAR, H_OUT + 0.03), (R_CURB, H_OUT + 0.03), (R_CURB, H_OUT)], 0, 360, "HQ_Pave", 2.0)
    vents = []
    for i, c in enumerate(CAGES):
        v = Part(f"wv{i}")
        v.box(0, 4.75, 25.3, 1.5, 1, 1.3, "HQ_Dark", rot(c[0]))
        vents.append(v)
    walk.done(root, vents)

    # cổng voi: hai trụ vuông, vòm cuốn, mái trán cong lợp ngói ống, sân gạch
    p = Part("HQ_Gate")
    arch_wall(p, 3.5, 4.75, GATE_W, GATE_SPRING, 28.0, 28.95, "HQ_Plaster", G)
    for s in (-1, 1):
        p.box(s * 2.12, 2.95, 28.55, 0.86, 5.9, 1.5, "HQ_Plaster", G, 0.03)
        p.box(s * 2.12, 0.2, 28.6, 1.02, 0.4, 1.66, "HQ_Stone", G, 0.02)
        for y in (2.2, 4.2):
            p.box(s * 2.12, y, 29.32, 0.5, 1.35, 0.05, "HQ_Stone", G, 0.015)
        post(p, s * 2.12, 5.9, 28.55, 0.12, 0.84, "HQ_Stone", G)
        p.box(s * 1.3, 1.95, 27.0, 0.1, 3.55, 1.25, "HQ_WoodDark", G)
        for y in (0.5, 1.5, 2.6, 3.5):
            p.box(s * 1.22, y, 27.0, 0.07, 0.16, 1.2, "HQ_Wood", G)
    brow = [(-1.72, 4.6), (1.72, 4.6)] + [(1.72 * math.cos(math.pi * i / 16), 5.0 + 0.72 * math.sin(math.pi * i / 16)) for i in range(17)]
    p.prism(brow, 28.1, 28.85, "HQ_Plaster", G)
    p.tube([(1.78 * math.cos(math.pi * i / 20), 5.06 + 0.76 * math.sin(math.pi * i / 20), 28.47) for i in range(21)], 0.15, "HQ_Glaze", G, 10)
    for k in range(13):  # đốt ngói ống trên trán cửa
        a = math.pi * (k + 0.5) / 13
        p.tube([(1.78 * math.cos(a + d), 5.06 + 0.76 * math.sin(a + d), 28.47) for d in (-0.018, 0.018)], 0.185, "HQ_Glaze", G, 10)
    p.box(0, -0.03, 32.6, 8.6, 0.08, 7.6, "HQ_Pave", G)
    p.done(root)

    # khán đài vua: khối gạch nhô ra ngoài, lan can hai phía, nền gạch Bát Tràng, tấm biển đá 虎圈 ở mặt ngoài
    p = Part("HQ_Stand")
    fl = H_STAND
    prof = [(-5.25, 0), (5.25, 0), (5.0, fl - 0.2), (-5.0, fl - 0.2)]
    p.prism(prof, -32.0, -23.2, "HQ_Brick")
    p.box(0, fl - 0.1, -27.55, 10.3, 0.2, 9.1, "HQ_Stone", None, 0.03)
    p.box(0, fl + 0.015, -27.55, 9.7, 0.03, 8.5, "HQ_TileFloor")
    lattice(p, 4.95, -31.9, -4.95, -31.9, fl, "HQ_Stone")
    lattice(p, -4.95, -31.9, -4.95, -24.0, fl, "HQ_Stone")
    lattice(p, 4.95, -28.4, 4.95, -31.9, fl, "HQ_Stone")
    p.box(0, fl + 0.24, -23.3, 10.1, 0.48, 0.26, "HQ_Stone", None, 0.03)  # lan can đặc thấp phía lòng chảo
    p.box(0, fl + 0.52, -23.3, 10.2, 0.1, 0.4, "HQ_Stone", None, 0.03)
    for i in range(7):
        p.box(-4.3 + i * 1.433, fl + 0.24, -23.15, 1.05, 0.26, 0.05, "HQ_Plaster", None, 0.015)
    for x in (-4.95, -1.65, 1.65, 4.95):
        post(p, x, fl, -31.9, 0.92, 0.44, "HQ_Stone")
    for x, z in ((-4.95, -23.35), (4.95, -23.35), (-4.95, -27.8), (4.95, -28.4)):
        post(p, x, fl, z, 0.78, 0.42, "HQ_Stone")
    p.box(0, 4.0, -32.02, 2.5, 1.25, 0.16, "HQ_Stone", None, 0.03)
    # 24 bậc cho vua: bên trái khi đứng ngoài nhìn vào, chạy vuông góc với tường
    n, run, top = 24, 0.33, H_OUT + 0.05
    for i in range(n):
        y = top * (n - i) / n
        p.box(STAIR_KING_X, y / 2, -28.0 - (i + 0.5) * run, 2.6, y, run * 1.02, "HQ_Pave")
    for s in (-1, 1):
        x = STAIR_KING_X + s * 1.48
        z1 = -28.0 - n * run
        p.solid([(x + a * 0.17, y, z) for a in (-1, 1) for y, z in ((0, -27.6), (top + 0.55, -27.6), (top + 0.55, -28.0), (0.55, z1), (0, z1))], [(0, 1, 2, 3, 4), (5, 6, 7, 8, 9)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], "HQ_Plaster")
        q = [(x, top + 0.6, -28.0), (x, 0.6, z1)]
        L = math.dist(q[0][1:], q[1][1:])
        p.box(0, 0, 0, 0.5, 0.14, L, "HQ_Stone", Matrix.Translation((x, (q[0][1] + q[1][1]) / 2, (q[0][2] + q[1][2]) / 2)) @ Matrix.Rotation(math.atan2(-(q[0][1] - q[1][1]), q[0][2] - q[1][2]), 4, "X"))
        post(p, x, 0, z1 - 0.2, 1.05, 0.5, "HQ_Stone")
        post(p, x, top, -27.8, 0.98, 0.46, "HQ_Stone")
    for i in range(5):  # năm bậc từ mặt thành lên khán đài
        y = H_OUT + (fl - H_OUT) * (i + 1) / 5
        p.box(5.0 + (4 - i) * 0.3 + 0.15, (H_OUT + y) / 2, -25.9, 0.31, y - H_OUT, 3.6, "HQ_Stone")
    p.done(root)

    # bậc lên thành cho quan và lính, gần cổng voi
    p = Part("HQ_Stair")
    S, n, run = rot(STAIR_DEG), 20, 0.34
    for i in range(n):
        y = top * (n - i) / n
        p.box(0, y / 2, 27.9 + (i + 0.5) * run, 2.3, y, run * 1.02, "HQ_Pave", S)
    for s in (-1, 1):
        x, z1 = s * 1.32, 27.9 + n * run
        p.solid([(x + a * 0.16, y, z) for a in (-1, 1) for y, z in ((0, 27.5), (top + 0.55, 27.5), (top + 0.55, 27.9), (0.55, z1), (0, z1))], [(0, 1, 2, 3, 4), (5, 6, 7, 8, 9)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], "HQ_Plaster", S)
        post(p, x, 0, z1 + 0.2, 1.05, 0.46, "HQ_Stone", S)
        post(p, x, top, 27.75, 0.98, 0.44, "HQ_Stone", S)
    p.done(root)

    pl = Part("HQ_PlaqueFace")
    pl.solid([(1.08, 3.52, -32.115), (-1.08, 3.52, -32.115), (-1.08, 4.48, -32.115), (1.08, 4.48, -32.115)], [(0, 1, 2, 3)], "HQ_Plaque", None, closed=False)
    lay = pl.bm.loops.layers.uv.verify()
    for f in pl.bm.faces:
        if f.normal.z > 0:
            f.normal_flip()
        for lp in f.loops:
            lp[lay].uv = (0 if lp.vert.co.x > 0 else 1, 1 if lp.vert.co.y > 4 else 0)
    pl.done(root)

    # năm chuồng: ray gỗ, đòn kéo; cánh cửa là object riêng, chỉ trượt theo trục đứng
    fr = Part("HQ_CageFrame")
    for i, (deg, w, h, vault) in enumerate(CAGES):
        M, rail = rot(deg), h * 2 + 0.25
        for s in (-1, 1):
            fr.box(s * (w + 0.17), rail / 2, 21.9 + 0.06, 0.24, rail, 0.3, "HQ_WoodDark", M, 0.02)
            fr.box(s * (w + 0.17), rail * 0.72, 22.3, 0.16, 0.16, 0.9, "HQ_WoodDark", M)
            fr.box(s * (w + 0.17), 0.1, 21.9, 0.42, 0.2, 0.55, "HQ_Stone", M, 0.02)
            fr.tube([(s * 1.5, H_OUT, 24.4), (s * 1.5, 7.0, 24.4)], 0.12, "HQ_WoodRed", M, 12)
            fr.tube([(s * 1.5, 5.1, 24.4), (s * 1.5, 5.1, 23.8)], 0.07, "HQ_WoodRed", M, 8)
        fr.box(0, rail - 0.05, 21.96, 2 * w + 0.6, 0.2, 0.28, "HQ_WoodDark", M, 0.02)
        fr.box(0, h + 0.078, 22.5 + 0.2 * h * 0.2, 2 * w + 0.5, 0.18, 0.5, "HQ_Stone", M, 0.02) if not vault else None
        fr.tube([(-1.8, 7.02, 24.4), (1.8, 7.02, 24.4)], 0.13, "HQ_WoodRed", M, 12)
        fr.tube([(0, 7.28, 21.74), (0, 7.2, 24.4), (0, 6.5, 27.1)], [0.08, 0.11, 0.12], "HQ_WoodRed", M, 12)
        for k in range(5):  # chấn song gỗ trên lỗ thông nóc chuồng
            fr.box(-0.6 + k * 0.3, H_OUT + 0.08, 25.3, 0.13, 0.13, 1.6, "HQ_WoodDark", M)
        for z in (24.8, 25.8):
            fr.box(0, H_OUT + 0.02, z, 1.7, 0.1, 0.12, "HQ_WoodDark", M)
        d = Part(f"HQ_Door{i}")
        n = 7 if w > 0.7 else 4
        for k in range(n):
            bw = 2 * w / n
            d.box(-w + (k + 0.5) * bw, h / 2 + 0.03, 21.97, bw * 0.94, h, 0.09, "HQ_Wood" if k % 2 else "HQ_WoodRed", M, 0.008)
        for y in (0.18, 0.5, 0.86) if w > 0.7 else (0.22, 0.8):
            d.box(0, h * y, 21.89, 2 * w * 0.98, 0.15, 0.08, "HQ_WoodDark", M, 0.012)
            for s in (-1, 1):
                d.ball((s * w * 0.72, h * y, 21.845), (0.035, 0.035, 0.02), "HQ_Iron", M, 8, 6)
        if w > 0.7:  # cửa lớn: nửa trên là chấn song
            d.box(0, h * 0.68, 21.9, 2 * w * 0.86, h * 0.26, 0.02, "HQ_Dark", M)
            for k in range(6):
                d.box(-w * 0.7 + k * w * 0.28, h * 0.68, 21.87, 0.07, h * 0.28, 0.06, "HQ_WoodDark", M)
        d.box(0, h + 0.1, 21.97, 0.3, 0.16, 0.12, "HQ_Iron", M, 0.02)
        d.done(root)
    fr.done(root)

    # ghế vua: bệ hai cấp, ngai thấp lưng chạm, để từ sau lưng vẫn thấy vua
    p = Part("HQ_Ngai")
    y, z = H_STAND, -26.1
    p.box(0, y + 0.07, z, 3.4, 0.14, 2.6, "HQ_Red", None, 0.03)
    p.box(0, y + 0.2, z, 2.7, 0.14, 2.1, "HQ_Gold", None, 0.03)
    for s in (-1, 1):
        for q in (-1, 1):
            p.tube([(s * 0.5, y + 0.27, z + q * 0.32), (s * 0.56, y + 0.36, z + q * 0.38), (s * 0.5, y + 0.55, z + q * 0.33)], [0.09, 0.065, 0.07], "HQ_Gold", None, 10)
        p.box(s * 0.62, y + 0.86, z + 0.02, 0.09, 0.4, 0.78, "HQ_Red", None, 0.03)
        p.tube([(s * 0.62, y + 1.08, z - 0.42), (s * 0.62, y + 1.1, z + 0.3), (s * 0.66, y + 1.16, z + 0.48), (s * 0.68, y + 1.06, z + 0.58), (s * 0.66, y + 0.98, z + 0.5)], [0.06, 0.06, 0.07, 0.06, 0.03], "HQ_Gold", None, 10)
    p.box(0, y + 0.6, z, 1.3, 0.16, 0.86, "HQ_Gold", None, 0.03)
    p.box(0, y + 0.71, z, 1.12, 0.08, 0.72, "HQ_Red", None, 0.03)
    back = [(-0.66, 0.66), (0.66, 0.66), (0.7, 1.12), (0.5, 1.24), (0.24, 1.2), (0, 1.36), (-0.24, 1.2), (-0.5, 1.24), (-0.7, 1.12)]
    p.prism([(a, y + b) for a, b in back], z - 0.5, z - 0.4, "HQ_Gold", None, 0.02)
    p.prism([(a * 0.82, y + 0.74 + (b - 0.66) * 0.72) for a, b in back], z - 0.53, z - 0.37, "HQ_Red", None, 0.01)
    p.lathe([(0.2, -0.03), (0.2, 0.03)], "HQ_Gold", at(0, y + 1.0, z - 0.53) @ Matrix.Rotation(math.pi / 2, 4, "X"), 24)
    for s in (-1, 1):
        p.tube([(s * 0.3, y + 0.95, z - 0.55), (s * 0.42, y + 1.05, z - 0.55), (s * 0.53, y + 0.98, z - 0.55), (s * 0.47, y + 0.88, z - 0.55)], 0.028, "HQ_Gold", None, 8)
    p.done(root)


# ================================================================ ĐIỆN VOI RÉ
def hip_roof(p: Part, w, d, y, h, ridge, up, M=None, tile="VR_Roof", ridge_mat="VR_Ridge", gold=True, orn=1.0, z_ridge=0.0):
    """Mái bốn dốc, mép cong lên ở góc, lưng mái hơi võng; bờ nóc, bờ quyết và con giống ở đầu đao."""
    N, V = 16, 8

    def pt(side, u, v):  # u 0..1 dọc diềm mái, v 0..1 từ diềm lên nóc
        q, c = 2 * u - 1, v
        if side in (0, 2):
            s = 1 if side == 0 else -1
            x, z = s * q * (w / 2 + (ridge / 2 - w / 2) * c), s * (d / 2) * (1 - c) + z_ridge * c
        else:
            s = 1 if side == 1 else -1
            x, z = s * (w / 2 + (ridge / 2 - w / 2) * c), -s * q * (d / 2) * (1 - c) + z_ridge * c
        return (x, y + h * (0.72 * c + 0.28 * c * c) + up * abs(q) ** 5 * (1 - c) ** 2, z)

    for side in range(4):
        v = [pt(side, i / N, k / V) for k in range(V + 1) for i in range(N + 1)]
        f = [(k * (N + 1) + i, k * (N + 1) + i + 1, (k + 1) * (N + 1) + i + 1, (k + 1) * (N + 1) + i) for k in range(V) for i in range(N)]
        p.solid(v, f, tile, M, closed=False, smooth=True)
        e0, e1 = [pt(side, i / N, 0) for i in range(N + 1)], [pt(side, i / N, 0.07) for i in range(N + 1)]
        low = [(a, b - 0.17, c) for a, b, c in e0]
        p.solid(e0 + low, [(i, N + 1 + i, N + 2 + i, i + 1) for i in range(N)], "VR_Eave", M, closed=False)
        inn = [(a * 0.9, y - 0.02, c * 0.86) for a, _, c in e0]
        p.solid(low + inn, [(i, N + 1 + i, N + 2 + i, i + 1) for i in range(N)], "VR_Soffit", M, closed=False)
        del e1
    top = y + h
    p.box(0, top + 0.13 * orn, z_ridge, ridge + 0.1, 0.34 * orn, 0.2 * orn, "VR_RidgeGold" if gold else ridge_mat, M)
    for dy in (-0.05, 0.31):
        p.box(0, top + dy * orn, z_ridge, ridge + 0.25, 0.08 * orn, 0.3 * orn, ridge_mat, M)
    for s in (-1, 1):
        curl(p, (s * (ridge / 2 - 0.1), top + 0.3 * orn, z_ridge), s, 0.62 * orn, M)
        for q in (1, -1):
            side = 0 if q == 1 else 2
            line = [pt(side, 1.0 if s * q > 0 else 0.0, k / V) for k in range(V, -1, -1)]
            p.tube([(a, b + 0.12 * orn, c) for a, b, c in line], 0.13 * orn, ridge_mat, M, 8)
            if gold:
                p.tube([(a, b + 0.2 * orn, c) for a, b, c in line], 0.075 * orn, "VR_RidgeGold", M, 8)
            e = line[-1]
            curl(p, (e[0], e[1] + 0.16 * orn, e[2]), s, 0.44 * orn, M, math.atan2(-q * d, s * w) if False else 0.0)
    if orn > 0.55:
        p.ball((0, top + 0.72 * orn, z_ridge), (0.17 * orn, 0.17 * orn, 0.08 * orn), "VR_Porcelain", M)
        for s in (-1, 1):
            curl(p, (s * 0.12 * orn, top + 0.36 * orn, z_ridge), s, 0.38 * orn, M)
            p.tube([(s * 0.1 * orn, top + 0.84 * orn, z_ridge), (s * 0.16 * orn, top + 1.0 * orn, z_ridge), (s * 0.05 * orn, top + 1.14 * orn, z_ridge)], [0.05 * orn, 0.035 * orn, 0.008], "VR_Porcelain", M, 8)


def curl(p: Part, c, s, k, M=None, yaw=0.0):
    """Con giống dây mây cẩn sành: một vòng xoắn lớn và ba ngọn lửa."""
    Q = (M or Matrix()) @ Matrix.Translation(c) @ Matrix.Rotation(yaw, 4, "Y")
    pts = [(-0.9, 0.0), (-0.4, 0.05), (0.15, 0.12), (0.62, 0.42), (0.72, 0.86), (0.45, 1.16), (0.12, 1.06), (0.08, 0.78), (0.28, 0.68)]
    p.tube([(s * a * k, b * k, 0) for a, b in pts], [0.1 * k, 0.15 * k, 0.17 * k, 0.16 * k, 0.14 * k, 0.12 * k, 0.1 * k, 0.07 * k, 0.03 * k], "VR_Porcelain", Q, 8)
    for a, b, t in ((-0.55, 0.12, 0.42), (-0.15, 0.2, 0.55), (0.3, 0.34, 0.3)):
        p.tube([(s * a * k, b * k, 0), (s * (a - 0.14) * k, (b + t * 0.6) * k, 0), (s * (a + 0.02) * k, (b + t) * k, 0)], [0.09 * k, 0.07 * k, 0.012 * k], "VR_Porcelain", Q, 7)


def round_window(p: Part, x, y, z, r, M=None):
    """Cửa sổ tròn bằng đá, chữ thọ trổ thủng."""
    F = Matrix.Rotation(math.pi / 2, 4, "X")
    p.lathe([(r * 1.2, 0.0), (r * 1.2, 0.07), (r, 0.07), (r, 0.0)], "VR_Stone", (M or Matrix()) @ Matrix.Translation((x, y, z)) @ F, 32)
    p.lathe([(r, 0.0), (r, 0.02)], "VR_Dark", (M or Matrix()) @ Matrix.Translation((x, y, z)) @ F, 32)
    for k in range(-2, 3):
        L = 2 * math.sqrt(max(0.01, r * r - (k * r * 0.36) ** 2)) * (0.94 if k % 2 == 0 else 0.55)
        p.box(x, y + k * r * 0.36, z + 0.05, L, r * 0.13, 0.05, "VR_Stone", M)
    p.box(x, y, z + 0.05, r * 0.13, r * 1.9, 0.05, "VR_Stone", M)


def main_hall(root) -> None:
    """Chính điện Long Châu: hai nếp mái nối nhau, tường vàng, ba gian giữa mở, nền đá ba bậc cấp."""
    p = Part("VR_ChinhDien")
    W, D = 17.6, 8.9
    p.box(0, 0.35, 0, W + 0.9, 0.7, D + 0.9, "VR_Stone", None, 0.04)
    p.box(0, 0.72, 0, W + 0.5, 0.05, D + 0.5, "VR_TileFloor")
    for i in range(9):
        p.box(-7.6 + i * 1.9, 0.36, D / 2 + 0.47, 1.35, 0.3, 0.06, "VR_Old", None, 0.015)
    for x in (-3.9, 0, 3.9):
        for i in range(3):
            p.box(x, 0.12 + 0.12 * i, D / 2 + 1.35 - i * 0.32, 1.9, 0.24 + 0.24 * i, 0.34, "VR_Stone", None, 0.02)
    hw = 5.6  # nửa bề rộng ba gian mở
    for s in (-1, 1):
        cx = s * (hw + W / 2) / 2
        p.box(cx, 2.1, D / 2 - 0.15, W / 2 - hw, 2.8, 0.34, "VR_Yellow")
        p.box(cx, 0.86, D / 2 - 0.13, W / 2 - hw + 0.04, 0.3, 0.42, "VR_Stone", None, 0.02)
        round_window(p, cx, 2.25, D / 2 + 0.02, 0.42)
        p.box(s * (W / 2 - 0.17), 2.1, 0, 0.34, 2.8, D - 0.1, "VR_Yellow")
        p.box(s * (hw + 0.12), 2.1, D / 2 - 1.1, 0.24, 2.8, 1.9, "VR_Yellow")
    p.box(0, 2.1, -D / 2 + 0.17, W, 2.8, 0.34, "VR_Yellow")
    for x in (-hw + 0.15, -1.87, 1.87, hw - 0.15):  # cột gỗ lim, chân tảng đá
        p.tube([(x, 0.74, D / 2 - 0.25), (x, 3.55, D / 2 - 0.25)], [0.17, 0.145], "VR_Wood", None, 16)
        p.lathe([(0.3, 0.74), (0.3, 0.84), (0.22, 0.92)], "VR_Stone", at(x, 0, D / 2 - 0.25), 18)
    p.box(0, 3.4, D / 2 - 0.25, 2 * hw, 0.26, 0.2, "VR_Wood")
    z = D / 2 - 2.0  # vách cửa bảng khoa lùi sau hiên
    p.box(0, 3.25, z, 2 * hw, 0.5, 0.12, "VR_WoodDark")
    for i in range(18):
        x = -hw + (i + 0.5) * 2 * hw / 18
        p.box(x, 1.87, z, 2 * hw / 18 * 0.94, 2.26, 0.09, "VR_WoodDark")
        p.box(x, 1.25, z + 0.06, 2 * hw / 18 * 0.7, 0.7, 0.04, "VR_Wood", None, 0.01)
        p.box(x, 2.4, z + 0.06, 2 * hw / 18 * 0.7, 0.95, 0.04, "VR_Wood", None, 0.01)
    hip_roof(p, W + 1.9, 5.9, 3.45, 1.75, 11.4, 0.34, at(0, 0, 2.3))
    hip_roof(p, W + 1.9, 6.1, 3.75, 2.35, 11.0, 0.34, at(0, 0, -2.5))
    p.box(0, 3.66, -0.35, W + 0.8, 0.18, 0.7, "VR_Stone")  # máng nước giữa hai nếp mái
    p.done(root)


def elephant_shrine(name: str, root) -> None:
    """Miếu Tượng: bốn trụ vôi vữa, vòm cuốn, mái ngói nhỏ, trong là tượng voi."""
    p = Part(name)
    w, h = 2.7, 3.05
    p.box(0, 0.24, 0, w + 0.5, 0.48, w + 0.5, "VR_Brick", None, 0.03)
    p.box(0, 0.5, 0, w + 0.3, 0.08, w + 0.3, "VR_Old", None, 0.02)
    for deg, hw, sp in ((0, 0.84, 1.45), (180, 0.84, 1.45), (90, 0.62, 1.55), (270, 0.62, 1.55)):
        arch_wall(p, w - 0.1, h - 0.5, hw, sp, w / 2 - 0.34, w / 2 - 0.04, "VR_Old", rot(deg) @ Matrix.Translation((0, 0.5, 0)))
    for s in (-1, 1):
        for q in (-1, 1):
            p.box(s * (w / 2 - 0.2), 0.5 + (h - 0.5) / 2, q * (w / 2 - 0.2), 0.52, h - 0.5, 0.52, "VR_Old", None, 0.02)
            p.box(s * (w / 2 - 0.2), 2.72, q * (w / 2 - 0.2), 0.6, 0.12, 0.6, "VR_Plaster", None, 0.02)
            p.box(s * (w / 2 - 0.2), 0.68, q * (w / 2 - 0.2), 0.6, 0.24, 0.6, "VR_Old", None, 0.02)
    p.box(0, h + 0.05, 0, w + 0.3, 0.16, w + 0.3, "VR_Old", None, 0.03)
    p.box(0, h + 0.18, 0, w + 0.05, 0.14, w + 0.05, "VR_Plaster", None, 0.03)
    hip_roof(p, w + 0.55, w + 0.5, h + 0.26, 0.85, 1.5, 0.16, None, gold=False, orn=0.55, ridge_mat="VR_Old")
    p.box(0, 0.62, -0.1, 1.15, 0.2, 1.75, "VR_Stone", None, 0.02)
    p.box(0, 0.6, 1.02, 1.5, 0.14, 0.5, "VR_Stone", None, 0.02)
    p.done(root)


def statue(root) -> None:
    """Tượng voi đá: nặn từ khối rồi gộp liền mạch (voxel remesh), vòi cuộn vào, ngà đã gãy."""
    p = Part("VR_TuongVoi")
    p.ball((0, 0.92, -0.18), (0.4, 0.4, 0.68), "VR_StatueStone", None, 24, 16)
    p.ball((0, 1.02, 0.2), (0.38, 0.38, 0.4), "VR_StatueStone", None, 24, 16)
    for s in (-1, 1):
        for z in (0.26, -0.6):
            p.tube([(s * 0.225, 0.0, z), (s * 0.225, 0.1, z), (s * 0.22, 0.45, z), (s * 0.2, 0.85, z)], [0.165, 0.145, 0.15, 0.2], "VR_StatueStone", None, 16)
        p.ball((s * 0.12, 1.42, 0.6), (0.17, 0.16, 0.18), "VR_StatueStone")
        p.ball((s * 0.3, 1.2, 0.5), (0.07, 0.24, 0.17), "VR_StatueStone", at(0, 0, 0) @ Matrix.Translation((0, 0, 0)))
        p.ball((s * 0.15, 0.98, 0.86), (0.085, 0.09, 0.1), "VR_StatueStone")
    p.ball((0, 1.24, 0.62), (0.28, 0.3, 0.27), "VR_StatueStone", None, 24, 16)
    p.tube([(0, 1.1, 0.8), (0, 0.85, 0.94), (0, 0.55, 0.99), (0, 0.28, 0.98), (0, 0.13, 0.9), (0, 0.13, 0.78), (0, 0.22, 0.74)], [0.19, 0.155, 0.125, 0.105, 0.09, 0.075, 0.05], "VR_StatueStone", None, 16)
    p.tube([(0, 1.0, -0.82), (0, 0.8, -0.9), (0, 0.45, -0.87)], [0.05, 0.04, 0.045], "VR_StatueStone", None, 8)
    ob = p.done(root)
    bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new("remesh", "REMESH")
    m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", 0.028, True
    q = ob.modifiers.new("smooth", "SMOOTH")
    q.factor, q.iterations = 0.5, 5
    d = ob.modifiers.new("dec", "DECIMATE")
    d.ratio = 0.3
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    ob.modifiers.clear()
    me.materials.clear()
    me.materials.append(mat_of("VR_StatueStone"))
    for f in me.polygons:
        f.use_smooth, f.material_index = True, 0
    ob.data = me
    e = Part("VR_TuongVoiChiTiet")
    for s in (-1, 1):
        e.ball((s * 0.165, 0.965, 0.945), (0.06, 0.065, 0.045), "VR_Plaster")
        e.ball((s * 0.225, 1.24, 0.79), (0.035, 0.04, 0.03), "VR_Dark")
        e.ball((s * 0.345, 1.32, 0.52), (0.03, 0.07, 0.06), "VR_Plaster")
    e.done(root)
    o = Part("VR_DoTho")  # bát hương, đĩa, bình sứ men lam
    o.lathe([(0.1, 0), (0.13, 0.03), (0.14, 0.2), (0.155, 0.24), (0.12, 0.24), (0.11, 0.18)], "VR_BlueWhite", at(0, 0, 0), 24)
    o.lathe([(0.11, 0.17), (0.11, 0.2)], "VR_Ash", at(0, 0, 0), 20)
    for k in range(3):
        o.tube([((k - 1) * 0.02, 0.18, 0), ((k - 1) * 0.045, 0.56, 0.01 * k)], 0.007, "VR_Incense", None, 6)
        o.ball(((k - 1) * 0.045, 0.565, 0.01 * k), (0.012, 0.014, 0.012), "VR_Ember", None, 8, 6)
    o.lathe([(0.07, 0), (0.05, 0.05), (0.17, 0.13), (0.18, 0.15), (0.14, 0.14)], "VR_BlueWhite", at(-0.42, 0, 0.02), 24)
    for k in range(4):
        a = k * TAU / 4
        o.ball((-0.42 + 0.07 * math.cos(a), 0.19, 0.02 + 0.07 * math.sin(a)), (0.06, 0.055, 0.06), "VR_Fruit", None, 12, 8)
    o.ball((-0.42, 0.27, 0.02), (0.06, 0.055, 0.06), "VR_Fruit", None, 12, 8)
    o.lathe([(0.06, 0), (0.085, 0.1), (0.07, 0.2), (0.035, 0.27), (0.055, 0.33), (0.03, 0.33)], "VR_BlueWhite", at(0.42, 0, 0.02), 20)
    for k in range(5):
        a = k * TAU / 5
        o.tube([(0.42, 0.3, 0.02), (0.42 + 0.06 * math.cos(a), 0.48, 0.02 + 0.06 * math.sin(a))], 0.008, "VR_Leaf", None, 5)
        o.ball((0.42 + 0.07 * math.cos(a), 0.51, 0.02 + 0.07 * math.sin(a)), (0.045, 0.04, 0.045), "VR_Flower", None, 10, 7)
    o.done(root)


def side_hall(root) -> None:
    """Phối điện: nhà thấp ba gian, ô cửa hình quạt hai bên."""
    p = Part("VR_PhoiDien")
    W, D = 9.6, 6.4
    p.box(0, 0.2, 0, W + 0.7, 0.4, D + 0.7, "VR_Stone", None, 0.03)
    for s in (-1, 1):
        p.box(s * 3.4, 1.65, D / 2 - 0.15, 2.8, 2.5, 0.3, "VR_Yellow")
        p.box(s * (W / 2 - 0.15), 1.65, 0, 0.3, 2.5, D, "VR_Yellow")
        p.box(s * 3.4, 1.85, D / 2 + 0.02, 1.9, 0.95, 0.05, "VR_Terra", None, 0.02)
        F = Matrix.Translation((s * 3.4, 1.5, D / 2 + 0.06))
        for k in range(7):
            a = math.pi * (k + 0.5) / 7
            p.tube([(0.16 * math.cos(a), 0.16 * math.sin(a), 0), (0.66 * math.cos(a), 0.66 * math.sin(a), 0)], [0.03, 0.07], "VR_Dark", F, 6)
        p.tube([(s * 2.0, 0.4, D / 2 - 0.15), (s * 2.0, 2.9, D / 2 - 0.15)], 0.14, "VR_Wood", None, 14)
    p.box(0, 1.65, -D / 2 + 0.15, W, 2.5, 0.3, "VR_Yellow")
    p.box(0, 1.5, 0.6, 4, 2.3, 0.1, "VR_Dark")
    p.box(0, 2.85, D / 2 - 0.15, 4, 0.22, 0.24, "VR_Wood")
    hip_roof(p, W + 1.5, D + 1.5, 2.95, 2.1, 4.4, 0.22, None, gold=False, orn=0.7, ridge_mat="VR_Old")
    p.done(root)


def triple_gate(root) -> None:
    """Cổng tam quan: ba vòm, trụ vuông, gác lầu nhỏ ở giữa."""
    p = Part("VR_TamQuan")
    for x, w, hw, sp, h in ((0, 3.3, 1.12, 1.95, 4.0), (-2.95, 2.6, 0.8, 1.75, 3.7), (2.95, 2.6, 0.8, 1.75, 3.7)):
        arch_wall(p, w, h, hw, sp, -0.75, 0.75, "VR_Old", at(x, 0, 0))
        p.box(x, h - 0.55, 0.77, w - 0.8, 0.42, 0.06, "VR_Stone", None, 0.02)
    for s in (-1, 1):
        for x, h in ((1.62, 4.1), (4.15, 3.8)):
            p.box(s * x, h / 2, 0, 0.62, h, 1.8, "VR_Old", None, 0.03)
            p.box(s * x, 0.3, 0, 0.76, 0.6, 1.94, "VR_Old", None, 0.03)
            p.box(s * x, h * 0.55, 0.92, 0.34, 1.5, 0.05, "VR_Stone", None, 0.015)
        p.box(s * 12.5, 1.35, 0, 16, 2.7, 0.6, "VR_Old")
        p.box(s * 12.5, 2.78, 0, 16, 0.16, 0.85, "VR_Stone", None, 0.03)
    p.box(0, 4.15, 0, 9.2, 0.22, 2.2, "VR_Stone", None, 0.03)
    hip_roof(p, 9.9, 2.9, 4.26, 0.7, 7.6, 0.28, None, gold=False, orn=0.72, ridge_mat="VR_Old")
    U = Matrix.Translation((0, 4.7, 0))
    p.box(0, 0.1, 0, 2.9, 0.5, 2.0, "VR_Old", U, 0.03)
    for q in (0, 180):
        arch_wall(p, 2.3, 2.2, 0.62, 1.15, 0.6, 0.85, "VR_Old", U @ rot(q) @ Matrix.Translation((0, 0.35, 0)))
    for s in (-1, 1):
        p.box(s * 1.05, 1.45, 0, 0.25, 2.2, 1.6, "VR_Old", U)
    p.box(0, 2.62, 0, 2.9, 0.18, 2.1, "VR_Stone", U, 0.03)
    hip_roof(p, 3.2, 2.5, 2.7, 0.7, 1.9, 0.24, U, gold=False, orn=0.62, ridge_mat="VR_Old")
    n = 12
    for i in range(n):  # bậc gạch dẫn từ hồ sen lên cổng
        p.box(0, -0.18 * i - 0.09 - 0.9, 1.15 + 0.4 * i, 5.4, 1.8, 0.42, "VR_Brick")
    for s in (-1, 1):
        L = math.hypot(n * 0.4, n * 0.18)
        p.box(0, 0, 0, 0.5, 0.5, L + 0.3, "VR_Stone", Matrix.Translation((s * 2.95, -0.18 * n / 2 + 0.06, 1.1 + 0.2 * n)) @ Matrix.Rotation(math.atan2(0.18, 0.4), 4, "X"))
    p.done(root)


def screen(root) -> None:
    """Tường ngăn: bình phong long mã ở giữa, hai cửa vòm hai bên."""
    p = Part("VR_BinhPhong")
    p.box(0, 0.25, 0, 7.0, 0.5, 1.1, "VR_Old", None, 0.03)
    p.box(0, 0.58, 0, 6.7, 0.16, 0.95, "VR_Stone", None, 0.03)
    face = [(-3.2, 0.66), (3.2, 0.66), (3.2, 2.6), (2.75, 2.95), (-2.75, 2.95), (-3.2, 2.6)]
    p.prism(face, -0.3, 0.3, "VR_Old")
    for s in (-1, 1):
        p.box(s * 2.85, 1.65, 0.31, 0.5, 1.6, 0.08, "VR_Stone", None, 0.02)
        for k in range(3):
            curl(p, (s * 1.75, 1.35 + k * 0.42, 0.32), s, 0.26, None)
    p.tube([(-3.2, 2.62, 0), (-2.75, 2.97, 0), (2.75, 2.97, 0), (3.2, 2.62, 0)], 0.13, "VR_Stone", None, 10)
    # long mã: thân ngựa, đầu rồng, mây dưới chân (phù điêu cẩn sành)
    B = Matrix.Translation((0, 1.8, 0.3))
    p.ball((0, 0, 0), (0.46, 0.24, 0.12), "VR_Porcelain", B)
    p.tube([(0.34, 0.08, 0.03), (0.52, 0.34, 0.05), (0.62, 0.56, 0.06)], [0.17, 0.14, 0.13], "VR_Porcelain", B)
    p.ball((0.74, 0.6, 0.07), (0.2, 0.13, 0.11), "VR_Porcelain", B)
    for x, a, b in ((0.3, 0.16, 0.5), (0.18, 0.02, 0.52), (-0.3, -0.12, 0.5), (-0.36, -0.3, 0.46)):
        p.tube([(x, -0.12, 0.03), (x + a * 0.6, -b * 0.6, 0.05), (x + a * 1.4, -b, 0.03)], [0.08, 0.055, 0.04], "VR_Porcelain", B, 8)
    p.tube([(-0.44, 0.08, 0.02), (-0.72, 0.24, 0.04), (-0.66, 0.5, 0.03), (-0.86, 0.6, 0.02)], [0.07, 0.1, 0.07, 0.02], "VR_Porcelain", B, 8)
    for k in range(4):
        p.ball((-0.6 + k * 0.42, -0.62, 0), (0.24, 0.11, 0.08), "VR_Porcelain", B)
    for s in (-1, 1):
        p.box(s * 5.6, 1.0, 0, 4.9, 2.0, 0.5, "VR_Old")
        p.box(s * 5.6, 2.06, 0, 4.9, 0.14, 0.72, "VR_Stone", None, 0.03)
        M = at(s * 9.2, 0, 0)
        arch_wall(p, 2.6, 3.4, 0.8, 1.7, -0.45, 0.45, "VR_Old", M)
        for q in (-1, 1):
            p.box(q * 1.18, 1.75, 0, 0.5, 3.5, 1.1, "VR_Old", M, 0.03)
        p.box(0, 3.5, 0, 3.2, 0.2, 1.4, "VR_Stone", M, 0.03)
        p.prism([(-1.3, 3.6), (1.3, 3.6), (0.7, 4.0), (0, 4.3), (-0.7, 4.0)], -0.35, 0.35, "VR_Old", M)
        p.box(s * 15.2, 1.0, 0, 9.4, 2.0, 0.5, "VR_Old")
        p.box(s * 15.2, 2.06, 0, 9.4, 0.14, 0.72, "VR_Stone", None, 0.03)
    p.done(root)


def voi_re() -> None:
    root = empty("DienVoiRe")
    main_hall(root)
    elephant_shrine("VR_MieuTuong", root)
    statue(root)
    side_hall(root)
    triple_gate(root)
    screen(root)


def save(stem: str) -> None:
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE / f"{stem}.blend"))
    out = OUT / f"{stem}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_yup=True, export_materials="EXPORT", export_apply=True)
    tris = sum(len(o.data.loop_triangles) if (o.data.calc_loop_triangles() or True) else 0 for o in bpy.data.objects if o.type == "MESH")
    print(f"OK {out.name}: {out.stat().st_size / 1e6:.2f} MB, {tris} tam giác, {sum(o.type == 'MESH' for o in bpy.data.objects)} object")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for stem, make in (("ho_quyen", ho_quyen), ("dien_voi_re", voi_re)):
        reset()
        make()
        save(stem)

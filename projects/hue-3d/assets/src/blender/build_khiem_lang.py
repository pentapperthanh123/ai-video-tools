"""EP16: Khiêm Lăng (lăng vua Tự Đức), dựng theo ảnh hiện trạng (xem docs/ep16_khiem_lang_reference_spec.md).

  blender --background --python build_khiem_lang.py

Ra `khiem_lang.glb`. Đơn vị mét, tọa độ viết theo Three.js (y lên, mặt tiền +z), mỗi object có gốc riêng ở chỗ đặt trong src/three/sets/khiemLang.ts.
Vật liệu chỉ mang tên (KL_*, VR_*), cảnh gán màu toon trong src/three/sets/khiemLangModels.ts. Khối, mái và con giống dùng chung với build_ho_quyen.py.
"""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_ho_quyen as H  # noqa: E402
from build_ho_quyen import TAU, Part, arch, arch_wall, at, empty, hip_roof, lattice, post, reset, rot, save  # noqa: E402

H.UV_T.update({"KL_Brick": 3.2, "KL_Pave": 2.4, "KL_Flag": 3.0, "KL_Stucco": 5.0, "KL_Ochre": 5.0, "KL_Tomb": 3.4, "KL_RoofStone": 3.0, "KL_Stone": 3.0, "KL_Rubble": 3.2, "KL_Wood": 2.4, "KL_Silk": 1.0})
T = Matrix.Translation
FACE = Matrix.Rotation(math.pi / 2, 4, "X")  # trục của lathe quay ra +z


def muot(pts, n: int = 6):
    """Đường cong mềm đi qua mọi điểm (số chiều tùy ý). Ba bốn điểm nối thẳng lên hình thành góc gãy."""
    P = [Vector(p) for p in pts]
    P = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]
    out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for i in range(n):
            t = i / n
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)))
    return [*out, tuple(P[-2])]


def bend(p: Part, pts, rad, mat, M=None, seg=10, n: int = 5):
    """Ống uốn mềm: điểm và bán kính cùng được làm mượt."""
    rs = [rad] * len(pts) if isinstance(rad, (int, float)) else rad
    low = min(rs) * 0.8
    q = muot([(*c, r) for c, r in zip(pts, rs)], n)
    p.tube([c[:3] for c in q], [max(low, c[3]) for c in q], mat, M, seg)


def curl(p: Part, c, s, k, M=None, yaw=0.0):
    """Con giống dây mây của build_ho_quyen.py, uốn mềm."""
    Q = (M or Matrix()) @ T(c) @ Matrix.Rotation(yaw, 4, "Y")
    pts = [(-0.9, 0.0), (-0.4, 0.05), (0.15, 0.12), (0.62, 0.42), (0.72, 0.86), (0.45, 1.16), (0.12, 1.06), (0.08, 0.78), (0.28, 0.68)]
    bend(p, [(s * a * k, b * k, 0) for a, b in pts], [r * k for r in (0.1, 0.15, 0.17, 0.16, 0.14, 0.12, 0.1, 0.07, 0.03)], "VR_Porcelain", Q, 8, n=3)
    for a, b, t in ((-0.55, 0.12, 0.42), (-0.15, 0.2, 0.55), (0.3, 0.34, 0.3)):
        bend(p, [(s * a * k, b * k, 0), (s * (a - 0.14) * k, (b + t * 0.6) * k, 0), (s * (a + 0.02) * k, (b + t) * k, 0)], [0.09 * k, 0.07 * k, 0.012 * k], "VR_Porcelain", Q, 7, n=2)


H.curl = curl  # hip_roof gọi curl trong module đó


def rename(p: Part, **m: str) -> None:
    """Đổi tên vật liệu của các khối mượn từ thư viện chung."""
    p.mats = [m.get(x, x) for x in p.mats]


def coping(p: Part, x0, z0, x1, z1, y, w=0.95, h=0.34, tile="KL_RoofGlaze"):
    """Mái ngói úp trên đầu tường: hai dốc, hàng ngói ống, diềm."""
    L, a = math.hypot(x1 - x0, z1 - z0), math.atan2(-(z1 - z0), x1 - x0)
    Q = T((x0, y, z0)) @ Matrix.Rotation(a, 4, "Y") @ rot(90)
    p.prism([(-w / 2, 0), (w / 2, 0), (w / 2, 0.06), (0.07, h), (-0.07, h), (-w / 2, 0.06)], 0, L, tile, Q)
    n = round(L / 0.3)
    for i in range(n):
        for s in (-1, 1):
            z = (i + 0.5) * L / n
            p.tube([(s * w * 0.52, 0.07, z), (s * 0.07, h + 0.02, z)], 0.05, tile, Q, 6)
    p.tube([(0, h + 0.03, 0), (0, h + 0.03, L)], 0.085, "KL_Stone", Q, 8)


def column(p: Part, x, z, y0, y1, r, M=None, mat="KL_Red", bands=True):
    p.lathe([(r * 1.9, y0), (r * 1.9, y0 + 0.07), (r * 1.55, y0 + 0.16), (r * 1.15, y0 + 0.2)], "KL_Stone", (M or Matrix()) @ T((x, 0, z)), 20)
    p.tube([(x, y0 + 0.18, z), (x, y0 + (y1 - y0) * 0.45, z), (x, y1, z)], [r, r * 1.04, r * 0.88], mat, M, 20)
    if bands:
        for y in (y0 + 0.3, y1 - 0.42):
            p.lathe([(r * 1.06, y), (r * 1.1, y + 0.03), (r * 1.1, y + 0.09), (r * 1.06, y + 0.12)], "KL_Gold", (M or Matrix()) @ T((x, 0, z)), 20)


def beam(p: Part, x0, x1, y, z, M=None, h=0.3, d=0.16, carve=True):
    """Xà ngang sơn son, mặt trước chạm dây lá thếp vàng."""
    L, c = x1 - x0, (x0 + x1) / 2
    p.box(c, y, z, L, h, d, "KL_Red", M, 0.015)
    for s in (-1, 1):
        p.box(c, y + s * h * 0.42, z + d / 2 + 0.008, L, 0.035, 0.03, "KL_Gold", M)
    if carve:
        n = max(1, round(L / 0.9))
        for i in range(n):
            cx = x0 + (i + 0.5) * L / n
            p.ball((cx, y, z + d / 2 + 0.01), (0.07, 0.07, 0.025), "KL_Gold", M, 12, 6)
            for s in (-1, 1):
                bend(p, [(cx + s * 0.1, y - 0.02, z + d / 2 + 0.01), (cx + s * 0.22, y + 0.06, z + d / 2 + 0.01), (cx + s * 0.33, y - 0.01, z + d / 2 + 0.01), (cx + s * 0.28, y - 0.07, z + d / 2 + 0.01)], [0.016, 0.024, 0.02, 0.01], "KL_Gold", M, 6, n=3)


def bracket(p: Part, x, y, z, s, M=None, k=0.5):
    """Con kê góc cột và xà."""
    p.prism([(0, 0), (s * k, 0), (s * k * 0.8, -k * 0.16), (s * k * 0.5, -k * 0.26), (s * k * 0.3, -k * 0.55), (0, -k * 0.75)], z - 0.035, z + 0.035, "KL_Gold", (M or Matrix()) @ T((x, y, 0)))


def leaves(p: Part, x0, x1, y0, y1, z, n, M=None, base="KL_RedDark", trim="KL_Gold"):
    """Vách cửa bức bàn: mỗi cánh có ô đặc dưới, ô chạm giữa, chấn song con tiện trên."""
    w = (x1 - x0) / n
    hh = y1 - y0
    p.box((x0 + x1) / 2, (y0 + y1) / 2, z - 0.05, x1 - x0, hh, 0.06, "KL_Dark", M)
    for i in range(n):
        x = x0 + (i + 0.5) * w
        for s in (-1, 1):
            p.box(x + s * w * 0.44, (y0 + y1) / 2, z, w * 0.1, hh, 0.11, base, M, 0.008)
        for f, k in ((0.03, 0.06), (0.36, 0.05), (0.5, 0.05), (0.97, 0.06)):
            p.box(x, y0 + hh * f, z, w * 0.8, hh * k, 0.1, base, M, 0.008)
        p.box(x, y0 + hh * 0.195, z + 0.005, w * 0.78, hh * 0.27, 0.06, base, M)
        p.box(x, y0 + hh * 0.195, z + 0.04, w * 0.52, hh * 0.18, 0.03, trim, M, 0.008)
        p.box(x, y0 + hh * 0.195, z + 0.055, w * 0.42, hh * 0.13, 0.03, base, M, 0.008)
        p.ball((x, y0 + hh * 0.195, z + 0.07), (w * 0.12, w * 0.12, 0.02), trim, M, 12, 6)
        p.box(x, y0 + hh * 0.43, z + 0.03, w * 0.74, hh * 0.075, 0.04, trim, M, 0.008)
        for k in range(5):
            bx = x + (k - 2) * w * 0.155
            p.tube([(bx, y0 + hh * 0.52, z), (bx, y0 + hh * 0.72, z), (bx, y0 + hh * 0.74, z), (bx, y0 + hh * 0.76, z), (bx, y0 + hh * 0.95, z)], [0.02, 0.02, 0.036, 0.02, 0.02], base, M, 6)


def tho(p: Part, x, y, z, r, M=None, mat="KL_Stone", back="KL_Dark"):
    """Ô tròn chữ thọ."""
    Q = (M or Matrix()) @ T((x, y, z)) @ FACE
    p.lathe([(r * 1.22, 0), (r * 1.22, 0.07), (r, 0.07), (r, 0)], mat, Q, 28)
    p.lathe([(r, 0), (r, 0.02)], back, Q, 28)
    for k in range(-2, 3):
        L = 2 * math.sqrt(max(0.01, r * r - (k * r * 0.36) ** 2)) * (0.92 if k % 2 == 0 else 0.55)
        p.box(x, y + k * r * 0.36, z + 0.045, L, r * 0.14, 0.05, mat, M)
    p.box(x, y, z + 0.045, r * 0.14, r * 1.85, 0.05, mat, M)


def rail(p: Part, x0, z0, x1, z1, y, M=None, h=0.8, mat="KL_Red"):
    """Lan can gỗ: trụ, tay vịn, con tiện."""
    L = math.hypot(x1 - x0, z1 - z0)
    Q = (M or Matrix()) @ T((x0, y, z0)) @ Matrix.Rotation(math.atan2(-(z1 - z0), x1 - x0), 4, "Y")
    for f in (0.14, 0.6, 1.0):
        p.box(L / 2, h * f, 0, L, 0.07, 0.09, mat, Q, 0.01)
    n = max(2, round(L / 0.2))
    for i in range(n):
        x = (i + 0.5) * L / n
        p.tube([(x, h * 0.16, 0), (x, h * 0.3, 0), (x, h * 0.38, 0), (x, h * 0.46, 0), (x, h * 0.58, 0)], [0.022, 0.024, 0.042, 0.024, 0.022], mat, Q, 6)
    m = max(1, round(L / 1.3))
    for i in range(m + 1):
        x = i * L / m
        p.box(x, h * 0.54, 0, 0.11, h * 1.08, 0.11, mat, Q, 0.012)
        p.ball((x, h * 1.14, 0), (0.07, 0.075, 0.07), "KL_Gold", Q, 12, 8)


def steps(p: Part, x, z, y0, y1, w, n, run=0.34, M=None, mat="KL_Stone", rails=True):
    """Bậc đá chạy ra +z từ mép nền."""
    h = (y1 - y0) / n
    for i in range(n):
        top = y1 - i * h
        p.box(x, (y0 + top) / 2 - 0.02, z + (i + 0.5) * run, w, top - y0 - 0.04, run * 1.0, mat, M, 0.0)
        p.box(x, top - 0.03, z + (i + 0.5) * run + 0.02, w + 0.04, 0.07, run + 0.05, mat, M, 0.015)
    if rails:
        for s in (-1, 1):
            X = x + s * (w / 2 + 0.16)
            L = n * run
            p.solid([(X + a * 0.13, y, q) for a in (-1, 1) for y, q in ((y0, z), (y1 + 0.3, z), (y0 + 0.3, z + L), (y0, z + L + 0.2))], [(0, 1, 2, 3), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mat, M)
            p.lathe([(0.17, 0), (0.17, 0.28), (0.1, 0.34), (0.15, 0.44), (0.04, 0.56)], mat, (M or Matrix()) @ T((X, y0, z + L + 0.12)), 16)


def ashlar(p: Part, w, d, y0, courses, ch, t, mat, M=None, bl=0.8, gap=0.045, seed=3):
    """Bốn mặt tường đá tảng so le, mỗi viên là một khối vát cạnh."""
    r = random.Random(seed)
    for c in range(courses):
        y = y0 + (c + 0.5) * ch
        for side in range(4):
            L = (w if side % 2 == 0 else d) - (0 if side % 2 == 0 else 2 * t)
            off = (d if side % 2 == 0 else w) / 2 - t / 2
            n = max(2, round(L / bl))
            cut = [-L / 2] + [-L / 2 + (i + (0.5 if c % 2 else 0) + r.uniform(-0.08, 0.08)) * L / n for i in range(0 if c % 2 else 1, n)] + [L / 2]
            for a, b in zip(cut, cut[1:]):
                p.box((a + b) / 2, y, off, b - a - gap, ch - gap, t, mat, (M or Matrix()) @ rot(90 * side), 0.02)
    for s in (-1, 1):  # mạch vữa sẫm sau khe đá
        p.box(s * (w / 2 - t / 2), y0 + courses * ch / 2, 0, t - 0.06, courses * ch - 0.04, d - 0.08, "KL_StoneDark", M)
        p.box(0, y0 + courses * ch / 2, s * (d / 2 - t / 2), w - 0.08, courses * ch - 0.04, t - 0.06, "KL_StoneDark", M)


# ================================================================ MỘ VÀ BỬU THÀNH
def tomb(root) -> None:
    """Thạch thất: nhà đá trên ba bậc, hương án đá phía trước, mái đá rời (trượt được trong cảnh mở đầu)."""
    p = Part("KL_Mo")
    for i, (w, d) in enumerate(((4.5, 5.4), (3.8, 4.7), (3.1, 4.0))):
        y = 0.22 * i
        n, m = round(w / 1.1), round(d / 1.1)
        for s in (-1, 1):  # bậc ghép từ phiến đá dài
            for k in range(n):
                p.box(-w / 2 + (k + 0.5) * w / n, y + 0.11, s * (d / 2 - 0.25), w / n - 0.035, 0.215, 0.5, "KL_Stone", None, 0.018)
            for k in range(m):
                p.box(s * (w / 2 - 0.25), y + 0.11, -d / 2 + 0.5 + (k + 0.5) * (d - 1) / m, 0.5, 0.215, (d - 1) / m - 0.035, "KL_Stone", None, 0.018)
        p.box(0, y + 0.1, 0, w - 0.9, 0.2, d - 0.9, "KL_Stone")
    p.box(0, 0.74, 0, 2.62, 0.16, 3.42, "KL_StoneDark", None, 0.03)
    ashlar(p, 2.4, 3.2, 0.82, 3, 0.44, 0.24, "KL_Tomb")
    for s in (-1, 1):  # lòng mộ tối
        p.box(s * 0.94, 1.48, 0, 0.02, 1.3, 2.72, "KL_Pit")
        p.box(0, 1.48, s * 1.34, 1.9, 1.3, 0.02, "KL_Pit")
    p.box(0, 0.86, 0, 1.9, 0.04, 2.72, "KL_Pit")
    # hương án đá: chân quỳ, diềm mây, bát hương men lam
    z = 2.02
    p.box(0, 0.72, z, 1.62, 0.12, 0.66, "KL_StoneDark", None, 0.02)
    p.box(0, 0.98, z, 1.4, 0.42, 0.5, "KL_Stone", None, 0.02)
    p.box(0, 1.24, z, 1.66, 0.12, 0.68, "KL_Stone", None, 0.025)
    for s in (-1, 1):
        bend(p, [(s * 0.72, 1.16, z + 0.27), (s * 0.8, 0.98, z + 0.32), (s * 0.72, 0.84, z + 0.3), (s * 0.78, 0.77, z + 0.34)], [0.08, 0.07, 0.06, 0.07], "KL_Stone", None, 8)
        for k in range(2):
            curl(p, (s * (0.2 + 0.3 * k), 0.93, z + 0.26), s, 0.16)
    p.ball((0, 1.02, z + 0.26), (0.13, 0.13, 0.04), "KL_Stone", None, 16, 8)
    p.lathe([(0.07, 1.3), (0.1, 1.33), (0.12, 1.45), (0.13, 1.48), (0.1, 1.48), (0.09, 1.42)], "KL_BlueWhite", T((0.1, 0, z)), 20)
    for k in range(3):
        p.tube([(0.1 + (k - 1) * 0.02, 1.44, z), (0.1 + (k - 1) * 0.05, 1.72, z)], 0.008, "KL_RedDark", None, 5)
    for s in (-1, 1):
        p.lathe([(0.05, 1.3), (0.075, 1.38), (0.03, 1.5), (0.045, 1.54), (0.02, 1.54)], "KL_BlueWhite", T((0.1 + s * 0.42, 0, z)), 16)
    rename(p, VR_Porcelain="KL_Stone")
    p.done(root)

    q = Part("KL_MoMai")
    R = rot(90)
    for w, d, y, h in ((2.56, 3.36, 2.18, 0.09), (2.72, 3.52, 2.27, 0.08), (2.9, 3.7, 2.35, 0.08)):
        q.box(0, y + h / 2, 0, w, h, d, "KL_Stone", None, 0.02)
    hip_roof(q, 3.86, 3.06, 2.5, 0.62, 1.55, 0.1, R, tile="KL_RoofStone", ridge_mat="KL_Stone", gold=False, orn=0.5)
    for s in (-1, 1):  # bài vị đá đầu bờ nóc và hồi văn
        q.box(0, 3.3, s * 0.78, 0.4, 0.5, 0.14, "KL_Stone", None, 0.02)
        q.box(0, 3.32, s * 0.86, 0.26, 0.32, 0.03, "KL_StoneDark", None, 0.008)
        for k in range(4):
            q.box(0, 3.21 + k * 0.075, s * 0.88, 0.16 if k % 2 else 0.1, 0.022, 0.02, "KL_Stone")
        q.prism([(-0.24, 3.55), (0.24, 3.55), (0.1, 3.66), (0, 3.74), (-0.1, 3.66)], s * 0.78 - 0.07, s * 0.78 + 0.07, "KL_Stone")
    q.box(0, 2.26, 0, 1.96, 0.1, 2.76, "KL_Pit")
    rename(q, VR_Porcelain="KL_StoneLight", VR_Eave="KL_StoneDark", VR_Soffit="KL_StoneDark")
    q.done(root)


def buu_thanh(root) -> None:
    """Bửu Thành: nền lát gạch Bát Tràng viền đá Thanh, tường vuông mái ngói, rồng sứ trên tường hậu, cổng hai cánh đồng."""
    p = Part("KL_BuuThanh")
    X, Z0, Z1, F = 10.2, -10.6, 12.2, 0.62
    cz, D = (Z0 + Z1) / 2, Z1 - Z0
    p.box(0, 0.28, cz, 2 * X + 1.0, 0.56, D + 1.0, "KL_Rubble", None, 0.03)
    p.box(0, 0.575, cz, 2 * X + 1.2, 0.07, D + 1.2, "KL_Stone", None, 0.02)
    p.box(0, F - 0.01, cz, 2 * X, 0.03, D, "KL_Pave")
    p.box(0, F, 0.0, 6.6, 0.03, 7.6, "KL_Flag")
    p.box(0, F + 0.002, 8.0, 3.4, 0.03, 8.6, "KL_Flag")
    H_W = 1.75

    def wall(x0, z0, x1, z1, inner):
        L = math.hypot(x1 - x0, z1 - z0)
        Q = T((x0, F, z0)) @ Matrix.Rotation(math.atan2(-(z1 - z0), x1 - x0), 4, "Y")
        p.box(L / 2, H_W / 2, 0, L, H_W, 0.46, "KL_Stucco", Q)
        p.box(L / 2, 0.1, 0, L, 0.2, 0.62, "KL_Stone", Q, 0.02)
        p.box(L / 2, 0.66, 0, L, 0.1, 0.58, "KL_Stone", Q, 0.02)
        p.box(L / 2, H_W - 0.06, 0, L, 0.14, 0.64, "KL_Brick", Q, 0.02)
        n = max(1, round(L / 1.7))
        for i in range(n):  # ô hộc hoa gạch ở chân, ô khung trên thân
            x = (i + 0.5) * L / n
            for s in (-1, 1):
                p.box(x, 0.43, s * 0.235, L / n - 0.5, 0.3, 0.03, "KL_Brick" if i % 2 else "KL_Dark", Q)
                if i % 2 == 0:
                    for k in range(7):
                        for j in range(2):
                            p.box(x + (k - 3) * (L / n - 0.55) / 7, 0.36 + j * 0.14, s * 0.25, (L / n - 0.55) / 7 * (0.62 if (k + j) % 2 else 0.3), 0.1, 0.04, "KL_Stone", Q)
                p.box(i * L / n, H_W / 2, s * 0.25, 0.2, H_W - 0.1, 0.06, "KL_Stone", Q, 0.012)
        coping(p, x0, z0, x1, z1, F + H_W)

    wall(-X, Z0, X, Z0, 1)
    wall(-X, Z1, -X, Z0, 1)
    wall(X, Z0, X, Z1, 1)
    wall(-X, Z1, -2.35, Z1, -1)
    wall(2.35, Z1, X, Z1, -1)
    # tường hậu: ô giữa đắp nổi, đôi rồng chầu mặt trời ghép sứ
    top = F + H_W + 0.36
    p.box(0, F + 1.05, Z0 + 0.3, 3.2, 1.15, 0.14, "KL_StoneLight", None, 0.02)
    tho(p, 0, F + 1.05, Z0 + 0.38, 0.38, None, "KL_StoneDark", "KL_Stucco")
    p.ball((0, top + 0.42, Z0), (0.24, 0.24, 0.1), "VR_Porcelain", None, 18, 10)
    for s in (-1, 1):
        for k in range(3):
            curl(p, (s * 1.05, F + 0.75 + 0.3 * k, Z0 + 0.38), s, 0.22)
        body = [(s * (0.9 + i * 0.32), top + 0.3 + 0.24 * math.sin(i * 1.15), Z0) for i in range(13)]
        p.tube(body, [0.13] + [0.14 - 0.009 * i for i in range(12)], "VR_Porcelain", None, 10)
        for i in range(1, 12):
            x, y, z = body[i]
            p.tube([(x, y + 0.08, z), (x + s * 0.06, y + 0.3, z)], [0.05, 0.008], "VR_Porcelain", None, 6)
        p.ball((s * 0.72, top + 0.36, Z0), (0.22, 0.15, 0.13), "VR_Porcelain", None, 16, 10)
        for a in (0.1, 0.28):
            p.tube([(s * (0.78 + a), top + 0.46, Z0), (s * (0.95 + a), top + 0.72, Z0)], [0.04, 0.01], "VR_Porcelain", None, 6)
        for k in (5.6, 7.4, 9.0):
            curl(p, (s * k, top - 0.02, Z0), s, 0.5)
    # cổng: trụ vuông đầu búp sen, xà đá có mái, cánh cửa đồng mở vào trong
    for s in (-1, 1):
        p.box(s * 1.98, F + 1.65, Z1, 0.74, 3.3, 0.9, "KL_Stucco", None, 0.03)
        p.box(s * 1.98, F + 0.22, Z1, 0.92, 0.44, 1.08, "KL_Stone", None, 0.03)
        p.box(s * 1.98, F + 1.75, Z1 + 0.46, 0.44, 1.9, 0.05, "KL_StoneLight", None, 0.015)
        p.box(s * 1.98, F + 1.75, Z1 + 0.48, 0.3, 1.7, 0.05, "KL_RedDark", None, 0.01)
        for dy, k in ((3.34, 1.0), (3.44, 1.16)):
            p.box(s * 1.98, F + dy, Z1, 0.74 * k, 0.1, 0.9 * k, "KL_Stone", None, 0.02)
        p.lathe([(0.26, 3.49), (0.36, 3.6), (0.4, 3.74), (0.3, 3.95), (0.1, 4.12), (0.02, 4.2)], "KL_StoneLight", T((s * 2.02, F, Z1)), 20)
        for k in range(8):
            a = TAU * k / 8
            bend(p, [(s * 2.02 + 0.3 * math.cos(a), F + 3.52, Z1 + 0.3 * math.sin(a)), (s * 2.02 + 0.42 * math.cos(a), F + 3.66, Z1 + 0.42 * math.sin(a)), (s * 2.02 + 0.33 * math.cos(a), F + 3.84, Z1 + 0.33 * math.sin(a))], [0.08, 0.09, 0.02], "KL_Stone", None, 6, n=4)
        M = T((s * 1.56, F, Z1 - 0.1)) @ rot(-s * 102)  # cánh cửa đồng
        p.box(-s * 0.72, 1.35, 0, 1.44, 2.6, 0.09, "KL_Bronze", M, 0.015)
        for i in range(4):
            for j in range(6):
                for f in (-1, 1):
                    p.ball((-s * (0.2 + i * 0.34), 0.35 + j * 0.4, f * 0.05), (0.045, 0.045, 0.03), "KL_Gold", M, 8, 6)
    p.box(0, F + 3.05, Z1, 3.3, 0.5, 0.6, "KL_Stone", None, 0.03)
    p.box(0, F + 3.05, Z1 + 0.31, 2.3, 0.32, 0.04, "KL_RedDark", None, 0.01)
    for k in range(-2, 3):
        p.ball((k * 0.42, F + 3.05, Z1 + 0.34), (0.1, 0.1, 0.025), "KL_Gold", None, 12, 6)
    hip_roof(p, 3.5, 1.3, F + 3.32, 0.42, 2.2, 0.1, T((0, 0, Z1)), gold=False, orn=0.42, tile="KL_RoofGlaze", ridge_mat="KL_Stone")
    steps(p, 0, Z1 + 0.6, 0.0, 0.6, 3.5, 4, 0.5)
    p.done(root)


def gate(root) -> None:
    """Khiêm Cung Môn: hai tầng mái, tầng trên là vọng lâu có lan can."""
    p = Part("KL_KhiemCungMon")
    p.box(0, 0.22, 0, 13.0, 0.44, 5.0, "KL_Rubble", None, 0.02)
    p.box(0, 0.46, 0, 13.2, 0.08, 5.2, "KL_Stone", None, 0.02)
    p.box(0, 0.49, 0, 12.6, 0.03, 4.7, "KL_Pave")
    steps(p, 0, 2.6, 0, 0.5, 2.1, 3, 0.26, rails=False)
    for x in (-4.6, -1.8, 1.8, 4.6):
        for z in (-1.4, 1.4):
            column(p, x, z, 0.5, 4.15, 0.2)
        for s in (-1, 1):
            if abs(x + s * 0.5) < 5:
                bracket(p, x + s * 0.17, 3.68, 1.42, s)
        p.box(x, 3.95, 0, 0.2, 0.26, 3.2, "KL_Red", None, 0.01)
    for z in (-1.4, 1.4):
        beam(p, -5.6, 5.6, 3.98, z, h=0.34)
    for s in (-1, 1):
        leaves(p, s * 3.2 - 1.2, s * 3.2 + 1.2, 0.5, 3.8, 0, 4)
        p.box(s * 5.5, 2.3, 0, 1.5, 3.6, 0.5, "KL_Stucco")
        p.box(s * 5.5, 0.72, 0, 1.54, 0.45, 0.6, "KL_Stone", None, 0.02)
        for f in (0, 180):
            tho(p, (s if f == 0 else -s) * 5.5, 2.5, 0.25, 0.36, rot(f))
        # cánh cổng giữa mở vào trong
        M = T((s * 1.62, 0.5, 0)) @ rot(s * 84)
        leaves(p, *((0.0, 1.5) if s < 0 else (-1.5, 0.0)), 0, 3.2, 0, 2, M @ rot(180) if False else M)
    hip_roof(p, 13.0, 5.9, 4.2, 1.3, 8.2, 0.34)
    U = 5.25
    p.box(0, U + 0.05, 0, 5.3, 0.5, 2.7, "KL_Red", None, 0.02)
    for a, b in (((-2.55, 1.28), (2.55, 1.28)), ((2.55, 1.28), (2.55, -1.28)), ((2.55, -1.28), (-2.55, -1.28)), ((-2.55, -1.28), (-2.55, 1.28))):
        rail(p, *a, *b, U + 0.3, h=0.6)
    for x in (-2.2, -0.8, 0.8, 2.2):
        for z in (-1.0, 1.0):
            column(p, x, z, U + 0.3, U + 2.1, 0.12, bands=False)
    for z in (-1.0, 1.0):
        beam(p, -2.5, 2.5, U + 2.02, z, h=0.24)
    hip_roof(p, 6.5, 3.8, U + 2.15, 1.15, 3.5, 0.3)
    p.done(root)


def hoa_khiem(root) -> None:
    """Điện Hòa Khiêm: hai tầng mái, hiên cột son, vách bức bàn; giữa nền chừa chỗ cho hố đào (set vẽ)."""
    p = Part("KL_HoaKhiem")
    for s in (-1, 1):
        for z in (4.5,):
            n = 7
            for i in range(n):
                p.box(s * (2.4 + (i + 0.5) * 1.16), 0.32, 6.0, 1.0, 0.3, 0.06, "KL_StoneDark", None, 0.015)
        steps(p, s * 3.5, 6.0, 0.25, 0.64, 2.0, 2, 0.34)
    p.box(0, 0.44, 6.0, 4.2, 0.34, 0.07, "KL_StoneLight", None, 0.02)
    for s in (-1, 1):
        for k in range(3):
            curl(p, (s * (0.45 + 0.6 * k), 0.34, 6.05), s, 0.2)
    p.ball((0, 0.44, 6.06), (0.13, 0.13, 0.03), "KL_Stone", None, 16, 8)
    p.box(0, 0.62, 6.0, 20.6, 0.08, 0.3, "KL_Stone", None, 0.02)
    for s in (-1, 1):
        p.box(s * 8.3, 2.6, 0, 0.4, 4.0, 8.6, "KL_Stucco")
        p.box(s * 8.3, 0.84, 0, 0.5, 0.5, 8.7, "KL_Stone", None, 0.02)
        p.box(s * 7.4, 2.6, 4.1, 1.7, 4.0, 0.36, "KL_Stucco")
        p.box(s * 7.4, 0.84, 4.12, 1.76, 0.5, 0.44, "KL_Stone", None, 0.02)
        tho(p, s * 7.4, 2.7, 4.28, 0.44)
    p.box(0, 2.6, -4.25, 16.6, 4.0, 0.3, "KL_Stucco")
    leaves(p, -7.9, 7.9, 0.66, 3.75, -4.0, 20)
    beam(p, -8.1, 8.1, 3.95, -3.98, h=0.4)
    # bức hoành và cửa võng ở gian giữa, cao hơn đầu người
    p.box(0, 3.95, -3.86, 2.6, 0.62, 0.08, "KL_RedDark", T((0, 0, 0)), 0.02)
    for a, b, w, h in ((0, 0.3, 2.7, 0.07), (0, -0.3, 2.7, 0.07), (-1.32, 0, 0.07, 0.66), (1.32, 0, 0.07, 0.66)):
        p.box(a, 3.95 + b, -3.82, w, h, 0.1, "KL_Gold", None, 0.01)
    for i in range(3):
        p.box((i - 1) * 0.7, 3.95, -3.8, 0.32, 0.05, 0.03, "KL_Gold")
        p.box((i - 1) * 0.7, 3.95, -3.8, 0.05, 0.36, 0.03, "KL_Gold")
        p.box((i - 1) * 0.7, 3.84, -3.8, 0.26, 0.04, 0.03, "KL_Gold")
    for s in (-1, 1):
        for i in range(5):
            bend(p, [(s * (0.2 + i * 0.42), 3.55 - 0.02 * i, -3.84), (s * (0.4 + i * 0.42), 3.38 - 0.06 * i, -3.84), (s * (0.6 + i * 0.42), 3.52 - 0.06 * i, -3.84)], 0.035, "KL_Gold", None, 6)
    for i in (-3, -2, -1, 1, 2, 3):
        column(p, i * 2.4, 4.0, 0.64, 4.6, 0.19)
        for s in (-1, 1):
            bracket(p, i * 2.4 + s * 0.16, 3.98, 4.02, s, k=0.55)
        p.box(i * 2.4, 4.3, 0, 0.2, 0.28, 8.2, "KL_Red", None, 0.01)
    beam(p, -8.2, 8.2, 4.3, 4.0, h=0.36)
    hip_roof(p, 20.0, 11.6, 4.6, 1.75, 11.5, 0.42)
    p.box(0, 6.2, 0, 12.2, 0.9, 5.2, "KL_Ochre", None, 0.02)
    for i in range(13):
        p.box(-5.64 + i * 0.94, 6.25, 2.63, 0.7, 0.5, 0.05, "KL_Blue" if i % 2 else "KL_Gold", None, 0.01)
    hip_roof(p, 14.0, 7.4, 6.7, 1.75, 8.6, 0.4)
    p.done(root)


def stele_house(root) -> None:
    """Bi Đình: nhà gạch trát vôi, bốn cửa vòm, cột tròn đắp, lầu nhỏ trên mái; bia đá và đôi trụ biểu là object riêng."""
    p = Part("KL_BiDinh")
    p.box(0, 0.22, 0, 9.4, 0.44, 9.4, "KL_Rubble", None, 0.02)
    p.box(0, 0.46, 0, 9.6, 0.08, 9.6, "KL_Stone", None, 0.02)
    p.box(0, 0.485, 0, 9.2, 0.03, 9.2, "KL_Flag")
    B = T((0, 0.5, 0))
    for d in range(4):
        M = rot(90 * d) @ B
        arch_wall(p, 7.5, 5.0, 1.95, 2.35, 3.35, 3.8, "KL_Stucco", M, 20)
        arch_wall(p, 6.7, 5.0, 1.95, 2.35, 3.3, 3.35, "KL_Ochre", M, 20)
        arc = [(2.06 * math.cos(math.pi * i / 20), 2.35 + 2.06 * math.sin(math.pi * i / 20), 3.82) for i in range(21)]
        p.tube([(2.06, 0.0, 3.82)] + arc + [(-2.06, 0.0, 3.82)], 0.085, "KL_Stone", M, 8)
        for s in (-1, 1):
            for x in (2.42, 3.68):
                p.tube([(s * x, 0.0, 3.8), (s * x, 4.5, 3.8)], [0.2, 0.17], "KL_StoneLight", M, 16)
                for y, k in ((0.1, 1.5), (0.3, 1.25), (4.45, 1.3), (4.6, 1.5)):
                    p.box(s * x, y, 3.8, 0.38 * k, 0.16, 0.38 * k, "KL_Stone", M, 0.02)
            p.box(s * 3.05, 2.3, 3.82, 0.74, 3.5, 0.05, "KL_Stone", M, 0.015)
            p.box(s * 3.05, 2.3, 3.85, 0.62, 3.36, 0.04, "KL_Ochre", M, 0.01)
            for y in (0.95, 3.65):
                tho(p, s * 3.05, y, 3.87, 0.22, M)
            p.box(s * 3.05, 2.3, 3.87, 0.5, 1.5, 0.04, "KL_Dark", M)
            for k in range(5):
                for j in range(3):
                    p.box(s * 3.05 + (j - 1) * 0.16, 1.68 + k * 0.31, 3.9, 0.1, 0.24, 0.05, "KL_Brick", M)
        p.box(0, 4.78, 3.84, 7.9, 0.2, 0.3, "KL_Stone", M, 0.02)
        for i in range(8):
            p.box(-3.05 + i * 0.87, 5.0, 3.84, 0.7, 0.22, 0.1, "KL_Blue" if i % 2 else "KL_Gold", M, 0.012)
        for a, b in ((-4.55, -2.2), (2.2, 4.55)):  # lan can quanh nền, chừa lối giữa
            lattice(p, a, 4.6, b, 4.6, 0, "KL_Stone", M, h=0.62, t=0.16)
            post(p, a if abs(a) < 3 else b, 0, 4.6, 0.66, 0.3, "KL_Stone", M)
        post(p, 4.6, 0, 4.6, 0.66, 0.32, "KL_Stone", M)
    steps(p, 0, 4.7, 0, 0.5, 3.6, 3, 0.34)
    hip_roof(p, 9.3, 9.3, 5.72, 0.95, 2.6, 0.3, orn=0.8)
    U = 6.35
    p.box(0, U + 0.9, 0, 3.9, 1.8, 3.9, "KL_Stucco", None, 0.02)
    for d in range(4):
        M = rot(90 * d)
        lattice(p, -2.3, 2.3, 2.3, 2.3, U, "KL_Stone", M, h=0.55, t=0.14)
        post(p, 2.3, U, 2.3, 0.6, 0.26, "KL_Stone", M)
        tho(p, 0, U + 1.1, 1.96, 0.34, M)
        for s in (-1, 1):
            p.tube([(s * 1.9, U, 1.9), (s * 1.9, U + 1.8, 1.9)], 0.15, "KL_StoneLight", M, 14)
            p.box(s * 1.05, U + 1.1, 1.97, 0.7, 0.9, 0.05, "KL_Ochre", M, 0.012)
    p.box(0, U + 1.86, 0, 4.4, 0.14, 4.4, "KL_Stone", None, 0.02)
    hip_roof(p, 5.3, 5.3, U + 1.95, 1.25, 2.2, 0.28, orn=0.9)
    p.done(root)

    q = Part("KL_Bia")  # bệ sập, thân bia, diềm rồng mây, trán bia
    q.box(0, 0.62, 0, 2.6, 0.24, 1.5, "KL_StoneDark", None, 0.03)
    q.box(0, 0.86, 0, 2.3, 0.26, 1.25, "KL_Stone", None, 0.03)
    q.box(0, 1.06, 0, 2.5, 0.18, 1.36, "KL_StoneDark", None, 0.03)
    for s in (-1, 1):
        for k in range(3):
            curl(q, (s * (0.25 + 0.34 * k), 0.78, 0.64), s, 0.16)
    q.box(0, 2.85, 0, 1.64, 3.5, 0.4, "KL_Slate", None, 0.02)
    for s in (-1, 1):
        q.box(s * 0.86, 2.8, 0.02, 0.22, 3.4, 0.5, "KL_SlateLight", None, 0.02)
        for k in range(7):
            curl(q, (s * 0.84, 1.3 + k * 0.45, 0.29), s, 0.11)
        q.prism([(s * 0.97, 1.15), (s * 1.16, 1.15), (s * 1.2, 1.5), (s * 1.06, 1.85), (s * 1.1, 2.2), (s * 0.97, 2.5)], -0.12, 0.12, "KL_SlateLight", None)
    crown = [(-1.0, 4.5), (1.0, 4.5), (1.1, 4.75), (0.95, 5.0), (0.6, 5.08), (0.35, 5.3), (0, 5.42), (-0.35, 5.3), (-0.6, 5.08), (-0.95, 5.0), (-1.1, 4.75)]
    q.prism(crown, -0.26, 0.26, "KL_SlateLight", None, 0.02)
    q.ball((0, 4.9, 0.27), (0.17, 0.17, 0.05), "KL_Gold", None, 18, 8)
    for s in (-1, 1):
        bend(q, [(s * 0.3, 4.72, 0.28), (s * 0.45, 4.98, 0.28), (s * 0.62, 4.75, 0.28), (s * 0.82, 4.9, 0.28), (s * 0.9, 4.68, 0.28)], [0.06, 0.06, 0.05, 0.04, 0.015], "KL_Slate", None, 8)
    rename(q, VR_Porcelain="KL_Slate")
    q.done(root)

    r = Part("KL_TruBieu")
    r.box(0, 0.35, 0, 2.5, 0.7, 2.5, "KL_Stone", None, 0.04)
    r.box(0, 1.0, 0, 2.0, 0.7, 2.0, "KL_StoneLight", None, 0.04)
    v = [(a * 0.85, 1.3, b * 0.85) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(a * 0.6, 9.0, b * 0.6) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    r.solid(v, [(0, 1, 2, 3), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], "KL_Stucco")
    for d in range(4):
        r.box(0, 5.0, 0.73, 0.75, 6.2, 0.06, "KL_Brick", rot(90 * d) @ T((0, 0, 0)) @ Matrix.Rotation(-0.032, 4, "X") @ T((0, 0, 0.16)))
    for y, w in ((9.05, 1.5), (9.25, 1.7), (9.9, 1.45)):
        r.box(0, y, 0, w, 0.18, w, "KL_Stone", None, 0.03)
    r.box(0, 9.6, 0, 1.15, 0.6, 1.15, "KL_StoneLight", None, 0.02)
    r.lathe([(0.45, 10.0), (0.62, 10.2), (0.55, 10.5), (0.3, 10.75), (0.34, 10.9), (0.05, 11.3)], "KL_StoneLight", None, 20)
    r.done(root)


def theatre(root) -> None:
    """Minh Khiêm Đường: sân khấu gỗ, vách son có hai cửa màn, ô giữa chạm đôi phượng thếp vàng."""
    p = Part("KL_MinhKhiem")
    p.box(0, 0.3, 0, 12.2, 0.6, 10.2, "KL_Rubble", None, 0.02)
    p.box(0, 0.65, 0, 12.4, 0.1, 10.4, "KL_Stone", None, 0.02)
    p.box(0, 0.69, 2.6, 11.8, 0.03, 4.8, "KL_Pave")
    p.box(0, 0.73, -2.2, 9.6, 0.1, 5.2, "KL_Wood", None, 0.01)
    for i in range(9):
        p.box(-4.24 + i * 1.06, 0.74, 0.42, 0.86, 0.06, 0.05, "KL_Gold", None, 0.01)
    z = -4.5
    p.box(0, 2.8, z - 0.15, 10.2, 4.2, 0.3, "KL_RedDark")
    for s in (-1, 1):
        for x in (1.55, 4.85):
            p.tube([(s * x, 0.78, z + 0.1), (s * x, 4.6, z + 0.1)], 0.15, "KL_Red", None, 18)
            for y in (1.0, 2.2, 3.4):
                p.lathe([(0.16, y), (0.175, y + 0.03), (0.175, y + 0.1), (0.16, y + 0.13)], "KL_Gold", T((s * x, 0, z + 0.1)), 18)
        cx = s * 3.2  # cửa sinh, cửa tử: màn thêu
        p.box(cx, 2.05, z + 0.03, 2.3, 2.6, 0.06, "KL_Dark", None)
        n = 15
        for i in range(n):
            p.tube([(cx - 1.05 + i * 0.15, 0.82, z + 0.12 + 0.03 * (i % 2)), (cx - 1.05 + i * 0.15, 3.2, z + 0.12 + 0.03 * (i % 2))], 0.09, "KL_Green" if s < 0 else "KL_Blue", None, 8)
        for i in range(7):
            p.ball((cx - 0.96 + i * 0.32, 3.15, z + 0.2), (0.17, 0.2, 0.05), "KL_Silk", None, 14, 8)
        p.box(cx, 3.38, z + 0.14, 2.5, 0.2, 0.16, "KL_Gold", None, 0.02)
        p.box(cx, 3.82, z + 0.06, 2.3, 0.5, 0.08, "KL_Red", None, 0.02)
        for k in (-1, 1):
            curl(p, (cx + k * 0.25, 3.68, z + 0.12), k, 0.26)
        for k in range(3):
            p.ball((cx + (k - 1) * 0.7, 1.9, z + 0.24), (0.16, 0.16, 0.03), "KL_Gold", None, 14, 6)
    p.box(0, 2.6, z + 0.05, 2.7, 2.9, 0.08, "KL_Red", None, 0.02)
    for a, b, w, h in ((0, 1.42, 2.8, 0.1), (0, -1.42, 2.8, 0.1), (-1.36, 0, 0.1, 2.9), (1.36, 0, 0.1, 2.9)):
        p.box(a, 2.6 + b, z + 0.1, w, h, 0.1, "KL_Gold", None, 0.015)
    p.ball((0, 3.1, z + 0.12), (0.3, 0.3, 0.05), "KL_Gold", None, 24, 8)
    for k in range(10):
        a = TAU * k / 10
        p.tube([(0.33 * math.cos(a), 3.1 + 0.33 * math.sin(a), z + 0.12), (0.47 * math.cos(a + 0.12), 3.1 + 0.47 * math.sin(a + 0.12), z + 0.12)], [0.04, 0.008], "KL_Gold", None, 6)
    for s in (-1, 1):  # đôi phượng
        bend(p, [(s * 0.5, 2.75, z + 0.13), (s * 0.62, 2.45, z + 0.13), (s * 0.8, 2.15, z + 0.13), (s * 0.66, 1.9, z + 0.13)], [0.05, 0.09, 0.13, 0.06], "KL_Gold", None, 10)
        p.ball((s * 0.47, 2.8, z + 0.13), (0.085, 0.075, 0.05), "KL_Gold", None, 12, 8)
        for k in range(4):
            bend(p, [(s * 0.78, 2.15, z + 0.13), (s * (1.0 + 0.05 * k), 2.1 - 0.22 * k, z + 0.13), (s * (0.95 - 0.14 * k), 1.8 - 0.14 * k, z + 0.13)], [0.05, 0.045, 0.012], "KL_Gold", None, 6, n=4)
            p.tube([(s * 0.75, 2.3, z + 0.13), (s * (1.0 + 0.04 * k), 2.45 + 0.13 * k, z + 0.13)], [0.045, 0.012], "KL_Gold", None, 6)
    beam(p, -5.0, 5.0, 4.45, z + 0.12, h=0.4)
    for s in (-1, 1):
        rail(p, s * 4.75, 0.3, s * 4.75, -4.3, 0.78, h=0.6)
    for x in (-4.6, -1.6, 1.6, 4.6):
        column(p, x, 3.6, 0.7, 4.6, 0.17)
    beam(p, -5.2, 5.2, 4.35, 3.6, h=0.34)
    for s in (-1, 1):
        p.box(s * 5.6, 2.7, 0, 0.35, 4.0, 9.6, "KL_RedDark")
    hip_roof(p, 13.6, 11.6, 4.65, 2.1, 7.0, 0.38)
    rename(p, VR_Porcelain="KL_Gold") if False else None
    p.done(root)


def luong_khiem(root) -> None:
    """Điện Lương Khiêm: nền gạch, vách bức bàn sơn son, hiên cột."""
    p = Part("KL_LuongKhiem")
    p.box(0, 0.2, 0, 10.0, 0.4, 6.0, "KL_Rubble", None, 0.02)
    p.box(0, 0.44, 0, 10.2, 0.08, 6.2, "KL_Stone", None, 0.02)
    p.box(0, 0.485, 0, 9.8, 0.03, 5.8, "KL_Pave")
    p.box(0, 2.2, -2.75, 9.6, 3.4, 0.25, "KL_Stucco")
    leaves(p, -4.6, 4.6, 0.5, 3.2, -2.5, 12)
    beam(p, -4.8, 4.8, 3.42, -2.5, h=0.36)
    for s in (-1, 1):
        p.box(s * 4.75, 2.2, 0, 0.3, 3.4, 5.4, "KL_Stucco")
        p.box(s * 4.58, 1.0, 0, 0.08, 1.0, 5.2, "KL_RedDark")
        for x in (3.3,):
            column(p, s * x, 2.5, 0.5, 3.9, 0.15)
    beam(p, -4.9, 4.9, 3.72, 2.5, h=0.3)
    hip_roof(p, 11.0, 7.0, 3.95, 1.6, 6.4, 0.34)
    p.done(root)


def water_pavilion(root) -> None:
    """Xung Khiêm Tạ: nhà gỗ trên cọc, lan can con tiện, mái ngói nâu, án thư chân quỳ."""
    p = Part("KL_XungKhiem")
    for i in range(20):
        p.box(-2.99 + i * 0.315, -0.05, 0, 0.3, 0.12, 5.4, "KL_WoodLight" if i % 3 else "KL_Wood", None, 0.008)
    for z in (-2.66, 2.66):
        p.box(0, -0.16, z, 6.4, 0.26, 0.16, "KL_WoodDark", None, 0.015)
    for s in (-1, 1):
        p.box(s * 3.14, -0.16, 0, 0.16, 0.26, 5.4, "KL_WoodDark", None, 0.015)
    for x in (-2.6, -1.3, 0, 1.3, 2.6):
        for z in (-2.2, 0, 2.2):
            p.tube([(x, -1.0, z), (x, -0.1, z)], 0.12, "KL_WoodDark", None, 12)
    for x in (-2.6, 2.6):
        for z in (-2.2, 2.2):
            column(p, x, z, 0, 2.85, 0.14, bands=False)
            bracket(p, x - math.copysign(0.13, x), 2.52, z, -math.copysign(1, x), k=0.5)
    for z in (-2.2, 2.2):
        beam(p, -2.7, 2.7, 2.68, z, h=0.28)
    for s in (-1, 1):
        p.box(s * 2.6, 2.68, 0, 0.16, 0.28, 4.5, "KL_Red", None, 0.01)
        rail(p, s * 2.95, -2.5, s * 2.95, 2.5, 0.02, h=0.72)
        rail(p, s * 2.95, 2.5, s * 2.0, 2.5, 0.02, h=0.72)
    rail(p, -2.95, -2.5, 2.95, -2.5, 0.02, h=0.72)
    for s in (-1, 1):  # thang xuống nước
        p.box(0, 0, 0, 0.07, 0.1, 1.5, "KL_WoodDark", T((s * 0.5, -0.45, 3.1)) @ Matrix.Rotation(0.75, 4, "X"))
    for k in range(4):
        p.box(0, -0.12 - k * 0.22, 2.84 + k * 0.23, 1.0, 0.05, 0.2, "KL_WoodLight", None, 0.008)
    hip_roof(p, 7.5, 6.5, 2.9, 1.45, 3.0, 0.3, orn=0.85, gold=False)
    # án thư
    p.box(0, 0.745, 0, 1.62, 0.07, 0.92, "KL_WoodDark", None, 0.015)
    p.box(0, 0.65, 0, 1.46, 0.13, 0.78, "KL_Wood", None, 0.01)
    for s in (-1, 1):
        for q in (-1, 1):
            bend(p, [(s * 0.68, 0.66, q * 0.34), (s * 0.74, 0.5, q * 0.39), (s * 0.66, 0.2, q * 0.34), (s * 0.72, 0.03, q * 0.39)], [0.06, 0.055, 0.04, 0.055], "KL_WoodDark", None, 8)
    rename(p, VR_Roof="KL_RoofBrown", VR_Ridge="KL_Stone")
    p.done(root)

    b = Part("KL_BoHo")  # bờ hồ: kè đá hộc, mặt đá, lan can hoa gạch thấp hai đầu
    b.box(0, 0.24, 0, 34.8, 0.6, 0.8, "KL_Rubble", None, 0.02)
    for i in range(24):
        b.box(-17.4 + (i + 0.5) * 1.45, 0.6, 0, 1.43, 0.12, 1.0, "KL_Stone", None, 0.02)
    b.done(root)


# ================================================================ KINH THÀNH VÀ CÔNG TRƯỜNG
def city_gate(root) -> None:
    """Cửa thành: tường gạch, vòm cuốn đá, lan can hoa, vọng lâu; hai cánh cửa là object riêng, gốc ở bản lề."""
    p = Part("KL_CuaThanh")
    for s in (-1, 1):
        p.box(s * 5.35, 2.6, 0, 6.3, 5.2, 2.4, "KL_Brick")
        p.box(s * 5.35, 0.3, 0.04, 6.34, 0.6, 2.5, "KL_Stone", None, 0.03)
        for x in (2.75, 5.35, 8.0):
            p.box(s * x, 2.7, 1.24, 0.5, 4.7, 0.14, "KL_Brick", None, 0.02)
            p.box(s * x, 4.75, 1.27, 0.66, 0.2, 0.22, "KL_Stone", None, 0.02)
    p.box(0, 4.55, 0, 4.5, 1.3, 2.4, "KL_Brick")
    arch_wall(p, 4.6, 5.2, 2.0, 1.75, 0.72, 1.2, "KL_Brick", None, 24)
    n = 17
    for i in range(n):  # viên cuốn đá
        a = math.pi * (i + 0.5) / n
        p.box(2.17, 0, 1.18, 0.36, 2.17 * math.pi / n * 0.95, 0.16, "KL_Stone" if i % 2 else "KL_StoneLight", T((0, 1.75, 0)) @ Matrix.Rotation(a, 4, "Z"), 0.015)
    for s in (-1, 1):
        for k in range(4):
            p.box(s * 2.17, 0.22 + k * 0.43, 1.18, 0.36, 0.41, 0.16, "KL_StoneLight" if k % 2 else "KL_Stone", None, 0.015)
    p.box(0, 4.42, 1.23, 2.5, 0.62, 0.1, "KL_StoneLight", None, 0.02)
    p.box(0, 4.42, 1.27, 2.26, 0.44, 0.06, "KL_Ochre", None, 0.015)
    p.box(0, 5.02, 0, 17.3, 0.16, 2.7, "KL_Stone", None, 0.02)
    p.box(0, 5.28, 0, 17.0, 0.36, 2.5, "KL_Brick")
    p.box(0, 5.5, 0, 17.3, 0.1, 2.7, "KL_Stone", None, 0.02)
    lattice(p, -8.4, 1.15, 8.4, 1.15, 5.52, "KL_Stone", None, h=0.8, t=0.2)
    for i in range(9):
        post(p, -8.4 + i * 2.1, 5.52, 1.15, 0.86, 0.36, "KL_Stone")
    for x in (-3.4, -1.2, 1.2, 3.4):
        column(p, x, 0.3, 5.5, 8.2, 0.16, bands=False)
    leaves(p, -3.3, 3.3, 5.55, 7.9, -0.3, 8)
    beam(p, -3.7, 3.7, 8.05, 0.3, h=0.3)
    hip_roof(p, 9.0, 4.0, 8.25, 1.3, 5.0, 0.32)
    p.done(root)
    for name, s in (("KL_CanhTrai", 1), ("KL_CanhPhai", -1)):
        d = Part(name)
        prof = [(0, 0.02), (s * 1.98, 0.02)] + [(s * 1.98 * (1 - i / 12), 1.72 + math.sqrt(max(0, 4 - (2 - 1.98 * (1 - i / 12)) ** 2)) * 0.985) for i in range(13)]
        d.prism(prof if s > 0 else prof[::-1], -0.11, 0.09, "KL_Wood", None)
        for i in range(1, 6):
            x = 1.98 * i / 6
            d.box(s * x, 0.9, 0.095, 0.025, 1.7, 0.02, "KL_WoodDark", None)
        for y in (0.4, 1.2, 2.0):
            d.box(s * 0.99, y, 0.11, 1.9, 0.15, 0.05, "KL_Iron", None, 0.012)
            for k in range(6):
                d.ball((s * (0.17 + k * 0.33), y, 0.14), (0.055, 0.055, 0.045), "KL_Gold", None, 10, 6)
        d.lathe([(0.1, 0), (0.15, 0.03), (0.15, 0.06), (0.1, 0.06)], "KL_Gold", T((s * 1.72, 1.6, 0.11)) @ FACE, 18)
        d.done(root)


def site(root) -> None:
    """Công trường Vạn Niên Cơ: tường đá tảng xây dở, giàn tre buộc lạt, thang, sọt vôi, bể vữa, đá chờ xây."""
    p = Part("KL_CongTruong")
    r = random.Random(1866)
    for c in range(8):
        n = 13
        for i in range(-1, n):
            x = -8 + (i + (0.5 if c % 2 else 0)) * 16 / n + 0.62
            top = 7.6 - 2.3 * max(0, math.sin(x * 0.55 + 1.1)) * 0.9 - 0.9 * (x > 4)
            top = 9 if abs(x) < 3.2 else top
            if c > top or abs(x) > 8:
                continue
            p.box(x, 0.2 + c * 0.4, -5.4 + r.uniform(-0.03, 0.03), 16 / n - 0.05, 0.37, 1.1, r.choice(("KL_Stone", "KL_StoneDark", "KL_StoneLight", "KL_Stone")), None, 0.03)
    for x in (-7, -3.5, 0, 3.5, 7):
        for z in (-4.55, -3.9) if abs(x) > 2 else (-4.55,):
            p.tube([(x, 0, z), (x + 0.03, 2.3, z), (x, 4.7, z)], [0.075, 0.065, 0.055], "KL_Bamboo", None, 10)
            for y in (0.7, 1.45, 2.9, 3.6):
                p.lathe([(0.072, y), (0.088, y + 0.02), (0.072, y + 0.04)], "KL_Bamboo", T((x + 0.02, 0, z)), 10)
            for y in (2.2, 4.0):
                p.lathe([(0.1, y - 0.07), (0.115, y), (0.1, y + 0.07)], "KL_Rope", T((x + 0.02, 0, z + 0.03)), 10)
    for y in (2.2, 4.0):
        p.tube([(-7.6, y, -4.45), (7.6, y + 0.03, -4.45)], 0.06, "KL_Bamboo", None, 10)
    for s in (-1, 1):
        for k in range(3):
            p.box(s * 5.2, 2.3, -4.38 + k * 0.24, 4.0, 0.05, 0.22, "KL_WoodLight" if k % 2 else "KL_Wood", None, 0.008)
        p.tube([(s * 3.5, 0.2, -4.5), (s * 7.0, 2.2, -4.5)], 0.05, "KL_Bamboo", None, 8)
    for s in (-1, 1):  # thang tre
        p.tube([(5.2 + s * 0.24, 0, -3.2), (5.2 + s * 0.2, 2.9, -4.0)], 0.045, "KL_Bamboo", None, 8)
    for k in range(7):
        p.tube([(4.95, 0.35 + k * 0.38, -3.3 - k * 0.105), (5.45, 0.35 + k * 0.38, -3.3 - k * 0.105)], 0.03, "KL_Bamboo", None, 8)
    for x, z, k in ((-3.7, 3.2, 1.0), (-3.2, 4.1, 0.85), (4.0, 3.2, 1.0)):  # sọt vôi
        M = at(x, 0, z, 0, k)
        p.lathe([(0.3, 0), (0.42, 0.42), (0.45, 0.46), (0.4, 0.46)], "KL_Rope", M, 18)
        for y in (0.1, 0.22, 0.34):
            p.lathe([(0.3 + y * 0.29, y), (0.335 + y * 0.29, y + 0.02), (0.3 + y * 0.29, y + 0.04)], "KL_Bamboo", M, 18)
        p.lathe([(0.4, 0.42), (0.28, 0.58), (0.05, 0.66)], "KL_Lime", M, 16)
    p.box(-6.4, 0.25, 1.2, 2.0, 0.5, 1.3, "KL_Wood", None, 0.02)  # bể vữa
    p.box(-6.4, 0.46, 1.2, 1.8, 0.1, 1.1, "KL_Lime")
    for x, y, z, w in ((4.4, 0.35, 2.2, 1.2), (5.75, 0.32, 1.8, 1.05), (4.95, 0.98, 2.05, 1.0), (6.6, 0.3, 3.0, 0.9)):
        p.box(x, y, z, w, 0.62, 0.9, r.choice(("KL_Stone", "KL_StoneLight")), None, 0.04)
    p.done(root)

    # điện dựng dần năm 1864: bốn phần xếp chồng
    a = Part("KL_Dung0")
    a.box(0, 0.26, 0, 7.6, 0.52, 5.0, "KL_Rubble", None, 0.02)
    a.box(0, 0.56, 0, 7.8, 0.1, 5.2, "KL_Stone", None, 0.02)
    steps(a, 0, 2.6, 0, 0.6, 2.6, 3, 0.35)
    a.done(root)
    b = Part("KL_Dung1")
    for x in (-3.0, -1.1, 1.1, 3.0):
        for z in (-1.7, 1.7):
            column(b, x, z, 0.6, 3.4, 0.17)
        for s in (-1, 1):
            bracket(b, x + s * 0.15, 3.0, 1.72, s, k=0.45)
    leaves(b, -3.1, 3.1, 0.62, 3.1, -1.75, 9)
    for z in (-1.7, 1.7):
        beam(b, -3.3, 3.3, 3.24, z, h=0.3)
    b.done(root)
    c = Part("KL_Dung2")
    hip_roof(c, 8.5, 5.9, 3.42, 1.25, 5.0, 0.34)
    c.done(root)
    d = Part("KL_Dung3")
    d.box(0, 4.95, 0, 4.3, 0.75, 1.9, "KL_Ochre", None, 0.02)
    for i in range(6):
        d.box(-1.75 + i * 0.7, 4.98, 0.97, 0.54, 0.44, 0.05, "KL_Blue" if i % 2 else "KL_Gold", None, 0.01)
    hip_roof(d, 5.7, 3.5, 5.35, 1.15, 3.2, 0.32)
    d.done(root)


# ================================================================ ĐỒ NGỰ VÀ KIỆU
def furniture(root) -> None:
    p = Part("KL_Ngai")  # ngai 1883: bệ hai cấp, chân quỳ, tay rồng, lưng chạm mặt trời
    p.box(0, 0.08, 0, 2.1, 0.16, 1.5, "KL_RedDark", None, 0.025)
    p.box(0, 0.22, 0, 1.8, 0.14, 1.25, "KL_Gold", None, 0.025)
    for i in range(6):
        p.box(-0.7 + i * 0.28, 0.22, 0.635, 0.2, 0.08, 0.03, "KL_Red", None, 0.006)
    for s in (-1, 1):
        for q in (-1, 1):
            bend(p, [(s * 0.4, 0.86, q * 0.3), (s * 0.47, 0.72, q * 0.36), (s * 0.38, 0.45, q * 0.29), (s * 0.45, 0.31, q * 0.35)], [0.08, 0.085, 0.055, 0.08], "KL_Gold", None, 10)
        bend(p, [(s * 0.47, 1.02, -0.3), (s * 0.5, 1.32, -0.28), (s * 0.5, 1.36, 0.12), (s * 0.53, 1.3, 0.36), (s * 0.56, 1.42, 0.46), (s * 0.55, 1.48, 0.38)], [0.04, 0.05, 0.05, 0.06, 0.07, 0.03], "KL_Gold", None, 10)
        p.tube([(s * 0.49, 1.0, 0.26), (s * 0.5, 1.3, 0.24)], 0.035, "KL_Gold", None, 8)
        p.box(s * 0.49, 1.17, -0.02, 0.05, 0.24, 0.5, "KL_Red", None, 0.01)
    p.box(0, 0.78, 0.3, 0.84, 0.14, 0.05, "KL_Gold", None, 0.01)
    p.box(0, 0.92, 0, 1.06, 0.1, 0.82, "KL_Gold", None, 0.025)
    p.box(0, 1.0, 0.02, 0.9, 0.09, 0.7, "KL_Red", None, 0.03)
    top = [(0.5, 1.0), (0.535, 1.25), (0.54, 1.5), (0.46, 1.69), (0.3, 1.76), (0.17, 1.9), (0, 1.99)]
    half = [(x, y) for x, y, _ in muot([(x, y, 0) for x, y in top], 4)]
    back = half + [(-x, y) for x, y in reversed(half[:-1])]
    p.prism(back, -0.42, -0.34, "KL_Gold", None, 0.015)
    p.prism([(x * 0.8, 1.06 + (y - 1.0) * 0.74) for x, y in back], -0.36, -0.315, "KL_Red", None, 0.008)
    p.ball((0, 1.5, -0.31), (0.13, 0.13, 0.03), "KL_Gold", None, 20, 8)
    for s in (-1, 1):
        for k in (-1, 1):  # mây cuộn bốn góc quanh mặt trời
            bend(p, [(s * a, 1.5 + k * b, -0.305) for a, b in ((0.14, 0.06), (0.2, 0.15), (0.28, 0.17), (0.325, 0.12), (0.29, 0.07), (0.245, 0.085), (0.25, 0.115))], [0.012, 0.02, 0.024, 0.022, 0.018, 0.015, 0.01], "KL_Gold", None, 8)
        curl(p, (s * 0.3, 1.72, -0.38), s, 0.2)
    rename(p, VR_Porcelain="KL_Gold")
    p.done(root)

    q = Part("KL_Ghe")  # ghế bành: mặt 0,48 m, lưng chạm cao 1,29 m
    for s in (-1, 1):
        for k in (-1, 1):
            bend(q, [(s * 0.3, 0.42, k * 0.26), (s * 0.35, 0.34, k * 0.3), (s * 0.29, 0.16, k * 0.25), (s * 0.34, 0.03, k * 0.3)], [0.06, 0.055, 0.04, 0.055], "KL_Gold", None, 10)
        q.tube([(s * 0.33, 0.46, -0.3), (s * 0.34, 1.2, -0.32)], 0.04, "KL_Gold", None, 10)
        q.ball((s * 0.34, 1.25, -0.32), (0.055, 0.06, 0.055), "KL_Gold", None, 12, 8)
        q.box(s * 0.3, 0.07, 0, 0.05, 0.05, 0.52, "KL_Gold", None, 0.01)
    q.box(0, 0.4, 0, 0.72, 0.1, 0.66, "KL_Gold", None, 0.02)
    q.box(0, 0.455, 0.02, 0.62, 0.06, 0.56, "KL_Red", None, 0.02)
    b2 = [(-0.33, 0.56), (0.33, 0.56)] + [(x, y) for x, y, _ in muot([(0.33, 1.13, 0), (0.22, 1.19, 0), (0.11, 1.265, 0), (0, 1.29, 0), (-0.11, 1.265, 0), (-0.22, 1.19, 0), (-0.33, 1.13, 0)], 4)]
    q.prism(b2, -0.35, -0.29, "KL_Gold", None, 0.012)
    for z in (-0.355, -0.285):
        q.prism([(x * 0.78, 0.62 + (y - 0.56) * 0.76) for x, y in b2], z - 0.008, z + 0.008, "KL_RedDark", None)
        q.ball((0, 0.92, z), (0.1, 0.1, 0.022), "KL_Gold", None, 16, 8)
        for s in (-1, 1):
            for k in (-1, 1):
                scroll = [(0.07, 0.05), (0.13, 0.12), (0.19, 0.145), (0.225, 0.11), (0.205, 0.07), (0.17, 0.075), (0.165, 0.1)]
                bend(q, [(s * a, 0.92 + k * b, z) for a, b in scroll], [0.008, 0.013, 0.016, 0.015, 0.013, 0.011, 0.007], "KL_Gold", None, 8)
    q.done(root)


def stool(root) -> None:
    """Sập thấp của vua khi xem tuồng: mặt 0,42 m, tay vịn đầu cuốn, không lưng."""
    q = Part("KL_Sap")
    q.box(0, 0.38, 0, 1.06, 0.08, 0.84, "KL_Gold", None, 0.02)
    q.box(0, 0.3, 0, 0.94, 0.1, 0.72, "KL_Red", None, 0.01)
    q.box(0, 0.435, 0, 0.94, 0.07, 0.72, "KL_Silk", None, 0.03)
    for z in (-0.365, 0.365):
        for i in range(5):
            q.ball((-0.36 + i * 0.18, 0.3, z), (0.05, 0.03, 0.015), "KL_Gold", None, 10, 6)
    for s in (-1, 1):
        for k in (-1, 1):
            bend(q, [(s * 0.44, 0.32, k * 0.33), (s * 0.5, 0.24, k * 0.37), (s * 0.42, 0.12, k * 0.31), (s * 0.48, 0.03, k * 0.36)], [0.07, 0.065, 0.045, 0.065], "KL_Gold", None, 10)
            q.tube([(s * 0.49, 0.42, k * 0.3), (s * 0.49, 0.62, k * 0.3)], 0.03, "KL_Gold", None, 10)
        bend(q, [(s * 0.49, 0.6, -0.4), (s * 0.49, 0.66, -0.3), (s * 0.49, 0.64, 0.25), (s * 0.49, 0.69, 0.38), (s * 0.49, 0.68, 0.47), (s * 0.49, 0.61, 0.5), (s * 0.49, 0.59, 0.45)], [0.03, 0.045, 0.045, 0.045, 0.045, 0.035, 0.02], "KL_Gold", None, 10)
        q.box(s * 0.49, 0.54, 0, 0.03, 0.12, 0.5, "KL_Red", None, 0.008)
    q.done(root)


def bier(root) -> None:
    """Kiệu rước linh cữu vua: đòn rồng, sập chân quỳ, linh cữu son thếp, sáu cột, diềm tua, mái cong; và cỗ quan tài thường."""
    for name, royal in (("KL_Kieu", True), ("KL_QuanTai", False)):
        p = Part(name)
        bar, body, lid, trim = ("KL_Red", "KL_RedDark", "KL_Red", "KL_Gold") if royal else ("KL_Wood", "KL_Black", "KL_Black", "KL_WoodLight")
        for s in (-1, 1):
            p.tube([(s * 0.56, 1.36, -1.95), (s * 0.56, 1.36, 1.95)], 0.052, bar, None, 14)
            for z in (-1.1, -0.35, 0.35, 1.1):
                p.lathe([(0.055, -0.06), (0.068, -0.04), (0.068, 0.04), (0.055, 0.06)], trim if royal else "KL_Rope", T((s * 0.56, 1.36, z)) @ FACE, 14)
            for e in (-1, 1):
                if royal:  # đầu rồng ở mút đòn
                    Q = T((s * 0.56, 1.38, e * 2.02)) @ rot(0 if e > 0 else 180)
                    p.ball((0, 0, 0.04), (0.085, 0.085, 0.13), "KL_Gold", Q, 14, 10)
                    p.ball((0, -0.02, 0.18), (0.06, 0.05, 0.09), "KL_Gold", Q, 12, 8)
                    for k in (-1, 1):
                        bend(p, [(k * 0.05, 0.06, 0.0), (k * 0.09, 0.17, -0.07), (k * 0.07, 0.22, -0.16)], [0.025, 0.02, 0.006], "KL_Gold", Q, 6, n=4)
                        p.ball((k * 0.05, 0.05, 0.12), (0.022, 0.022, 0.022), "KL_Black", Q, 8, 6)
                    for k in range(3):
                        p.tube([(0, 0.07, -0.05 - 0.07 * k), (0, 0.18 - 0.02 * k, -0.12 - 0.07 * k)], [0.03, 0.005], "KL_Gold", Q, 6)
        for z in (-0.7, 0.7):
            p.tube([(-0.68, 1.3, z), (0.68, 1.3, z)], 0.045, bar, None, 12)
        if royal:
            p.box(0, 1.1, 0, 1.0, 0.1, 2.36, "KL_Gold", None, 0.02)
            p.box(0, 1.0, 0, 0.9, 0.12, 2.24, "KL_Red", None, 0.02)
            for s in (-1, 1):
                for i in range(7):
                    p.ball((s * 0.455, 1.0, -0.96 + i * 0.32), (0.02, 0.05, 0.1), "KL_Gold", None, 10, 6)
                for e in (-1, 1):
                    bend(p, [(s * 0.42, 0.98, e * 1.05), (s * 0.48, 0.88, e * 1.12), (s * 0.42, 0.78, e * 1.06)], [0.06, 0.05, 0.05], "KL_Gold", None, 8)
        # thân quan tài: đầu to đuôi nhỏ, nắp vồng, gờ chỉ
        y0 = 1.15 if royal else 1.1
        sec = [(-0.36, 0), (0.36, 0), (0.42, 0.34), (-0.42, 0.34)]
        p.prism([(x, y0 + y) for x, y in sec], -1.05, 1.05, body, None, 0.015)
        top = [(0.45, 0.34), (0.45, 0.42)] + [(0.44 * math.cos(math.pi * i / 12), 0.42 + 0.2 * math.sin(math.pi * i / 12)) for i in range(13)] + [(-0.45, 0.42), (-0.45, 0.34)]
        p.prism([(x, y0 + y) for x, y in top], -1.12, 1.12, lid, None, 0.008)
        for z in (-1.12, -0.38, 0.38, 1.12):
            p.tube([(0.455, y0 + 0.36, z)] + [(0.45 * math.cos(math.pi * i / 12), y0 + 0.43 + 0.205 * math.sin(math.pi * i / 12), z) for i in range(13)] + [(-0.455, y0 + 0.36, z)], 0.022, trim, None, 8)
        for s in (-1, 1):
            p.box(s * 0.435, y0 + 0.35, 0, 0.05, 0.04, 2.24, trim, None, 0.01)
            p.box(s * 0.375, y0 + 0.03, 0, 0.04, 0.05, 2.12, trim, None, 0.01)
            if royal:
                for i in range(3):
                    z = -0.7 + i * 0.7
                    p.ball((s * 0.405, y0 + 0.19, z), (0.025, 0.09, 0.09), "KL_Gold", None, 14, 8)
                    for k in (-1, 1):
                        bend(p, [(s * 0.4, y0 + 0.15, z + k * 0.1), (s * 0.41, y0 + 0.25, z + k * 0.18), (s * 0.4, y0 + 0.14, z + k * 0.26)], [0.016, 0.02, 0.008], "KL_Gold", None, 6, n=4)
            tho(p, 0, y0 + 0.2, 1.05, 0.13, rot(0 if s > 0 else 180), trim, body)
        if royal:
            for z in (-1.08, 0, 1.08):
                for s in (-1, 1):
                    p.tube([(s * 0.5, 1.15, z), (s * 0.5, 2.42, z)], 0.032, "KL_Red", None, 12)
                    for y in (1.2, 1.85, 2.3):
                        p.lathe([(0.034, y), (0.046, y + 0.02), (0.046, y + 0.05), (0.034, y + 0.07)], "KL_Gold", T((s * 0.5, 0, z)), 12)
            for s in (-1, 1):  # diềm gấm hình lá sòi, tua chỉ
                for i in range(9):
                    z = -1.12 + (i + 0.5) * 2.24 / 9
                    p.ball((s * 0.56, 2.3, z), (0.018, 0.17, 0.125), "KL_Silk" if i % 2 else "KL_Green", None, 12, 8)
                    p.tube([(s * 0.57, 2.16, z), (s * 0.57, 2.03, z)], [0.022, 0.03], "KL_Red", None, 8)
                for i in range(4):
                    x = -0.5 + (i + 0.5) * 0.25
                    p.ball((x, 2.3, s * 1.16), (0.125, 0.17, 0.018), "KL_Silk" if i % 2 else "KL_Green", None, 12, 8)
                    p.tube([(x, 2.16, s * 1.17), (x, 2.03, s * 1.17)], [0.022, 0.03], "KL_Red", None, 8)
                for z in (-1.08, 1.08):  # rèm vén ở góc
                    bend(p, [(s * 0.5, 2.35, z * 0.9), (s * 0.5, 2.0, z * 0.84), (s * 0.5, 1.75, z * 0.95), (s * 0.5, 1.45, z * 0.9)], [0.13, 0.09, 0.035, 0.07], "KL_Silk", None, 10)
            p.box(0, 2.44, 0, 1.16, 0.09, 2.4, "KL_Gold", None, 0.015)
            hip_roof(p, 2.8, 1.6, 2.5, 0.36, 1.5, 0.15, rot(90), orn=0.36, tile="KL_RoofGlaze")
            p.lathe([(0.1, 2.88), (0.14, 2.94), (0.06, 3.0), (0.12, 3.1), (0.07, 3.2), (0.01, 3.3)], "KL_Gold", None, 16)
            rename(p, VR_Porcelain="KL_Gold", VR_Ridge="KL_Red", VR_RidgeGold="KL_Gold", VR_Eave="KL_Red", VR_Soffit="KL_RedDark")
        p.done(root)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    reset()
    top = empty("KhiemLang")
    for make in (tomb, buu_thanh, gate, hoa_khiem, stele_house, theatre, luong_khiem, water_pavilion, city_gate, site, furniture, stool, bier):
        make(top)
    save("khiem_lang")
    for o in bpy.data.objects:
        if o.type == "MESH":
            print(f"  {o.name}: {len(o.data.polygons)} mặt; {', '.join(sorted({m.name for m in o.data.materials}))}")

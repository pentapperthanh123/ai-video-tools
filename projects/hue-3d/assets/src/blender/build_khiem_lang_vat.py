"""EP16: đồ vật cận cảnh của tập Khiêm Lăng (xem mục "Đồ vật" trong docs/ep16_khiem_lang_reference_spec.md).

  blender --background --python build_khiem_lang_vat.py

Ra `khiem_lang_vat.glb`. Mét, y lên, mặt tiền +z, mỗi phần một gốc. Vật liệu KL_* dùng chung bảng màu src/three/sets/khiemLangModels.ts.
"""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mathutils import Matrix

from khoi_chung import *  # noqa: F403

T = Matrix.Translation
PI = math.pi


def scroll(p, c, s, k, mat="KL_Gold", M=None, r=0.1, z=0.0):
    """Mây cuộn một đầu, mở về phía s."""
    pts = ((0, 0), (0.35, 0.22), (0.75, 0.28), (1.0, 0.08), (0.9, -0.18), (0.66, -0.16), (0.68, 0.02))
    bend(p, [(c[0] + s * a * k, c[1] + b * k, c[2] + z) for a, b in pts], [r * k * q for q in (0.5, 0.8, 1, 1, 0.85, 0.7, 0.4)], mat, M, 8, 4)


def dragon(p, c, s, k, mat="KL_Gold", M=None):
    """Rồng uốn khúc nhỏ, đầu quay về phía -s (chầu vào giữa)."""
    pts = [(-1.0, 0.45), (-0.75, 0.62), (-0.45, 0.4), (-0.3, 0.05), (0.0, -0.1), (0.3, 0.12), (0.5, 0.38), (0.8, 0.3), (1.0, -0.05), (1.25, -0.15), (1.5, 0.1)]
    P = [(c[0] + s * a * k, c[1] + b * k, c[2]) for a, b in pts]
    bend(p, P, [0.14 * k, 0.15 * k, 0.13 * k, 0.14 * k, 0.15 * k, 0.15 * k, 0.13 * k, 0.11 * k, 0.09 * k, 0.06 * k, 0.02 * k], mat, M, 8, 4)
    p.ball((c[0] - s * 1.08 * k, c[1] + 0.42 * k, c[2]), (0.24 * k, 0.17 * k, 0.15 * k), mat, M, 12, 8)
    for a in (0.2, 0.34):
        bend(p, [(c[0] - s * 0.98 * k, c[1] + 0.55 * k, c[2]), (c[0] - s * (0.8 - a) * k, c[1] + 0.8 * k, c[2]), (c[0] - s * (0.45 - a) * k, c[1] + 0.86 * k, c[2])], [0.06 * k, 0.05 * k, 0.012 * k], mat, M, 6, 3)
    for a, b in ((-0.3, 0.05), (0.5, 0.36)):
        bend(p, [(c[0] + s * a * k, c[1] + b * k, c[2]), (c[0] + s * (a - 0.15) * k, c[1] + (b - 0.3) * k, c[2]), (c[0] + s * (a - 0.34) * k, c[1] + (b - 0.34) * k, c[2])], [0.08 * k, 0.06 * k, 0.03 * k], mat, M, 6, 3)


def mu_vua(root) -> None:
    """Mũ vua: gốc ở tâm đầu người (bán kính 0,2). Vòm đen phía trước, tấm sau cao bo tròn viền ngọc."""
    p = Part("KV_MuVua")
    Q = Matrix.Rotation(-0.34, 4, "X")
    p.lathe([(0.212, 0.0), (0.222, 0.02), (0.222, 0.1), (0.212, 0.17), (0.18, 0.235), (0.12, 0.275), (0.01, 0.29)], "KL_Black", Q, 32)
    for y, r in ((0.01, 0.222), (0.05, 0.226)):
        p.lathe([(r - 0.01, y - 0.012), (r + 0.012, y - 0.008), (r + 0.012, y + 0.008), (r - 0.01, y + 0.012)], "KL_Gold", Q, 32)
    for i in range(18):
        a = TAU * i / 18
        p.ball((0.236 * math.sin(a), 0.03, 0.236 * math.cos(a)), (0.014, 0.014, 0.014), "KL_BlueWhite" if i % 3 else "KL_Green", Q, 8, 6)
    # tấm sau (cao hơn vòm), hơi ngả ra sau
    B = T((0, 0.06, -0.135)) @ Matrix.Rotation(-0.26, 4, "X")
    half = [(0.2, 0.0), (0.222, 0.16), (0.212, 0.3), (0.16, 0.4), (0.08, 0.438), (0, 0.445)]
    h2 = [(x, y) for x, y, _ in muot([(x, y, 0) for x, y in half], 4)]
    outl = h2 + [(-x, y) for x, y in reversed(h2[:-1])]
    p.prism(outl, -0.05, 0.02, "KL_Black", B, 0.012)
    for z in (-0.052, 0.022):
        bend(p, [(x, y, z) for x, y in outl], 0.011, "KL_Gold", B, 8, 1)
    for i in range(1, len(outl) - 1, 3):
        x, y = outl[i]
        p.ball((x * 1.05, y + 0.012, -0.015), (0.016, 0.016, 0.016), "KL_BlueWhite", B, 8, 6)
    # hai lá vàng trên đỉnh của hiện vật bị lược: ở cỡ hình này chúng trông như tai thỏ
    # mặt sau: rồng chầu viên ngọc (máy quay hay nhìn từ sau)
    for s in (-1, 1):
        dragon(p, (s * 0.1, 0.17, -0.062), s, 0.062, "KL_Gold", B)
        dragon(p, (s * 0.11, 0.34, 0.034), s, 0.05, "KL_Gold", B)
        dragon(p, (s * 0.1, 0.1, 0.222), s, 0.05, "KL_Gold", Q)
        # cánh lửa hai bên thái dương
        for a, h in ((0.0, 0.1), (0.35, 0.13), (0.75, 0.1)):
            bend(p, [(s * 0.222, 0.03, -0.05), (s * (0.25 + 0.04 * a), 0.06 + 0.4 * h, -0.07), (s * (0.27 + 0.07 * a), 0.03 + h, -0.09)], [0.02, 0.018, 0.004], "KL_Gold", Q, 7, 4)
    p.ball((0, 0.27, -0.062), (0.035, 0.035, 0.018), "KL_Red", B, 14, 8)
    p.ball((0, 0.33, 0.034), (0.036, 0.036, 0.022), "KL_Red", B, 14, 8)
    p.ball((0, 0.13, 0.226), (0.03, 0.03, 0.018), "KL_Red", Q, 12, 8)
    p.done(root)


def khan_tang(root) -> None:
    """Khăn tang trắng quấn quanh đầu, hai dải buông sau lưng. Gốc ở tâm đầu."""
    p = Part("KV_KhanTang")
    for r0, y, t in ((0.198, 0.085, 0.034), (0.204, 0.13, 0.03)):
        ring = [(r0 * math.sin(TAU * i / 24), y + 0.07 * math.cos(TAU * i / 24), r0 * math.cos(TAU * i / 24)) for i in range(25)]
        p.tube(ring, t, "KL_White", None, 10)
    p.ball((0, 0.05, -0.23), (0.04, 0.035, 0.03), "KL_White", None, 12, 8)
    for s in (-1, 1):
        pts = muot([(s * 0.02, 0.05, -0.235), (s * 0.05, -0.1, -0.27), (s * 0.055, -0.3, -0.25), (s * 0.075, -0.52, -0.27)], 4)
        for a, b in zip(pts, pts[1:]):
            p.solid([(a[0] - 0.032, a[1], a[2]), (a[0] + 0.032, a[1], a[2]), (b[0] + 0.034, b[1], b[2]), (b[0] - 0.034, b[1], b[2]), (a[0] - 0.032, a[1], a[2] - 0.012), (a[0] + 0.032, a[1], a[2] - 0.012), (b[0] + 0.034, b[1], b[2] - 0.012), (b[0] - 0.034, b[1], b[2] - 0.012)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], "KL_White")
    p.done(root)


def long_sang(root) -> None:
    """Long sàng: sập chân quỳ son thếp, đầu giường chạm mặt trời, bốn cột rồng, diềm và màn vén. Trục dài theo x, đầu nằm ở -x."""
    p = Part("KV_LongSang")
    L, W = 1.28, 0.66
    for s in (-1, 1):
        for q in (-1, 1):
            bend(p, [(s * (L - 0.12), 0.42, q * (W - 0.1)), (s * (L - 0.03), 0.32, q * (W - 0.03)), (s * (L - 0.14), 0.16, q * (W - 0.12)), (s * (L - 0.05), 0.04, q * (W - 0.04))], [0.09, 0.095, 0.06, 0.09], "KL_Gold", None, 12)
            p.tube([(s * (L - 0.07), 0.5, q * (W - 0.07)), (s * (L - 0.07), 2.5, q * (W - 0.07))], 0.045, "KL_Red", None, 14)
            for y in (0.56, 1.3, 2.3):
                p.lathe([(0.046, y), (0.068, y + 0.025), (0.068, y + 0.065), (0.046, y + 0.09)], "KL_Gold", T((s * (L - 0.07), 0, q * (W - 0.07))), 14)
            bend(p, [(s * (L - 0.07) + 0.05 * math.sin(a * 1.1), 0.7 + a * 0.085, q * (W - 0.07) + 0.05 * math.cos(a * 1.1)) for a in range(18)], 0.018, "KL_Gold", None, 6, 3)
    p.box(0, 0.42, 0, 2 * L, 0.16, 2 * W, "KL_Red", None, 0.03)
    for y in (0.345, 0.505):
        p.box(0, y, 0, 2 * L + 0.05, 0.035, 2 * W + 0.05, "KL_Gold", None, 0.01)
    for s in (-1, 1):
        for i in range(4):
            scroll(p, (-0.95 + i * 0.5, 0.42, s * (W + 0.005)), 1, 0.2, "KL_Gold", None, 0.09)
        bend(p, [(-0.95, 0.33, s * W), (-0.6, 0.22, s * W), (-0.2, 0.27, s * W), (0, 0.2, s * W), (0.2, 0.27, s * W), (0.6, 0.22, s * W), (0.95, 0.33, s * W)], [0.05, 0.045, 0.035, 0.06, 0.035, 0.045, 0.05], "KL_Gold", None, 10)
    p.box(0, 0.575, 0, 2 * L - 0.16, 0.13, 2 * W - 0.16, "KL_Silk", None, 0.05)
    # gối tựa và đầu giường
    p.ball((-0.86, 0.7, 0), (0.17, 0.1, 0.34), "KL_RedDark", None, 20, 12)
    for s in (-1, 1):
        p.lathe([(0.005, 0), (0.07, 0.01), (0.085, 0.03), (0.07, 0.045)], "KL_Gold", T((-0.86, 0.7, s * 0.31)) @ (FACE if s > 0 else Matrix.Rotation(-PI / 2, 4, "X")), 16)
    hb = [(y, x) for x, y in ((0.0, -0.55), (0.5, -0.56), (0.7, -0.44), (0.78, -0.2), (0.92, 0.0), (0.78, 0.2), (0.7, 0.44), (0.5, 0.56), (0.0, 0.55))]
    side = T((-L + 0.02, 0.5, 0)) @ rot(90)
    p.prism(hb, -0.04, 0.03, "KL_Gold", side, 0.015)
    p.prism([(x * 0.84, 0.08 + y * 0.78) for x, y in hb], 0.03, 0.05, "KL_Red", side, 0.006)
    p.ball((0, 0.46, 0.055), (0.11, 0.11, 0.025), "KL_Gold", side, 18, 8)
    for s in (-1, 1):
        scroll(p, (s * 0.14, 0.42, 0.06), s, 0.22, "KL_Gold", side)
    # diềm trên, nóc
    p.box(0, 2.52, 0, 2 * L + 0.1, 0.1, 2 * W + 0.1, "KL_Gold", None, 0.02)
    p.box(0, 2.6, 0, 2 * L - 0.04, 0.07, 2 * W - 0.04, "KL_Red", None, 0.02)
    for s in (-1, 1):
        p.box(0, 2.38, s * (W - 0.02), 2 * L - 0.1, 0.2, 0.035, "KL_Red", None, 0.008)
        for i in range(5):
            scroll(p, (-1.0 + i * 0.42, 2.38, s * (W + 0.008)), 1, 0.2, "KL_Gold", None, 0.08)
    for i in range(12):  # diềm lụa trắng
        p.ball((-L + 0.16 + i * 2.25 / 11, 2.25, W - 0.05), (0.105, 0.13, 0.02), "KL_White", None, 12, 8)
    for s in (-1, 1):  # màn trắng vén hai đầu
        for k in range(4):
            x = s * (L - 0.14 - 0.06 * k)
            bend(p, [(x - s * 0.12 * k, 2.28, W - 0.07 - 0.02 * (k % 2)), (x - s * 0.06 * k, 1.75, W - 0.05), (x + s * 0.03 * k, 1.35, W - 0.03), (x, 0.95, W - 0.05), (x - s * 0.02 * k, 0.56, W - 0.04)], [0.06, 0.05, 0.028, 0.05, 0.06], "KL_White", None, 8)
        p.lathe([(0.07, -0.03), (0.1, 0), (0.07, 0.03)], "KL_Gold", T((s * (L - 0.16), 1.35, W - 0.03)), 14)
    p.done(root)

    # chăn gấm phủ từ thắt lưng xuống chân: nửa trụ vồng theo người, mép rủ xuống nệm
    q = Part("KV_Chan")
    nx, nz = 22, 24
    def H(u, v):
        x, z = -0.16 + 1.2 * u, (v - 0.5) * 1.0
        body = 0.34 * math.exp(-((z / 0.235) ** 4)) * (1 - 0.18 * u + 0.16 * math.exp(-(((u - 0.93) / 0.07) ** 2)))
        fold = 0.012 * math.sin(z * 34 + 2 * u) * (0.3 + abs(z) * 2)
        return (x, 0.645 + body + fold, z)
    top = [H(i / nx, j / nz) for i in range(nx + 1) for j in range(nz + 1)]
    w = nz + 1
    v = top + [(x, y - 0.03, z) for x, y, z in top]
    n = len(top)
    f = [(i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j) for i in range(nx) for j in range(nz)]
    f += [(n + a, n + d, n + c, n + b) for a, b, c, d in f]
    rim = [(i, i + 1) for i in range(nz)] + [(nx * w + j + 1, nx * w + j) for j in range(nz)] + [((i + 1) * w, i * w) for i in range(nx)] + [(i * w + nz, (i + 1) * w + nz) for i in range(nx)]
    f += [(a, n + a, n + b, b) for a, b in rim]
    q.solid(v, f, "KL_Silk", smooth=True)
    for u, t, m in ((0.0, 0.032, "KL_Red"), (0.1, 0.012, "KL_Gold")):
        q.tube([(a, b + 0.008, c) for a, b, c in (H(u, j / nz) for j in range(nz + 1))], t, m, None, 8)
    for u, k in ((0.35, 1), (0.62, -1)):
        a, b, c = H(u, 0.5)
        q.ball((a, b + 0.004, c), (0.07, 0.012, 0.07), "KL_Red", None, 16, 6)
        q.ball((a, b + 0.012, c), (0.035, 0.012, 0.035), "KL_Gold", None, 12, 6)
    q.done(root)


def den_lu(root) -> None:
    p = Part("KV_ChanNen")  # chân nến đồng cao 1,1 m, cây nến trắng; ngọn lửa do cảnh vẽ ở y = 1,42
    p.lathe([(0.2, 0), (0.21, 0.03), (0.15, 0.06), (0.06, 0.1), (0.04, 0.2), (0.07, 0.26), (0.035, 0.32), (0.03, 0.62), (0.06, 0.68), (0.03, 0.74), (0.028, 0.98), (0.07, 1.03), (0.13, 1.07), (0.14, 1.1), (0.05, 1.1)], "KL_Bronze", None, 24)
    p.lathe([(0.042, 1.1), (0.045, 1.12), (0.04, 1.34), (0.02, 1.35)], "KL_Lime", None, 14)
    for a, h in ((0.5, 0.12), (2.4, 0.08), (4.2, 0.1)):
        p.tube([(0.042 * math.sin(a), 1.34, 0.042 * math.cos(a)), (0.046 * math.sin(a), 1.34 - h, 0.046 * math.cos(a))], [0.01, 0.014], "KL_Lime", None, 6)
    p.tube([(0, 1.34, 0), (0.005, 1.38, 0)], 0.006, "KL_Black", None, 6)
    p.done(root)
    q = Part("KV_LuHuong")  # lư hương đồng ba chân, hai quai, ba nén hương
    q.lathe([(0.05, 0.12), (0.15, 0.15), (0.2, 0.24), (0.18, 0.33), (0.15, 0.37), (0.18, 0.4), (0.18, 0.42), (0.14, 0.42), (0.13, 0.38)], "KL_Bronze", None, 26)
    for k in range(3):
        a = TAU * k / 3 + PI / 3
        bend(q, [(0.12 * math.sin(a), 0.19, 0.12 * math.cos(a)), (0.17 * math.sin(a), 0.1, 0.17 * math.cos(a)), (0.15 * math.sin(a), 0.02, 0.15 * math.cos(a))], [0.05, 0.035, 0.045], "KL_Bronze", None, 8)
    for s in (-1, 1):
        bend(q, [(s * 0.17, 0.32, 0), (s * 0.26, 0.36, 0), (s * 0.27, 0.5, 0), (s * 0.2, 0.52, 0)], [0.022, 0.024, 0.022, 0.018], "KL_Bronze", None, 8)
    q.lathe([(0.14, 0.385), (0.08, 0.41), (0.01, 0.415)], "KL_StoneLight", None, 18)
    for x, t in ((-0.04, -0.1), (0, 0), (0.04, 0.1)):
        q.tube([(x, 0.4, 0), (x + t * 0.35, 0.74, 0)], 0.008, "KL_RedDark", None, 6)
        q.ball((x + t * 0.36, 0.75, 0), (0.012, 0.014, 0.012), "KL_Ember", None, 8, 6)
    q.done(root)


def noi(root) -> None:
    """Nôi trống: khung chân quỳ sơn son, giỏ mây lót lụa treo giữa hai trụ. Trục đung đưa theo x, ở y = 1,0."""
    p = Part("KV_NoiKhung")
    for s in (-1, 1):
        bend(p, [(s * 0.62, 0.03, -0.34), (s * 0.62, 0.1, -0.26), (s * 0.62, 0.16, 0), (s * 0.62, 0.1, 0.26), (s * 0.62, 0.03, 0.34)], [0.045, 0.04, 0.045, 0.04, 0.045], "KL_Gold", None, 10)
        p.lathe([(0.05, 0.14), (0.06, 0.18), (0.035, 0.24), (0.04, 0.55), (0.055, 0.6), (0.035, 0.66), (0.035, 0.96), (0.05, 0.98), (0.05, 1.04), (0.03, 1.1), (0.045, 1.14), (0.01, 1.19)], "KL_Red", T((s * 0.62, 0, 0)), 16)
        for y in (0.2, 0.58, 1.0):
            p.lathe([(0.04, y), (0.062, y + 0.015), (0.062, y + 0.035), (0.04, y + 0.05)], "KL_Gold", T((s * 0.62, 0, 0)), 16)
    p.box(0, 0.2, 0, 1.22, 0.06, 0.07, "KL_Red", None, 0.012)
    p.done(root)
    q = Part("KV_Noi")  # gốc ở trục treo
    def ell(k, y, n=30):
        return [(0.5 * k * math.cos(TAU * i / n), y, 0.27 * k * math.sin(TAU * i / n)) for i in range(n + 1)]
    rows = [(0.74, -0.62), (0.9, -0.5), (0.98, -0.38), (1.0, -0.26)]
    for (k0, y0), (k1, y1) in zip(rows, rows[1:]):
        a, b, c, d = ell(k0, y0)[:-1], ell(k1, y1)[:-1], ell(k1 - 0.06, y1)[:-1], ell(k0 - 0.06, y0)[:-1]
        n = len(a)
        v = a + b + c + d
        q.solid(v, [(o * n + i, o * n + (i + 1) % n, ((o + 1) % 4) * n + (i + 1) % n, ((o + 1) % 4) * n + i) for o in range(4) for i in range(n)], "KL_Wood", smooth=True)
    for k, y, t, m in ((0.75, -0.62, 0.025, "KL_Gold"), (0.92, -0.5, 0.014, "KL_Gold"), (1.0, -0.38, 0.014, "KL_Gold"), (1.0, -0.25, 0.034, "KL_Red")):
        q.tube(ell(k, y), t, m, None, 8)
    q.box(0, -0.62, 0, 0.5, 0.04, 0.24, "KL_Wood", None, 0.015)
    q.ball((0.03, -0.44, 0), (0.42, 0.085, 0.215), "KL_Silk", None, 22, 12)   # nệm lụa
    q.ball((-0.28, -0.35, 0), (0.12, 0.055, 0.15), "KL_Red", None, 18, 10)    # gối con
    for s in (-1, 1):
        for e in (-1, 1):
            q.tube([(s * 0.6, 0, 0), (s * 0.44, -0.25, e * 0.13)], 0.014, "KL_Rope", None, 8)
        q.ball((s * 0.6, 0, 0), (0.03, 0.03, 0.03), "KL_Gold", None, 10, 8)
    q.done(root)


def do_nghe(root) -> None:
    p = Part("KV_Hoi")  # dấu hỏi liền khối, cao 1,2 m
    bend(p, [(-0.34, 0.86, 0), (-0.32, 1.04, 0), (-0.14, 1.18, 0), (0.12, 1.17, 0), (0.31, 1.02, 0), (0.31, 0.82, 0), (0.17, 0.67, 0), (0.03, 0.56, 0), (0.0, 0.38, 0)], [0.1, 0.11, 0.12, 0.125, 0.125, 0.12, 0.115, 0.11, 0.1], "KV_Mark", None, 18, 7)
    for c in ((-0.34, 0.86, 0), (0.0, 0.38, 0)):
        p.ball(c, (0.1, 0.1, 0.1), "KV_Mark", None, 16, 10)
    p.ball((0, 0.12, 0), (0.125, 0.125, 0.125), "KV_Mark", None, 20, 12)
    p.done(root)

    # cuốc và xẻng: gốc giữa hai tay cầm, đầu dụng cụ ở +y, lưỡi quay về +z
    q = Part("KV_Cuoc")
    bend(q, [(0, -0.44, 0), (0.008, 0.1, 0.004), (0, 0.6, -0.004), (0, 1.0, 0)], [0.026, 0.025, 0.027, 0.032], "KL_WoodLight", None, 10)
    q.tube([(0, 0.93, 0), (0, 1.03, 0)], [0.05, 0.046], "KL_Iron", None, 14)
    blade = [(-0.05, 0.02), (0.05, 0.02), (0.095, 0.12), (0.11, 0.33), (0.0, 0.355), (-0.11, 0.33), (-0.095, 0.12)]
    q.prism(blade, -0.011, 0.011, "KL_Steel", T((0, 0.98, 0.02)) @ Matrix.Rotation(PI / 2 + 0.16, 4, "X"), 0.005)
    q.done(root)
    x = Part("KV_Xeng")
    x.tube([(0, -0.5, 0), (0, 0.72, 0)], 0.025, "KL_WoodLight", None, 10)
    x.tube([(-0.09, -0.52, 0), (0.09, -0.52, 0)], 0.026, "KL_Wood", None, 10)
    x.tube([(0, 0.6, 0), (0, 0.82, 0.01)], [0.036, 0.03], "KL_Iron", None, 12)
    spade = [(-0.1, 0.0), (0.1, 0.0), (0.125, 0.08), (0.12, 0.22), (0.07, 0.33), (0.0, 0.385), (-0.07, 0.33), (-0.12, 0.22), (-0.125, 0.08)]
    x.prism(spade, -0.009, 0.009, "KL_Steel", T((0, 0.76, 0.012)) @ Matrix.Rotation(0.14, 4, "X"), 0.004)
    x.tube([(0, 0.78, 0.022), (0, 1.0, 0.05)], [0.022, 0.006], "KL_Steel", None, 8)
    x.done(root)

    # bút son viết chữ lớn, dài 0,66 m: ngòi ở gốc, cán theo +y
    b = Part("KV_ButSon")
    b.lathe([(0.003, 0.0), (0.026, 0.04), (0.042, 0.1), (0.038, 0.145), (0.03, 0.17)], "KL_RedInk", None, 18)
    b.lathe([(0.03, 0.155), (0.04, 0.17), (0.04, 0.21), (0.024, 0.235)], "KL_Gold", None, 16)
    b.tube([(0, 0.22, 0), (0, 0.64, 0)], [0.022, 0.018], "KL_Bamboo", None, 12)
    b.lathe([(0.02, 0.4), (0.027, 0.41), (0.02, 0.42)], "KL_Bamboo", None, 12)
    b.ball((0, 0.645, 0), (0.024, 0.024, 0.024), "KL_RedDark", None, 10, 8)
    b.done(root)

    # chày giã vôi: gốc giữa hai tay cầm, cán xuống -y, đầu chày bọc đai sắt và dính vôi ở +y
    c = Part("KV_ChayVoi")
    c.lathe([(0.005, -0.37), (0.034, -0.36), (0.036, -0.32), (0.027, -0.28), (0.027, 0.3), (0.034, 0.36), (0.07, 0.42), (0.082, 0.48), (0.084, 0.8)], "KL_Wood", None, 18)
    for y in (0.47, 0.74):
        c.lathe([(0.082, y), (0.092, y + 0.006), (0.092, y + 0.044), (0.082, y + 0.05)], "KL_Iron", None, 18)
    c.lathe([(0.084, 0.795), (0.089, 0.81), (0.09, 0.95), (0.075, 0.985), (0.005, 0.995)], "KL_Lime", None, 18)
    for a in range(5):  # vôi chảy xuống thân chày
        t = TAU * a / 5 + 0.4
        c.ball((0.078 * math.sin(t), 0.79 - 0.02 * (a % 3), 0.078 * math.cos(t)), (0.022, 0.05, 0.022), "KL_Lime", None, 10, 8)
    c.done(root)

    # gánh đá: đòn tre cong dọc theo z, gốc ở mặt dưới chỗ tì vai; hai sọt tre treo bốn dây
    g = Part("KV_Ganh")
    arc = [(0, 0.032 - 0.13 * (i / 8) ** 2, 0.88 * i / 8) for i in range(-8, 9)]
    g.tube(arc, [0.02 + 0.014 * (1 - abs(i) / 8) for i in range(-8, 9)], "KL_Bamboo", None, 12)
    rd = random.Random(1864)
    for e in (-1, 1):
        z0 = e * 0.82
        g.ball((0, -0.085, e * 0.87), (0.032, 0.032, 0.032), "KL_Bamboo", None, 10, 8)
        g.lathe([(0.03, -0.02), (0.042, 0), (0.03, 0.02)], "KL_Rope", T((0, -0.083, z0)) @ Matrix.Rotation(PI / 2, 4, "X"), 12)
        for k in range(4):
            a = TAU * k / 4 + PI / 4
            g.tube([(0, -0.1, z0), (0.215 * math.sin(a), -0.66, z0 + 0.215 * math.cos(a))], 0.011, "KL_Rope", None, 7)
        C = T((0, -0.92, z0))
        g.lathe([(0.01, 0), (0.15, 0.0), (0.175, 0.03), (0.225, 0.25), (0.205, 0.25), (0.15, 0.06), (0.01, 0.06)], "KL_WoodLight", C, 24)
        for y, r0 in ((0.05, 0.182), (0.11, 0.196), (0.17, 0.21)):  # nan đan
            n = 32
            g.tube([((r0 + 0.006 * (-1) ** i) * math.sin(TAU * i / n), y, (r0 + 0.006 * (-1) ** i) * math.cos(TAU * i / n)) for i in range(n + 1)], 0.014, "KL_Wood", C, 6)
        g.tube([(0.222 * math.sin(TAU * i / 24), 0.25, 0.222 * math.cos(TAU * i / 24)) for i in range(25)], 0.022, "KL_Bamboo", C, 8)
        for k in range(6):
            a, q = TAU * k / 5, 0.1 if k < 5 else 0
            g.ball((q * math.sin(a), 0.25 + (0.07 if k == 5 else 0.0), q * math.cos(a)), (rd.uniform(0.075, 0.095), rd.uniform(0.06, 0.08), rd.uniform(0.07, 0.09)), ("KL_Stone", "KL_StoneLight", "KL_StoneDark")[k % 3], C, 7, 5)
    g.done(root)


def ruong(root) -> None:
    p = Part("KV_Ruong")
    p.box(0, 0.19, 0, 0.66, 0.3, 0.42, "KL_Wood", None, 0.015)
    for s in (-1, 1):
        for q in (-1, 1):
            p.ball((s * 0.27, 0.035, q * 0.16), (0.045, 0.04, 0.045), "KL_Bronze", None, 12, 8)
        p.box(s * 0.22, 0.19, 0, 0.055, 0.315, 0.436, "KL_Bronze", None, 0.006)
        p.box(s * 0.33, 0.19, 0, 0.012, 0.06, 0.16, "KL_Bronze", None, 0.004)
        bend(p, [(s * 0.335, 0.23, -0.07), (s * 0.37, 0.19, -0.06), (s * 0.37, 0.19, 0.06), (s * 0.335, 0.23, 0.07)], 0.013, "KL_Iron", None, 8)
        for i in range(3):
            p.ball((s * 0.22, 0.09 + i * 0.1, 0.22), (0.014, 0.014, 0.008), "KL_Gold", None, 8, 6)
    p.box(0, 0.05, 0, 0.68, 0.035, 0.44, "KL_Bronze", None, 0.008)
    p.box(0, 0.33, 0, 0.68, 0.03, 0.44, "KL_Bronze", None, 0.008)
    p.box(0, 0.27, 0.217, 0.11, 0.12, 0.02, "KL_Gold", None, 0.006)
    p.ball((0, 0.265, 0.23), (0.014, 0.022, 0.008), "KL_Black", None, 8, 6)
    r = random.Random(1913)
    for _ in range(60):  # thỏi và đồng vàng
        x, z = r.uniform(-0.27, 0.27), r.uniform(-0.16, 0.16)
        y = 0.335 + 0.08 * (1 - (x / 0.3) ** 2) * (1 - (z / 0.2) ** 2) * r.uniform(0.6, 1)
        M = T((x, y, z)) @ Matrix.Rotation(r.uniform(-0.7, 0.7), 4, "X") @ Matrix.Rotation(r.uniform(-0.7, 0.7), 4, "Z")
        p.lathe([(0.01, -0.008), (0.045, -0.008), (0.045, 0.008), (0.01, 0.008)], "KL_Gold", M, 14, smooth=False)
    p.done(root)
    q = Part("KV_RuongNap")  # gốc ở bản lề sau
    arc = [(0.22 - 0.22 * math.cos(PI * i / 12), 0.16 * math.sin(PI * i / 12)) for i in range(13)]
    side = rot(-90)  # x của đa giác -> +z
    q.prism([(a, b) for a, b in arc], -0.33, 0.33, "KL_Wood", side, 0.008)
    for s in (-0.22, 0.22):
        q.tube([(s, b + 0.004, a) for a, b in arc], 0.02, "KL_Bronze", None, 8)
    for s in (-0.335, 0.335):
        q.tube([(s, b, a) for a, b in arc], 0.016, "KL_Bronze", None, 8)
    q.box(0, 0.01, 0.445, 0.09, 0.09, 0.016, "KL_Gold", None, 0.005)
    q.done(root)


def bang(root) -> None:
    """Bảng tiến độ: hai trụ gỗ cắm đất, khung chỉ, mái ngói nhỏ. Mặt bảng 2,5 x 1,5 m, tâm y = 1,85, mặt trước z = 0,06."""
    p = Part("KV_Bang")
    for s in (-1, 1):
        p.tube([(s * 1.36, 0, 0), (s * 1.36, 2.86, 0)], [0.085, 0.075], "KL_Wood", None, 14)
        p.lathe([(0.15, 0), (0.17, 0.05), (0.13, 0.16), (0.09, 0.2)], "KL_StoneDark", T((s * 1.36, 0, 0)), 12)
        for y in (1.1, 2.6):
            p.lathe([(0.09, y - 0.06), (0.105, y), (0.09, y + 0.06)], "KL_Rope", T((s * 1.36, 0, 0)), 12)
    p.box(0, 1.85, 0, 2.56, 1.56, 0.1, "KL_WoodDark", None, 0.015)
    for s in (-1, 1):
        p.box(0, 1.85 + s * 0.76, 0.02, 2.66, 0.09, 0.13, "KL_Wood", None, 0.015)
        p.box(s * 1.27, 1.85, 0.02, 0.09, 1.6, 0.13, "KL_Wood", None, 0.015)
    hip_roof(p, 3.3, 0.8, 2.84, 0.3, 2.5, 0.1, None, orn=0, tile="KL_RoofBrown")
    p.done(root)


def ham(root) -> None:
    """Mặt cắt đồi: vòm gạch đường hầm nằm trong đất nhiều lớp, cỏ trên mặt. Lòng hầm rộng 3,04 m, chân vòm y = 1,3. Gốc ở miệng hầm."""
    p = Part("KV_Ham")
    n = 20
    hole = [(1.52 * math.cos(PI * i / n), 1.3 + 1.32 * math.sin(PI * i / n)) for i in range(n + 1)]
    line = lambda x: 3.55 + 0.1 * math.sin(x * 1.7) + 0.06 * math.sin(x * 4.1 + 1)
    xs = [-4.6 + 9.2 * i / 24 for i in range(25)]
    half = [(1.52, 0), (4.6, 0)] + [(x, line(x)) for x in reversed(xs)] + [(-4.6, 0), (-1.52, 0)] + list(reversed(hole))
    p.prism(half, -5.2, 0, "KL_Earth")
    p.prism([(x, line(x) - 0.02) for x in xs] + [(x, line(x) + 0.16) for x in reversed(xs)], -5.3, 0.07, "KL_Grass")
    for x in [a + 0.1 for a in xs[:-1]]:
        p.tube([(x, line(x) + 0.06, 0.06), (x + 0.03, line(x) - 0.1, 0.1)], [0.07, 0.01], "KL_Grass", None, 6)
    r = random.Random(1883)
    for s in (-1, 1):  # lớp đất sét, sỏi, rễ cây trên mặt cắt
        for y, t, m in ((0.55, 0.1, "KL_EarthDark"), (1.45, 0.07, "KL_EarthLight"), (2.3, 0.1, "KL_EarthDark")):
            bend(p, [(s * (1.72 if y < 2 else 1.5) + s * 0.58 * i, y + 0.08 * math.sin(i * 1.4 + y), 0.0) for i in range(6)], [t, t * 1.2, t * 0.8, t * 1.15, t * 0.9, t], m, None, 8)
        for _ in range(12):
            x, y = s * r.uniform(1.9, 4.3), r.uniform(0.2, 3.1)
            p.ball((x, y, 0.0), (r.uniform(0.07, 0.17), r.uniform(0.05, 0.11), 0.06), r.choice(("KL_Stone", "KL_StoneDark", "KL_StoneLight")), None, 12, 8)
        for x in (2.2, 3.4):
            bend(p, [(s * x, 3.5, 0.02), (s * (x + 0.1), 3.1, 0.05), (s * (x - 0.06), 2.8, 0.03), (s * (x + 0.05), 2.6, 0.02)], [0.05, 0.035, 0.02, 0.006], "KL_Wood", None, 7)
    p.done(root)
    q = Part("KV_GianGiao")  # giá tre thấp cho thợ đứng: mặt ván y = 0,42
    for x in (-1.1, 0, 1.1):
        for z in (-0.24, 0.24):
            q.tube([(x - 0.04, 0, z * 1.15), (x, 0.4, z)], 0.04, "KL_Bamboo", None, 10)
        q.tube([(x, 0.34, -0.34), (x, 0.34, 0.34)], 0.035, "KL_Bamboo", None, 8)
    for k in range(3):
        q.box(0, 0.395, -0.2 + k * 0.2, 2.5, 0.05, 0.185, "KL_WoodLight" if k % 2 else "KL_Wood", None, 0.01)
    q.done(root)


def phong(root) -> None:
    """Phông sau bàn tư liệu: tủ sách gỗ nhiều ngăn đầy sách bìa vải, cuộn châu bản. Rộng 6,4 m, cao 4,6 m, mặt trước z = 0."""
    p = Part("KV_TuSach")
    r = random.Random(16)
    W, H0 = 6.4, 4.6
    p.box(0, H0 / 2, -0.52, W, H0, 0.05, "KL_WoodDark")
    cols = 5
    for i in range(cols + 1):
        p.box(-W / 2 + i * W / cols, H0 / 2, -0.27, 0.1, H0, 0.52, "KL_Wood", None, 0.012)
    rows = [0.1, 0.95, 1.68, 2.41, 3.14, 3.87, 4.55]
    for y in rows:
        p.box(0, y, -0.26, W, 0.08, 0.54, "KL_Wood", None, 0.012)
    p.box(0, 4.68, -0.24, W + 0.24, 0.16, 0.66, "KL_Wood", None, 0.03)
    for i in range(cols):
        cx, w = -W / 2 + (i + 0.5) * W / cols, W / cols - 0.1
        for s in (-1, 1):  # ngăn dưới có cửa
            p.box(cx + s * w / 4, 0.525, -0.03, w / 2 - 0.02, 0.76, 0.05, "KL_Wood", None, 0.01)
            p.box(cx + s * w / 4, 0.525, 0.0, w / 2 - 0.2, 0.52, 0.03, "KL_WoodDark", None, 0.008)
            p.ball((cx + s * 0.05, 0.55, 0.01), (0.025, 0.025, 0.02), "KL_Gold", None, 10, 6)
        for j, (y0, y1) in enumerate(zip(rows[1:], rows[2:])):
            x, x1, k = cx - w / 2 + 0.04, cx + w / 2 - 0.04, (i * 2 + j) % 4
            if k == 3:  # cuộn châu bản xếp hình tháp
                for a, cnt in enumerate((5, 4, 3)):
                    for c in range(cnt):
                        px, py = cx + (c - (cnt - 1) / 2) * 0.17, y0 + 0.115 + a * 0.14
                        p.tube([(px, py, -0.45), (px, py, -0.1)], 0.074, r.choice(("KL_Lime", "KL_Silk", "KL_Lime")), None, 12)
                        p.tube([(px, py, -0.1), (px, py, -0.05)], 0.028, "KL_RedDark", None, 8)
                continue
            if k == 1:  # sách nằm chồng
                for b in range(2):
                    yy, bx = y0 + 0.04, cx + (b - 0.5) * 0.56
                    for _ in range(4):
                        h = r.uniform(0.08, 0.13)
                        p.box(bx + r.uniform(-0.02, 0.02), yy + h / 2, -0.27, 0.46, h - 0.012, 0.36, r.choice(("KL_Blue", "KL_RedDark", "KL_Green", "KL_Ochre")), None, 0.008)
                        p.box(bx, yy + h / 2, -0.25, 0.4, h - 0.04, 0.35, "KL_Lime")
                        yy += h
                continue
            while x < x1 - 0.06:  # sách đứng
                bw, bh = min(r.uniform(0.07, 0.13), x1 - x), r.uniform(0.42, 0.58)
                m = r.choice(("KL_Blue", "KL_RedDark", "KL_Green", "KL_Ochre", "KL_WoodLight", "KL_Slate"))
                p.box(x + bw / 2, y0 + 0.04 + bh / 2, -0.28, bw - 0.01, bh, 0.34, m, None, 0.01)
                p.box(x + bw / 2, y0 + 0.04 + bh * 0.72, -0.105, bw * 0.6, bh * 0.24, 0.012, "KL_Lime")
                x += bw
    p.done(root)
    # phòng Tòa Khâm sứ: cửa chớp cao kiểu Pháp, rèm đỏ, ánh ngoài trời; quả địa cầu để bàn
    c = Part("KV_CuaSo")
    c.box(0, 2.4, -0.2, 6.6, 5.4, 0.2, "KL_Stucco")
    c.box(0, 0.5, -0.06, 6.6, 1.0, 0.12, "KL_Wood", None, 0.02)
    c.box(0, 1.03, -0.03, 6.7, 0.08, 0.2, "KL_WoodLight", None, 0.02)
    for cx in (-1.5, 1.5):
        c.box(cx, 2.55, -0.085, 1.3, 2.5, 0.03, "KL_SkyGlass")
        for s in (-1, 1):
            c.box(cx + s * 0.67, 2.55, -0.05, 0.1, 2.62, 0.14, "KL_Lime", None, 0.015)
        for y in (1.28, 2.1, 2.95, 3.83):
            c.box(cx, y, -0.05, 1.36, 0.09 if y in (1.28, 3.83) else 0.05, 0.13, "KL_Lime", None, 0.012)
        c.box(cx, 2.55, -0.05, 0.07, 2.6, 0.13, "KL_Lime", None, 0.012)
        for s in (-1, 1):
            for k in range(4):
                x = cx + s * (0.9 - 0.085 * k)
                bend(c, [(x - s * 0.1 * k, 4.0, 0.06), (x - s * 0.02 * k, 3.0, 0.08), (x + s * 0.05 * k, 2.1, 0.07), (x, 1.1, 0.07)], [0.075, 0.065, 0.045, 0.07], "KL_RedDark", None, 8)
            c.lathe([(0.1, -0.03), (0.15, 0), (0.1, 0.03)], "KL_Gold", T((cx + s * 0.86, 2.1, 0.07)), 14)
        c.tube([(cx - 1.1, 4.02, 0.08), (cx + 1.1, 4.02, 0.08)], 0.04, "KL_Gold", None, 12)
        for s in (-1, 1):
            c.ball((cx + s * 1.12, 4.02, 0.08), (0.07, 0.07, 0.07), "KL_Gold", None, 12, 8)
    c.done(root)
    g = Part("KV_DiaCau")
    g.lathe([(0.15, 0), (0.16, 0.025), (0.07, 0.05), (0.025, 0.08), (0.03, 0.14)], "KL_Wood", None, 20)
    g.ball((0, 0.33, 0), (0.165, 0.165, 0.165), "KL_Blue", None, 28, 18)
    for a, e, s0, s1 in ((0.3, 0.5, 0.09, 0.07), (0.9, 0.1, 0.07, 0.1), (-0.6, 0.3, 0.08, 0.06), (2.2, 0.4, 0.1, 0.08), (3.6, -0.1, 0.09, 0.1)):
        Q = T((0, 0.33, 0)) @ Matrix.Rotation(a, 4, "Y") @ Matrix.Rotation(-e, 4, "X")
        g.ball((0, 0, 0.145), (s0, s1, 0.026), "KL_Ochre", Q, 14, 8)
    ring = [(0.2 * math.sin(TAU * i / 32 * 0.56 - 0.2), 0.33 - 0.2 * math.cos(TAU * i / 32 * 0.56 - 0.2), 0) for i in range(33)]
    g.tube(ring, 0.011, "KL_Gold", None, 8)
    g.done(root)


def cong_truong(root) -> None:
    p = Part("KV_KhoiDa")  # tảng đá đẽo thô trên cộ gỗ, dây chằng; kéo về +z
    r = random.Random(7)
    sec = [(-0.58, 0.24), (0.55, 0.24), (0.62, 0.5), (0.56, 0.92), (0.3, 1.04), (-0.2, 1.0), (-0.54, 0.86), (-0.63, 0.55)]
    v, zs = [], (-0.46, -0.36, 0.1, 0.38, 0.47)
    for j, z in enumerate(zs):
        k = 0.88 if j in (0, 4) else 1.0
        v += [(x * k + r.uniform(-0.025, 0.025), 0.24 + (y - 0.24) * (0.93 if j in (0, 4) else 1) + (r.uniform(-0.03, 0.03) if y > 0.3 else 0), z) for x, y in sec]
    m = len(sec)
    f = [(a * m + i, a * m + (i + 1) % m, (a + 1) * m + (i + 1) % m, (a + 1) * m + i) for a in range(4) for i in range(m)] + [tuple(range(m)), tuple(range(4 * m, 5 * m))]
    p.solid(v, f, "KL_Stone", bevel=0.02)
    for s in (-1, 1):
        bend(p, [(s * 0.5, 0.1, -0.75), (s * 0.5, 0.09, 0.3), (s * 0.5, 0.13, 0.62), (s * 0.5, 0.25, 0.8)], 0.065, "KL_Wood", None, 10)
    for z in (-0.5, 0.0, 0.5):
        p.box(0, 0.2, z, 1.2, 0.07, 0.14, "KL_WoodLight", None, 0.012)
    for z in (-0.24, 0.22):
        q = [(x * 1.03, 0.24 + (y - 0.24) * 1.03, z) for x, y in sec]
        p.tube([*q, q[0]], 0.022, "KL_Rope", None, 8)
    p.tube([(-0.5, 0.22, 0.72), (0, 0.24, 0.78), (0.5, 0.22, 0.72)], 0.03, "KL_Rope", None, 8)
    p.done(root)
    q = Part("KV_BepLua")  # đống lửa: vòng đá, củi chụm
    for i in range(9):
        a = TAU * i / 9
        q.ball((0.34 * math.sin(a), 0.06, 0.34 * math.cos(a)), (0.1, 0.075, 0.085), r.choice(("KL_Stone", "KL_StoneDark")), rot(0), 12, 8)
    for i in range(6):
        a = TAU * i / 6 + 0.3
        q.tube([(0.3 * math.sin(a), 0.03, 0.3 * math.cos(a)), (0.03 * math.sin(a + 1), 0.34, 0.03 * math.cos(a + 1))], [0.045, 0.036], "KL_Wood" if i % 2 else "KL_WoodDark", None, 9)
    q.ball((0, 0.05, 0), (0.24, 0.04, 0.24), "KL_Ember", None, 16, 6)
    q.done(root)


def nam_1913(root) -> None:
    """Đồ của cảnh 1913 và đám rước: đuốc, súng trường gắn lưỡi lê, nón dấu lính khố xanh, bàn họp."""
    # đuốc tre: gốc ở chỗ tay nắm, đầu quấn vải dầu ở +y 0,42 (ngọn lửa do cảnh vẽ từ y = 0,5)
    d = Part("KV_Duoc")
    d.tube([(0, -0.34, 0), (0, 0.36, 0)], [0.022, 0.026], "KL_Bamboo", None, 9)
    for y in (-0.18, 0.08):
        d.lathe([(0.024, y - 0.012), (0.031, y), (0.024, y + 0.012)], "KL_WoodLight", None, 9)
    d.lathe([(0.026, 0.3), (0.05, 0.33), (0.062, 0.42), (0.058, 0.5), (0.03, 0.54), (0.004, 0.545)], "KL_WoodDark", None, 11)
    for y in (0.36, 0.44):
        d.lathe([(0.054, y - 0.012), (0.066, y), (0.054, y + 0.012)], "KL_Rope", None, 11)
    d.done(root)

    # súng trường gắn lưỡi lê, dựng đứng: gốc ở chỗ tay nắm, báng chạm đất ở y = -0,86, cò quay về +z
    g = Part("KV_SungLe")
    side = Matrix.Rotation(-PI / 2, 4, "Y")
    g.prism([(-0.05, -0.86), (0.075, -0.86), (0.06, -0.62), (0.03, -0.47), (0.035, 0.28), (-0.022, 0.28), (-0.026, -0.44), (-0.045, -0.6)], -0.022, 0.022, "KL_Wood", side, 0.008)
    g.box(0, -0.865, 0.012, 0.046, 0.02, 0.13, "KL_Iron", None, 0.004)
    g.tube([(0, -0.42, -0.02), (0, 0.5, -0.02)], [0.019, 0.014], "KL_Iron", None, 12)
    g.box(0, -0.36, -0.018, 0.05, 0.19, 0.05, "KL_Iron", None, 0.008)
    g.tube([(0.02, -0.33, -0.02), (0.075, -0.35, -0.01)], 0.009, "KL_Steel", None, 8)
    g.ball((0.08, -0.352, -0.01), (0.017, 0.017, 0.017), "KL_Steel", None, 10, 8)
    bend(g, [(0, -0.44, 0.035), (0, -0.42, 0.075), (0, -0.35, 0.07), (0, -0.34, 0.03)], 0.007, "KL_Iron", None, 6)
    for y in (-0.08, 0.24):
        g.lathe([(0.03, y - 0.014), (0.036, y), (0.03, y + 0.014)], "KL_Iron", T((0, 0, 0.004)), 14)
    bend(g, [(0, 0.23, 0.04), (0, -0.05, 0.075), (0, -0.4, 0.07), (0, -0.68, 0.065)], 0.009, "KL_WoodDark", None, 6)  # dây đeo
    g.tube([(0, 0.44, 0.012), (0, 0.53, 0.012)], 0.013, "KL_WoodDark", None, 8)
    g.box(0, 0.53, 0.0, 0.02, 0.014, 0.07, "KL_Iron", None, 0.003)
    g.prism([(-0.012, 0.535), (0.02, 0.535), (0.014, 0.86), (0.0, 0.9), (-0.01, 0.86)], -0.005, 0.005, "KL_Steel", side, 0.002)
    g.done(root)

    # nón dấu nhỏ của lính khố xanh: gốc ở tâm đầu
    n = Part("KV_NonDau")
    n.lathe([(0.3, 0.1), (0.305, 0.112), (0.2, 0.2), (0.09, 0.262), (0.004, 0.28)], "KL_WoodLight", None, 30)
    n.lathe([(0.3, 0.1), (0.2, 0.165), (0.004, 0.2)], "KL_WoodDark", None, 30)
    for r, y in ((0.302, 0.106), (0.2, 0.2)):
        n.tube([(r * math.sin(TAU * i / 28), y, r * math.cos(TAU * i / 28)) for i in range(29)], 0.011, "KL_Blue", None, 7)
    n.lathe([(0.062, 0.262), (0.066, 0.272), (0.04, 0.3), (0.012, 0.318), (0.006, 0.35), (0.001, 0.352)], "KL_Gold", None, 16)
    for s in (-1, 1):  # quai nón
        bend(n, [(s * 0.2, 0.13, 0.03), (s * 0.192, 0.0, 0.05), (s * 0.15, -0.12, 0.08), (s * 0.03, -0.196, 0.09)], 0.009, "KL_Blue", None, 6)
    n.done(root)

    # bàn họp dài, mặt bàn y = 0,8; viền chạm, chân quỳ, diềm đỏ
    b = Part("KV_BanHop")
    b.box(0, 0.77, 0, 1.9, 0.06, 0.92, "KL_Wood", None, 0.014)
    b.box(0, 0.715, 0, 1.78, 0.05, 0.8, "KL_Gold", None, 0.01)
    b.box(0, 0.62, 0, 1.72, 0.14, 0.74, "KL_Red", None, 0.01)
    for s in (-1, 1):
        for i in range(4):
            scroll(b, (-0.66 + i * 0.38, 0.625, s * 0.372), 1, 0.15, "KL_Gold", None, 0.1)
        for q in (-1, 1):
            bend(b, [(s * 0.8, 0.66, q * 0.32), (s * 0.86, 0.48, q * 0.37), (s * 0.78, 0.2, q * 0.31), (s * 0.84, 0.03, q * 0.36)], [0.065, 0.062, 0.042, 0.058], "KL_Red", None, 12)
            b.ball((s * 0.84, 0.03, q * 0.36), (0.06, 0.03, 0.06), "KL_Gold", None, 12, 8)
    b.done(root)
    a = Part("KV_AmTra")  # ấm và ba chén trà men lam trên khay
    a.lathe([(0.004, 0), (0.17, 0), (0.185, 0.022), (0.17, 0.02), (0.004, 0.012)], "KL_WoodDark", None, 26)
    A = T((-0.05, 0.012, 0))
    a.lathe([(0.004, 0), (0.045, 0.004), (0.075, 0.05), (0.066, 0.096), (0.034, 0.114), (0.03, 0.122), (0.012, 0.13), (0.014, 0.148), (0.002, 0.155)], "KL_BlueWhite", A, 22)
    a.lathe([(0.0755, 0.046), (0.079, 0.055), (0.074, 0.066)], "KL_Blue", A, 22)
    bend(a, [(-0.115, 0.06, 0), (-0.155, 0.09, 0), (-0.17, 0.125, 0)], [0.016, 0.012, 0.009], "KL_BlueWhite", None, 8)
    bend(a, [(0.01, 0.1, 0), (0.055, 0.1, 0), (0.055, 0.045, 0), (0.015, 0.035, 0)], 0.008, "KL_BlueWhite", None, 7)
    for x, z in ((0.1, 0.05), (0.09, -0.06), (0.02, 0.115)):
        a.lathe([(0.004, 0), (0.018, 0.002), (0.034, 0.04), (0.029, 0.04), (0.014, 0.008), (0.004, 0.008)], "KL_BlueWhite", T((x, 0.014, z)), 16)
    a.done(root)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    reset()
    goc = empty("KhiemLangVat")
    for make in (mu_vua, khan_tang, long_sang, den_lu, noi, do_nghe, ruong, bang, ham, phong, cong_truong, nam_1913):
        make(goc)
    save("khiem_lang_vat")

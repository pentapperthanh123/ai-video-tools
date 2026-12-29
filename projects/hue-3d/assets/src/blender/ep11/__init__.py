"""Shared geometry helpers & architectural constants for Ep11 — Tháp Phước Duyên (Chùa Thiên Mụ, Huế).

Coordinate conventions (Blender Z-up):
  - +Z: up
  - -Y: South (front main facade facing Hương River & camera)
  - +X: East (right when viewed from front)
"""

from __future__ import annotations

import math
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


# Architectural proportions matching projects/hue-3d/docs/ep11_reference_spec.md & hue-3d parity (~22.9 m total height)
BASE_H = 1.50
TIERS: list[tuple[float, float, float]] = []
_z = BASE_H
for _i in range(7):
    _r = 4.90 - 0.50 * _i
    _h = 2.80 - 0.17 * _i
    TIERS.append((_r, _h, _z))
    _z += _h + 0.28


def ensure_collection(name: str, parent: bpy.types.Collection | None = None) -> bpy.types.Collection:
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(col)
    return col


def mat_idx(mesh: bpy.types.Mesh, mat: bpy.types.Material) -> int:
    if mat.name not in mesh.materials:
        mesh.materials.append(mat)
    return list(mesh.materials).index(mat)


def tag_faces(bm: bmesh.types.BMesh, verts_set: set, m_idx: int, smooth: bool = False) -> None:
    for f in bm.faces:
        if all(v in verts_set for v in f.verts):
            f.material_index = m_idx
            f.smooth = smooth


def finish_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    mesh: bpy.types.Mesh,
    col: bpy.types.Collection,
    parent: bpy.types.Object | None = None,
    loc: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel_width: float = 0.0,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    col.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    if bevel_width > 0.0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel_width
        mod.segments = 2
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(32.0)
    return obj


def add_box(
    bm: bmesh.types.BMesh,
    center: Vector,
    size: Vector,
    m_idx: int,
    rot: Euler | Matrix | None = None,
    smooth: bool = False,
) -> None:
    rm = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else (rot if rot is not None else Matrix.Identity(4))
    mat = Matrix.Translation(center) @ rm @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    tag_faces(bm, set(res["verts"]), m_idx, smooth=smooth)


def add_bevel_box(
    bm: bmesh.types.BMesh,
    center: Vector,
    size: Vector,
    m_idx: int,
    bevel: float = 0.025,
    rot: Euler | Matrix | None = None,
) -> None:
    rm = rot.to_matrix().to_4x4() if isinstance(rot, Euler) else (rot if rot is not None else Matrix.Identity(4))
    mat = Matrix.Translation(center) @ rm @ Matrix.Diagonal((size.x, size.y, size.z, 1.0))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    verts = res["verts"]
    edges = [e for e in bm.edges if e.verts[0] in verts and e.verts[1] in verts]
    if bevel > 0.0 and edges:
        b = min(bevel, min(size.x, size.y, size.z) * 0.25)
        bres = bmesh.ops.bevel(bm, geom=edges, offset=b, segments=1, affect="EDGES", clamp_overlap=True)
        vset = set(verts) | set(bres["verts"])
        for f in bm.faces:
            if all(v in vset for v in f.verts):
                f.material_index = m_idx
                f.smooth = False
    else:
        tag_faces(bm, set(verts), m_idx, smooth=False)


def add_cyl_between(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    r0: float,
    r1: float,
    segs: int,
    m_idx: int,
    smooth: bool = True,
) -> None:
    vec = p1 - p0
    length = vec.length
    if length < 1e-5:
        return
    mid = (p0 + p1) * 0.5
    q = vec.normalized().to_track_quat("Z", "X")
    xf = Matrix.Translation(mid) @ q.to_matrix().to_4x4()
    res = bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r0, radius2=r1, depth=length, matrix=xf
    )
    tag_faces(bm, set(res["verts"]), m_idx, smooth=smooth)


def add_lathe(
    bm: bmesh.types.BMesh,
    profile: list[tuple[float, float]],
    segs: int,
    m_idx: int,
    offset: Vector = Vector((0, 0, 0)),
    rot_z: float = 0.0,
    smooth: bool = True,
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> None:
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


def add_torus_ring(
    bm: bmesh.types.BMesh,
    center: Vector,
    major_r: float,
    minor_r: float,
    maj_seg: int,
    min_seg: int,
    m_idx: int,
    rot: Euler | None = None,
) -> None:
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


def add_arch_slab(bm: bmesh.types.BMesh, w: float, h: float, depth: float, m_idx: int, xform: Matrix, segs: int = 12) -> None:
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


def add_arch_frame_hollow(
    bm: bmesh.types.BMesh,
    w_in: float,
    h_in: float,
    border: float,
    depth: float,
    m_idx: int,
    xform: Matrix,
    segs: int = 12,
) -> None:
    """Deep carved vaulted arch surround (real 3D thickness around a recessed niche/doorway)."""
    ri = w_in * 0.5
    ro = ri + border
    cy = h_in - ri
    # Left & right vertical jambs
    add_box(bm, xform @ Vector((-(ri + border * 0.5), 0.0, cy * 0.5)), Vector((border, depth, cy)), m_idx, rot=xform.to_3x3().to_4x4())
    add_box(bm, xform @ Vector((+(ri + border * 0.5), 0.0, cy * 0.5)), Vector((border, depth, cy)), m_idx, rot=xform.to_3x3().to_4x4())
    # Vaulted arch voussoir segments
    for i in range(segs):
        a0 = math.pi * i / segs
        a1 = math.pi * (i + 1) / segs
        pts_f = [
            Vector((math.cos(a0) * ri, -depth * 0.5, cy + math.sin(a0) * ri)),
            Vector((math.cos(a0) * ro, -depth * 0.5, cy + math.sin(a0) * ro)),
            Vector((math.cos(a1) * ro, -depth * 0.5, cy + math.sin(a1) * ro)),
            Vector((math.cos(a1) * ri, -depth * 0.5, cy + math.sin(a1) * ri)),
        ]
        pts_b = [Vector((p.x, +depth * 0.5, p.z)) for p in pts_f]
        vf = [bm.verts.new(xform @ p) for p in pts_f]
        vb = [bm.verts.new(xform @ p) for p in pts_b]
        for verts in (
            (vf[0], vf[1], vf[2], vf[3]),
            (vb[3], vb[2], vb[1], vb[0]),
            (vf[1], vb[1], vb[2], vf[2]),
            (vf[3], vb[3], vb[0], vf[0]),
        ):
            f = bm.faces.new(verts)
            f.material_index = m_idx
            f.smooth = False


def add_giao_cu_flame(
    bm: bmesh.types.BMesh,
    pos: Vector,
    ang_z: float,
    scale: float,
    m_base: int,
    m_mid: int,
    m_tip: int,
) -> None:
    """Pháp lam flame finial ('giao cù / cù lao') curving upward at octagonal roof corner."""
    xf = Matrix.Translation(pos) @ Euler((0.0, 0.0, ang_z)).to_matrix().to_4x4()
    # Multi-tone enamel scroll curving outward then sweeping up like a Hue roof dragon-flame
    spine = [
        (Vector((0.0, 0.0, 0.0)), 0.095 * scale, m_base),
        (Vector((0.0, -0.14 * scale, 0.08 * scale)), 0.085 * scale, m_base),
        (Vector((0.0, -0.24 * scale, 0.24 * scale)), 0.072 * scale, m_mid),
        (Vector((0.0, -0.18 * scale, 0.44 * scale)), 0.056 * scale, m_mid),
        (Vector((0.0, -0.06 * scale, 0.62 * scale)), 0.036 * scale, m_tip),
        (Vector((0.0, -0.11 * scale, 0.78 * scale)), 0.012 * scale, m_tip),
    ]
    for k in range(len(spine) - 1):
        p0, r0, m0 = spine[k]
        p1, r1, _ = spine[k + 1]
        add_cyl_between(bm, xf @ p0, xf @ p1, r0, r1, 8, m0, smooth=True)
    # Side flame tongues for unmistakable Hue silhouette
    for side_y, side_z, r_s, m_s in (
        (-0.22 * scale, 0.34 * scale, 0.042 * scale, m_tip),
        (-0.04 * scale, 0.26 * scale, 0.046 * scale, m_mid),
    ):
        p0 = xf @ Vector((0.0, side_y, side_z))
        p1 = xf @ Vector((0.0, side_y - 0.06 * scale, side_z + 0.18 * scale))
        add_cyl_between(bm, p0, p1, r_s, 0.008 * scale, 7, m_s, smooth=True)


def add_binh_cam_lo(
    bm: bmesh.types.BMesh,
    pos: Vector,
    scale: float,
    m_gold: int,
    m_phaplam_blue: int,
    m_phaplam_green: int,
    m_lotus: int,
) -> None:
    """Classic Nguyen dynasty Bình Cam Lồ (bronze & pháp lam enamel nectar vase pinnacle)."""
    s = scale
    # Stepped lotus base
    add_lathe(
        bm,
        [(0.52 * s, 0.0), (0.56 * s, 0.10 * s), (0.44 * s, 0.22 * s), (0.50 * s, 0.32 * s), (0.36 * s, 0.42 * s)],
        18,
        m_lotus,
        pos,
        smooth=True,
    )
    # Sculpted lotus petals around base
    for k in range(12):
        a = k * 2.0 * math.pi / 12.0
        px, py = math.cos(a) * 0.45 * s, math.sin(a) * 0.45 * s
        xf = Matrix.Translation(pos + Vector((px, py, 0.22 * s))) @ Euler((0.28 * math.sin(a), -0.28 * math.cos(a), a)).to_matrix().to_4x4() @ Matrix.Diagonal((0.055 * s, 0.12 * s, 0.14 * s, 1.0))
        res = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=1.0, matrix=xf)
        tag_faces(bm, set(res["verts"]), m_gold if k % 2 == 0 else m_phaplam_green, smooth=True)
    # Lower vase belly (cobalt-turquoise pháp lam enamel)
    add_lathe(
        bm,
        [
            (0.28 * s, 0.40 * s),
            (0.46 * s, 0.62 * s),
            (0.50 * s, 0.84 * s),
            (0.42 * s, 1.05 * s),
            (0.22 * s, 1.24 * s),
        ],
        20,
        m_phaplam_blue,
        pos,
        smooth=True,
    )
    # Gilded equatorial decorative collar band on belly
    add_torus_ring(bm, pos + Vector((0, 0, 0.84 * s)), 0.505 * s, 0.032 * s, 20, 8, m_gold, rot=Euler((math.pi * 0.5, 0, 0)))
    # Narrow sculpted golden neck + flared mouth + emerald bead + graceful spire
    add_lathe(
        bm,
        [
            (0.22 * s, 1.24 * s),
            (0.16 * s, 1.42 * s),
            (0.24 * s, 1.56 * s),
            (0.17 * s, 1.66 * s),
        ],
        18,
        m_gold,
        pos,
        smooth=True,
    )
    add_lathe(
        bm,
        [(0.17 * s, 1.66 * s), (0.25 * s, 1.82 * s), (0.16 * s, 1.98 * s)],
        18,
        m_phaplam_green,
        pos,
        smooth=True,
    )
    add_lathe(
        bm,
        [
            (0.15 * s, 1.98 * s),
            (0.09 * s, 2.26 * s),
            (0.05 * s, 2.55 * s),
            (0.012 * s, 2.86 * s),
        ],
        16,
        m_gold,
        pos,
        smooth=True,
    )


def add_octa_tiled_roof_face(
    bm: bmesh.types.BMesh,
    r_wall: float,
    r_eave: float,
    z_top: float,
    h_roof: float,
    ang_z: float,
    m_tile: int,
    m_tile_alt: int,
    m_soffit: int,
    m_ridge: int,
    n_ribs: int = 7,
) -> None:
    """One octagonal face of a curved Hue glazed-tile roof with real sculpted tube tiles (ngói lưu ly) and upturned eave trim."""
    xf = Euler((0.0, 0.0, ang_z)).to_matrix().to_4x4()
    ap_in = r_wall * math.cos(math.pi / 8.0) * 0.96
    ap_out = r_eave * math.cos(math.pi / 8.0)
    w_in = 2.0 * r_wall * math.sin(math.pi / 8.0) * 0.97
    w_out = 2.0 * r_eave * math.sin(math.pi / 8.0)

    # Concave slope profile (u=0 top at wall, u=1 outer eave tip)
    u_steps = [0.0, 0.28, 0.58, 0.84, 1.0]
    prof = [
        (
            ap_in + (ap_out - ap_in) * u,
            z_top + h_roof * ((1.0 - u) ** 1.42) - 0.14 * u,
            w_in + (w_out - w_in) * u,
        )
        for u in u_steps
    ]

    # Solid curved roof backing + crimson-lacquer soffit underside (zero light leaks!)
    top_rows, bot_rows = [], []
    for ap_u, z_u, w_u in prof:
        p_l = xf @ Vector((-w_u * 0.5, -ap_u, z_u))
        p_r = xf @ Vector((+w_u * 0.5, -ap_u, z_u))
        top_rows.append((bm.verts.new(p_l), bm.verts.new(p_r)))
        bot_rows.append((bm.verts.new(p_l + Vector((0, 0, -0.10))), bm.verts.new(p_r + Vector((0, 0, -0.10)))))
    for j in range(len(prof) - 1):
        ft = bm.faces.new((top_rows[j][0], top_rows[j][1], top_rows[j + 1][1], top_rows[j + 1][0]))
        ft.material_index = m_tile
        fb = bm.faces.new((bot_rows[j][1], bot_rows[j][0], bot_rows[j + 1][0], bot_rows[j + 1][1]))
        fb.material_index = m_soffit
    # Thick eave fascia rim at front edge
    f_rim = bm.faces.new((top_rows[-1][0], top_rows[-1][1], bot_rows[-1][1], bot_rows[-1][0]))
    f_rim.material_index = m_soffit

    # Sculpted curved tube tile ribs (ngói ống lưu ly) + drip-end discs (ngói câu đầu) along the eave!
    for r_i in range(n_ribs):
        frac = -0.44 + 0.88 * (r_i / max(1, n_ribs - 1))
        tm = m_tile if r_i % 2 == 0 else m_tile_alt
        pts = [xf @ Vector((frac * w_u, -ap_u, z_u + 0.045)) for ap_u, z_u, w_u in prof]
        for j in range(len(pts) - 1):
            add_cyl_between(bm, pts[j], pts[j + 1], 0.052, 0.056, 6, tm, smooth=True)
        # Round ornamental eave-end disc (ngói câu đầu)
        tip = pts[-1]
        tip_in = pts[-2]
        add_cyl_between(bm, tip, tip + (tip - tip_in).normalized() * 0.055, 0.068, 0.068, 8, m_ridge, smooth=False)

    # Prominent octagonal hip ridges on both edges of the face
    for sx in (-0.5, 0.5):
        hpts = [xf @ Vector((sx * w_u, -ap_u, z_u + 0.075)) for ap_u, z_u, w_u in prof]
        for j in range(len(hpts) - 1):
            add_cyl_between(bm, hpts[j], hpts[j + 1], 0.068, 0.078, 6, m_ridge, smooth=False)

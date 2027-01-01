"""Build the 3D stylized character 'Mèo Mệ' (Huế Heritage Mascot) in Blender 5.3.1
and export a rigged, shape-keyed, multi-clip GLB for Three.js / Remotion (hue-3d).

Run inside Blender MCP (`execute_blender_code`) or CLI:
    blender --background --python build_meo_me.py

Coordinate conventions:
  - Blender world: +Z up, -Y forward (front facing camera), +X character's left (viewer's right)
  - Total height: 1.000 m normalized (feet soles Z = 0.000, nón lá apex Z = 1.000)
  - glTF export (`export_yup=True`): automatically maps to Three.js +Y up, +Z forward.
"""

from __future__ import annotations

import math
import os
import struct
import json
import numpy as np
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler, Quaternion


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", ".."))
BLEND_OUT = os.path.join(SCRIPT_DIR, "meo_me.blend")
GLB_OUT = os.path.join(PROJECT_ROOT, "assets", "public", "models", "meo_me.glb")
TEX_DIR = os.path.join(SCRIPT_DIR, "textures")
os.makedirs(TEX_DIR, exist_ok=True)
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)


# ---------------------------------------------------------------------------
# Color palette matched strictly to projects/hue-3d/src/tokens.ts & neutral.png
# ---------------------------------------------------------------------------
def srgb_to_linear(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (lin(r), lin(g), lin(b), 1.0)


PALETTE = {
    "CreamFur": "#FFF6E6",
    "AoTacNavy": "#23263C",
    "AoTacSide": "#4A4F73",
    "InkBlack": "#1D1B22",
    "Crimson": "#9E2218",
    "CheekBlush": "#E29886",
    "GoldTrim": "#F6C445",
    "NonLa": "#E6C46A",
    "EyeSpec": "#FFFFFF",
    "LensGlass": "#DCEBF2",
    "Dossier": "#FFF8EB",
}


# ---------------------------------------------------------------------------
# Scene cleanup (safe for live Blender MCP — keeps UI/addon alive)
# ---------------------------------------------------------------------------
def reset_scene_clean() -> bpy.types.Collection:
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for col in (
        bpy.data.meshes,
        bpy.data.armatures,
        bpy.data.actions,
        bpy.data.materials,
        bpy.data.images,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for item in list(col):
            col.remove(item)
    return scene.collection


# ---------------------------------------------------------------------------
# Procedural crisp textures (RGBA) saved to TEX_DIR & packed into .blend / .glb
# ---------------------------------------------------------------------------
def save_rgba_image(name: str, rgba: np.ndarray) -> bpy.types.Image:
    h, w, _ = rgba.shape
    path = os.path.join(TEX_DIR, f"{name}.png")
    img = bpy.data.images.new(name, width=w, height=h, alpha=True)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(np.flipud(rgba).astype(np.float32).ravel())
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()
    img.pack()
    return img


def generate_nonla_texture(size: int = 1024) -> bpy.types.Image:
    """Polar conical UV texture: crisp stylized Nón Lá Huế (clean golden straw + 12 hoops + 8 ribs)."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / (size - 1.0)
    dx = (x - 0.5) / 0.48
    dy = (y - 0.5) / 0.48
    r = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)

    base = np.array([232 / 255.0, 198 / 255.0, 108 / 255.0], dtype=np.float32)
    straw_hi = np.array([242 / 255.0, 214 / 255.0, 134 / 255.0], dtype=np.float32)
    rib_col = np.array([162 / 255.0, 128 / 255.0, 56 / 255.0], dtype=np.float32)
    rim_col = np.array([34 / 255.0, 28 / 255.0, 34 / 255.0], dtype=np.float32)

    # Very gentle radial palm leaf variation (no harsh vertical striping!)
    leaf_var = 0.5 + 0.5 * np.sin(ang * 24.0 + r * 6.0)
    col = base[None, None, :] * (0.97 + 0.03 * leaf_var[:, :, None]) + straw_hi[None, None, :] * (0.04 * leaf_var[:, :, None])

    # 12 crisp concentric bamboo hoops (vành nón) matching cartoon clarity
    ring_phase = np.abs(np.sin(r * 12.0 * math.pi))
    ring_mask = np.clip((0.12 - ring_phase) / 0.12, 0.0, 1.0) * (r > 0.06) * (r < 0.96)
    col = col * (1.0 - ring_mask[:, :, None] * 0.65) + rib_col[None, None, :] * (ring_mask[:, :, None] * 0.65)

    # 8 radial structural ribs
    spoke_phase = np.abs(np.sin(ang * 4.0))
    spoke_mask = np.clip((0.045 - spoke_phase) / 0.045, 0.0, 1.0) * (r > 0.08) * (r < 0.96)
    col = col * (1.0 - spoke_mask[:, :, None] * 0.38) + rib_col[None, None, :] * (spoke_mask[:, :, None] * 0.38)

    # Outer dark ink rim binding band
    rim_mask = np.clip((r - 0.96) / 0.02, 0.0, 1.0)
    col = col * (1.0 - rim_mask[:, :, None]) + rim_col[None, None, :] * rim_mask[:, :, None]

    rgba = np.ones((size, size, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(col, 0.0, 1.0)
    return save_rgba_image("tex_nonla", rgba)


def generate_aotac_texture(size: int = 512) -> bpy.types.Image:
    """Subtle Huế silk brocade (vân mây roundels) on deep indigo Áo Tấc."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    base = np.array([35 / 255.0, 38 / 255.0, 60 / 255.0], dtype=np.float32)
    pattern = np.array([48 / 255.0, 53 / 255.0, 82 / 255.0], dtype=np.float32)

    row = np.floor(y * 8.0) % 2.0
    gx = ((x * 8.0 + 0.5 * row) % 1.0) - 0.5
    gy = (y * 8.0) % 1.0 - 0.5
    rad = np.sqrt(gx * gx + gy * gy)
    medallion = np.clip(1.0 - np.abs(rad - 0.24) / 0.035, 0.0, 1.0) * 0.38

    col = base[None, None, :] * (1.0 - medallion[:, :, None]) + pattern[None, None, :] * medallion[:, :, None]
    rgba = np.ones((size, size, 4), dtype=np.float32)
    rgba[:, :, :3] = col
    return save_rgba_image("tex_aotac", rgba)


def generate_dossier_texture(size: int = 512) -> bpy.types.Image:
    """Archival dossier open pages ('HỒ SƠ' + sepia photo box + ruled lines)."""
    rgba = np.ones((size, size, 4), dtype=np.float32)
    paper = np.array([255 / 255.0, 246 / 255.0, 230 / 255.0], dtype=np.float32)
    ink = np.array([29 / 255.0, 27 / 255.0, 34 / 255.0], dtype=np.float32)
    sepia = np.array([218 / 255.0, 206 / 255.0, 178 / 255.0], dtype=np.float32)
    line_g = np.array([150 / 255.0, 148 / 255.0, 145 / 255.0], dtype=np.float32)
    red = np.array([158 / 255.0, 34 / 255.0, 24 / 255.0], dtype=np.float32)

    rgba[:, :, :3] = paper
    for px in range(size // 2 - 4, size // 2 + 4):
        rgba[:, px, :3] *= 0.85

    for ly in (130, 185, 240, 295):
        rgba[ly - 6 : ly + 6, 42:215, :3] = line_g

    rgba[95:255, 292:468, :3] = sepia
    rgba[95:104, 292:468, :3] = ink
    rgba[246:255, 292:468, :3] = ink
    rgba[95:255, 292:301, :3] = ink
    rgba[95:255, 459:468, :3] = ink

    rgba[325:348, 300:460, :3] = red
    rgba[360:378, 320:440, :3] = red

    rgba[:14, :, :3] = ink
    rgba[-14:, :, :3] = ink
    rgba[:, :14, :3] = ink
    rgba[:, -14:, :3] = ink
    return save_rgba_image("tex_dossier", rgba)


# ---------------------------------------------------------------------------
# Material builders (Clean Principled BSDF for glTF fidelity + stylized look)
# ---------------------------------------------------------------------------
def make_material(
    name: str,
    hex_col: str,
    *,
    roughness: float = 0.88,
    metallic: float = 0.0,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
    image: bpy.types.Image | None = None,
    double_sided: bool = False,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = not double_sided
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    lin_col = srgb_to_linear(hex_col)
    bsdf.inputs["Base Color"].default_value = lin_col
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Specular IOR Level"].default_value = 0.08 if metallic == 0 else 0.5
    if emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = lin_col
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    if image is not None:
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        tex_node.image = image
        tex_node.location = (-340, 260)
        nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    mat.diffuse_color = lin_col
    return mat


def build_materials() -> dict[str, bpy.types.Material]:
    tex_nonla = generate_nonla_texture(1024)
    tex_aotac = generate_aotac_texture(512)
    tex_dossier = generate_dossier_texture(512)
    return {
        "CreamFur": make_material("Mat_CreamFur", PALETTE["CreamFur"], roughness=0.92),
        "AoTacNavy": make_material("Mat_AoTacNavy", PALETTE["AoTacNavy"], roughness=0.88, image=tex_aotac, double_sided=True),
        "AoTacSide": make_material("Mat_AoTacSide", PALETTE["AoTacSide"], roughness=0.88, double_sided=True),
        "InkBlack": make_material("Mat_InkBlack", PALETTE["InkBlack"], roughness=0.55),
        "Crimson": make_material("Mat_Crimson", PALETTE["Crimson"], roughness=0.72),
        "CheekBlush": make_material("Mat_CheekBlush", PALETTE["CheekBlush"], roughness=0.95),
        "GoldTrim": make_material("Mat_GoldTrim", PALETTE["GoldTrim"], roughness=0.35, metallic=0.25),
        "NonLa": make_material("Mat_NonLa", PALETTE["NonLa"], roughness=0.85, image=tex_nonla, double_sided=True),
        "EyeSpec": make_material("Mat_EyeSpec", PALETTE["EyeSpec"], roughness=0.2, emission_strength=0.9),
        "LensGlass": make_material("Mat_LensGlass", PALETTE["LensGlass"], roughness=0.12, alpha=0.55, double_sided=True),
        "Dossier": make_material("Mat_Dossier", PALETTE["Dossier"], roughness=0.85, image=tex_dossier, double_sided=True),
    }


def add_material_slot(bm: bmesh.types.BMesh, mesh: bpy.types.Mesh, mat: bpy.types.Material) -> int:
    if mat.name not in mesh.materials:
        mesh.materials.append(mat)
    return list(mesh.materials).index(mat)


# ---------------------------------------------------------------------------
# Low-level clean quad geometry helpers (bmesh)
# ---------------------------------------------------------------------------
def bmesh_loft(
    bm: bmesh.types.BMesh,
    rings: list[list[Vector]],
    mat_idx: int,
    *,
    closed_u: bool = True,
    cap_start: bool = False,
    cap_end: bool = False,
    uv_layer=None,
    uv_v_start: float = 0.0,
    uv_v_end: float = 1.0,
) -> list[bmesh.types.BMVert]:
    vrings: list[list[bmesh.types.BMVert]] = []
    n_rings = len(rings)
    n_pts = len(rings[0])
    for ring in rings:
        vrings.append([bm.verts.new(p) for p in ring])

    all_verts = [v for r in vrings for v in r]
    seg_u = n_pts if closed_u else n_pts - 1
    for i in range(n_rings - 1):
        v0 = uv_v_start + (uv_v_end - uv_v_start) * (i / max(1, n_rings - 1))
        v1 = uv_v_start + (uv_v_end - uv_v_start) * ((i + 1) / max(1, n_rings - 1))
        for j in range(seg_u):
            jn = (j + 1) % n_pts
            verts = (vrings[i][j], vrings[i][jn], vrings[i + 1][jn], vrings[i + 1][j])
            f = bm.faces.new(verts)
            f.material_index = mat_idx
            f.smooth = True
            if uv_layer is not None:
                u0 = j / seg_u
                u1 = (j + 1) / seg_u
                uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
                for loop, uv in zip(f.loops, uvs):
                    loop[uv_layer].uv = uv

    def cap_ring(ring_verts: list[bmesh.types.BMVert], flip: bool, v_coord: float) -> None:
        center = sum((v.co for v in ring_verts), Vector((0, 0, 0))) / len(ring_verts)
        vc = bm.verts.new(center)
        all_verts.append(vc)
        for j in range(len(ring_verts)):
            jn = (j + 1) % len(ring_verts)
            tri = (vc, ring_verts[jn], ring_verts[j]) if flip else (vc, ring_verts[j], ring_verts[jn])
            f = bm.faces.new(tri)
            f.material_index = mat_idx
            f.smooth = True
            if uv_layer is not None:
                for loop in f.loops:
                    loop[uv_layer].uv = (0.5, v_coord)

    if cap_start:
        cap_ring(vrings[0], flip=True, v_coord=uv_v_start)
    if cap_end:
        cap_ring(vrings[-1], flip=False, v_coord=uv_v_end)
    return all_verts


def bmesh_uv_sphere_at(
    bm: bmesh.types.BMesh,
    center: Vector,
    radii: Vector,
    mat_idx: int,
    *,
    segs: int = 16,
    rings: int = 10,
    rot: Euler | None = None,
) -> list[bmesh.types.BMVert]:
    m = Matrix.Translation(center) @ (rot.to_matrix().to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((radii.x, radii.y, radii.z, 1.0))
    res = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=m)
    verts = res["verts"]
    vset = set(verts)
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx
            f.smooth = True
    return verts


def bmesh_tube_along_points(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii: list[float] | list[tuple[float, float]],
    mat_idx: int,
    *,
    segs: int = 14,
    cap_start: bool = True,
    cap_end: bool = True,
    uv_layer=None,
) -> list[bmesh.types.BMVert]:
    rings: list[list[Vector]] = []
    prev_n = None
    for idx, p in enumerate(pts):
        if idx == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif idx == len(pts) - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            tan = (pts[idx + 1] - pts[idx - 1]).normalized()
        if tan.length < 1e-6:
            tan = Vector((0, 0, 1))

        if prev_n is None:
            up = Vector((0, -1, 0)) if abs(tan.dot(Vector((0, -1, 0)))) < 0.9 else Vector((1, 0, 0))
            n1 = tan.cross(up).normalized()
        else:
            n1 = prev_n - tan * prev_n.dot(tan)
            n1 = n1.normalized() if n1.length > 1e-5 else tan.cross(Vector((0, 0, 1))).normalized()
        n2 = tan.cross(n1).normalized()
        prev_n = n1

        r = radii[idx]
        rx, ry = (r, r) if isinstance(r, (int, float)) else r
        ring = []
        for s in range(segs):
            a = (2.0 * math.pi * s) / segs
            offset = n1 * (math.cos(a) * rx) + n2 * (math.sin(a) * ry)
            ring.append(p + offset)
        rings.append(ring)

    return bmesh_loft(bm, rings, mat_idx, closed_u=True, cap_start=cap_start, cap_end=cap_end, uv_layer=uv_layer)


def assign_flat_box_uv(bm: bmesh.types.BMesh, uv_layer, scale: float = 2.0) -> None:
    for f in bm.faces:
        if any(l[uv_layer].uv.length_squared > 1e-6 for l in f.loops):
            continue
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for l in f.loops:
            c = l.vert.co
            if az >= ax and az >= ay:
                l[uv_layer].uv = (c.x * scale + 0.5, c.y * scale + 0.5)
            elif ay >= ax:
                l[uv_layer].uv = (c.x * scale + 0.5, c.z * scale + 0.5)
            else:
                l[uv_layer].uv = (c.y * scale + 0.5, c.z * scale + 0.5)


# ---------------------------------------------------------------------------
# Skeleton specification (Clean anatomical FK hierarchy, 33 bones)
# ---------------------------------------------------------------------------
def build_armature(col: bpy.types.Collection) -> bpy.types.Object:
    arm_data = bpy.data.armatures.new("MeoMe_Armature")
    arm_data.display_type = "OCTAHEDRAL"
    arm_obj = bpy.data.objects.new("MeoMe_Rig", arm_data)
    col.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)

    with bpy.context.temp_override(active_object=arm_obj, object=arm_obj, selected_objects=[arm_obj]):
        bpy.ops.object.mode_set(mode="EDIT")
        eb = arm_data.edit_bones

        def add_bone(
            name: str,
            head: tuple[float, float, float],
            tail: tuple[float, float, float],
            parent: str | None = None,
            connected: bool = False,
            roll: float = 0.0,
        ) -> bpy.types.EditBone:
            b = eb.new(name)
            b.head = Vector(head)
            b.tail = Vector(tail)
            b.roll = roll
            if parent:
                b.parent = eb[parent]
                b.use_connect = connected
            return b

        add_bone("Root", (0, 0, 0.0), (0, 0, 0.12))
        add_bone("Pelvis", (0, 0, 0.18), (0, 0, 0.26), "Root")
        add_bone("Spine", (0, 0, 0.26), (0, 0, 0.34), "Pelvis", connected=True)
        add_bone("Chest", (0, 0, 0.34), (0, 0, 0.42), "Spine", connected=True)
        add_bone("Neck", (0, 0, 0.42), (0, 0, 0.47), "Chest", connected=True)
        add_bone("Head", (0, 0, 0.47), (0, 0, 0.74), "Neck", connected=True)
        add_bone("Hat", (0, 0, 0.715), (0, 0, 0.99), "Head")

        add_bone("Ear_L", (0.115, 0.01, 0.70), (0.155, 0.01, 0.765), "Head")
        add_bone("Ear_R", (-0.115, 0.01, 0.70), (-0.155, 0.01, 0.765), "Head")

        # Arms modeled in relaxed 42-deg A-pose; L = +X, R = -X
        for sgn, side in ((1.0, "L"), (-1.0, "R")):
            sh = (sgn * 0.088, -0.004, 0.388)
            ua = (sgn * 0.124, -0.006, 0.382)
            fa = (sgn * 0.178, -0.014, 0.305)
            ha = (sgn * 0.222, -0.028, 0.236)
            ht = (sgn * 0.252, -0.036, 0.194)
            add_bone(f"Shoulder_{side}", sh, ua, "Chest")
            add_bone(f"UpperArm_{side}", ua, fa, f"Shoulder_{side}", connected=True)
            add_bone(f"Forearm_{side}", fa, ha, f"UpperArm_{side}", connected=True)
            add_bone(f"Hand_{side}", ha, ht, f"Forearm_{side}", connected=True)

        for sgn, side in ((1.0, "L"), (-1.0, "R")):
            th = (sgn * 0.062, 0.0, 0.175)
            kn = (sgn * 0.062, -0.004, 0.102)
            an = (sgn * 0.062, 0.0, 0.044)
            to = (sgn * 0.066, -0.065, 0.018)
            add_bone(f"Thigh_{side}", th, kn, "Pelvis")
            add_bone(f"Shin_{side}", kn, an, f"Thigh_{side}", connected=True)
            add_bone(f"Foot_{side}", an, to, f"Shin_{side}", connected=True)

        add_bone("Coat_F", (0.0, -0.085, 0.20), (0.0, -0.105, 0.085), "Pelvis")
        add_bone("Coat_B", (0.0, 0.085, 0.20), (0.0, 0.105, 0.085), "Pelvis")
        add_bone("Coat_L", (0.105, 0.0, 0.20), (0.135, 0.0, 0.085), "Pelvis")
        add_bone("Coat_R", (-0.105, 0.0, 0.20), (-0.135, 0.0, 0.085), "Pelvis")

        # Iconic curved cat tail reaching clearly past -X flank from front & back
        add_bone("Tail_01", (0.0, 0.095, 0.162), (-0.140, 0.074, 0.148), "Pelvis")
        add_bone("Tail_02", (-0.140, 0.074, 0.148), (-0.292, 0.022, 0.194), "Tail_01", connected=True)
        add_bone("Tail_03", (-0.292, 0.022, 0.194), (-0.334, -0.018, 0.354), "Tail_02", connected=True)
        add_bone("Tail_04", (-0.334, -0.018, 0.354), (-0.214, -0.014, 0.368), "Tail_03", connected=True)

        add_bone("PropBone_Magnifier", (0.242, -0.036, 0.215), (0.242, -0.11, 0.28), "Hand_L")
        add_bone("PropBone_Archive", (0.0, -0.16, 0.30), (0.0, -0.22, 0.36), "Chest")

        bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def set_vert_weights(obj: bpy.types.Object, weights_per_vert: list[dict[str, float]]) -> None:
    vgroups: dict[str, bpy.types.VertexGroup] = {}
    for idx, wmap in enumerate(weights_per_vert):
        items = sorted(((k, max(0.0, v)) for k, v in wmap.items() if v > 1e-4), key=lambda kv: -kv[1])[:4]
        tot = sum(v for _, v in items)
        if tot <= 1e-6:
            items = [("Root", 1.0)]
            tot = 1.0
        for bname, val in items:
            vg = vgroups.get(bname)
            if vg is None:
                vg = obj.vertex_groups.get(bname) or obj.vertex_groups.new(name=bname)
                vgroups[bname] = vg
            vg.add([idx], val / tot, "REPLACE")


# ---------------------------------------------------------------------------
# Part 1: MeoMe_Body
# ---------------------------------------------------------------------------
def create_body_mesh(
    col: bpy.types.Collection,
    arm: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("MeoMe_BodyMesh")
    obj = bpy.data.objects.new("MeoMe_Body", mesh)
    col.objects.link(obj)
    obj.parent = arm

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    m_navy = add_material_slot(bm, mesh, mats["AoTacNavy"])
    m_side = add_material_slot(bm, mesh, mats["AoTacSide"])
    m_cream = add_material_slot(bm, mesh, mats["CreamFur"])
    m_crimson = add_material_slot(bm, mesh, mats["Crimson"])
    m_ink = add_material_slot(bm, mesh, mats["InkBlack"])
    m_gold = add_material_slot(bm, mesh, mats["GoldTrim"])

    vert_bone_hint: dict[bmesh.types.BMVert, str] = {}

    def tag(verts: list[bmesh.types.BMVert], bname: str) -> None:
        for v in verts:
            vert_bone_hint[v] = bname

    n_u = 32
    profile = [
        (0.088, 0.150, 0.118),
        (0.072, 0.168, 0.130),
        (0.115, 0.162, 0.126),
        (0.165, 0.154, 0.121),
        (0.215, 0.146, 0.116),
        (0.265, 0.140, 0.111),
        (0.315, 0.135, 0.107),
        (0.365, 0.126, 0.101),
        (0.398, 0.110, 0.089),
        (0.415, 0.080, 0.075),
        (0.440, 0.075, 0.071),
    ]
    tunic_rings = [[Vector((math.cos(2.0 * math.pi * s / n_u) * rx, math.sin(2.0 * math.pi * s / n_u) * ry, z)) for s in range(n_u)] for z, rx, ry in profile]

    v_tunic = bmesh_loft(bm, tunic_rings, m_navy, closed_u=True, cap_start=True, cap_end=True, uv_layer=uv_layer)
    bm.faces.ensure_lookup_table()
    tunic_set = set(v_tunic)
    for f in bm.faces:
        if all(v in tunic_set for v in f.verts):
            cen = f.calc_center_median()
            if 0.070 <= cen.z <= 0.214 and abs(math.atan2(abs(cen.y), abs(cen.x))) < math.radians(32.0):
                f.material_index = m_side
    tag(v_tunic, "TUNIC")

    collar_pts = [
        Vector((-0.072, -0.025, 0.428)),
        Vector((-0.048, -0.064, 0.422)),
        Vector((0.0, -0.075, 0.420)),
        Vector((0.048, -0.064, 0.422)),
        Vector((0.072, -0.025, 0.428)),
        Vector((0.055, 0.052, 0.432)),
        Vector((0.0, 0.071, 0.434)),
        Vector((-0.055, 0.052, 0.432)),
        Vector((-0.072, -0.025, 0.428)),
    ]
    v_strap = bmesh_tube_along_points(bm, collar_pts, [0.008] * len(collar_pts), m_crimson, segs=10, cap_start=False, cap_end=False)
    tag(v_strap, "Neck")

    # Slim quai nón crimson silk straps hugging cleanly outside the wider cheeks up into the tilted hat brim
    hat_roll = math.radians(-7.5)
    for sgn in (1.0, -1.0):
        brim_dz = sgn * 0.18 * math.sin(hat_roll)
        q_pts = [
            Vector((sgn * 0.062, -0.056, 0.428)),
            Vector((sgn * 0.158, -0.032, 0.492)),
            Vector((sgn * 0.204, -0.006, 0.585)),
            Vector((sgn * 0.192, 0.018, 0.692 + brim_dz)),
        ]
        vq = bmesh_tube_along_points(bm, q_pts, [0.0055] * len(q_pts), m_crimson, segs=10)
        tag(vq, "QUAI")

    for bx, by, bz in (
        (0.012, -0.080, 0.414),
        (0.056, -0.095, 0.372),
        (0.090, -0.090, 0.328),
        (0.098, -0.092, 0.282),
    ):
        vb = bmesh_uv_sphere_at(bm, Vector((bx, by, bz)), Vector((0.0125, 0.0095, 0.0125)), m_gold, segs=12, rings=8)
        tag(vb, "Chest")

    for sgn, side in ((1.0, "L"), (-1.0, "R")):
        arm_pts = [
            Vector((sgn * 0.088, -0.004, 0.388)),
            Vector((sgn * 0.118, -0.006, 0.376)),
            Vector((sgn * 0.148, -0.010, 0.344)),
            Vector((sgn * 0.178, -0.014, 0.305)),
            Vector((sgn * 0.200, -0.021, 0.270)),
            Vector((sgn * 0.220, -0.028, 0.238)),
        ]
        arm_rad = [0.047, 0.048, 0.048, 0.049, 0.052, 0.055]
        v_sl = bmesh_tube_along_points(bm, arm_pts, arm_rad, m_navy, segs=18, cap_start=True, cap_end=True, uv_layer=uv_layer)
        tag(v_sl, f"ARM_{side}")

        paw_center = Vector((sgn * 0.234, -0.031, 0.214))
        v_paw = bmesh_uv_sphere_at(bm, paw_center, Vector((0.040, 0.035, 0.040)), m_cream, segs=16, rings=10, rot=Euler((0, sgn * 0.65, 0), "XYZ"))
        v_th = bmesh_uv_sphere_at(bm, paw_center + Vector((-sgn * 0.019, -0.022, 0.014)), Vector((0.015, 0.015, 0.020)), m_cream, segs=10, rings=6, rot=Euler((0.3, sgn * 0.2, 0), "XYZ"))
        tag(v_paw + v_th, f"Hand_{side}")

    for sgn, side in ((1.0, "L"), (-1.0, "R")):
        leg_pts = [Vector((sgn * 0.062, 0.0, 0.175)), Vector((sgn * 0.062, -0.002, 0.108)), Vector((sgn * 0.062, 0.0, 0.048))]
        v_leg = bmesh_tube_along_points(bm, leg_pts, [0.036, 0.034, 0.032], m_cream, segs=14)
        tag(v_leg, f"LEG_{side}")

        toe_yaw = sgn * 0.14
        v_sole = bmesh_uv_sphere_at(bm, Vector((sgn * 0.066, -0.020, 0.008)), Vector((0.052, 0.070, 0.008)), m_ink, segs=18, rings=8, rot=Euler((0, 0, toe_yaw), "XYZ"))
        v_shoe = bmesh_uv_sphere_at(bm, Vector((sgn * 0.066, -0.022, 0.028)), Vector((0.050, 0.068, 0.025)), m_crimson, segs=18, rings=10, rot=Euler((0, 0, toe_yaw), "XYZ"))
        for v in v_sole + v_shoe:
            if v.co.z < 0.000:
                v.co.z = 0.000
        tag(v_sole + v_shoe, f"Foot_{side}")

    # Iconic smooth rounded J-curl cat tail sweeping clearly past viewer-left arm (-X) like neutral.png!
    tail_pts = [
        Vector((0.0, 0.095, 0.162)),
        Vector((-0.070, 0.090, 0.150)),
        Vector((-0.148, 0.072, 0.148)),
        Vector((-0.228, 0.048, 0.162)),
        Vector((-0.292, 0.022, 0.194)),
        Vector((-0.332, 0.002, 0.244)),
        Vector((-0.344, -0.012, 0.300)),
        Vector((-0.334, -0.018, 0.354)),
        Vector((-0.306, -0.020, 0.394)),
        Vector((-0.264, -0.020, 0.408)),
        Vector((-0.228, -0.018, 0.394)),
        Vector((-0.214, -0.014, 0.368)),
    ]
    tail_r = [0.030, 0.030, 0.029, 0.029, 0.028, 0.028, 0.027, 0.026, 0.025, 0.024, 0.022, 0.020]
    v_tail = bmesh_tube_along_points(bm, tail_pts, tail_r, m_cream, segs=18, cap_start=True, cap_end=True)
    v_tip = bmesh_uv_sphere_at(bm, tail_pts[-1], Vector((0.021, 0.021, 0.021)), m_cream, segs=12, rings=8)
    tag(v_tail + v_tip, "TAIL")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    assign_flat_box_uv(bm, uv_layer, scale=1.5)
    bm.verts.ensure_lookup_table()
    # CRITICAL: capture integer indices BEFORE bm.to_mesh(mesh)!
    hint_by_idx: dict[int, str] = {v.index: h for v, h in vert_bone_hint.items()}
    bm.to_mesh(mesh)
    bm.free()

    weights: list[dict[str, float]] = []
    tail_centers = [
        ("Tail_01", Vector((-0.070, 0.085, 0.155))),
        ("Tail_02", Vector((-0.228, 0.045, 0.168))),
        ("Tail_03", Vector((-0.336, -0.010, 0.295))),
        ("Tail_04", Vector((-0.256, -0.018, 0.396))),
    ]
    for i, v in enumerate(mesh.vertices):
        h = hint_by_idx.get(i, "")
        co = v.co
        if h == "QUAI":
            k = smoothstep(0.425, 0.560, co.z)
            weights.append({"Neck": 1.0 - k, "Head": k})
        elif h == "TUNIC":
            z = co.z
            if z < 0.235:
                coat_k = 1.0 - smoothstep(0.10, 0.23, z)
                wf, wb, wl, wr = max(0.0, -co.y), max(0.0, co.y), max(0.0, co.x), max(0.0, -co.x)
                tot_dir = wf + wb + wl + wr + 1e-5
                weights.append({
                    "Pelvis": 1.0 - coat_k,
                    "Coat_F": coat_k * (wf / tot_dir),
                    "Coat_B": coat_k * (wb / tot_dir),
                    "Coat_L": coat_k * (wl / tot_dir),
                    "Coat_R": coat_k * (wr / tot_dir),
                })
            elif z < 0.325:
                k = smoothstep(0.235, 0.325, z)
                weights.append({"Pelvis": 1.0 - k, "Spine": k})
            elif z < 0.402:
                k = smoothstep(0.325, 0.402, z)
                weights.append({"Spine": 1.0 - k, "Chest": k})
            else:
                k = smoothstep(0.402, 0.440, z)
                weights.append({"Chest": 1.0 - k, "Neck": k})
        elif h.startswith("ARM_"):
            side = h.split("_")[1]
            ax = abs(co.x)
            if ax < 0.125:
                k = smoothstep(0.088, 0.125, ax)
                weights.append({"Chest": (1.0 - k) * 0.65, f"Shoulder_{side}": (1.0 - k) * 0.35 + k * 0.45, f"UpperArm_{side}": k * 0.55})
            elif ax < 0.180:
                k = smoothstep(0.125, 0.180, ax)
                weights.append({f"UpperArm_{side}": 1.0 - k * 0.7, f"Forearm_{side}": k * 0.7})
            else:
                k = smoothstep(0.180, 0.222, ax)
                weights.append({f"UpperArm_{side}": (1.0 - k) * 0.3, f"Forearm_{side}": 1.0 - k * 0.85, f"Hand_{side}": k * 0.85})
        elif h.startswith("LEG_"):
            side = h.split("_")[1]
            if co.z > 0.102:
                k = smoothstep(0.102, 0.175, co.z)
                weights.append({f"Thigh_{side}": k, f"Shin_{side}": 1.0 - k})
            else:
                k = smoothstep(0.045, 0.102, co.z)
                weights.append({f"Shin_{side}": k, f"Foot_{side}": 1.0 - k})
        elif h == "TAIL":
            wmap = {}
            for bn, bc in tail_centers:
                d = (co - bc).length
                wmap[bn] = math.exp(-(d * d) / (0.072 * 0.072))
            if co.x > -0.04:
                wmap["Pelvis"] = 0.5
            weights.append(wmap)
        elif h in ("Neck", "Chest", "Hand_L", "Hand_R", "Foot_L", "Foot_R"):
            weights.append({h: 1.0})
        else:
            weights.append({"Tail_04": 1.0})

    set_vert_weights(obj, weights)
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return obj


# ---------------------------------------------------------------------------
# Part 2: MeoMe_Head (Skull, Cat Ears, Expressive Facial Rig + 11 Shape Keys)
# ---------------------------------------------------------------------------
def head_front_y(x: float, z: float, rx: float = 0.194, ry: float = 0.162, rz: float = 0.164, zc: float = 0.592) -> float:
    inside = max(0.02, 1.0 - (x / rx) ** 2 - ((z - zc) / rz) ** 2)
    return -ry * math.sqrt(inside)


def head_surface_normal(x: float, z: float, rx: float = 0.194, ry: float = 0.162, rz: float = 0.164, zc: float = 0.592) -> Vector:
    y = head_front_y(x, z, rx, ry, rz, zc)
    return Vector((x / (rx * rx), y / (ry * ry), (z - zc) / (rz * rz))).normalized()


def place_curved_disc(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    rad_x: float,
    rad_z: float,
    offset: float,
    mat_idx: int,
    *,
    segs: int = 16,
) -> list[bmesh.types.BMVert]:
    n0 = head_surface_normal(cx, cz)
    t_x = Vector((0, 0, 1)).cross(n0)
    t_x = t_x.normalized() if t_x.length > 1e-5 else Vector((1, 0, 0))
    t_z = n0.cross(t_x).normalized()

    def proj(u: float, v: float) -> Vector:
        approx = Vector((cx, head_front_y(cx, cz), cz)) + t_x * u + t_z * v
        y_s = head_front_y(approx.x, approx.z)
        n_s = head_surface_normal(approx.x, approx.z)
        return Vector((approx.x, y_s, approx.z)) + n_s * offset

    verts: list[bmesh.types.BMVert] = []
    vc = bm.verts.new(proj(0.0, 0.0))
    verts.append(vc)
    ring = [bm.verts.new(proj(math.cos(2 * math.pi * i / segs) * rad_x, math.sin(2 * math.pi * i / segs) * rad_z)) for i in range(segs)]
    verts.extend(ring)
    for i in range(segs):
        f = bm.faces.new((vc, ring[i], ring[(i + 1) % segs]))
        f.material_index = mat_idx
        f.smooth = True
    return verts


def create_head_mesh(
    col: bpy.types.Collection,
    arm: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("MeoMe_HeadMesh")
    obj = bpy.data.objects.new("MeoMe_Head", mesh)
    col.objects.link(obj)
    obj.parent = arm

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    m_cream = add_material_slot(bm, mesh, mats["CreamFur"])
    m_ink = add_material_slot(bm, mesh, mats["InkBlack"])
    m_blush = add_material_slot(bm, mesh, mats["CheekBlush"])
    m_crimson = add_material_slot(bm, mesh, mats["Crimson"])
    m_spec = add_material_slot(bm, mesh, mats["EyeSpec"])

    rx, ry, rz, zc = 0.194, 0.162, 0.164, 0.592

    res = bmesh.ops.create_cube(bm, size=1.0)
    skull_verts = res["verts"]
    bmesh.ops.subdivide_edges(bm, edges=list({e for v in skull_verts for e in v.link_edges}), cuts=4, use_grid_fill=True)
    for v in bm.verts:
        p = v.co.normalized()
        v.co = Vector((p.x * rx, p.y * ry, p.z * rz + zc))
    for f in bm.faces:
        f.material_index = m_cream
        f.smooth = True

    ear_verts_map: dict[str, list[bmesh.types.BMVert]] = {"L": [], "R": []}
    for sgn, side in ((1.0, "L"), (-1.0, "R")):
        # Tucked neatly under the tilted nón lá crown so ears stay cute without awkwardly piercing the brim
        base_c = Vector((sgn * 0.112, 0.022, 0.698))
        tilt = Euler((0.12, sgn * 0.36, -sgn * 0.10), "XYZ").to_matrix()
        er_rings = []
        for erx, ery, h in ((0.036, 0.026, 0.0), (0.026, 0.020, 0.024), (0.013, 0.010, 0.044), (0.004, 0.004, 0.056)):
            ring = [base_c + tilt @ Vector((math.cos(2 * math.pi * s / 10) * erx, math.sin(2 * math.pi * s / 10) * ery, h)) for s in range(10)]
            er_rings.append(ring)
        ev = bmesh_loft(bm, er_rings, m_cream, closed_u=True, cap_end=True, uv_layer=uv_layer)
        ear_verts_map[side].extend(ev)

    for sgn in (1.0, -1.0):
        place_curved_disc(bm, sgn * 0.114, 0.556, 0.032, 0.018, 0.0020, m_blush, segs=18)
        for wz, tilt_z in ((0.578, 0.010), (0.555, -0.008)):
            w0 = Vector((sgn * 0.156, -0.068, wz))
            w1 = Vector((sgn * 0.254, -0.054, wz + tilt_z))
            bmesh_tube_along_points(bm, [w0, w1], [0.0034, 0.0022], m_ink, segs=6)

    nose_c = Vector((0.0, head_front_y(0.0, 0.580) - 0.003, 0.580))
    bmesh_uv_sphere_at(bm, nose_c, Vector((0.015, 0.006, 0.011)), m_crimson, segs=10, rings=6)

    normal_eyes: list[bmesh.types.BMVert] = []
    shock_eyes: list[bmesh.types.BMVert] = []
    closed_eyes_L: list[bmesh.types.BMVert] = []
    closed_eyes_R: list[bmesh.types.BMVert] = []
    brows_L: list[bmesh.types.BMVert] = []
    brows_R: list[bmesh.types.BMVert] = []

    for sgn, side in ((1.0, "L"), (-1.0, "R")):
        ex = sgn * 0.062
        ez = 0.608
        normal_eyes.extend(place_curved_disc(bm, ex, ez, 0.025, 0.026, 0.0026, m_ink, segs=20))
        normal_eyes.extend(place_curved_disc(bm, ex + 0.007, ez + 0.008, 0.008, 0.008, 0.0039, m_spec, segs=12))

        shk = []
        shk.extend(place_curved_disc(bm, ex, ez, 0.036, 0.038, 0.0022, m_ink, segs=20))
        shk.extend(place_curved_disc(bm, ex, ez, 0.030, 0.032, 0.0030, m_spec, segs=20))
        shk.extend(place_curved_disc(bm, ex, ez, 0.012, 0.013, 0.0038, m_ink, segs=14))
        shk.extend(place_curved_disc(bm, ex + 0.004, ez + 0.004, 0.004, 0.004, 0.0046, m_spec, segs=8))
        shock_eyes.extend(shk)

        arc_pts = []
        for i in range(7):
            u = (i / 6.0) * 2.0 - 1.0
            ax = ex + u * 0.025
            az = ez - 0.003 - 0.008 * (1.0 - u * u)
            arc_pts.append(Vector((ax, head_front_y(ax, az) - 0.0032, az)))
        cl = bmesh_tube_along_points(bm, arc_pts, [0.0045] * len(arc_pts), m_ink, segs=8)
        (closed_eyes_L if side == "L" else closed_eyes_R).extend(cl)

        br_pts = [
            Vector((ex - 0.022, head_front_y(ex - 0.022, ez + 0.042) - 0.0032, ez + 0.042)),
            Vector((ex, head_front_y(ex, ez + 0.045) - 0.0032, ez + 0.045)),
            Vector((ex + 0.022, head_front_y(ex + 0.022, ez + 0.042) - 0.0032, ez + 0.042)),
        ]
        br = bmesh_tube_along_points(bm, br_pts, [0.0042] * 3, m_ink, segs=8)
        (brows_L if side == "L" else brows_R).extend(br)

    cat_mouth: list[bmesh.types.BMVert] = []
    for sgn in (1.0, -1.0):
        pts = []
        for i in range(9):
            t = i / 8.0
            mx = sgn * (0.001 + t * 0.024)
            mz = 0.566 - 0.015 * math.sin(t * math.pi)
            pts.append(Vector((mx, head_front_y(mx, mz) - 0.0028, mz)))
        cat_mouth.extend(bmesh_tube_along_points(bm, pts, [0.0038] * len(pts), m_ink, segs=8))

    talk_mouth = []
    talk_mouth.extend(place_curved_disc(bm, 0.0, 0.548, 0.024, 0.020, 0.0024, m_ink, segs=18))
    talk_mouth.extend(place_curved_disc(bm, 0.0, 0.548, 0.018, 0.015, 0.0032, m_crimson, segs=18))

    o_mouth = []
    o_mouth.extend(place_curved_disc(bm, 0.0, 0.542, 0.026, 0.036, 0.0024, m_ink, segs=20))
    o_mouth.extend(place_curved_disc(bm, 0.0, 0.542, 0.020, 0.029, 0.0032, m_crimson, segs=20))

    smile_mouth = []
    smile_mouth.extend(place_curved_disc(bm, 0.0, 0.552, 0.028, 0.016, 0.0024, m_ink, segs=18))
    smile_mouth.extend(place_curved_disc(bm, 0.0, 0.551, 0.022, 0.011, 0.0032, m_crimson, segs=18))

    wavy_pts = [
        Vector(((i / 10.0 * 2.0 - 1.0) * 0.028, head_front_y((i / 10.0 * 2.0 - 1.0) * 0.028, 0.552) - 0.0030, 0.552 + 0.005 * math.sin((i / 10.0 * 2.0 - 1.0) * math.pi * 1.5)))
        for i in range(11)
    ]
    wavy_mouth = bmesh_tube_along_points(bm, wavy_pts, [0.0038] * len(wavy_pts), m_ink, segs=8)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    assign_flat_box_uv(bm, uv_layer, scale=2.0)

    bm.verts.ensure_lookup_table()
    idx_normal_eyes = [v.index for v in normal_eyes]
    idx_shock_eyes = [v.index for v in shock_eyes]
    idx_cl_L = [v.index for v in closed_eyes_L]
    idx_cl_R = [v.index for v in closed_eyes_R]
    idx_br_L = [v.index for v in brows_L]
    idx_br_R = [v.index for v in brows_R]
    idx_cat_mouth = [v.index for v in cat_mouth]
    idx_talk_mouth = [v.index for v in talk_mouth]
    idx_o_mouth = [v.index for v in o_mouth]
    idx_smile_mouth = [v.index for v in smile_mouth]
    idx_wavy_mouth = [v.index for v in wavy_mouth]
    idx_ear_L = {v.index for v in ear_verts_map["L"]}
    idx_ear_R = {v.index for v in ear_verts_map["R"]}

    bm.to_mesh(mesh)
    bm.free()

    TUCK_BACK = Vector((0.0, 0.024, 0.0))
    orig_co = [v.co.copy() for v in mesh.vertices]

    hidden_at_basis = set(idx_shock_eyes + idx_cl_L + idx_cl_R + idx_br_L + idx_br_R + idx_talk_mouth + idx_o_mouth + idx_smile_mouth + idx_wavy_mouth)
    for i in hidden_at_basis:
        mesh.vertices[i].co = orig_co[i] + TUCK_BACK

    obj.shape_key_add(name="Basis", from_mix=False)

    def add_sk(name: str, show_idxs: list[int] = (), hide_idxs: list[int] = (), custom_fn=None) -> bpy.types.ShapeKey:
        sk = obj.shape_key_add(name=name, from_mix=False)
        for i in show_idxs:
            sk.data[i].co = orig_co[i]
        for i in hide_idxs:
            sk.data[i].co = orig_co[i] + TUCK_BACK
        if custom_fn is not None:
            custom_fn(sk)
        return sk

    add_sk("Hide_NormalEyes", hide_idxs=idx_normal_eyes)
    add_sk("Hide_CatMouth", hide_idxs=idx_cat_mouth)
    add_sk("Mouth_Open", show_idxs=idx_talk_mouth, hide_idxs=idx_cat_mouth)
    add_sk("Mouth_O", show_idxs=idx_o_mouth, hide_idxs=idx_cat_mouth)
    add_sk("Mouth_Smile", show_idxs=idx_smile_mouth, hide_idxs=idx_cat_mouth)
    add_sk("Mouth_Wavy", show_idxs=idx_wavy_mouth, hide_idxs=idx_cat_mouth)
    add_sk("Eyes_Shock", show_idxs=idx_shock_eyes, hide_idxs=idx_normal_eyes)
    add_sk("Blink", show_idxs=idx_cl_L + idx_cl_R, hide_idxs=idx_normal_eyes)
    add_sk("Wink_L", show_idxs=idx_cl_L, hide_idxs=[i for i in idx_normal_eyes if orig_co[i].x > 0])

    def slant_sad(sk: bpy.types.ShapeKey) -> None:
        for i in idx_br_L + idx_br_R:
            p = orig_co[i].copy()
            sgn = 1.0 if p.x > 0 else -1.0
            dist_from_center = abs(p.x) - 0.058
            p.z += -0.008 * (dist_from_center / 0.022) * sgn
            sk.data[i].co = p

    def slant_focused(sk: bpy.types.ShapeKey) -> None:
        for i in idx_br_R:
            p = orig_co[i].copy()
            dist_from_center = abs(p.x) - 0.058
            p.z += 0.007 * (dist_from_center / 0.022)
            sk.data[i].co = p

    add_sk("Brows_Question", custom_fn=slant_sad)
    add_sk("Brows_Focused", custom_fn=slant_focused)

    weights: list[dict[str, float]] = []
    for i, v in enumerate(mesh.vertices):
        if i in idx_ear_L:
            k = smoothstep(0.708, 0.750, v.co.z)
            weights.append({"Head": 1.0 - k, "Ear_L": k})
        elif i in idx_ear_R:
            k = smoothstep(0.708, 0.750, v.co.z)
            weights.append({"Head": 1.0 - k, "Ear_R": k})
        else:
            weights.append({"Head": 1.0})

    set_vert_weights(obj, weights)
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return obj


# ---------------------------------------------------------------------------
# Part 3: MeoMe_NonLa (Raised + pitched -10.5 deg BACK so face & eyes stay open & bright!)
# ---------------------------------------------------------------------------
def create_nonla_mesh(
    col: bpy.types.Collection,
    arm: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("MeoMe_NonLaMesh")
    obj = bpy.data.objects.new("MeoMe_NonLa", mesh)
    col.objects.link(obj)
    obj.parent = arm

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    m_nonla = add_material_slot(bm, mesh, mats["NonLa"])
    m_ink = add_material_slot(bm, mesh, mats["InkBlack"])

    # Pitch -7.5 deg around X keeps face & eyes bright without floating far back;
    # Jaunty roll -7.5 deg around Y matches neutral.png's signature "đội nón hơi lệch"!
    hat_pivot = Vector((0.0, 0.016, 0.692))
    hat_tilt = Euler((math.radians(-7.5), math.radians(-7.5), math.radians(1.5)), "XYZ").to_matrix()

    n_u = 40
    # Straight conical Huế Nón Lá slope tapering cleanly to a crisp point (no bulbous tip lump!)
    outer_radii = [0.002, 0.048, 0.118, 0.194, 0.268, 0.326, 0.352]
    outer_h = [0.318, 0.274, 0.212, 0.145, 0.079, 0.025, 0.004]
    rings_pts: list[list[Vector]] = []

    def add_polar_ring(r: float, z: float) -> list[Vector]:
        return [hat_pivot + hat_tilt @ Vector((math.cos(2 * math.pi * s / n_u) * r, math.sin(2 * math.pi * s / n_u) * r, z)) for s in range(n_u)]

    for r, h in zip(outer_radii, outer_h):
        rings_pts.append(add_polar_ring(r, h))
    rings_pts.append(add_polar_ring(0.352, -0.004))
    for r, h in reversed(list(zip(outer_radii, [max(0.0, hv - 0.007) for hv in outer_h]))):
        rings_pts.append(add_polar_ring(r, h))

    bmesh_loft(bm, rings_pts, m_nonla, closed_u=True, cap_start=True, cap_end=True, uv_layer=uv_layer)

    bm.verts.ensure_lookup_table()
    inv_tilt = hat_tilt.inverted()
    for f in bm.faces:
        for l in f.loops:
            local = inv_tilt @ (l.vert.co - hat_pivot)
            u = 0.5 + (local.x / 0.352) * 0.48
            v = 0.5 + (local.y / 0.352) * 0.48
            l[uv_layer].uv = (u, v)

    rim_loop = add_polar_ring(0.351, 0.0)
    rim_loop.append(rim_loop[0])
    bmesh_tube_along_points(bm, rim_loop, [0.0056] * len(rim_loop), m_ink, segs=8, cap_start=False, cap_end=False)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    set_vert_weights(obj, [{"Hat": 1.0} for _ in mesh.vertices])
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return obj


# ---------------------------------------------------------------------------
# Part 4: Modular Props
# ---------------------------------------------------------------------------
def create_magnifier_obj(
    col: bpy.types.Collection,
    arm: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("Prop_MagnifierMesh")
    obj = bpy.data.objects.new("Prop_Magnifier", mesh)
    col.objects.link(obj)
    obj.parent = arm

    bm = bmesh.new()
    m_gold = add_material_slot(bm, mesh, mats["GoldTrim"])
    m_crimson = add_material_slot(bm, mesh, mats["Crimson"])
    m_glass = add_material_slot(bm, mesh, mats["LensGlass"])

    # Anchored right at Hand_L paw center (0.234, -0.031, 0.218) so raising Hand_L places glass cleanly in front!
    origin = Vector((0.234, -0.048, 0.228))
    handle_pts = [
        origin + Vector((0.0, 0.032, -0.045)),
        origin + Vector((0.0, 0.012, -0.018)),
        origin + Vector((0.0, -0.008, 0.008)),
    ]
    bmesh_tube_along_points(bm, handle_pts, [0.010, 0.011, 0.009], m_crimson, segs=12)

    ring_c = origin + Vector((0.0, -0.030, 0.062))
    ring_pts = [ring_c + Vector((math.cos(2 * math.pi * s / 28) * 0.060, -0.008, math.sin(2 * math.pi * s / 28) * 0.060)) for s in range(29)]
    bmesh_tube_along_points(bm, ring_pts, [0.0085] * len(ring_pts), m_gold, segs=10, cap_start=False, cap_end=False)
    bmesh_uv_sphere_at(bm, ring_c + Vector((0.0, -0.008, 0.0)), Vector((0.054, 0.005, 0.054)), m_glass, segs=24, rings=8)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    set_vert_weights(obj, [{"PropBone_Magnifier": 1.0} for _ in mesh.vertices])
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return obj


def create_archive_obj(
    col: bpy.types.Collection,
    arm: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("Prop_ArchiveMesh")
    obj = bpy.data.objects.new("Prop_Archive", mesh)
    col.objects.link(obj)
    obj.parent = arm

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    m_dossier = add_material_slot(bm, mesh, mats["Dossier"])
    m_ink = add_material_slot(bm, mesh, mats["InkBlack"])

    c = Vector((0.0, -0.172, 0.295))
    pts = [
        c + Vector((-0.145, -0.028, -0.088)),
        c + Vector((-0.002, 0.015, -0.088)),
        c + Vector((0.145, -0.028, -0.088)),
        c + Vector((-0.152, -0.048, 0.088)),
        c + Vector((-0.002, -0.005, 0.088)),
        c + Vector((0.152, -0.048, 0.088)),
    ]
    verts = [bm.verts.new(p) for p in pts]
    f1 = bm.faces.new((verts[0], verts[1], verts[4], verts[3]))
    f2 = bm.faces.new((verts[1], verts[2], verts[5], verts[4]))
    for f, uvs in (
        (f1, [(0.0, 0.0), (0.5, 0.0), (0.5, 1.0), (0.0, 1.0)]),
        (f2, [(0.5, 0.0), (1.0, 0.0), (1.0, 1.0), (0.5, 1.0)]),
    ):
        f.material_index = m_dossier
        f.smooth = False
        for l, uv in zip(f.loops, uvs):
            l[uv_layer].uv = uv

    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.006)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.faces.ensure_lookup_table()
    # Keep large front & back folder faces textured with bright cream 'HỒ SƠ' (so audience sees it clearly),
    # and apply dark ink only on the thin outer edge rim!
    for f in bm.faces:
        if abs(f.normal.y) <= 0.3:
            f.material_index = m_ink
        else:
            f.material_index = m_dossier

    bm.to_mesh(mesh)
    bm.free()

    set_vert_weights(obj, [{"PropBone_Archive": 1.0} for _ in mesh.vertices])
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return obj


# ---------------------------------------------------------------------------
# Exact World-Space Bone Rotation Helper (zero bone-roll ambiguity!)
# ---------------------------------------------------------------------------
def pose_armature_reset(arm: bpy.types.Object) -> None:
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
        pb.location = Vector((0, 0, 0))
        pb.rotation_quaternion = Quaternion((1, 0, 0, 0))
        pb.scale = Vector((1, 1, 1))
    for pname in ("PropBone_Magnifier", "PropBone_Archive"):
        if pname in arm.pose.bones:
            arm.pose.bones[pname].scale = Vector((0.0001, 0.0001, 0.0001))


def set_bone_world_rot(arm: bpy.types.Object, bone_name: str, deg_xyz_world: tuple[float, float, float]) -> None:
    """Apply an intuitive World-Space Euler rotation (+X pitch forward/back, +Y roll side, +Z yaw twist)
    cleanly converted into the pose bone's local space using rest matrices."""
    if bone_name not in arm.pose.bones:
        return
    pb = arm.pose.bones[bone_name]
    pb.rotation_mode = "QUATERNION"
    q_world = Euler(tuple(math.radians(a) for a in deg_xyz_world), "XYZ").to_quaternion()
    m_bone = pb.bone.matrix_local.to_3x3()
    # q_local conjugates world rotation into bone rest frame: R_bone_rest^-1 * R_world * R_bone_rest
    m_local = m_bone.inverted() @ q_world.to_matrix() @ m_bone
    pb.rotation_quaternion = m_local.to_quaternion()


def key_arm_bones(arm: bpy.types.Object, bone_names: list[str], frame: float) -> None:
    for bn in bone_names:
        if bn not in arm.pose.bones:
            continue
        pb = arm.pose.bones[bn]
        pb.keyframe_insert(data_path="location", frame=frame)
        pb.keyframe_insert(data_path="rotation_quaternion", frame=frame)
        pb.keyframe_insert(data_path="scale", frame=frame)


def build_all_animations(arm: bpy.types.Object, head: bpy.types.Object) -> list[str]:
    arm.animation_data_create()
    sk_data = head.data.shape_keys
    sk_data.animation_data_create()

    anim_bones = [
        "Root", "Pelvis", "Spine", "Chest", "Neck", "Head", "Hat",
        "Ear_L", "Ear_R",
        "Shoulder_L", "UpperArm_L", "Forearm_L", "Hand_L",
        "Shoulder_R", "UpperArm_R", "Forearm_R", "Hand_R",
        "Thigh_L", "Shin_L", "Foot_L",
        "Thigh_R", "Shin_R", "Foot_R",
        "Coat_F", "Coat_B", "Coat_L", "Coat_R",
        "Tail_01", "Tail_02", "Tail_03", "Tail_04",
        "PropBone_Magnifier", "PropBone_Archive",
    ]
    sk_names = [k.name for k in sk_data.key_blocks if k.name != "Basis"]

    def reset_shape_keys() -> None:
        for kn in sk_names:
            sk_data.key_blocks[kn].value = 0.0

    def key_shape_keys(frame: float) -> None:
        for kn in sk_names:
            sk_data.key_blocks[kn].keyframe_insert(data_path="value", frame=frame)

    def push_clip(clip_name: str, keyframes_fn, fps_end: int) -> None:
        act_arm = bpy.data.actions.new(f"{clip_name}_Arm")
        arm.animation_data.action = act_arm
        act_sk = bpy.data.actions.new(f"{clip_name}_SK")
        sk_data.animation_data.action = act_sk

        keyframes_fn(fps_end)

        t_arm = arm.animation_data.nla_tracks.new()
        t_arm.name = clip_name
        st_a = t_arm.strips.new(clip_name, 1, act_arm)
        st_a.action_frame_start = 1
        st_a.action_frame_end = fps_end
        st_a.extrapolation = "NOTHING"
        arm.animation_data.action = None

        t_sk = sk_data.animation_data.nla_tracks.new()
        t_sk.name = clip_name
        st_s = t_sk.strips.new(clip_name, 1, act_sk)
        st_s.action_frame_start = 1
        st_s.action_frame_end = fps_end
        st_s.extrapolation = "NOTHING"
        sk_data.animation_data.action = None

    # Coordinate guide for world rotations (right-hand rule around +X, +Y, +Z):
    # - Rotate UpperArm_L (+X side) around world Y NEGATIVE -> lifts arm UP; POSITIVE -> tucks arm DOWN!
    # - Rotate UpperArm_R (-X side) around world Y POSITIVE -> lifts arm UP; NEGATIVE -> tucks arm DOWN!
    # - Rotate hanging limbs around world X NEGATIVE -> swings limb FORWARD toward camera (-Y)!
    # - Rotate either arm around world Z (+/-) -> swings arm INWARD across chest!

    # 1. Walk (30f = 1.0s loop)
    def clip_walk(f_end: int) -> None:
        for f, ph in ((1, 0.0), (8, 0.25), (16, 0.5), (24, 0.75), (31, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            arm.pose.bones["Pelvis"].location = Vector((0.006 * s, 0, 0.012 * abs(s)))
            set_bone_world_rot(arm, "Chest", (-4, 3 * s, -6 * s))
            set_bone_world_rot(arm, "Head", (3, -2 * s, 5 * s))
            set_bone_world_rot(arm, "Thigh_L", (-24 * s, 0, 0))
            set_bone_world_rot(arm, "Shin_L", (max(0.0, -s) * 26, 0, 0))
            set_bone_world_rot(arm, "Foot_L", (10 * s, 0, 0))
            set_bone_world_rot(arm, "Thigh_R", (24 * s, 0, 0))
            set_bone_world_rot(arm, "Shin_R", (max(0.0, s) * 26, 0, 0))
            set_bone_world_rot(arm, "Foot_R", (-10 * s, 0, 0))
            set_bone_world_rot(arm, "Coat_F", (-12 * abs(s), 0, 0))
            set_bone_world_rot(arm, "Coat_B", (12 * abs(s), 0, 0))
            set_bone_world_rot(arm, "UpperArm_L", (22 * s, 14, 0))
            set_bone_world_rot(arm, "Forearm_L", (-14 - 6 * s, 0, -6))
            set_bone_world_rot(arm, "UpperArm_R", (-22 * s, -14, 0))
            set_bone_world_rot(arm, "Forearm_R", (-14 + 6 * s, 0, 6))
            set_bone_world_rot(arm, "Tail_01", (0, 6 * s, 16 * s))
            set_bone_world_rot(arm, "Tail_02", (0, 8 * s, 12 * s))
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 2. Talk (48f = 1.6s loop)
    def clip_talk(f_end: int) -> None:
        for f, ph in ((1, 0.0), (13, 0.25), (25, 0.5), (37, 0.75), (49, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            c = math.cos(ph * 2 * math.pi)
            arm.pose.bones["Pelvis"].location = Vector((0, 0, 0.008 * c))
            set_bone_world_rot(arm, "Chest", (3 * s, 2 * c, 5 * s))
            set_bone_world_rot(arm, "Head", (-4 * s, 4 * c, -4 * s))
            set_bone_world_rot(arm, "UpperArm_L", (-24 - 12 * s, 8, -10))
            set_bone_world_rot(arm, "Forearm_L", (-24 - 10 * c, 0, -18))
            set_bone_world_rot(arm, "UpperArm_R", (-20 + 10 * s, -8, 10))
            set_bone_world_rot(arm, "Forearm_R", (-20 + 10 * c, 0, 18))
            set_bone_world_rot(arm, "Tail_01", (0, 6 * s, 14 * s))
            set_bone_world_rot(arm, "Tail_03", (0, 8 * c, 10 * c))
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 3. Pointing (36f loop: L arm stretched out + up pointing excitedly, R hand tucked neatly on belly!)
    def clip_pointing(f_end: int) -> None:
        for f, ph in ((1, 0.0), (10, 0.25), (19, 0.5), (28, 0.75), (37, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            set_bone_world_rot(arm, "Chest", (2, -5, -10))
            set_bone_world_rot(arm, "Head", (-3 * s, -4, 8))
            set_bone_world_rot(arm, "UpperArm_L", (-18, -68 + 5 * s, 8))
            set_bone_world_rot(arm, "Forearm_L", (0, -8, 0))
            set_bone_world_rot(arm, "UpperArm_R", (-16, -12, 18))
            set_bone_world_rot(arm, "Forearm_R", (-30, 0, 34))
            set_bone_world_rot(arm, "Tail_01", (0, 6 * s, 12 * s))
            sk_data.key_blocks["Mouth_Smile"].value = 1.0
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 4. Surprised (36f loop: both paws lifted high beside cheeks, Eyes_Shock + Mouth_O!)
    def clip_surprised(f_end: int) -> None:
        for f, ph in ((1, 0.0), (10, 0.25), (19, 0.5), (28, 0.75), (37, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            arm.pose.bones["Pelvis"].location = Vector((0, 0, 0.012 * abs(s)))
            set_bone_world_rot(arm, "Chest", (4, 0, 0))
            set_bone_world_rot(arm, "Head", (6, 0, 3 * s))
            set_bone_world_rot(arm, "Hat", (4, 0, 0))
            set_bone_world_rot(arm, "UpperArm_L", (-34, -64, 0))
            set_bone_world_rot(arm, "Forearm_L", (-18, -44, -44))
            set_bone_world_rot(arm, "UpperArm_R", (-34, 64, 0))
            set_bone_world_rot(arm, "Forearm_R", (-18, 44, 44))
            set_bone_world_rot(arm, "Tail_01", (0, 8 * s, 14 * s))
            sk_data.key_blocks["Eyes_Shock"].value = 1.0
            sk_data.key_blocks["Mouth_O"].value = 1.0
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 5. ShrugQuestion (36f loop: both arms out forward-up invitingly, clearing tail cleanly)
    def clip_shrug(f_end: int) -> None:
        for f, ph in ((1, 0.0), (10, 0.25), (19, 0.5), (28, 0.75), (37, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            set_bone_world_rot(arm, "Chest", (0, 4 * s, 0))
            set_bone_world_rot(arm, "Head", (3, 10 + 4 * s, -6))
            set_bone_world_rot(arm, "UpperArm_L", (-24, -30, 0))
            set_bone_world_rot(arm, "Forearm_L", (-28, -42 - 6 * s, 0))
            set_bone_world_rot(arm, "UpperArm_R", (-24, 30, 0))
            set_bone_world_rot(arm, "Forearm_R", (-28, 42 + 6 * s, 0))
            set_bone_world_rot(arm, "Tail_01", (0, 5 * s, 12 * s))
            sk_data.key_blocks["Brows_Question"].value = 1.0
            sk_data.key_blocks["Mouth_Wavy"].value = 1.0
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 6. MagnifyingGlass (36f loop: L hand holds brass magnifier facing camera cleanly, Wink_L + focused brow!)
    def clip_magnifier(f_end: int) -> None:
        for f, ph in ((1, 0.0), (10, 0.25), (19, 0.5), (28, 0.75), (37, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            set_bone_world_rot(arm, "Chest", (-6, 3, -8))
            set_bone_world_rot(arm, "Head", (-3, -5, 5 * s))
            set_bone_world_rot(arm, "UpperArm_L", (-52, -24, -14))
            set_bone_world_rot(arm, "Forearm_L", (-32, -10, -18 + 4 * s))
            arm.pose.bones["PropBone_Magnifier"].scale = Vector((1.22, 1.22, 1.22))
            set_bone_world_rot(arm, "PropBone_Magnifier", (38, 12, 52))
            set_bone_world_rot(arm, "UpperArm_R", (-14, -14, 16))
            set_bone_world_rot(arm, "Forearm_R", (-26, 0, 30))
            set_bone_world_rot(arm, "Tail_01", (0, 4 * s, 10 * s))
            sk_data.key_blocks["Wink_L"].value = 1.0
            sk_data.key_blocks["Brows_Focused"].value = 1.0
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 7. ReadingArchive (40f loop: both hands reach forward holding HỒ SƠ folder!)
    def clip_reading(f_end: int) -> None:
        for f, ph in ((1, 0.0), (11, 0.25), (21, 0.5), (31, 0.75), (41, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            set_bone_world_rot(arm, "Chest", (-4, 0, 0))
            set_bone_world_rot(arm, "Head", (12 - 3 * s, 0, 0))
            set_bone_world_rot(arm, "UpperArm_L", (-42, 6, -24))
            set_bone_world_rot(arm, "Forearm_L", (-24, 0, -24))
            set_bone_world_rot(arm, "UpperArm_R", (-42, -6, 24))
            set_bone_world_rot(arm, "Forearm_R", (-24, 0, 24))
            arm.pose.bones["PropBone_Archive"].scale = Vector((1.0, 1.0, 1.0))
            arm.pose.bones["PropBone_Archive"].location = Vector((0, 0, 0.006 * s))
            set_bone_world_rot(arm, "Tail_01", (0, 4 * s, 8 * s))
            sk_data.key_blocks["Blink"].value = 1.0
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    # 8. Idle pushed LAST so NLA stack top shows cute open-eyed Idle stance by default in Blender!
    def clip_idle(f_end: int) -> None:
        for f, ph in ((1, 0.0), (16, 0.25), (31, 0.5), (46, 0.75), (61, 1.0)):
            pose_armature_reset(arm)
            reset_shape_keys()
            s = math.sin(ph * 2 * math.pi)
            c = math.cos(ph * 2 * math.pi)
            arm.pose.bones["Pelvis"].location = Vector((0, 0, 0.007 * s))
            set_bone_world_rot(arm, "Chest", (-1.5 * s, 0.0, 2.0 * c))
            set_bone_world_rot(arm, "Head", (-1.5 * c, 3.0 * s, 3.5 * c))
            set_bone_world_rot(arm, "UpperArm_L", (-6, 16 + 3 * s, 0))
            set_bone_world_rot(arm, "Forearm_L", (-14, 0, -8))
            set_bone_world_rot(arm, "UpperArm_R", (-6, -16 - 3 * s, 0))
            set_bone_world_rot(arm, "Forearm_R", (-14, 0, 8))
            set_bone_world_rot(arm, "Tail_01", (0, 5 * c, 10 * s))
            set_bone_world_rot(arm, "Tail_02", (0, 6 * s, 14 * c))
            set_bone_world_rot(arm, "Tail_03", (0, 5 * s, 12 * c))
            if f == 46:
                sk_data.key_blocks["Blink"].value = 1.0
            key_arm_bones(arm, anim_bones, f)
            key_shape_keys(f)

    specs = [
        ("Walk", clip_walk, 31),
        ("Talk", clip_talk, 49),
        ("Pointing", clip_pointing, 37),
        ("Surprised", clip_surprised, 37),
        ("ShrugQuestion", clip_shrug, 37),
        ("MagnifyingGlass", clip_magnifier, 37),
        ("ReadingArchive", clip_reading, 41),
        ("Idle", clip_idle, 61),
    ]
    for name, fn, f_end in specs:
        push_clip(name, fn, f_end)

    # Set current frame cleanly to 1 so viewport evaluates Idle pose frame 1!
    bpy.context.scene.frame_set(1)
    return [s[0] for s in specs]


# ---------------------------------------------------------------------------
# Lookdev Studio Lighting & Render Optimization (EEVEE + Sky Ambient)
# ---------------------------------------------------------------------------
def setup_lookdev_lighting(col: bpy.types.Collection) -> None:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.fps = 30
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.15

    # Soft Huế daytime sky ambient world so face shadows never turn muddy black
    world = scene.world or bpy.data.worlds.new("HueSkyWorld")
    scene.world = world
    world.use_nodes = True
    bg = next((n for n in world.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg:
        bg.inputs["Color"].default_value = srgb_to_linear("#CFE3FA")
        bg.inputs["Strength"].default_value = 0.65

    def add_light(name: str, ltype: str, loc: tuple[float, float, float], rot_deg: tuple[float, float, float], color: tuple[float, float, float], energy: float, size: float = 0.6) -> None:
        ld = bpy.data.lights.new(name, type=ltype)
        ld.color = color
        ld.energy = energy
        if ltype == "AREA":
            ld.size = size
        elif ltype == "SUN":
            ld.angle = math.radians(6.0)
        lo = bpy.data.objects.new(name, ld)
        col.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)

    add_light("Key_Sun", "SUN", (1.6, -2.8, 2.2), (62, 12, 28), (1.0, 0.96, 0.88), 2.4)
    add_light("Fill_Front", "AREA", (-1.1, -2.1, 0.75), (84, 0, -28), (0.88, 0.94, 1.0), 38.0, size=2.6)
    add_light("Rim_Gold", "AREA", (0.7, 2.0, 1.4), (105, 0, 160), (1.0, 0.85, 0.60), 36.0, size=1.4)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 52
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    col.objects.link(cam_obj)
    cam_obj.location = Vector((0.68, -1.85, 0.62))
    direction = (Vector((0.0, 0.0, 0.50)) - cam_obj.location).normalized()
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj


def main() -> None:
    col = reset_scene_clean()
    mats = build_materials()
    arm = build_armature(col)
    body = create_body_mesh(col, arm, mats)
    head = create_head_mesh(col, arm, mats)
    nonla = create_nonla_mesh(col, arm, mats)
    mag = create_magnifier_obj(col, arm, mats)
    arc = create_archive_obj(col, arm, mats)
    clips = build_all_animations(arm, head)
    setup_lookdev_lighting(col)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

    for o in bpy.context.scene.objects:
        o.select_set(o in (arm, body, head, nonla, mag, arc))
    bpy.context.view_layer.objects.active = arm

    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_force_sampling=True,
        export_def_bones=True,
        export_skins=True,
        export_influence_nb=4,
        export_morph=True,
        export_morph_normal=True,
        export_morph_animation=True,
        export_lights=False,
        export_cameras=False,
    )

    with open(GLB_OUT, "rb") as f:
        _, _, _ = struct.unpack("<III", f.read(12))
        clen, _ = struct.unpack("<II", f.read(8))
        gltf = json.loads(f.read(clen).decode("utf-8"))

    total_tris = sum(len(o.data.polygons) for o in (body, head, nonla, mag, arc))
    total_verts = sum(len(o.data.vertices) for o in (body, head, nonla, mag, arc))
    print(f"OK MeoMe rebuilt -> {BLEND_OUT}")
    print(f"OK GLB exported -> {GLB_OUT} ({os.path.getsize(GLB_OUT):,} bytes)")
    print(f"Stats: verts={total_verts}, polys={total_tris}, bones={len(gltf.get('skins', [{}])[0].get('joints', []))}")
    print(f"Animations ({len(gltf.get('animations', []))}): {[a.get('name') for a in gltf.get('animations', [])]}")


if __name__ == "__main__":
    main()

"""Master builder & 3-angle validator for Ep11 — Tháp Phước Duyên (Chùa Thiên Mụ, Huế) in Blender 5.3.1.

Orchestrates:
  1. Modular Collections:
       - `01_Pagoda_Exterior`
       - `02_Pagoda_Interior_Cutaway`
       - `03_Buddhas_And_Props`
       - `04_Environment_ThienMu`
       - `05_Cameras_And_Lights`
  2. Toon Cel-Shading (`Shader to RGB` + `ColorRamp` + `Ambient Occlusion` + Rim Light) + distance-scaled Freestyle ink.
  3. Saves master `.blend` to `projects/hue-3d/assets/src/blender/ep11_thap_phuoc_duyen_master.blend`.
  4. Renders 3 validation stills (`1080x1920`, 9:16) into `projects/hue-3d/audit/preview/ep11_blender/`:
       - `01_cutaway_full_daylight.png`
       - `02_tier6_7_sunset_closeup.png`
       - `03_exterior_front_lowangle.png`
"""

from __future__ import annotations

import math
import os
import sys
import bpy
from mathutils import Vector

BLENDER_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # projects/hue-3d/assets/src/blender
PROJECT_ROOT = os.path.abspath(os.path.join(BLENDER_DIR, "..", "..", ".."))  # projects/hue-3d
if BLENDER_DIR not in sys.path:
    sys.path.insert(0, BLENDER_DIR)

from ep11 import ensure_collection  # noqa: E402
from ep11.setup_toon_shaders import build_material_palette, setup_freestyle_ink, srgb  # noqa: E402
from ep11.build_pagoda_exterior import build_exterior  # noqa: E402
from ep11.build_pagoda_interior import build_interior  # noqa: E402
from ep11.build_buddhas_and_props import build_buddhas_and_props  # noqa: E402
from ep11.build_environment import build_environment  # noqa: E402


PREVIEW_DIR = os.path.join(PROJECT_ROOT, "audit", "preview", "ep11_blender")
MASTER_BLEND = os.path.join(PROJECT_ROOT, "assets", "src", "blender", "ep11_thap_phuoc_duyen_master.blend")
os.makedirs(PREVIEW_DIR, exist_ok=True)
os.makedirs(os.path.dirname(MASTER_BLEND), exist_ok=True)


def reset_scene() -> None:
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for pool in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds):
        for item in list(pool):
            pool.remove(item)


def setup_world_sky(mode: str) -> None:
    """Stylized clean vertical gradient sky matching Huế Của Tui Art Direction (daylight blue vs warm sunset)."""
    scene = bpy.context.scene
    w = bpy.data.worlds.new(f"World_{mode}")
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 1.0

    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "B_SPLINE"
    el = ramp.color_ramp.elements

    if mode == "day":
        el[0].position = 0.0
        el[0].color = srgb("#d6ecfc")
        el[1].position = 0.24
        el[1].color = srgb("#78b6ed")
        e2 = el.new(0.62)
        e2.color = srgb("#3e84d6")
    else:
        # Warm Huế golden-purple sunset matching Frame 2
        el[0].position = 0.0
        el[0].color = srgb("#ffc378")
        el[1].position = 0.22
        el[1].color = srgb("#f28b68")
        e2 = el.new(0.55)
        e2.color = srgb("#8f628a")

    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    scene.world = w


def configure_eevee(scene: bpy.types.Scene) -> None:
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = False
    if hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 48
    if hasattr(scene.eevee, "use_shadows"):
        scene.eevee.use_shadows = True
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True
    # Keep vibrant exact toon colors (Standard / AgX fallback)
    try:
        scene.view_settings.view_transform = "Standard"
    except Exception:
        pass
    scene.view_settings.exposure = 0.0


def _make_camera(name: str, loc: Vector, look_at: Vector, lens: float, col: bpy.types.Collection) -> bpy.types.Object:
    cam_d = bpy.data.cameras.new(name)
    cam_d.lens = lens
    cam_d.clip_start = 0.1
    cam_d.clip_end = 500.0
    cam = bpy.data.objects.new(name, cam_d)
    cam.location = loc
    direction = look_at - loc
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    col.objects.link(cam)
    return cam


def _make_sun(name: str, rot_deg: tuple[float, float, float], energy: float, color: tuple[float, float, float], col: bpy.types.Collection) -> bpy.types.Object:
    ld = bpy.data.lights.new(name, type="SUN")
    ld.energy = energy
    ld.color = color
    ld.angle = math.radians(2.5)
    lo = bpy.data.objects.new(name, ld)
    lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    col.objects.link(lo)
    return lo


def set_collection_visible(col: bpy.types.Collection, visible: bool) -> None:
    col.hide_viewport = not visible
    col.hide_render = not visible
    for o in col.objects:
        o.hide_viewport = not visible
        o.hide_render = not visible


def build_and_render_all() -> dict[str, str]:
    reset_scene()
    scene = bpy.context.scene
    configure_eevee(scene)
    setup_freestyle_ink(scene, thickness_near=2.1, thickness_far=0.55)

    mats = build_material_palette()
    col_ext = build_exterior(mats)
    col_int, int_lights = build_interior(mats)
    col_bud = build_buddhas_and_props(mats)
    col_env = build_environment(mats)
    col_rig = ensure_collection("05_Cameras_And_Lights")

    # Lighting rigs (Daylight Sun + Sunset Warm Sun + Soft Fill)
    sun_day = _make_sun("Sun_Daylight", (52.0, 12.0, -34.0), 3.3, (1.0, 0.96, 0.89), col_rig)
    sun_sunset = _make_sun("Sun_Sunset", (74.0, -14.0, -58.0), 4.6, (1.0, 0.64, 0.36), col_rig)
    fill_d = bpy.data.lights.new("Fill_SkyBounce", type="AREA")
    fill_d.energy = 680.0
    fill_d.size = 18.0
    fill_d.color = (0.76, 0.88, 1.0)
    fill = bpy.data.objects.new("Fill_SkyBounce", fill_d)
    fill.location = (-14.0, -18.0, 14.0)
    fill.rotation_euler = (Vector((0, 0, 11.0)) - fill.location).to_track_quat("-Z", "Y").to_euler()
    col_rig.objects.link(fill)

    # 3 Validation Cameras matching the 3 exact reference frames (9:16 vertical 1080x1920)
    cam_01 = _make_camera("Cam_01_CutawayFull", Vector((2.2, -31.5, 11.2)), Vector((0.0, 0.0, 11.6)), lens=36.0, col=col_rig)
    cam_02 = _make_camera("Cam_02_Tier6_7_Sunset", Vector((1.4, -14.2, 16.6)), Vector((0.0, 0.2, 17.8)), lens=46.0, col=col_rig)
    cam_03 = _make_camera("Cam_03_ExteriorLowAngle", Vector((2.8, -28.0, 4.5)), Vector((0.0, 0.0, 12.2)), lens=33.0, col=col_rig)

    outputs: dict[str, str] = {}

    # ---- RENDER 1: 01_cutaway_full_daylight.png ----
    setup_world_sky("day")
    set_collection_visible(col_ext, False)
    set_collection_visible(col_int, True)
    set_collection_visible(col_bud, True)
    set_collection_visible(col_env, True)
    sun_day.hide_render = sun_day.hide_viewport = False
    sun_sunset.hide_render = sun_sunset.hide_viewport = True
    fill.data.color = (0.76, 0.88, 1.0)
    fill.data.energy = 680.0
    for lt in int_lights:
        lt.data.energy = 48.0
    setup_freestyle_ink(scene, thickness_near=1.85, thickness_far=0.50)
    scene.camera = cam_01
    out_01 = os.path.join(PREVIEW_DIR, "01_cutaway_full_daylight.png")
    scene.render.filepath = out_01
    bpy.ops.render.render(write_still=True)
    outputs["01"] = out_01

    # ---- RENDER 2: 02_tier6_7_sunset_closeup.png ----
    setup_world_sky("sunset")
    set_collection_visible(col_ext, False)
    set_collection_visible(col_int, True)
    set_collection_visible(col_bud, True)
    set_collection_visible(col_env, True)
    sun_day.hide_render = sun_day.hide_viewport = True
    sun_sunset.hide_render = sun_sunset.hide_viewport = False
    fill.data.color = (0.85, 0.56, 0.72)  # Warm sunset violet-amber bounce
    fill.data.energy = 680.0
    for idx, lt in enumerate(int_lights):
        lt.data.energy = 140.0 if idx >= 5 else 85.0
    setup_freestyle_ink(scene, thickness_near=2.1, thickness_far=0.60)
    scene.camera = cam_02
    out_02 = os.path.join(PREVIEW_DIR, "02_tier6_7_sunset_closeup.png")
    scene.render.filepath = out_02
    bpy.ops.render.render(write_still=True)
    outputs["02"] = out_02

    # ---- RENDER 3: 03_exterior_front_lowangle.png ----
    setup_world_sky("day")
    set_collection_visible(col_ext, True)
    set_collection_visible(col_int, False)
    set_collection_visible(col_bud, False)
    set_collection_visible(col_env, True)
    sun_day.hide_render = sun_day.hide_viewport = False
    sun_sunset.hide_render = sun_sunset.hide_viewport = True
    fill.data.color = (0.76, 0.88, 1.0)
    fill.data.energy = 720.0
    setup_freestyle_ink(scene, thickness_near=1.75, thickness_far=0.45)
    scene.camera = cam_03
    out_03 = os.path.join(PREVIEW_DIR, "03_exterior_front_lowangle.png")
    scene.render.filepath = out_03
    bpy.ops.render.render(write_still=True)
    outputs["03"] = out_03

    # Leave cutaway active in viewport & save master .blend
    set_collection_visible(col_ext, False)
    set_collection_visible(col_int, True)
    set_collection_visible(col_bud, True)
    scene.camera = cam_01
    bpy.ops.wm.save_as_mainfile(filepath=MASTER_BLEND)
    print("Saved master blend:", MASTER_BLEND)
    for k, p in outputs.items():
        print(f"Rendered {k}: {p} ({os.path.getsize(p):,} bytes)")
    return outputs


if __name__ == "__main__":
    build_and_render_all()

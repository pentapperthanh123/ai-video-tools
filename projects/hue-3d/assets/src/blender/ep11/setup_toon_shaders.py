"""Stylized Huế Toon / Cel-Shading material suite + distance-aware Freestyle ink outlines for Blender 5.3.1 EEVEE.

Features:
  - Shader to RGB -> multi-step ColorRamp (warm shadow / mid / lit / highlight)
  - Ambient Occlusion crevice darkening (roof tile troughs, arch recesses, stair corners, column bases)
  - Subtle Layer-Weight Fresnel rim light (warm sunlit gold/peach edge highlight)
  - Subtle procedural surface textures (brick mortar, Thanh stone moss & grain, ironwood grain, glazed tile sheen)
  - Camera-distance-modulated Freestyle ink line style (bold close-up, fine in background)
"""

from __future__ import annotations

import math
import bpy


def srgb(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (lin(r), lin(g), lin(b), 1.0)


def _scale_col(c: tuple[float, float, float, float], f: float, warm_shift: tuple[float, float, float] = (1.0, 1.0, 1.0)) -> tuple[float, float, float, float]:
    return (
        min(1.0, max(0.0, c[0] * f * warm_shift[0])),
        min(1.0, max(0.0, c[1] * f * warm_shift[1])),
        min(1.0, max(0.0, c[2] * f * warm_shift[2])),
        1.0,
    )


def build_toon_material(
    name: str,
    base_hex: str,
    *,
    shadow_hex: str | None = None,
    highlight_hex: str | None = None,
    rim_hex: str = "#ffe2a8",
    rim_strength: float = 0.22,
    ao_distance: float = 1.15,
    ao_strength: float = 0.42,
    roughness: float = 0.72,
    glossy_spec: float = 0.0,
    procedural: str | None = None,
    moss_z_max: float = 0.0,
) -> bpy.types.Material:
    """Build an EEVEE Next stylized cel-shaded toon material with AO depth, rim light & optional procedural breakup."""
    if name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[name])
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    base = srgb(base_hex)
    shad = srgb(shadow_hex) if shadow_hex else _scale_col(base, 0.44, (0.94, 0.88, 1.08))
    mid = _scale_col(base, 0.78, (0.98, 0.96, 1.02))
    high = srgb(highlight_hex) if highlight_hex else _scale_col(base, 1.24, (1.04, 1.01, 0.94))
    mat.diffuse_color = base

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (1150, 0)

    # Optional subtle procedural surface color variation (keeps toon read clean, removes flat CG look)
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-950, 120)
    base_color_socket = None

    if procedural == "brick":
        # Map (X + Y, Z) into brick UV so horizontal brick courses wrap cleanly on ALL 8 vertical octagonal faces!
        sep_b = nt.nodes.new("ShaderNodeSeparateXYZ")
        sep_b.location = (-840, 300)
        add_xy = nt.nodes.new("ShaderNodeMath")
        add_xy.operation = "ADD"
        add_xy.location = (-740, 340)
        comb_b = nt.nodes.new("ShaderNodeCombineXYZ")
        comb_b.location = (-640, 300)
        nt.links.new(tex_coord.outputs["Object"], sep_b.inputs["Vector"])
        nt.links.new(sep_b.outputs["X"], add_xy.inputs[0])
        nt.links.new(sep_b.outputs["Y"], add_xy.inputs[1])
        nt.links.new(add_xy.outputs["Value"], comb_b.inputs["X"])
        nt.links.new(sep_b.outputs["Z"], comb_b.inputs["Y"])

        brick = nt.nodes.new("ShaderNodeTexBrick")
        brick.location = (-460, 260)
        brick.offset = 0.5
        brick.inputs["Scale"].default_value = 2.6
        brick.inputs["Brick Width"].default_value = 0.55
        brick.inputs["Row Height"].default_value = 0.22
        brick.inputs["Mortar Size"].default_value = 0.022
        brick.inputs["Mortar Smooth"].default_value = 0.30
        brick.inputs["Color1"].default_value = base
        brick.inputs["Color2"].default_value = _scale_col(base, 0.90, (1.03, 0.97, 0.95))
        brick.inputs["Mortar"].default_value = _scale_col(base, 0.68, (0.96, 0.94, 0.96))
        nt.links.new(comb_b.outputs["Vector"], brick.inputs["Vector"])
        base_color_socket = brick.outputs["Color"]
    elif procedural == "courtyard":
        brick = nt.nodes.new("ShaderNodeTexBrick")
        brick.location = (-680, 260)
        brick.offset = 0.5
        brick.inputs["Scale"].default_value = 0.72
        brick.inputs["Brick Width"].default_value = 0.62
        brick.inputs["Row Height"].default_value = 0.58
        brick.inputs["Mortar Size"].default_value = 0.032
        brick.inputs["Mortar Smooth"].default_value = 0.15
        brick.inputs["Color1"].default_value = base
        brick.inputs["Color2"].default_value = _scale_col(base, 0.87, (0.98, 0.96, 0.92))
        brick.inputs["Mortar"].default_value = srgb("#786d60")
        nt.links.new(tex_coord.outputs["Object"], brick.inputs["Vector"])
        base_color_socket = brick.outputs["Color"]
    elif procedural == "stone":
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.location = (-680, 260)
        noise.inputs["Scale"].default_value = 2.6
        noise.inputs["Detail"].default_value = 5.0
        mix_st = nt.nodes.new("ShaderNodeMix")
        mix_st.data_type = "RGBA"
        mix_st.location = (-460, 260)
        mix_st.inputs["A"].default_value = _scale_col(base, 0.88)
        mix_st.inputs["B"].default_value = _scale_col(base, 1.07)
        nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], mix_st.inputs["Factor"])
        base_color_socket = mix_st.outputs["Result"]
    elif procedural == "wood":
        wave = nt.nodes.new("ShaderNodeTexWave")
        wave.location = (-680, 260)
        wave.wave_type = "BANDS"
        wave.bands_direction = "Z"
        wave.inputs["Scale"].default_value = 4.5
        wave.inputs["Distortion"].default_value = 3.8
        wave.inputs["Detail"].default_value = 3.0
        mix_wd = nt.nodes.new("ShaderNodeMix")
        mix_wd.data_type = "RGBA"
        mix_wd.location = (-460, 260)
        mix_wd.inputs["A"].default_value = _scale_col(base, 0.82)
        mix_wd.inputs["B"].default_value = _scale_col(base, 1.10)
        nt.links.new(tex_coord.outputs["Object"], wave.inputs["Vector"])
        nt.links.new(wave.outputs["Fac"], mix_wd.inputs["Factor"])
        base_color_socket = mix_wd.outputs["Result"]
    elif procedural == "foliage":
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.location = (-680, 260)
        noise.inputs["Scale"].default_value = 1.6
        noise.inputs["Detail"].default_value = 4.0
        mix_fg = nt.nodes.new("ShaderNodeMix")
        mix_fg.data_type = "RGBA"
        mix_fg.location = (-460, 260)
        mix_fg.inputs["A"].default_value = _scale_col(base, 0.78, (0.92, 1.0, 0.96))
        mix_fg.inputs["B"].default_value = _scale_col(base, 1.18, (1.06, 1.05, 0.88))
        nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], mix_fg.inputs["Factor"])
        base_color_socket = mix_fg.outputs["Result"]

    # Optional mossy gradient near the stone plinth foot (Z < moss_z_max)
    if moss_z_max > 0.0:
        geom = nt.nodes.new("ShaderNodeNewGeometry")
        geom.location = (-950, -180)
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        sep.location = (-740, -180)
        nt.links.new(geom.outputs["Position"], sep.inputs["Vector"])
        m_ramp = nt.nodes.new("ShaderNodeMapRange")
        m_ramp.location = (-540, -180)
        m_ramp.clamp = True
        m_ramp.inputs["From Min"].default_value = 0.0
        m_ramp.inputs["From Max"].default_value = moss_z_max
        m_ramp.inputs["To Min"].default_value = 0.55
        m_ramp.inputs["To Max"].default_value = 0.0
        nt.links.new(sep.outputs["Z"], m_ramp.inputs["Value"])
        m_noise = nt.nodes.new("ShaderNodeTexNoise")
        m_noise.location = (-740, -360)
        m_noise.inputs["Scale"].default_value = 2.8
        nt.links.new(tex_coord.outputs["Object"], m_noise.inputs["Vector"])
        m_mul = nt.nodes.new("ShaderNodeMath")
        m_mul.operation = "MULTIPLY"
        m_mul.location = (-360, -240)
        nt.links.new(m_ramp.outputs["Result"], m_mul.inputs[0])
        nt.links.new(m_noise.outputs["Fac"], m_mul.inputs[1])
        mix_moss = nt.nodes.new("ShaderNodeMix")
        mix_moss.data_type = "RGBA"
        mix_moss.location = (-220, 220)
        if base_color_socket is not None:
            nt.links.new(base_color_socket, mix_moss.inputs["A"])
        else:
            mix_moss.inputs["A"].default_value = base
        mix_moss.inputs["B"].default_value = srgb("#5c7448")
        nt.links.new(m_mul.outputs["Value"], mix_moss.inputs["Factor"])
        base_color_socket = mix_moss.outputs["Result"]

    # Step 1: Neutral white Diffuse BSDF -> ShaderToRGB to capture clean lighting luminance
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.location = (-280, 0)
    diff.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    diff.inputs["Roughness"].default_value = roughness

    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    s2r.location = (-80, 0)
    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])

    # Step 2: Multi-band Cel-Shading ColorRamp (soft-stepped for rich stylized Hue warmth)
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.location = (120, 0)
    ramp.color_ramp.interpolation = "LINEAR"
    elems = ramp.color_ramp.elements
    elems[0].position = 0.08
    elems[0].color = (0.42, 0.39, 0.48, 1.0)
    elems[1].position = 0.34
    elems[1].color = (0.76, 0.74, 0.78, 1.0)
    e2 = elems.new(0.42)
    e2.color = (0.98, 0.97, 0.95, 1.0)
    e3 = elems.new(0.84)
    e3.color = (1.0, 0.99, 0.96, 1.0)
    e4 = elems.new(0.90)
    e4.color = (1.14, 1.11, 1.04, 1.0)
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])

    # Multiply toon shade bands with rich base albedo / procedural breakup
    albedo_mul = nt.nodes.new("ShaderNodeMix")
    albedo_mul.data_type = "RGBA"
    albedo_mul.blend_type = "MULTIPLY"
    albedo_mul.location = (400, 120)
    albedo_mul.inputs["Factor"].default_value = 1.0
    if base_color_socket is not None:
        nt.links.new(base_color_socket, albedo_mul.inputs["A"])
    else:
        albedo_mul.inputs["A"].default_value = base
    nt.links.new(ramp.outputs["Color"], albedo_mul.inputs["B"])

    # Tint deepest shadow slightly toward shadow_hex for authentic painted warmth
    shad_ramp = nt.nodes.new("ShaderNodeValToRGB")
    shad_ramp.location = (120, -240)
    shad_ramp.color_ramp.elements[0].position = 0.0
    shad_ramp.color_ramp.elements[0].color = (0.35, 0.35, 0.35, 1.0)
    shad_ramp.color_ramp.elements[1].position = 0.30
    shad_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
    nt.links.new(s2r.outputs["Color"], shad_ramp.inputs["Fac"])

    shad_mix = nt.nodes.new("ShaderNodeMix")
    shad_mix.data_type = "RGBA"
    shad_mix.location = (580, 120)
    nt.links.new(shad_ramp.outputs["Color"], shad_mix.inputs["Factor"])
    nt.links.new(albedo_mul.outputs["Result"], shad_mix.inputs["A"])
    shad_mix.inputs["B"].default_value = shad

    cur_socket = shad_mix.outputs["Result"]

    # Step 3: Optional glossy specular highlight band (for glazed ngói lưu ly, pháp lam, bronze, gold)
    if glossy_spec > 0.01:
        gl = nt.nodes.new("ShaderNodeBsdfGlossy")
        gl.location = (-280, -340)
        gl.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        gl.inputs["Roughness"].default_value = max(0.12, roughness * 0.55)
        gs2r = nt.nodes.new("ShaderNodeShaderToRGB")
        gs2r.location = (-80, -340)
        nt.links.new(gl.outputs["BSDF"], gs2r.inputs["Shader"])
        gramp = nt.nodes.new("ShaderNodeValToRGB")
        gramp.location = (120, -480)
        gramp.color_ramp.elements[0].position = 0.42
        gramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
        gramp.color_ramp.elements[1].position = 0.56
        gramp.color_ramp.elements[1].color = (glossy_spec, glossy_spec, glossy_spec, 1.0)
        nt.links.new(gs2r.outputs["Color"], gramp.inputs["Fac"])
        spec_add = nt.nodes.new("ShaderNodeMix")
        spec_add.data_type = "RGBA"
        spec_add.blend_type = "ADD"
        spec_add.location = (720, 60)
        nt.links.new(gramp.outputs["Color"], spec_add.inputs["Factor"])
        nt.links.new(cur_socket, spec_add.inputs["A"])
        spec_add.inputs["B"].default_value = high
        cur_socket = spec_add.outputs["Result"]

    # Step 4: Ambient Occlusion crevice shading
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.location = (340, -300)
    ao.inputs["Distance"].default_value = ao_distance
    ao_ramp = nt.nodes.new("ShaderNodeValToRGB")
    ao_ramp.location = (540, -300)
    ao_ramp.color_ramp.elements[0].position = 0.12
    ao_ramp.color_ramp.elements[0].color = (1.0 - ao_strength, 1.0 - ao_strength * 1.05, 1.0 - ao_strength * 0.85, 1.0)
    ao_ramp.color_ramp.elements[1].position = 0.88
    ao_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(ao.outputs["AO"], ao_ramp.inputs["Fac"])

    ao_mul = nt.nodes.new("ShaderNodeMix")
    ao_mul.data_type = "RGBA"
    ao_mul.blend_type = "MULTIPLY"
    ao_mul.location = (840, 60)
    ao_mul.inputs["Factor"].default_value = 1.0
    nt.links.new(cur_socket, ao_mul.inputs["A"])
    nt.links.new(ao_ramp.outputs["Color"], ao_mul.inputs["B"])
    cur_socket = ao_mul.outputs["Result"]

    # Step 5: Subtle Rim Light (masked to lit side so shadow side doesn't glow unnaturally)
    if rim_strength > 0.01:
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.location = (340, -520)
        lw.inputs["Blend"].default_value = 0.28
        rramp = nt.nodes.new("ShaderNodeValToRGB")
        rramp.location = (540, -520)
        rramp.color_ramp.elements[0].position = 0.56
        rramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
        rramp.color_ramp.elements[1].position = 0.78
        rramp.color_ramp.elements[1].color = (rim_strength, rim_strength, rim_strength, 1.0)
        nt.links.new(lw.outputs["Facing"], rramp.inputs["Fac"])
        rim_mix = nt.nodes.new("ShaderNodeMix")
        rim_mix.data_type = "RGBA"
        rim_mix.blend_type = "SCREEN"
        rim_mix.location = (980, 60)
        nt.links.new(rramp.outputs["Color"], rim_mix.inputs["Factor"])
        nt.links.new(cur_socket, rim_mix.inputs["A"])
        rim_mix.inputs["B"].default_value = srgb(rim_hex)
        cur_socket = rim_mix.outputs["Result"]

    # Emission shader outputs exact stylized toon color without double-lighting
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.location = (1000, -140)
    emit.inputs["Strength"].default_value = 1.0
    nt.links.new(cur_socket, emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def build_emission_material(name: str, hex_col: str, strength: float = 2.2) -> bpy.types.Material:
    if name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[name])
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    col = srgb(hex_col)
    emit.inputs["Color"].default_value = col
    emit.inputs["Strength"].default_value = strength
    mat.diffuse_color = col
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def build_glass_material(name: str, hex_col: str = "#5b7a8c") -> bpy.types.Material:
    if name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[name])
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    col = srgb(hex_col)
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = 0.14
    bsdf.inputs["Metallic"].default_value = 0.25
    bsdf.inputs["Coat Weight"].default_value = 0.9
    bsdf.inputs["Coat Roughness"].default_value = 0.08
    mat.diffuse_color = col
    return mat


def build_material_palette() -> dict[str, bpy.types.Material]:
    """Create the full curated Huế stylized toon material dictionary."""
    return {
        # Masonry & stone
        "brick": build_toon_material("EP11_BrickHue", "#d4856a", shadow_hex="#7d4136", rim_strength=0.18, ao_strength=0.46, procedural="brick"),
        "brick_stair": build_toon_material("EP11_BrickStair", "#c06e54", shadow_hex="#683329", rim_strength=0.12, ao_strength=0.52, procedural="brick"),
        "plaster_white": build_toon_material("EP11_PlasterWhite", "#f4ede0", shadow_hex="#a79e96", rim_strength=0.16, ao_strength=0.38, procedural="stone"),
        "plaster_inner": build_toon_material("EP11_PlasterInner", "#efe0c2", shadow_hex="#9c8568", rim_strength=0.10, ao_strength=0.45, procedural="stone"),
        "stone_thanh": build_toon_material("EP11_StoneThanh", "#a8aba7", shadow_hex="#565e63", rim_strength=0.14, ao_strength=0.52, roughness=0.84, procedural="stone", moss_z_max=0.78),
        "stone_altar": build_toon_material("EP11_StoneAltar", "#a9ada9", shadow_hex="#596066", rim_strength=0.18, ao_strength=0.52, procedural="stone"),
        "stone_dark": build_toon_material("EP11_StoneDark", "#8c8d89", shadow_hex="#474a4f", rim_strength=0.12, ao_strength=0.50, procedural="stone"),
        "courtyard": build_toon_material("EP11_Courtyard", "#c79a7e", shadow_hex="#735547", rim_strength=0.06, ao_strength=0.40, procedural="courtyard"),
        "plaque_bg": build_toon_material("EP11_PlaqueBg", "#f5eedc", shadow_hex="#aba08e", rim_strength=0.12, ao_strength=0.32),
        "plaque_frame": build_toon_material("EP11_PlaqueFrame", "#264e7a", shadow_hex="#132642", glossy_spec=0.35, roughness=0.32),
        # Glazed Huế roof tiles (ngói lưu ly)
        "tile_red": build_toon_material("EP11_TileRed", "#b8442c", shadow_hex="#611e18", highlight_hex="#f0835c", glossy_spec=0.28, roughness=0.38, ao_strength=0.52),
        "tile_thanh": build_toon_material("EP11_TileThanhLuuLy", "#2f7f78", shadow_hex="#143e40", highlight_hex="#74cfc2", glossy_spec=0.38, roughness=0.30, ao_strength=0.50),
        "tile_thanh_alt": build_toon_material("EP11_TileThanhAlt", "#3a8f85", shadow_hex="#184748", highlight_hex="#84ddd0", glossy_spec=0.36, roughness=0.32, ao_strength=0.50),
        "tile_hoang": build_toon_material("EP11_TileHoangLuuLy", "#d99d29", shadow_hex="#7d4f12", highlight_hex="#ffe27d", glossy_spec=0.36, roughness=0.32, ao_strength=0.48),
        "tile_hoang_alt": build_toon_material("EP11_TileHoangAlt", "#c98b22", shadow_hex="#70440f", highlight_hex="#ffda68", glossy_spec=0.34, roughness=0.34, ao_strength=0.48),
        # Pháp lam enamel (multi-tone)
        "phaplam_blue": build_toon_material("EP11_PhapLamBlue", "#1f6196", shadow_hex="#0e2c4d", highlight_hex="#68b6eb", glossy_spec=0.48, roughness=0.24),
        "phaplam_green": build_toon_material("EP11_PhapLamGreen", "#2a8b6c", shadow_hex="#124234", highlight_hex="#7be0ba", glossy_spec=0.45, roughness=0.25),
        "phaplam_gold": build_toon_material("EP11_PhapLamGold", "#e8a82e", shadow_hex="#854c11", highlight_hex="#fff09c", glossy_spec=0.50, roughness=0.24),
        "phaplam_red": build_toon_material("EP11_PhapLamRed", "#c93b2f", shadow_hex="#661614", highlight_hex="#ff8b78", glossy_spec=0.44, roughness=0.26),
        # Wood, lacquer, bronze, gold
        "wood_lim": build_toon_material("EP11_WoodLim", "#4e2d1f", shadow_hex="#26130d", rim_strength=0.14, ao_strength=0.52, procedural="wood"),
        "wood_tread": build_toon_material("EP11_WoodTread", "#8a5233", shadow_hex="#472716", rim_strength=0.12, ao_strength=0.48, procedural="wood"),
        "wood_ladder": build_toon_material("EP11_WoodLadder", "#b87439", shadow_hex="#5c3517", rim_strength=0.18, ao_strength=0.46, procedural="wood"),
        "lacquer": build_toon_material("EP11_LacquerRed", "#9c2822", shadow_hex="#4d1110", highlight_hex="#e35b4c", glossy_spec=0.30, roughness=0.36, ao_strength=0.48),
        "lotus": build_toon_material("EP11_LotusPink", "#c9463e", shadow_hex="#6b1d1c", highlight_hex="#f79688", rim_strength=0.22, ao_strength=0.45),
        "lotus_tip": build_toon_material("EP11_LotusTip", "#e87868", shadow_hex="#8a352c", highlight_hex="#ffc2b5", rim_strength=0.26, ao_strength=0.38),
        "gold": build_toon_material("EP11_GoldGilt", "#f0ba35", shadow_hex="#8f5612", highlight_hex="#fff5b8", glossy_spec=0.55, roughness=0.26, rim_strength=0.32, ao_strength=0.45),
        "bronze": build_toon_material("EP11_BronzeAged", "#6e5534", shadow_hex="#332414", highlight_hex="#bfa06b", glossy_spec=0.40, roughness=0.34, ao_strength=0.50),
        "dark_niche": build_toon_material("EP11_DarkNiche", "#2a1d21", shadow_hex="#140d10", rim_strength=0.0, ao_strength=0.30),
        "glass": build_glass_material("EP11_WindowGlass", "#4d6d82"),
        # Emissive accents
        "lantern_glow": build_emission_material("EP11_LanternGlow", "#ffd884", strength=2.6),
        "aura_gold": build_emission_material("EP11_AuraGold", "#ffcf66", strength=1.5),
        "stop_red": build_emission_material("EP11_StopRed", "#e64539", strength=1.4),
        # Foliage & nature
        "pine_dark": build_toon_material("EP11_PineDark", "#2f5e3d", shadow_hex="#183324", highlight_hex="#5b9158", rim_strength=0.20, ao_strength=0.44, procedural="foliage"),
        "pine_mid": build_toon_material("EP11_PineMid", "#417a46", shadow_hex="#204229", highlight_hex="#7cb868", rim_strength=0.22, ao_strength=0.40, procedural="foliage"),
        "tree_bright": build_toon_material("EP11_TreeBright", "#589448", shadow_hex="#2b522a", highlight_hex="#9bd16d", rim_strength=0.24, ao_strength=0.38, procedural="foliage"),
        "bark": build_toon_material("EP11_Bark", "#5c4030", shadow_hex="#2e1e17", rim_strength=0.10, ao_strength=0.46, procedural="wood"),
        "grass": build_toon_material("EP11_Grass", "#639644", shadow_hex="#335728", highlight_hex="#99c964", rim_strength=0.08, ao_strength=0.32, procedural="foliage"),
        "hill_far": build_toon_material("EP11_HillFar", "#6c9c7e", shadow_hex="#3c625a", highlight_hex="#92bf96", rim_strength=0.04, ao_strength=0.15),
        "river": build_toon_material("EP11_HuongRiver", "#569bc4", shadow_hex="#2d5d82", highlight_hex="#a6daf2", glossy_spec=0.32, roughness=0.26, rim_strength=0.14),
    }


def setup_freestyle_ink(scene: bpy.types.Scene, thickness_near: float = 1.9, thickness_far: float = 0.55) -> None:
    """Configure distance-scaled comic ink outlines via Freestyle (crisp up close, clean & non-muddy far away)."""
    scene.render.use_freestyle = True
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = thickness_near

    vl = scene.view_layers[0]
    fs = vl.freestyle_settings
    fs.crease_angle = math.radians(136.0)
    fs.use_culling = True
    fs.use_smoothness = True

    while len(fs.linesets) > 1:
        fs.linesets.remove(fs.linesets[-1])
    ls = fs.linesets[0] if len(fs.linesets) == 1 else fs.linesets.new("HueInk")
    ls.name = "HueInk"
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = True
    ls.select_contour = True
    ls.select_external_contour = True
    ls.select_material_boundary = False
    ls.select_edge_mark = False

    style = ls.linestyle
    style.color = (0.11, 0.07, 0.12)  # Deep warm plum-ink matching Huế Của Tui #241726
    style.alpha = 0.92
    style.thickness = thickness_near
    style.thickness_position = "CENTER"
    style.caps = "ROUND"

    for m in list(style.thickness_modifiers):
        style.thickness_modifiers.remove(m)
    mod = style.thickness_modifiers.new("DistanceScale", "DISTANCE_FROM_CAMERA")
    mod.mapping = "LINEAR"
    mod.range_min = 6.0
    mod.range_max = 58.0
    mod.value_min = thickness_near
    mod.value_max = thickness_far
    mod.invert = False

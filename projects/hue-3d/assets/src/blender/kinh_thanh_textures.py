"""Studio Stylized UV Texture Painter for EP25 (Kinh Thành Huế).

Calibrated for `hue-3d`'s `twoTone` cel-shading shader (`shade.ts`) and `InkPass` edge detection:
  - Authentic weathered antique Huế citadel brick & subtle lime mortar/moss patina (`KT_Brick`)
  - Imperial vermilion-ochre Forbidden City brick (`KT_RedBrick`) & limewashed cream plaster (`KT_Plaster`)
  - Stratified rammed-earth cross-section for the 21m Vauban wall cutaway (`KT_EarthCore`)
  - Pale Thanh-stone ashlar (`KT_Stone`) & royal granite courtyard pavers (`KT_Paver`)
  - Rich imperial gold & deep jade-teal Nguyen glazed tube tiles (`ngói lưu ly`: `KT_RoofGold`, `KT_RoofGreen`)
  - Structured Huế sành sứ porcelain panel relief (`KT_Polychrome`, framed borders not noise confetti)
"""
from __future__ import annotations

from pathlib import Path

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
TEX_DIR = HERE / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)


def _hash_noise(x: np.ndarray, y: np.ndarray, seed: int = 0) -> np.ndarray:
    s = float(seed) * 17.31
    v = (
        np.sin(x * 12.9898 + y * 78.233 + s) * 43758.5453
        + np.cos(x * 39.346 + y * 11.135 - s * 0.7) * 24634.6345
    )
    return v - np.floor(v)


def _tile_fbm(u: np.ndarray, v: np.ndarray, freq: int = 4, octaves: int = 4, seed: int = 1) -> np.ndarray:
    out = np.zeros_like(u, dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        f = freq * (2 ** o)
        gx = (u * f) % f
        gy = (v * f) % f
        ix0 = np.floor(gx).astype(np.int32)
        iy0 = np.floor(gy).astype(np.int32)
        ix1 = (ix0 + 1) % f
        iy1 = (iy0 + 1) % f
        fx = gx - ix0
        fy = gy - iy0
        sx = fx * fx * (3.0 - 2.0 * fx)
        sy = fy * fy * (3.0 - 2.0 * fy)
        sd = seed + o * 37
        n00 = _hash_noise(ix0, iy0, sd)
        n10 = _hash_noise(ix1, iy0, sd)
        n01 = _hash_noise(ix0, iy1, sd)
        n11 = _hash_noise(ix1, iy1, sd)
        nx0 = n00 * (1.0 - sx) + n10 * sx
        nx1 = n01 * (1.0 - sx) + n11 * sx
        out += (nx0 * (1.0 - sy) + nx1 * sy) * amp
        norm += amp
        amp *= 0.5
    return out / max(norm, 1e-6)


def _hex(h: str) -> np.ndarray:
    h = h.lstrip("#")
    return np.array([int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)], dtype=np.float32)


def save_pack_image(name: str, rgb: np.ndarray) -> bpy.types.Image:
    h, w, _ = rgb.shape
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb, 0.0, 1.0)
    old = bpy.data.images.get(name)
    if old is not None:
        bpy.data.images.remove(old)
    path = TEX_DIR / f"{name}.png"
    img = bpy.data.images.new(name, width=w, height=h, alpha=True)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(np.flipud(rgba).ravel())
    img.filepath_raw = str(path)
    img.file_format = "PNG"
    img.save()
    img.pack()
    return img


def make_textured_mat(name: str, img: bpy.types.Image, rough: float = 0.78, metal: float = 0.0) -> bpy.types.Material:
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return m


def make_flat_mat(name: str, hex_col: str, rough: float = 0.72, metal: float = 0.0) -> bpy.types.Material:
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    c = _hex(hex_col)
    bsdf.inputs["Base Color"].default_value = (float(c[0]), float(c[1]), float(c[2]), 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return m


def build_all_materials() -> dict[str, bpy.types.Material]:
    W = 512
    yy, xx = np.mgrid[0:W, 0:W].astype(np.float32)
    u, v = xx / W, yy / W

    # 1. Weathered antique Huế citadel brick & stone masonry (warm earthy ochre-taupe + olive-grey moss patina)
    fbm1 = _tile_fbm(u, v, 6, 4, seed=11)
    rows, cols = 16.0, 8.0
    row_i = np.floor(v * rows)
    u_stagger = (u * cols + 0.5 * (row_i % 2)) % 1.0
    v_cell = (v * rows) % 1.0
    brick_id = np.floor((u * cols + 0.5 * (row_i % 2)) % cols) + row_i * 13.0
    var = _hash_noise(brick_id, row_i, 21)
    mortar = (u_stagger < 0.045) | (u_stagger > 0.955) | (v_cell < 0.09) | (v_cell > 0.91)
    base_b = _hex("#9e795c")[None, None, :] * (0.86 + 0.24 * var[:, :, None]) * (0.90 + 0.14 * fbm1[:, :, None])
    mortar_c = _hex("#cbc1ad")[None, None, :]
    brick_rgb = np.where(mortar[:, :, None], mortar_c, base_b)
    moss_streak = np.clip((fbm1 - 0.56) * 1.9, 0.0, 0.42)
    brick_rgb = brick_rgb * (1.0 - moss_streak[:, :, None]) + _hex("#6f785c")[None, None, :] * moss_streak[:, :, None]
    img_brick = save_pack_image("kt_brick_wall", brick_rgb)

    # 2. Imperial vermilion-ochre citadel & Forbidden City brick
    fbm_red = _tile_fbm(u, v, 5, 4, seed=31)
    base_red = _hex("#a44738")[None, None, :] * (0.86 + 0.22 * var[:, :, None]) * (0.90 + 0.15 * fbm_red[:, :, None])
    red_rgb = np.where(mortar[:, :, None], _hex("#d9ceb9")[None, None, :], base_red)
    img_red_brick = save_pack_image("kt_red_brick", red_rgb)

    # 3. Stratified rammed-earth core for 21m wall cutaway
    fbm_e = _tile_fbm(u, v, 4, 4, seed=42)
    strata = 0.5 + 0.5 * np.sin(v * 44.0 + fbm_e * 5.2)
    earth_rgb = (
        _hex("#916e49")[None, None, :] * (0.78 + 0.24 * strata[:, :, None])
        + _hex("#bd986a")[None, None, :] * (0.22 * fbm_e[:, :, None])
    )
    img_earth = save_pack_image("kt_earth_core", earth_rgb)

    # 4. Thanh-stone ashlar (pale warm limestone blocks)
    fbm_s = _tile_fbm(u, v, 5, 4, seed=53)
    su = (u * 4.0 + 0.5 * (np.floor(v * 8.0) % 2)) % 1.0
    sv = (v * 8.0) % 1.0
    s_joint = (su < 0.03) | (sv < 0.05)
    s_var = _hash_noise(np.floor(u * 4.0), np.floor(v * 8.0), 59)
    stone_rgb = _hex("#d6cebd")[None, None, :] * (0.90 + 0.14 * s_var[:, :, None]) * (0.92 + 0.12 * fbm_s[:, :, None])
    stone_rgb = np.where(s_joint[:, :, None], _hex("#a49b8a")[None, None, :], stone_rgb)
    img_stone = save_pack_image("kt_stone_plinth", stone_rgb)

    # 5. Glazed Nguyen tube tiles (imperial yellow-gold & deep Huế jade green)
    tile_cols, tile_rows = 20.0, 12.0
    tu = (u * tile_cols) % 1.0
    tv = (v * tile_rows) % 1.0
    rib = 0.78 + 0.24 * np.sin(tu * np.pi)
    course = 1.0 - 0.18 * (tv < 0.14)
    fbm_t = _tile_fbm(u, v, 6, 3, seed=67)
    gold_rgb = _hex("#dba228")[None, None, :] * rib[:, :, None] * course[:, :, None] * (0.92 + 0.14 * fbm_t[:, :, None])
    green_rgb = _hex("#37754e")[None, None, :] * rib[:, :, None] * course[:, :, None] * (0.90 + 0.16 * fbm_t[:, :, None])
    img_gold_tile = save_pack_image("kt_roof_gold", gold_rgb)
    img_green_tile = save_pack_image("kt_roof_green", green_rgb)

    # 6. Royal stone courtyard pavers
    pu = (u * 8.0) % 1.0
    pv = (v * 8.0) % 1.0
    p_joint = (pu < 0.04) | (pv < 0.04)
    p_var = _hash_noise(np.floor(u * 8.0), np.floor(v * 8.0), 77)
    paver_rgb = _hex("#ded3bc")[None, None, :] * (0.90 + 0.14 * p_var[:, :, None])
    paver_rgb = np.where(p_joint[:, :, None], _hex("#b2a58e")[None, None, :], paver_rgb)
    img_paver = save_pack_image("kt_courtyard_paver", paver_rgb)

    # 7. Delicate Vietnamese Huế porcelain plaster motif (`khảm sành sứ` framed panels, soft pastel balance)
    pu2, pv2 = (u * 5.0) % 1.0, (v * 5.0) % 1.0
    outer_frame = (pu2 < 0.07) | (pu2 > 0.93) | (pv2 < 0.07) | (pv2 > 0.93)
    inner_band = (pu2 > 0.16) & (pu2 < 0.84) & (pv2 > 0.16) & (pv2 < 0.84) & (
        (pu2 < 0.22) | (pu2 > 0.78) | (pv2 < 0.22) | (pv2 > 0.78)
    )
    floral = (np.abs(pu2 - 0.5) + np.abs(pv2 - 0.5)) < 0.14
    fbm_p = _tile_fbm(u, v, 8, 3, seed=91)
    cream = _hex("#e9dec8")[None, None, :] * (0.94 + 0.08 * fbm_p[:, :, None])
    poly_rgb = cream.copy()
    poly_rgb = np.where(outer_frame[:, :, None], _hex("#c8b698")[None, None, :], poly_rgb)
    poly_rgb = np.where(inner_band[:, :, None], _hex("#4d7c78")[None, None, :], poly_rgb)
    poly_rgb = np.where(floral[:, :, None], _hex("#a66353")[None, None, :], poly_rgb)
    img_poly = save_pack_image("kt_polychrome_gate", poly_rgb)

    # 8. Traditional Huế aged lime plaster (stucco wall on Vọng Lâu gate pavilions)
    fbm_st = _tile_fbm(u, v, 6, 4, seed=103)
    plaster_rgb = _hex("#e8dcc2")[None, None, :] * (0.90 + 0.14 * fbm_st[:, :, None])
    img_plaster = save_pack_image("kt_lime_plaster", plaster_rgb)

    return {
        "KT_Brick": make_textured_mat("KT_Brick", img_brick, rough=0.82),
        "KT_RedBrick": make_textured_mat("KT_RedBrick", img_red_brick, rough=0.80),
        "KT_EarthCore": make_textured_mat("KT_EarthCore", img_earth, rough=0.92),
        "KT_Stone": make_textured_mat("KT_Stone", img_stone, rough=0.72),
        "KT_RoofGold": make_textured_mat("KT_RoofGold", img_gold_tile, rough=0.42),
        "KT_RoofGreen": make_textured_mat("KT_RoofGreen", img_green_tile, rough=0.44),
        "KT_Paver": make_textured_mat("KT_Paver", img_paver, rough=0.76),
        "KT_Polychrome": make_textured_mat("KT_Polychrome", img_poly, rough=0.52),
        "KT_Plaster": make_textured_mat("KT_Plaster", img_plaster, rough=0.84),
        # Warm vermilion-ochre wood lacquer (high enough green/red balance so cel-shading doesn't turn purple!)
        "KT_TimberRed": make_flat_mat("KT_TimberRed", "#a8442a", rough=0.55),
        "KT_TimberDark": make_flat_mat("KT_TimberDark", "#543225", rough=0.68),
        "KT_GoldTrim": make_flat_mat("KT_GoldTrim", "#ebba38", rough=0.32, metal=0.65),
        "KT_Bronze": make_flat_mat("KT_Bronze", "#7d6945", rough=0.38, metal=0.75),
        "KT_Iron": make_flat_mat("KT_Iron", "#3a3f4a", rough=0.50, metal=0.70),
        # Natural deep Huế sage-emerald lawn so yellow/jade glaze roofs stand out cleanly
        "KT_Grass": make_flat_mat("KT_Grass", "#4e7b47", rough=0.88),
        "KT_CanalWater": make_flat_mat("KT_CanalWater", "#27768a", rough=0.22),
        "KT_FloodWater": make_flat_mat("KT_FloodWater", "#87704d", rough=0.30),
        "KT_BeaconGlow": make_flat_mat("KT_BeaconGlow", "#ffe066", rough=0.25),
        "KT_WarnGlow": make_flat_mat("KT_WarnGlow", "#ff473d", rough=0.25),
        "KT_TimberGlow": make_flat_mat("KT_TimberGlow", "#ffd86b", rough=0.30),
        "KT_Rope": make_flat_mat("KT_Rope", "#d8b473", rough=0.85),
        "KT_ShackRoof": make_flat_mat("KT_ShackRoof", "#7d4c3e", rough=0.78),
        "KT_ShackWall": make_flat_mat("KT_ShackWall", "#cfc6b2", rough=0.86),
        "KT_HorseCoat": make_flat_mat("KT_HorseCoat", "#734026", rough=0.65),
    }

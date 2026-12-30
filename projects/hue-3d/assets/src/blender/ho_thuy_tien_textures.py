"""V4 Photo-Faithful Studio Stylized UV Texture Painter for EP13 (Hồ Thủy Tiên).

Calibrated specifically for `hue-3d`'s `twoTone` cel-shading shader (`shade.ts`) AND grounded in
real Hồ Thủy Tiên photographs (`bvh_04.jpg`, `real_ref_02.jpg`, `commons_01.jpg`, `commons_02.jpg`, `bvh2_01.jpg`):
  - High-value, clean warm pale silver-limestone dragon scales & cloud scrolls (NEVER muddy brown
    and NEVER turning dark purple under `twoTone`'s blue-violet shadow tint!)
  - Soft antique faded sandstone-ochre throat/pedestal accents (never loud cartoon orange!)
  - Crisp sky-cerulean weathered aquarium dome panels (never dark swamp green!)
  - Separate CLEAN turquoise mosaic pool (`htt_pool_clean_mosaic.png`) for 2004 musical fountain
    vs CRACKED muddy dry pool (`htt_pool_mosaic.png`) for abandoned crocodile era!
"""
from __future__ import annotations

import math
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


def _smoothstep(a, b, x: np.ndarray) -> np.ndarray:
    diff = np.asarray(b, dtype=np.float32) - np.asarray(a, dtype=np.float32)
    denom = np.where(np.abs(diff) < 1e-6, np.float32(1e-6), diff)
    t = np.clip((x - a) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def save_pack_image(name: str, rgb: np.ndarray, alpha: np.ndarray | None = None) -> bpy.types.Image:
    h, w, _ = rgb.shape
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb, 0.0, 1.0)
    if alpha is not None:
        rgba[:, :, 3] = np.clip(alpha, 0.0, 1.0)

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
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "REPEAT"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return m


# =============================================================================
# 1. CLEAN SILVER-LIMESTONE VIETNAMESE DRAGON SCALES (bvh_04.jpg — ZERO MUDDY BROWN!)
# =============================================================================
def gen_dragon_scales(size: int = 1024) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    # Clean, larger, elegant imperial scales (7x9) with gentle sculptural relief shading!
    n_cols, n_rows = 7.0, 9.0
    stone_base = _hex("#cfd1cb")     # Warm pale weathered silver-limestone (bvh_04.jpg!)
    stone_hi = _hex("#e8e9e3")       # Crisp carved limestone ridge highlight
    stone_sh = _hex("#a4a8a6")       # Soft sculpted scale shadow (NEVER black!)
    crevice = _hex("#7e8385")        # Delicate slate scale outline (never harsh black checkerboard!)
    warm_patina = _hex("#d9c8ae")    # Very gentle antique warm sandstone weathering

    n_big = _tile_fbm(u, v, freq=3, octaves=3, seed=11)
    n_fine = _tile_fbm(u, v, freq=12, octaves=2, seed=23)

    col = stone_base[None, None, :] * (0.95 + 0.09 * n_big[:, :, None])
    pat = _smoothstep(0.55, 0.80, _tile_fbm(u, v, freq=2, octaves=3, seed=55)) * 0.25
    col = col * (1.0 - pat[:, :, None]) + warm_patina[None, None, :] * pat[:, :, None]

    scale_val = np.ones((size, size), dtype=np.float32) * 0.94
    scale_rim = np.zeros((size, size), dtype=np.float32)
    scale_hi = np.zeros((size, size), dtype=np.float32)

    for layer in range(2):
        sy = v * n_rows + layer * 0.5
        row_id = np.floor(sy)
        sx = u * n_cols + (row_id % 2.0) * 0.5 + layer * 0.5
        col_id = np.floor(sx)

        fx = (sx - col_id) - 0.5
        fy = sy - row_id

        dx = fx / 0.48
        dy = (fy - 0.54) / 0.57
        tip_pinch = 1.0 + 0.26 * np.clip(-dy, 0.0, 1.0)
        dist = np.sqrt((dx * tip_pinch) ** 2 + dy ** 2)

        inside = (dist <= 1.0) & (fy <= 0.88)
        # Soft sculptural shading across each carved stone scale (low contrast -> clean illustrated film look!)
        dome = np.clip(1.02 - 0.16 * dist * dist, 0.84, 1.04) * (0.92 + 0.12 * (1.0 - fy))
        keel = np.exp(-((fx / 0.13) ** 2)) * np.clip(1.0 - fy * 0.85, 0.0, 1.0) * 0.22
        rim = _smoothstep(0.84, 0.96, dist) * (1.0 - _smoothstep(0.96, 1.03, dist))
        cast_sh = _smoothstep(1.00, 1.12, dist) * (1.0 - _smoothstep(1.12, 1.22, dist)) * (fy < 0.65)

        t_var = 0.97 + 0.06 * _hash_noise(col_id, row_id + layer * 13, 91)
        scale_val = np.where(inside, dome * t_var, scale_val * (1.0 - 0.10 * cast_sh))
        scale_rim = np.where(inside, np.maximum(scale_rim * 0.15, rim), np.maximum(scale_rim, cast_sh * 0.55))
        scale_hi = np.where(inside, keel, scale_hi * 0.25)

    col = col * scale_val[:, :, None] + stone_hi[None, None, :] * (scale_hi[:, :, None] * 0.35)
    # Soft pale-slate scale line (only 34% blend -> reads crisply carved without turning into dark noise!)
    col = col * (1.0 - scale_rim[:, :, None] * 0.34) + crevice[None, None, :] * (scale_rim[:, :, None] * 0.34)
    col = col * (0.97 + 0.06 * n_fine[:, :, None])
    col = col * 0.92 + stone_sh[None, None, :] * 0.08
    return save_pack_image("htt_dragon_scales", col)


# =============================================================================
# 2. CLEAN SILVER-STONE CARVED CLOUD SCROLLS (vân mây Huế — haunch & parapet!)
# =============================================================================
def gen_dragon_clouds(size: int = 1024) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    base = _hex("#cfd2cd")
    ridge = _hex("#eaebe6")
    groove = _hex("#8f9597")

    n_big = _tile_fbm(u, v, freq=3, octaves=3, seed=31)
    n_fine = _tile_fbm(u, v, freq=12, octaves=2, seed=41)
    col = base[None, None, :] * (0.95 + 0.09 * n_big[:, :, None])

    swirl_ridge = np.zeros((size, size), dtype=np.float32)
    swirl_groove = np.zeros((size, size), dtype=np.float32)

    N = 3.0
    for layer in range(2):
        sy = v * N + layer * 0.5
        rid = np.floor(sy)
        sx = u * N + (rid % 2.0) * 0.5 + layer * 0.5
        fx = (sx - np.floor(sx)) - 0.5
        fy = (sy - rid) - 0.5

        r = np.sqrt(fx * fx + fy * fy)
        ang = np.arctan2(fy, fx)
        spiral = np.sin(r * 19.0 - ang * 1.0)
        medallion = 1.0 - _smoothstep(0.32, 0.47, r)
        puff = np.cos(ang * 5.0) * 0.05
        outer_ring = np.exp(-(((r - (0.37 + puff)) / 0.045) ** 2))

        rd = np.clip(spiral, 0.0, 1.0) * medallion + outer_ring * 0.78
        gr = np.clip(-spiral, 0.0, 1.0) * medallion * 0.72 + np.exp(-(((r - (0.43 + puff)) / 0.03) ** 2)) * 0.55

        swirl_ridge = np.maximum(swirl_ridge, np.clip(rd, 0.0, 1.0))
        swirl_groove = np.maximum(swirl_groove, np.clip(gr, 0.0, 1.0))

    col = col * (1.0 - swirl_groove[:, :, None] * 0.34) + groove[None, None, :] * (swirl_groove[:, :, None] * 0.34)
    col = col * (1.0 - swirl_ridge[:, :, None] * 0.38) + ridge[None, None, :] * (swirl_ridge[:, :, None] * 0.38)
    col *= (0.97 + 0.06 * n_fine[:, :, None])
    return save_pack_image("htt_dragon_clouds", col)


# =============================================================================
# 3. SOFT FADED ANTIQUE SANDSTONE-OCHRE (throat scales & carved cloud pedestal!)
# =============================================================================
def gen_dragon_ochre(size: int = 512) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    # Subtle weathered sandstone-ochre matching real bvh_04.jpg throat (NEVER bright pumpkin orange!)
    base = _hex("#d5ba92")
    hi = _hex("#e8d6b8")
    sh = _hex("#a08462")
    stone_dust = _hex("#cbc9c2")

    n1 = _tile_fbm(u, v, freq=4, octaves=3, seed=19)
    plate_v = (v * 10.0 + 0.07 * np.cos(u * math.tau)) % 1.0
    seam = _smoothstep(0.86, 0.94, plate_v) * (1.0 - _smoothstep(0.95, 1.0, plate_v))
    lip = _smoothstep(0.02, 0.16, plate_v) * (1.0 - _smoothstep(0.16, 0.34, plate_v))

    col = base[None, None, :] * (0.94 + 0.12 * n1[:, :, None])
    col = col * (1.0 - lip[:, :, None] * 0.22) + hi[None, None, :] * (lip[:, :, None] * 0.22)
    col = col * (1.0 - seam[:, :, None] * 0.36) + sh[None, None, :] * (seam[:, :, None] * 0.36)

    dust = _smoothstep(0.52, 0.78, _tile_fbm(u, v, freq=3, octaves=3, seed=44)) * 0.36
    col = col * (1.0 - dust[:, :, None]) + stone_dust[None, None, :] * dust[:, :, None]
    return save_pack_image("htt_dragon_ochre", col)


# =============================================================================
# 4. CLEAN SKY-CERULEAN WEATHERED AQUARIUM DOME PANELS (bvh_04.jpg & commons_01.jpg!)
# =============================================================================
def gen_dome_blue(size: int = 1024) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    # Crisp cool sky-cerulean blue that stays clean blue in daylight AND rich teal-blue at sunset!
    blue_rich = _hex("#4e87b0")
    blue_pale = _hex("#76a7c8")
    plaster = _hex("#c4d0d6")
    streak_dk = _hex("#3a6382")

    n_patch = _tile_fbm(u, v, freq=4, octaves=4, seed=101)
    n_streak = _tile_fbm((u * 3.0) % 1.0, (v * 0.45) % 1.0, freq=8, octaves=3, seed=107)
    n_fine = _tile_fbm(u, v, freq=14, octaves=2, seed=113)

    col = blue_rich[None, None, :] * (1.0 - n_patch[:, :, None] * 0.40) + blue_pale[None, None, :] * (n_patch[:, :, None] * 0.40)
    peel = _smoothstep(0.66, 0.80, _tile_fbm(u, v, freq=5, octaves=3, seed=121)) * 0.36
    col = col * (1.0 - peel[:, :, None]) + plaster[None, None, :] * peel[:, :, None]

    run = _smoothstep(0.58, 0.82, n_streak) * 0.22
    col = col * (1.0 - run[:, :, None]) + streak_dk[None, None, :] * run[:, :, None]

    band = np.exp(-((((v * 5.0) % 1.0 - 0.5) / 0.025) ** 2)) * 0.12
    col = col * (1.0 - band[:, :, None]) + streak_dk[None, None, :] * band[:, :, None]
    col *= (0.97 + 0.06 * n_fine[:, :, None])
    return save_pack_image("htt_dome_blue", col)


# =============================================================================
# 5. GROUND-FLOOR CORE WITH SUBTLE STYLIZED MURAL ACCENTS (bvh_04.jpg!)
# =============================================================================
def gen_dome_core_art(size: int = 1024) -> bpy.types.Image:
    h, w = size // 2, size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / w, 1.0 - y / h

    conc = _hex("#989c9a")
    conc_dk = _hex("#6e7372")
    coral = _hex("#c66056")
    teal = _hex("#489ba8")
    gold = _hex("#d9b05a")
    cream = _hex("#e2ddd2")

    n1 = _tile_fbm(u, v, freq=5, octaves=3, seed=131)
    col = conc[None, None, :] * (0.90 + 0.18 * n1[:, :, None])
    damp = _smoothstep(0.24, 0.0, v) * 0.30
    col = col * (1.0 - damp[:, :, None]) + conc_dk[None, None, :] * damp[:, :, None]

    for cx, cy, rad, c1, c2 in (
        (0.22, 0.52, 0.085, coral, cream),
        (0.50, 0.50, 0.105, coral, gold),
        (0.76, 0.52, 0.085, teal, cream),
        (0.36, 0.44, 0.055, teal, gold),
        (0.64, 0.44, 0.055, gold, coral),
    ):
        dx = (u - cx) * 2.0
        dy = v - cy
        r = np.sqrt(dx * dx + dy * dy)
        ang = np.arctan2(dy, dx)
        wave = rad * (1.0 + 0.14 * np.cos(ang * 6.0))
        m_outer = (1.0 - _smoothstep(wave - 0.012, wave + 0.012, r)) * 0.65
        m_inner = (1.0 - _smoothstep(wave * 0.55 - 0.01, wave * 0.55 + 0.01, r)) * 0.68
        col = col * (1.0 - m_outer[:, :, None]) + c1[None, None, :] * m_outer[:, :, None]
        col = col * (1.0 - m_inner[:, :, None]) + c2[None, None, :] * m_inner[:, :, None]

    return save_pack_image("htt_dome_core_art", col)


# =============================================================================
# 6. LUMINOUS AQUARIUM EXHIBITION TANK (s5a 3D cutaway!)
# =============================================================================
def gen_aqua_tank(size: int = 512) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    top_c = _hex("#78f2ff")
    mid_c = _hex("#2bc4e4")
    bot_c = _hex("#15749c")
    fish_c = _hex("#0d4766")
    coral_c = _hex("#185a7a")
    ray_c = _hex("#ccfaff")

    col = bot_c[None, None, :] * (1.0 - v[:, :, None]) + mid_c[None, None, :] * v[:, :, None]
    top_g = _smoothstep(0.55, 1.0, v)
    col = col * (1.0 - top_g[:, :, None] * 0.62) + top_c[None, None, :] * (top_g[:, :, None] * 0.62)

    caustic = (0.5 + 0.5 * np.sin((u * 5.0 - v * 1.4) * math.tau)) ** 3 * _smoothstep(0.15, 0.95, v) * 0.26
    col = np.clip(col + ray_c[None, None, :] * caustic[:, :, None], 0.0, 1.0)

    reef_h = 0.14 + 0.06 * np.sin(u * 15.0) + 0.04 * np.cos(u * 29.0)
    reef_m = 1.0 - _smoothstep(reef_h - 0.015, reef_h + 0.015, v)
    col = col * (1.0 - reef_m[:, :, None] * 0.72) + coral_c[None, None, :] * (reef_m[:, :, None] * 0.72)

    for fx0, fy0, sc, flip in (
        (0.24, 0.62, 0.055, 1.0), (0.36, 0.55, 0.042, 1.0), (0.30, 0.48, 0.038, 1.0),
        (0.68, 0.68, 0.065, -1.0), (0.78, 0.58, 0.045, -1.0), (0.54, 0.40, 0.050, 1.0),
    ):
        dx = (u - fx0) * flip / sc
        dy = (v - fy0) / (sc * 0.45)
        body = (dx * dx + dy * dy) < 1.0
        tail = (dx < -0.75) & (dx > -1.55) & (np.abs(dy) < (-dx - 0.65) * 1.05)
        fm = (body | tail).astype(np.float32) * 0.58
        col = col * (1.0 - fm[:, :, None]) + fish_c[None, None, :] * fm[:, :, None]

    for bx, by, br in ((0.16, 0.35, 0.012), (0.18, 0.52, 0.009), (0.82, 0.30, 0.014), (0.85, 0.48, 0.010), (0.48, 0.74, 0.011)):
        bm = 1.0 - _smoothstep(br * 0.7, br, np.sqrt((u - bx) ** 2 + (v - by) ** 2))
        col = np.clip(col + ray_c[None, None, :] * (bm[:, :, None] * 0.55), 0.0, 1.0)
    return save_pack_image("htt_aqua_tank", col)


# =============================================================================
# 7. SILVER-GREY GRIDDED GRANITE PROMENADE (bvh2_01.jpg — 20B VND 2025!)
# =============================================================================
def gen_granite_grid(size: int = 1024) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    N = 8.0
    gx, gy = u * N, v * N
    ix, iy = np.floor(gx), np.floor(gy)
    fx, fy = gx - ix, gy - iy

    tile_tone = 0.93 + 0.10 * _hash_noise(ix, iy, 201)
    speckle = _tile_fbm(u, v, freq=22, octaves=2, seed=211)

    base = _hex("#dadde0")
    mortar = _hex("#949a9e")
    hi = _hex("#eff1f3")

    col = base[None, None, :] * tile_tone[:, :, None] * (0.96 + 0.08 * speckle[:, :, None])
    bevel_hi = ((fx < 0.05) | (fy > 0.95)).astype(np.float32) * 0.20
    col = col * (1.0 - bevel_hi[:, :, None]) + hi[None, None, :] * bevel_hi[:, :, None]

    jw = 0.028
    joint = ((fx < jw) | (fx > 1.0 - jw) | (fy < jw) | (fy > 1.0 - jw)).astype(np.float32)
    col = col * (1.0 - joint[:, :, None] * 0.72) + mortar[None, None, :] * (joint[:, :, None] * 0.72)
    return save_pack_image("htt_granite_grid", col)


# =============================================================================
# 8A. CLEAN SPARKLING BLUE MOSAIC FOUNTAIN BASIN (2004 grand opening — ZERO mud!)
# =============================================================================
def gen_pool_clean_mosaic(size: int = 512) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    N = 16.0
    gx, gy = u * N, v * N
    ix, iy = np.floor(gx), np.floor(gy)
    fx, fy = gx - ix, gy - iy

    c1 = _hex("#48b4d6")
    c2 = _hex("#68c8e6")
    grout = _hex("#e0f4fa")
    tv = _hash_noise(ix, iy, 305)
    col = c1[None, None, :] * (1.0 - tv[:, :, None]) + c2[None, None, :] * tv[:, :, None]
    jw = 0.055
    joint = ((fx < jw) | (fx > 1.0 - jw) | (fy < jw) | (fy > 1.0 - jw)).astype(np.float32)
    col = col * (1.0 - joint[:, :, None] * 0.58) + grout[None, None, :] * (joint[:, :, None] * 0.58)
    # Soft sparkling water caustics
    rip = (0.5 + 0.5 * np.sin((u * 6.0 + v * 4.0) * math.tau)) ** 3 * 0.16
    col = np.clip(col + grout[None, None, :] * rip[:, :, None], 0.0, 1.0)
    return save_pack_image("htt_pool_clean_mosaic", col)


# =============================================================================
# 8B. CRACKED BLUE-MOSAIC DRY SPLASH POOL (abandoned crocodile era!)
# =============================================================================
def gen_pool_mosaic(size: int = 1024) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    N = 16.0
    gx, gy = u * N, v * N
    ix, iy = np.floor(gx), np.floor(gy)
    fx, fy = gx - ix, gy - iy

    tile_c1 = _hex("#539cb5")
    tile_c2 = _hex("#6ab0c7")
    grout = _hex("#ccd4d6")
    mud = _hex("#82745a")
    crack_c = _hex("#3b4344")

    tv = _hash_noise(ix, iy, 301)
    col = tile_c1[None, None, :] * (1.0 - tv[:, :, None]) + tile_c2[None, None, :] * tv[:, :, None]

    jw = 0.052
    joint = ((fx < jw) | (fx > 1.0 - jw) | (fy < jw) | (fy > 1.0 - jw)).astype(np.float32)
    col = col * (1.0 - joint[:, :, None] * 0.62) + grout[None, None, :] * (joint[:, :, None] * 0.62)

    rc = np.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2)
    n_mud = _tile_fbm(u, v, freq=4, octaves=4, seed=313)
    mud_m = _smoothstep(0.48, 0.74, n_mud + (0.32 - rc) * 0.85) * 0.78
    col = col * (1.0 - mud_m[:, :, None]) + mud[None, None, :] * mud_m[:, :, None]

    n_cr = _tile_fbm(u, v, freq=5, octaves=3, seed=331)
    crack = np.exp(-(((n_cr - 0.50) / 0.010) ** 2)) * 0.65
    col = col * (1.0 - crack[:, :, None]) + crack_c[None, None, :] * crack[:, :, None]
    return save_pack_image("htt_pool_mosaic", col)


# =============================================================================
# 9. ARMORED CROCODILE REPTILE SKIN (smooth organic olive scutes!)
# =============================================================================
def gen_croc_skin(size: int = 512) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    olive = _hex("#4d693e")
    dk = _hex("#2c3f24")
    ridge = _hex("#718855")

    gx = u * 8.0
    gy = v * 12.0
    ix, iy = np.floor(gx), np.floor(gy)
    fx = (gx - ix) - 0.5
    fy = (gy - iy) - 0.5

    r_box = np.maximum(np.abs(fx), np.abs(fy))
    scute_hi = np.clip(1.0 - (fx * fx + fy * fy) * 2.2, 0.0, 1.0)
    groove = _smoothstep(0.38, 0.49, r_box)
    tv = 0.92 + 0.16 * _hash_noise(ix, iy, 401)

    col = olive[None, None, :] * tv[:, :, None]
    col = col * (1.0 - scute_hi[:, :, None] * 0.30) + ridge[None, None, :] * (scute_hi[:, :, None] * 0.30)
    col = col * (1.0 - groove[:, :, None] * 0.42) + dk[None, None, :] * (groove[:, :, None] * 0.42)

    band = (0.5 + 0.5 * np.sin(v * 5.0 * math.tau)) * 0.22
    col = col * (1.0 - band[:, :, None]) + dk[None, None, :] * band[:, :, None]
    return save_pack_image("htt_croc_skin", col)


# =============================================================================
# 10. WEATHERED CREAM ENTRANCE PORTAL & CYAN TOP BILLBOARD (commons_02.jpg!)
# =============================================================================
def gen_gate_cream(size: int = 1024) -> bpy.types.Image:
    h, w = size // 2, size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / w, 1.0 - y / h

    cream = _hex("#e5dfc6")
    aged = _hex("#cac4aa")
    stain = _hex("#7e806e")
    moss = _hex("#5c7450")

    n_b = _tile_fbm(u, v, freq=4, octaves=3, seed=501)
    n_drip = _tile_fbm((u * 4.0) % 1.0, (v * 0.4) % 1.0, freq=7, octaves=3, seed=509)

    col = cream[None, None, :] * (1.0 - n_b[:, :, None] * 0.30) + aged[None, None, :] * (n_b[:, :, None] * 0.30)
    drip_top = _smoothstep(0.45, 1.0, v) * _smoothstep(0.46, 0.80, n_drip) * 0.45
    col = col * (1.0 - drip_top[:, :, None]) + stain[None, None, :] * drip_top[:, :, None]

    top_moss = _smoothstep(0.80, 1.0, v) * _smoothstep(0.40, 0.74, n_b) * 0.38
    col = col * (1.0 - top_moss[:, :, None]) + moss[None, None, :] * top_moss[:, :, None]
    return save_pack_image("htt_gate_cream", col)


def gen_gate_billboard(size: int = 1024) -> bpy.types.Image:
    h, w = size // 4, size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / w, 1.0 - y / h

    cyan1 = _hex("#2d9ad8")
    cyan2 = _hex("#5cb8ea")
    rust = _hex("#8f5d3e")
    faded = _hex("#a4d6ee")

    n1 = _tile_fbm(u, v, freq=5, octaves=3, seed=601)
    col = cyan1[None, None, :] * (1.0 - n1[:, :, None] * 0.42) + cyan2[None, None, :] * (n1[:, :, None] * 0.42)
    bleach = _smoothstep(0.18, 0.50, v) * _smoothstep(0.82, 0.50, v) * 0.28
    col = col * (1.0 - bleach[:, :, None]) + faded[None, None, :] * bleach[:, :, None]
    border = ((u < 0.025) | (u > 0.975) | (v < 0.08) | (v > 0.92)).astype(np.float32)
    col = col * (1.0 - border[:, :, None] * 0.70) + rust[None, None, :] * (border[:, :, None] * 0.70)
    seam = np.exp(-((((u * 4.0) % 1.0 - 0.5) / 0.012) ** 2)) * 0.28
    col = col * (1.0 - seam[:, :, None]) + rust[None, None, :] * seam[:, :, None]
    return save_pack_image("htt_gate_billboard", col)


# =============================================================================
# 11. CLEAN WARM LIGHT CONCRETE SLAB TEXTURE
# =============================================================================
def gen_weathered_concrete(size: int = 1024) -> bpy.types.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    u, v = x, 1.0 - y

    c1 = _hex("#d8d6cd")
    c2 = _hex("#c0c0b8")
    seam_c = _hex("#949690")

    n1 = _tile_fbm(u, v, freq=4, octaves=3, seed=701)
    n2 = _tile_fbm(u, v, freq=12, octaves=2, seed=719)
    col = c1[None, None, :] * (1.0 - n1[:, :, None] * 0.35) + c2[None, None, :] * (n1[:, :, None] * 0.35)
    col *= (0.97 + 0.06 * n2[:, :, None])

    fx = (u * 4.0) % 1.0
    fy = (v * 4.0) % 1.0
    j = ((fx < 0.014) | (fy < 0.014)).astype(np.float32) * 0.25
    col = col * (1.0 - j[:, :, None]) + seam_c[None, None, :] * j[:, :, None]
    return save_pack_image("htt_concrete_weathered", col)

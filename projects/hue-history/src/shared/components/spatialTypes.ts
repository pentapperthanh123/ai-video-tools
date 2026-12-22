/**
 * Spatial & UI layer categories enforced by layout_logic_qa.py (Laws 1-7).
 */
export type SpatialLayerType =
  | "sky_bg"
  | "cloud"
  | "horizon"
  | "river"
  | "bridge_system"
  | "mascot"
  | "ui_card"
  | "ui_pill"
  | "caption";

export type MascotAnchorMode = "ground" | "bottom_bust" | "card_peek";

export type HorizonLandmark = "ngu_binh" | "ky_dai" | "pho_hue" | "treeline" | "thien_mu";

export type BridgeType =
  | "truong_tien"
  | "truong_tien_oblique"
  | "phu_xuan"
  | "da_vien"
  | "bach_ho"
  | "nguyen_hoang"
  | "thuan_an"
  | "thao_long";

export type SpatialBBox = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};

export const STAGE_W = 984;
export const STAGE_H = 1280;
/** Bottom 10% caption dock safe zone (1152..1280 in panel coordinates). */
export const CAPTION_SAFE_TOP = 1152;
export const BRIDGE_MIN_HEIGHT_RATIO = 0.28; // >= 358.4px of 1280px stage

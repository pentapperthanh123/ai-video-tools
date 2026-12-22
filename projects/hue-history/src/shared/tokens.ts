// Series look for hue-history. Colours/strokes/radii come from the theme (themes/neo-brutalist-paper.ts),
// fonts from core/fonts (explicit weights + subsets, Vietnamese verified), layout from the platform
// profile ratios (config/qa_profiles.json). Do NOT hardcode colours/fonts/strokes in episode files.
import { loadThemeFonts } from "@core/fonts";
import { getProfile } from "@core/engine/profiles";
import { computeRegions } from "@core/layout/regions";
import { NEO_BRUTALIST_PAPER, NEO_BRUTALIST_SWATCHES } from "@themes/neo-brutalist-paper";
import project from "../../project.config.json";

export const THEME = NEO_BRUTALIST_PAPER;
export const PROFILE = getProfile(project.default_profile);

const fonts = loadThemeFonts(THEME.typography);
/** Body face (Be Vietnam Pro). */
export const FONT_BODY = fonts.body;
/** Comic/speech-bubble face (Baloo 2, full Vietnamese diacritics). */
export const FONT_COMIC = fonts.display;

/** Locked channel palette (theme swatches). */
export const C = NEO_BRUTALIST_SWATCHES;

/** Stroke & shadow spec (px at 1080x1920). */
export const STROKE = THEME.stroke;
export const SHADOW = { x: THEME.shadow.offsetX, y: THEME.shadow.offsetY, small: 6 } as const;
export const RADIUS = THEME.radius;

export const hardShadow = (color: string = C.ink, s: number = SHADOW.x) => `${s}px ${s}px 0 ${color}`;

const R = computeRegions(PROFILE.layoutRegions, PROFILE.width, PROFILE.height);

/**
 * 9:16 layout (1080x1920), derived from the profile ratios:
 * title box ~21.9% · gap ~2.1% · main panel 66.7%.
 * TikTok UI: right action rail x>930 for y in [880,1600]; caption/description y>1600.
 * Rule: no key text inside UNSAFE zones (only decorative water/embankment there).
 */
export const LAYOUT = {
  W: R.W,
  H: R.H,
  marginX: R.marginX,
  titleTop: R.titleTop,
  titleH: R.titleH,
  gap: R.gap,
  panelTop: R.panelTop,
  panelH: R.panelH,
  panelW: R.panelW,
  // Unsafe zones expressed in PANEL coordinates (panel origin = x48,y600) — series art direction rule
  panelUnsafe: {
    rightRailX: 882, // x > 882 (screen 930) between panelY 280..1000
    rightRailY0: 280,
    rightRailY1: 1000,
    captionY: 1000, // panelY > 1000 (screen 1600) = decorative only
  },
} as const;

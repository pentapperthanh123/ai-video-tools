// Single source of truth for the series look. Every episode imports from here.
// Do NOT hardcode colours/fonts/strokes in episode files.
import { loadFont as loadBaloo2 } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";

export const { fontFamily: FONT_BODY } = loadBeVietnamPro("normal", {
  weights: ["500", "600", "700", "800", "900"],
  subsets: ["vietnamese", "latin", "latin-ext"],
});

// Comic/speech-bubble face (full Vietnamese diacritics).
export const { fontFamily: FONT_COMIC } = loadBaloo2("normal", {
  weights: ["600", "700", "800"],
  subsets: ["vietnamese", "latin"],
});

/** Locked channel palette (style_guide.md). */
export const C = {
  paper: "#F5EFE6",
  ink: "#1E1E1E",
  indigo: "#2B2D42",
  terracotta: "#9E3323",
  gold: "#C89B3C",
  silver: "#AEB6BF",
  river: "#4D7C8A",
  // derived tints (only these may be used in addition to the 7 core colours)
  paperDeep: "#EADFCB",
  paperCard: "#FFFBF3",
  paperShade: "#DCCFB6",
  indigoSoft: "#4A4D6B",
  terracottaSoft: "#C9634F",
  goldSoft: "#E6C57A",
  silverLight: "#D7DCE1",
  silverDark: "#7E8790",
  riverLight: "#8FB3BC",
  riverDark: "#33585F",
  leaf: "#5F7A4A",
  leafDark: "#3F5533",
  phuong: "#D2492E",
  skin: "#FFF1DC",
  tape: "rgba(232, 214, 160, 0.78)",
  stampGreen: "#2F6B45",
  lamXam: "#6F8194", // 1995 "lam xám" bridge paint
} as const;

/** Stroke & shadow spec (px at 1080x1920). */
export const STROKE = { heavy: 6, main: 5, mid: 4, thin: 2.5, hair: 1.5 } as const;
export const SHADOW = { x: 10, y: 10, small: 6 } as const;
export const RADIUS = { box: 22, card: 14, chip: 10 } as const;

export const hardShadow = (color: string = C.ink, s: number = SHADOW.x) => `${s}px ${s}px 0 ${color}`;

/**
 * 9:16 layout (1080x1920).
 * Title box ~21.9% · gap 40px (2.1%) · main panel 66.7%.
 * TikTok UI: right action rail x>930 for y in [880,1600]; caption/description y>1600.
 * Rule: no key text inside UNSAFE zones (only decorative water/embankment there).
 */
export const LAYOUT = {
  W: 1080,
  H: 1920,
  marginX: 48,
  titleTop: 140,
  titleH: 420,
  gap: 40,
  get panelTop() {
    return this.titleTop + this.titleH + this.gap; // 600
  },
  panelH: 1280,
  get panelW() {
    return this.W - this.marginX * 2; // 984
  },
  // Unsafe zones expressed in PANEL coordinates (panel origin = x48,y600)
  panelUnsafe: {
    rightRailX: 882, // x > 882 (screen 930) between panelY 280..1000
    rightRailY0: 280,
    rightRailY1: 1000,
    captionY: 1000, // panelY > 1000 (screen 1600) = decorative only
  },
} as const;

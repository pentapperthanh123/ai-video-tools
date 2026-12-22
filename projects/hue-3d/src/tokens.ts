// hue-3d look: toon palette matched to the 3D ink (#241726) + the series fonts (loaded only through core/fonts,
// explicit weights + subsets, Vietnamese verified). Sizes in this project are px at the 1080-wide reference and are
// multiplied by width / REF_W at render time.
import { loadThemeFonts } from "@core/fonts";
import { getProfile } from "@core/engine/profiles";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import project from "../project.config.json";

export const THEME = NEO_BRUTALIST_PAPER;
export const PROFILE = getProfile(project.default_profile);
export const REF_W = 1080;

const fonts = loadThemeFonts(THEME.typography);
export const FONT_BODY = fonts.body; // Be Vietnam Pro
export const FONT_DISPLAY = fonts.display; // Baloo 2

export const INK = "#241726";
export const TONES = {
  cream: { bg: "#fff6e6", fg: INK, edge: INK },
  gold: { bg: "#f6c445", fg: INK, edge: INK },
  red: { bg: "#e0533f", fg: "#fff6e6", edge: INK },
  indigo: { bg: "#2f3370", fg: "#fff6e6", edge: INK },
  violet: { bg: "#7b4fd0", fg: "#fff6e6", edge: INK },
  green: { bg: "#2f8a4f", fg: "#fff6e6", edge: INK },
  sky: { bg: "#4b97dd", fg: "#fff6e6", edge: INK },
  ink: { bg: INK, fg: "#fff6e6", edge: INK },
  silver: { bg: "#dfe5ea", fg: INK, edge: INK },
} as const;
export type Tone = keyof typeof TONES;

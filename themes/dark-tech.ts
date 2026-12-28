import type { ThemeTokens } from "../core/contracts/theme";

/**
 * Dark Tech: deep slate background, crisp light typography, vivid violet/cyan accents.
 * Ideal for code-walkthrough, three-showcase, and tech explainers.
 * PURE TOKENS — no React, no Remotion, no font loading.
 */
export const DARK_TECH: ThemeTokens = {
  id: "dark-tech",
  name: "Dark Tech",
  palette: {
    canvas: "#0D1117",
    surface: "#161B22",
    surfaceAlt: "#1E2430",
    surfaceShade: "#262E3D",
    ink: "#F0F6FC",
    inkMuted: "#9BA3B4",
    primary: "#58A6FF",
    secondary: "#BC8CFF",
    accent: "#F2CC60",
    accentSoft: "#FFE082",
    highlight: "#1F6FEB",
    positive: "#3FB950",
    warning: "#F85149",
    water: "#39C5CF",
    waterLight: "#56D4DD",
    foliage: "#56D364",
  },
  typography: {
    bodyFont: "Inter",
    displayFont: "BeVietnamPro",
    monoFont: "JetBrainsMono",
    bodyWeights: ["400", "500", "600", "700"],
    displayWeights: ["600", "700", "800"],
    subsets: ["vietnamese", "latin", "latin-ext"],
  },
  stroke: { heavy: 4, main: 3, mid: 2, thin: 1.5, hair: 1 },
  radius: { box: 16, card: 12, chip: 999 },
  shadow: { mode: "none", offsetX: 0, offsetY: 0, blur: 0, color: "transparent" },
  textures: { paperGrain: false, halftone: false, roughBorders: false },
  motion: { enterDamping: 18, enterStiffness: 150, cameraEaseSec: 0.7 },
};

export default DARK_TECH;

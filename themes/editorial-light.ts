import type { ThemeTokens } from "../core/contracts/theme";

/**
 * Editorial light: clean white pages, thin rules, no textures, no shadows (cheap to render).
 * PURE TOKENS — no React, no Remotion, no font loading.
 */
export const EDITORIAL_LIGHT: ThemeTokens = {
  id: "editorial-light",
  name: "Editorial Light",
  palette: {
    canvas: "#FAFAF7",
    surface: "#FFFFFF",
    surfaceAlt: "#F1F3F5",
    surfaceShade: "#E3E6EA",
    ink: "#111827",
    inkMuted: "#4B5563",
    primary: "#1D4ED8",
    secondary: "#0F766E",
    accent: "#D97706",
    accentSoft: "#FDE68A",
    highlight: "#FEF3C7",
    positive: "#15803D",
    warning: "#B91C1C",
  },
  typography: {
    bodyFont: "Inter",
    displayFont: "Lora",
    monoFont: "JetBrainsMono",
    bodyWeights: ["400", "500", "600", "700"],
    displayWeights: ["500", "600", "700"],
    subsets: ["vietnamese", "latin", "latin-ext"],
  },
  stroke: { heavy: 4, main: 3, mid: 2, thin: 1.5, hair: 1 },
  radius: { box: 12, card: 10, chip: 999 },
  shadow: { mode: "none", offsetX: 0, offsetY: 0, blur: 0, color: "transparent" },
  textures: { paperGrain: false, halftone: false, roughBorders: false },
  motion: { enterDamping: 20, enterStiffness: 120, cameraEaseSec: 1.0 },
};

export default EDITORIAL_LIGHT;

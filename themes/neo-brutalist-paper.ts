import type { ThemeTokens } from "../core/contracts/theme";

/**
 * Neo-brutalist paper comic: warm paper, heavy ink outlines, hard offset shadows.
 * PURE TOKENS — no React, no Remotion, no font loading (core/fonts loads `typography`).
 */
export const NEO_BRUTALIST_SWATCHES = {
  paper: "#F5EFE6",
  ink: "#1E1E1E",
  indigo: "#2B2D42",
  terracotta: "#9E3323",
  gold: "#C89B3C",
  silver: "#AEB6BF",
  river: "#4D7C8A",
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
  lamXam: "#6F8194",
} as const;

const S = NEO_BRUTALIST_SWATCHES;

export const NEO_BRUTALIST_PAPER: ThemeTokens = {
  id: "neo-brutalist-paper",
  name: "Neo-Brutalist Paper Comic",
  palette: {
    canvas: S.paper,
    surface: S.paperCard,
    surfaceAlt: S.paperDeep,
    surfaceShade: S.paperShade,
    ink: S.ink,
    inkMuted: S.indigoSoft,
    primary: S.indigo,
    secondary: S.terracotta,
    accent: S.gold,
    accentSoft: S.goldSoft,
    highlight: S.goldSoft,
    positive: S.stampGreen,
    warning: S.phuong,
    water: S.river,
    waterLight: S.riverLight,
    foliage: S.leaf,
  },
  typography: {
    bodyFont: "BeVietnamPro",
    displayFont: "Baloo2",
    monoFont: "JetBrainsMono",
    bodyWeights: ["500", "600", "700", "800", "900"],
    displayWeights: ["600", "700", "800"],
    subsets: ["vietnamese", "latin", "latin-ext"],
    displaySubsets: ["vietnamese", "latin"],
  },
  stroke: { heavy: 6, main: 5, mid: 4, thin: 2.5, hair: 1.5 },
  radius: { box: 22, card: 14, chip: 10 },
  shadow: { mode: "hard", offsetX: 10, offsetY: 10, blur: 0, color: S.ink },
  textures: { paperGrain: true, halftone: true, roughBorders: true },
  motion: { enterDamping: 13, enterStiffness: 170, cameraEaseSec: 0.8 },
  swatches: S,
};

export default NEO_BRUTALIST_PAPER;

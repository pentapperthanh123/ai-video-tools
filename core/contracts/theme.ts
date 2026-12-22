export interface ThemePalette {
  readonly canvas: string;
  readonly surface: string;
  readonly surfaceAlt: string;
  readonly surfaceShade: string;
  readonly ink: string;
  readonly inkMuted: string;
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly highlight: string;
  readonly positive: string;
  readonly warning: string;
  readonly water?: string;
  readonly waterLight?: string;
  readonly foliage?: string;
}

export interface ThemeTypography {
  readonly bodyFont: string;
  readonly displayFont: string;
  readonly monoFont: string;
  readonly bodyWeights: readonly string[];
  readonly displayWeights: readonly string[];
  readonly subsets: readonly string[];
  /** Optional subsets for the display family when they differ from `subsets`. */
  readonly displaySubsets?: readonly string[];
}

export interface ThemeStroke {
  readonly heavy: number;
  readonly main: number;
  readonly mid: number;
  readonly thin: number;
  readonly hair: number;
}

export interface ThemeRadius {
  readonly box: number;
  readonly card: number;
  readonly chip: number;
}

export interface ThemeShadow {
  readonly mode: "hard" | "soft" | "none";
  readonly offsetX: number;
  readonly offsetY: number;
  readonly blur: number;
  readonly color: string;
}

export interface ThemeTextures {
  readonly paperGrain: boolean;
  readonly halftone: boolean;
  readonly roughBorders: boolean;
}

export interface ThemeMotionPreset {
  readonly enterDamping: number;
  readonly enterStiffness: number;
  readonly cameraEaseSec: number;
}

export interface ThemeTokens {
  readonly id: string;
  readonly name: string;
  readonly palette: ThemePalette;
  readonly typography: ThemeTypography;
  readonly stroke: ThemeStroke;
  readonly radius: ThemeRadius;
  readonly shadow: ThemeShadow;
  readonly textures: ThemeTextures;
  readonly motion: ThemeMotionPreset;
  /** Extended named colours (illustration tints). Packs must prefer `palette`. */
  readonly swatches?: Readonly<Record<string, string>>;
}


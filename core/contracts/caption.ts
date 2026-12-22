/** Standardized Caption contract matching @remotion/captions Caption type. */
export interface StudioCaption {
  readonly text: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly timestampMs: number | null;
  readonly confidence: number | null;
}

export type CaptionContract = StudioCaption;

export interface CaptionStyleConfig {
  readonly maxWidthRatio: number;
  readonly bottomOffsetRatio: number;
  readonly fontSizePx: number;
}

/** Supported CapCut-inspired animated subtitle presets. */
export const CAPTION_EFFECT_IDS = [
  "pill_classic",
  "capcut_karaoke",
  "capcut_pop_word",
  "capcut_box_word",
  "capcut_bounce",
  "capcut_glow_outline",
  "capcut_typewriter",
] as const;

export type CaptionEffectId = (typeof CAPTION_EFFECT_IDS)[number];

export const CAPTION_BOX_MODES = ["auto", "pill", "none"] as const;
export type CaptionBoxMode = (typeof CAPTION_BOX_MODES)[number];

export interface SubtitleOverride {
  readonly effect?: CaptionEffectId;
  readonly boxMode?: CaptionBoxMode;
  readonly fontSizeScale?: number;
  readonly bottomRatio?: number;
  readonly maxWordsPerLine?: number;
  readonly combineTokensMs?: number;
  readonly uppercase?: boolean;
  readonly fontWeight?: number;
  readonly textColor?: string;
  readonly highlightColor?: string;
  readonly boxColor?: string;
  readonly strokeColor?: string;
  readonly strokeWidthScale?: number;
  readonly shadowColor?: string;
}

import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { CAPTION_BOX_MODES, CAPTION_EFFECT_IDS, type CaptionBoxMode, type CaptionEffectId, type SubtitleOverride } from "../contracts/caption";
import type { CaptionStyle } from "../engine/types";
import { WatermarkSchema } from "../watermark/schema";

export const SubtitleSettingsSchema = z.object({
  effect: z.enum(CAPTION_EFFECT_IDS).default("pill_classic"),
  boxMode: z.enum(CAPTION_BOX_MODES).default("auto"),
  fontSizeScale: z.number().min(0.6).max(1.8).default(1),
  bottomRatio: z.number().min(0.02).max(0.55).default(0.05),
  maxWordsPerLine: z.number().int().min(2).max(10).default(5),
  combineTokensMs: z.number().int().min(400).max(3000).default(1400),
  uppercase: z.boolean().default(false),
  fontWeight: z.number().int().min(400).max(900).default(700),
  textColor: zColor().default("#FFFFFF"),
  highlightColor: zColor().default("#FFD166"),
  boxColor: zColor().default("#1F2233"),
  strokeColor: zColor().default("#111111"),
  strokeWidthScale: z.number().min(0).max(2.5).default(1),
  shadowColor: zColor().default("#000000"),
});

export type SubtitleSettings = z.infer<typeof SubtitleSettingsSchema>;

export const StudioCompositionSchema = z.object({
  ep: z.string(),
  /** owning project id (lets the render scripts keep projects that share episode ids apart) */
  project: z.string().optional(),
  voiceoverSrc: z.string(),
  srtPath: z.string(),
  showSubtitles: z.boolean().default(true),
  subtitle: SubtitleSettingsSchema.optional(),
  watermark: WatermarkSchema.optional(),
});

export type StudioCompositionInput = z.infer<typeof StudioCompositionSchema>;

const FALLBACK_HIGHLIGHT = "#FFD166";
const FALLBACK_STROKE = "#111111";
const FALLBACK_SHADOW = "#000000";

export const buildDefaultSubtitleSettings = (caption?: CaptionStyle): SubtitleSettings => ({
  effect: caption?.effect ?? "pill_classic",
  boxMode: caption?.boxMode ?? "auto",
  fontSizeScale: caption?.fontSizeScale ?? 1,
  bottomRatio: Number((caption?.bottomRatio ?? 0.05).toFixed(4)),
  maxWordsPerLine: caption?.maxWordsPerLine ?? 5,
  combineTokensMs: caption?.combineTokensMs ?? 1400,
  uppercase: caption?.uppercase ?? false,
  fontWeight: caption?.fontWeight ?? 700,
  textColor: caption?.color ?? "#FFFFFF",
  highlightColor: caption?.highlightColor ?? FALLBACK_HIGHLIGHT,
  boxColor: caption?.background ?? "#1F2233",
  strokeColor: caption?.strokeColor ?? FALLBACK_STROKE,
  strokeWidthScale: caption?.strokeWidthScale ?? 1,
  shadowColor: caption?.shadowColor ?? FALLBACK_SHADOW,
});

export type ResolvedCaptionConfig = {
  readonly base: CaptionStyle;
  readonly effect: CaptionEffectId;
  readonly showBox: boolean;
  readonly isWordBox: boolean;
  readonly fontSizeScale: number;
  readonly bottomRatio: number;
  readonly maxWordsPerLine: number;
  readonly combineTokensMs: number;
  readonly uppercase: boolean;
  readonly fontWeight: number;
  readonly textColor: string;
  readonly highlightColor: string;
  readonly boxColor: string;
  readonly strokeColor: string;
  readonly strokeWidthScale: number;
  readonly shadowColor: string;
};

const PRESETS_WITHOUT_CONTAINER_BOX = new Set<CaptionEffectId>([
  "capcut_karaoke",
  "capcut_pop_word",
  "capcut_box_word",
  "capcut_bounce",
  "capcut_glow_outline",
  "capcut_typewriter",
]);

/** Merges project CaptionStyle defaults with Studio/CLI SubtitleOverride props. */
export const resolveCaptionConfig = (base: CaptionStyle, override?: SubtitleOverride): ResolvedCaptionConfig => {
  const effect: CaptionEffectId = override?.effect ?? base.effect ?? "pill_classic";
  const boxMode: CaptionBoxMode = override?.boxMode ?? base.boxMode ?? "auto";
  const showBox =
    boxMode === "pill" ? true : boxMode === "none" ? false : !PRESETS_WITHOUT_CONTAINER_BOX.has(effect);

  return {
    base,
    effect,
    showBox,
    isWordBox: effect === "capcut_box_word",
    fontSizeScale: override?.fontSizeScale ?? base.fontSizeScale ?? 1,
    bottomRatio: override?.bottomRatio ?? base.bottomRatio,
    maxWordsPerLine: override?.maxWordsPerLine ?? base.maxWordsPerLine ?? 5,
    combineTokensMs: override?.combineTokensMs ?? base.combineTokensMs ?? 1400,
    uppercase: override?.uppercase ?? base.uppercase ?? false,
    fontWeight: override?.fontWeight ?? base.fontWeight,
    textColor: override?.textColor ?? base.color,
    highlightColor: override?.highlightColor ?? base.highlightColor ?? FALLBACK_HIGHLIGHT,
    boxColor: override?.boxColor ?? base.background,
    strokeColor: override?.strokeColor ?? base.strokeColor ?? FALLBACK_STROKE,
    strokeWidthScale: override?.strokeWidthScale ?? base.strokeWidthScale ?? 1,
    shadowColor: override?.shadowColor ?? base.shadowColor ?? FALLBACK_SHADOW,
  };
};

/** Applies project.config.json `subtitle` defaults onto a project's base CaptionStyle. */
export const applySubtitleConfig = (base: CaptionStyle, sub?: SubtitleOverride): CaptionStyle => {
  if (!sub) return base;
  return {
    ...base,
    bottomRatio: sub.bottomRatio ?? base.bottomRatio,
    fontWeight: sub.fontWeight ?? base.fontWeight,
    background: sub.boxColor ?? base.background,
    color: sub.textColor ?? base.color,
    effect: sub.effect ?? base.effect,
    boxMode: sub.boxMode ?? base.boxMode,
    fontSizeScale: sub.fontSizeScale ?? base.fontSizeScale,
    maxWordsPerLine: sub.maxWordsPerLine ?? base.maxWordsPerLine,
    combineTokensMs: sub.combineTokensMs ?? base.combineTokensMs,
    uppercase: sub.uppercase ?? base.uppercase,
    highlightColor: sub.highlightColor ?? base.highlightColor,
    strokeColor: sub.strokeColor ?? base.strokeColor,
    strokeWidthScale: sub.strokeWidthScale ?? base.strokeWidthScale,
    shadowColor: sub.shadowColor ?? base.shadowColor,
  };
};

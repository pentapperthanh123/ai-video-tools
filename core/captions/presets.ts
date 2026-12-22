import { createTikTokStyleCaptions, type Caption, type TikTokPage, type TikTokToken } from "@remotion/captions";
import { interpolate, spring } from "remotion";
import type { CaptionEffectId } from "../contracts/caption";
import type { ResolvedCaptionConfig } from "./schema";

export type CaptionPresetMeta = {
  readonly id: CaptionEffectId;
  readonly label: string;
  readonly description: string;
};

export const CAPTION_PRESET_CATALOG: readonly CaptionPresetMeta[] = [
  { id: "pill_classic", label: "Classic Pill", description: "Khung thẻ bo góc hiện nguyên câu, rõ nét và đồng bộ comic" },
  { id: "capcut_karaoke", label: "CapCut Karaoke", description: "Đổi màu từng chữ theo nhịp đọc, viền chữ dày nổi bật" },
  { id: "capcut_pop_word", label: "CapCut Pop Word", description: "Từng từ đang đọc bật nảy phóng to và sáng màu" },
  { id: "capcut_box_word", label: "CapCut Word Box", description: "Ô màu Highlight chạy bám theo từng từ đang nói" },
  { id: "capcut_bounce", label: "CapCut Bounce", description: "Cụm từ bật nhảy từ dưới lên kết hợp nhấn từ khóa" },
  { id: "capcut_glow_outline", label: "CapCut Glow Outline", description: "Chữ không khung, viền đậm kèm phát sáng từ đang đọc" },
  { id: "capcut_typewriter", label: "CapCut Typewriter", description: "Chữ xuất hiện dần từng chữ đúng theo tốc độ giọng nói" },
];

const CLAUSE_END_RE = /[.,!?;:…—-]$/;

/**
 * Splits cue-level SRT captions into proportional word-level Caption tokens
 * (preserving leading spaces as required by @remotion/captions).
 */
export const srtToWordCaptions = (cues: readonly Caption[]): Caption[] => {
  const words: Caption[] = [];
  for (const cue of cues) {
    const clean = cue.text.replace(/\s+/g, " ").trim();
    if (!clean) continue;
    const parts = clean.split(" ").filter(Boolean);
    const totalDur = Math.max(1, cue.endMs - cue.startMs);
    if (parts.length <= 1) {
      words.push({
        text: ` ${clean}`,
        startMs: cue.startMs,
        endMs: cue.endMs,
        timestampMs: Math.round((cue.startMs + cue.endMs) / 2),
        confidence: cue.confidence,
        pageBreakAfter: CLAUSE_END_RE.test(clean),
      });
      continue;
    }

    const weights = parts.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length + 1));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let cursorMs = cue.startMs;

    parts.forEach((part, idx) => {
      const isLast = idx === parts.length - 1;
      const sliceMs = isLast ? cue.endMs - cursorMs : Math.max(30, Math.round((totalDur * weights[idx]) / totalWeight));
      const endMs = isLast ? cue.endMs : Math.min(cue.endMs - (parts.length - 1 - idx) * 20, cursorMs + sliceMs);
      words.push({
        text: ` ${part}`,
        startMs: cursorMs,
        endMs: Math.max(cursorMs + 1, endMs),
        timestampMs: Math.round((cursorMs + Math.max(cursorMs + 1, endMs)) / 2),
        confidence: cue.confidence,
        pageBreakAfter: isLast && CLAUSE_END_RE.test(part),
      });
      cursorMs = Math.max(cursorMs + 1, endMs);
    });
  }
  return words;
};

/** Groups word tokens into short punchy pages capped by maxWordsPerLine. */
export const buildCaptionPages = (
  cues: readonly Caption[],
  combineTokensWithinMilliseconds: number,
  maxWordsPerLine: number,
): TikTokPage[] => {
  const wordCaptions = srtToWordCaptions(cues);
  if (wordCaptions.length === 0) return [];
  const { pages } = createTikTokStyleCaptions({
    captions: wordCaptions,
    combineTokensWithinMilliseconds,
    breakOnSilenceAfterMilliseconds: 260,
  });

  const cap = Math.max(2, maxWordsPerLine);
  const splitPages: TikTokPage[] = [];
  for (const page of pages) {
    if (page.tokens.length <= cap) {
      splitPages.push(page);
      continue;
    }
    for (let i = 0; i < page.tokens.length; i += cap) {
      const chunk = page.tokens.slice(i, i + cap);
      const startMs = chunk[0].fromMs;
      const endMs = chunk[chunk.length - 1].toMs;
      splitPages.push({
        text: chunk.map((t) => t.text).join(""),
        startMs,
        tokens: chunk,
        durationMs: Math.max(1, endMs - startMs),
      });
    }
  }
  return splitPages;
};

const parseHexRgb = (color: string): readonly [number, number, number] | null => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return null;
  const h = m[1];
  if (h.length === 3) {
    return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  }
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

/** Chooses dark or light text inside a colored highlight word-box based on relative luminance. */
export const pickContrastText = (bgColor: string, darkFallback: string, lightFallback: string): string => {
  const rgb = parseHexRgb(bgColor);
  if (!rgb) return darkFallback;
  const [r, g, b] = rgb;
  const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luma > 0.55 ? darkFallback : lightFallback;
};

export type TokenMotionStyle = {
  readonly visible: boolean;
  readonly color: string;
  readonly transform?: string;
  readonly opacity: number;
  readonly backgroundColor?: string;
  readonly border?: string;
  readonly borderRadius?: number;
  readonly padding?: string;
  readonly textShadow?: string;
  readonly margin?: string;
  readonly zIndex?: number;
};

export const computePageTransform = (
  effect: CaptionEffectId,
  pageStartMs: number,
  frame: number,
  fps: number,
  unit: number,
): { readonly transform?: string; readonly opacity: number } => {
  const pageStartFrame = Math.round((pageStartMs / 1000) * fps);
  const localFrame = Math.max(0, frame - pageStartFrame);
  if (effect === "capcut_bounce") {
    const enter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 220, mass: 0.7 } });
    const y = interpolate(enter, [0, 1], [Math.round(0.022 * unit), 0]);
    const s = interpolate(enter, [0, 1], [0.86, 1]);
    return { transform: `translateY(${y}px) scale(${s.toFixed(4)})`, opacity: interpolate(localFrame, [0, 3], [0, 1], { extrapolateRight: "clamp" }) };
  }
  if (effect === "pill_classic") {
    const s = interpolate(localFrame, [0, 4], [0.97, 1], { extrapolateRight: "clamp" });
    return { transform: `scale(${s.toFixed(4)})`, opacity: 1 };
  }
  const enter = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 260, mass: 0.65 } });
  const s = interpolate(enter, [0, 1], [0.93, 1]);
  return { transform: `scale(${s.toFixed(4)})`, opacity: 1 };
};

export const computeTokenMotionStyle = (
  token: TikTokToken,
  cfg: ResolvedCaptionConfig,
  frame: number,
  fps: number,
  unit: number,
): TokenMotionStyle => {
  const ms = (frame / fps) * 1000;
  const isActive = ms >= token.fromMs && ms < token.toMs;
  const isSpoken = ms >= token.fromMs;
  const tokenStartFrame = Math.round((token.fromMs / 1000) * fps);
  const localFrame = Math.max(0, frame - tokenStartFrame);

  const strokePx = Math.max(0, Math.round(cfg.strokeWidthScale * Math.max(2, 0.0055 * unit)));
  const shadowOff = Math.max(1, Math.round(0.003 * unit));
  const baseOutlineShadow = `${shadowOff}px ${shadowOff}px 0 ${cfg.shadowColor}`;
  const glowRadius = Math.max(4, Math.round(0.016 * unit));

  if (cfg.effect === "capcut_typewriter") {
    if (!isSpoken) {
      return { visible: false, opacity: 0, color: cfg.textColor };
    }
    const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 280, mass: 0.55 } });
    const s = interpolate(pop, [0, 1], [0.82, isActive ? 1.08 : 1]);
    return {
      visible: true,
      opacity: interpolate(localFrame, [0, 2], [0.3, 1], { extrapolateRight: "clamp" }),
      color: isActive ? cfg.highlightColor : cfg.textColor,
      transform: `scale(${s.toFixed(4)})`,
      textShadow: cfg.showBox ? undefined : baseOutlineShadow,
    };
  }

  if (cfg.effect === "capcut_pop_word") {
    if (!isActive) {
      return {
        visible: true,
        opacity: 1,
        color: cfg.textColor,
        textShadow: cfg.showBox ? undefined : baseOutlineShadow,
      };
    }
    const pop = spring({ frame: localFrame, fps, config: { damping: 10, stiffness: 300, mass: 0.55 } });
    const s = interpolate(pop, [0, 1], [1.0, 1.2]);
    const liftY = interpolate(pop, [0, 1], [0, -Math.round(0.005 * unit)]);
    return {
      visible: true,
      opacity: 1,
      color: cfg.highlightColor,
      transform: `translateY(${liftY.toFixed(1)}px) scale(${s.toFixed(4)})`,
      textShadow: `${shadowOff}px ${shadowOff}px 0 ${cfg.strokeColor}`,
      margin: `0 ${Math.round(0.008 * unit)}px`,
      zIndex: 2,
    };
  }

  if (cfg.effect === "capcut_box_word") {
    if (!isActive) {
      return {
        visible: true,
        opacity: 1,
        color: cfg.textColor,
        padding: `0 ${Math.round(0.003 * unit)}px`,
        textShadow: cfg.showBox ? undefined : baseOutlineShadow,
      };
    }
    const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 290, mass: 0.55 } });
    const s = interpolate(pop, [0, 1], [0.94, 1.1]);
    const padY = Math.max(2, Math.round(0.004 * unit));
    const padX = Math.max(6, Math.round(0.011 * unit));
    const borderPx = Math.max(1, Math.round(strokePx * 0.45));
    return {
      visible: true,
      opacity: 1,
      color: pickContrastText(cfg.highlightColor, cfg.strokeColor, cfg.textColor),
      backgroundColor: cfg.highlightColor,
      border: `${borderPx}px solid ${cfg.strokeColor}`,
      borderRadius: Math.round(0.01 * unit),
      padding: `${padY}px ${padX}px`,
      transform: `scale(${s.toFixed(4)})`,
      zIndex: 2,
    };
  }

  if (cfg.effect === "capcut_bounce") {
    if (!isActive) {
      return {
        visible: true,
        opacity: 1,
        color: cfg.textColor,
        textShadow: cfg.showBox ? undefined : baseOutlineShadow,
      };
    }
    const pop = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
    const s = interpolate(pop, [0, 1], [1.0, 1.12]);
    return {
      visible: true,
      opacity: 1,
      color: cfg.highlightColor,
      transform: `scale(${s.toFixed(4)}) rotate(-1.5deg)`,
      textShadow: cfg.showBox ? undefined : baseOutlineShadow,
      zIndex: 2,
    };
  }

  if (cfg.effect === "capcut_glow_outline") {
    const glow = isActive
      ? `0 0 ${glowRadius}px ${cfg.highlightColor}, 0 0 ${Math.round(glowRadius * 1.8)}px ${cfg.highlightColor}, ${baseOutlineShadow}`
      : `0 0 ${Math.round(glowRadius * 0.45)}px ${cfg.shadowColor}, ${baseOutlineShadow}`;
    return {
      visible: true,
      opacity: 1,
      color: isActive ? cfg.highlightColor : cfg.textColor,
      transform: isActive ? "scale(1.08)" : undefined,
      textShadow: glow,
      zIndex: isActive ? 2 : 1,
    };
  }

  // Default & capcut_karaoke
  return {
    visible: true,
    opacity: 1,
    color: isSpoken ? cfg.highlightColor : cfg.textColor,
    transform: isActive ? "scale(1.05)" : undefined,
    textShadow: cfg.showBox ? undefined : baseOutlineShadow,
  };
};


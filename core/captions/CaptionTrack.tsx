import { parseSrt, type Caption } from "@remotion/captions";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import type { SubtitleOverride } from "../contracts/caption";
import type { CaptionStyle } from "../engine/types";
import { qaAttrs } from "../layout/qa";
import { buildCaptionPages, computePageTransform, computeTokenMotionStyle } from "./presets";
import { resolveCaptionConfig } from "./schema";

/**
 * Burned-in SRT captions with customizable CapCut-style presets.
 * Position/size are ratios of the composition, so every preset scales cleanly across 9:16, 16:9, and 1:1.
 */
export const CaptionTrack: React.FC<{
  readonly srtPath: string;
  readonly captionStyle: CaptionStyle;
  readonly subtitleOverride?: SubtitleOverride;
  readonly visible?: boolean;
}> = ({ srtPath, captionStyle: baseStyle, subtitleOverride, visible = true }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading SRT captions"));

  const loadSrt = useCallback(async () => {
    try {
      const response = await fetch(staticFile(srtPath));
      const { captions: parsed } = parseSrt({ input: await response.text() });
      setCaptions(parsed);
      continueRender(handle);
    } catch (err) {
      cancelRender(err);
    }
  }, [cancelRender, continueRender, handle, srtPath]);

  useEffect(() => {
    loadSrt();
  }, [loadSrt]);

  const cfg = useMemo(() => resolveCaptionConfig(baseStyle, subtitleOverride), [baseStyle, subtitleOverride]);
  const pages = useMemo(
    () => (captions && cfg.effect !== "pill_classic" ? buildCaptionPages(captions, cfg.combineTokensMs, cfg.maxWordsPerLine) : []),
    [captions, cfg.combineTokensMs, cfg.effect, cfg.maxWordsPerLine],
  );

  const ms = (frame / fps) * 1000;
  const activeCue = useMemo(
    () => (cfg.effect === "pill_classic" ? (captions?.find((c) => ms >= c.startMs && ms < c.endMs) ?? null) : null),
    [captions, cfg.effect, ms],
  );
  const activePage = useMemo(
    () => (cfg.effect !== "pill_classic" ? (pages.find((p) => ms >= p.startMs && ms < p.startMs + p.durationMs) ?? null) : null),
    [cfg.effect, ms, pages],
  );

  if (!visible || (cfg.effect === "pill_classic" ? !activeCue : !activePage)) {
    return null;
  }

  const px = (r: number) => Math.round(r * width);
  // Type size, radius and padding scale with the SHORT side so one style reads the same at 9:16, 16:9 and 1:1.
  const unit = Math.min(width, height);
  const pu = (r: number) => Math.round(r * unit);
  const fontSize = Math.round(pu(cfg.base.fontSizeRatio) * cfg.fontSizeScale);
  const strokePx = cfg.showBox ? 0 : Math.max(0, Math.round(cfg.strokeWidthScale * Math.max(2, 0.006 * unit)));
  const pageMotion = computePageTransform(
    cfg.effect,
    cfg.effect === "pill_classic" ? activeCue!.startMs : activePage!.startMs,
    frame,
    fps,
    unit,
  );

  const containerStyle: React.CSSProperties = cfg.showBox
    ? {
        backgroundColor: cfg.boxColor,
        border: cfg.base.border === "none" ? "none" : `${Math.max(2, Math.round(0.0037 * unit))}px solid ${cfg.strokeColor}`,
        boxShadow: cfg.base.shadow === "none" ? "none" : `${Math.round(0.0055 * unit)}px ${Math.round(0.0055 * unit)}px 0 ${cfg.shadowColor}`,
        borderRadius: pu(cfg.base.radiusRatio),
        padding: `${pu(cfg.base.paddingRatio[0])}px ${pu(cfg.base.paddingRatio[1])}px`,
      }
    : {
        backgroundColor: "transparent",
        padding: `${Math.round(pu(cfg.base.paddingRatio[0]) * 0.5)}px ${Math.round(pu(cfg.base.paddingRatio[1]) * 0.4)}px`,
      };

  return (
    <div
      {...qaAttrs({ id: "caption", layer: "caption" })}
      style={{
        position: "absolute",
        left: px(cfg.base.leftRatio),
        right: px(cfg.base.rightRatio),
        bottom: Math.round(cfg.bottomRatio * height),
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          ...containerStyle,
          maxWidth: "100%",
          boxSizing: "border-box",
          color: cfg.textColor,
          fontFamily: cfg.base.fontFamily,
          fontSize,
          fontWeight: cfg.fontWeight,
          lineHeight: 1.35,
          textAlign: "center",
          textWrap: "balance",
          whiteSpace: "pre-line",
          transform: pageMotion.transform,
          opacity: pageMotion.opacity,
          textTransform: cfg.uppercase ? "uppercase" : undefined,
        }}
      >
        {cfg.effect === "pill_classic" ? (
          activeCue!.text.trim()
        ) : (
          <span
            style={{
              display: "inline-flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
              columnGap: `${Math.max(6, Math.round(fontSize * 0.34))}px`,
              rowGap: `${Math.max(4, Math.round(fontSize * 0.18))}px`,
            }}
          >
            {activePage!.tokens.map((token, idx) => {
              const tStyle = computeTokenMotionStyle(token, cfg, frame, fps, unit);
              if (!tStyle.visible) {
                return null;
              }
              const wordText = token.text.trim();
              if (!wordText) return null;
              const useStroke = strokePx > 0 && !tStyle.backgroundColor;
              return (
                <span
                  key={`${idx}-${token.fromMs}-${wordText}`}
                  style={{
                    display: "inline-block",
                    color: tStyle.color,
                    backgroundColor: tStyle.backgroundColor,
                    border: tStyle.border,
                    borderRadius: tStyle.borderRadius,
                    padding: tStyle.padding,
                    transform: tStyle.transform,
                    opacity: tStyle.opacity,
                    margin: tStyle.margin,
                    textShadow: tStyle.textShadow,
                    WebkitTextStroke: useStroke ? `${strokePx}px ${cfg.strokeColor}` : undefined,
                    paintOrder: useStroke ? "stroke fill" : undefined,
                    position: "relative",
                    zIndex: tStyle.zIndex,
                  }}
                >
                  {wordText}
                </span>
              );
            })}
          </span>
        )}
      </div>
    </div>
  );
};

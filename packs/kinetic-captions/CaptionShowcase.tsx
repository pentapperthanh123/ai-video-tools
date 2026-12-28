import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts } from "@core/fonts";

export type CaptionEffectStyle = "pill_classic" | "karaoke_fill" | "capcut_box_word" | "minimal_outline";

export interface CaptionShowcaseProps {
  text: string;
  effect?: CaptionEffectStyle;
  label?: string;
  startFrame?: number;
  durationFrames?: number;
  fontSize?: number;
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

/**
 * CaptionShowcase: Mẫu phụ đề động chạy từng chữ theo frame (pill, karaoke, capcut box word, minimal outline).
 */
export const CaptionShowcase: React.FC<CaptionShowcaseProps> = ({
  text,
  effect = "pill_classic",
  label,
  startFrame = 0,
  durationFrames = 60,
  fontSize = 42,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const fonts = loadThemeFonts(theme.typography);
  const words = text.split(/\s+/).filter(Boolean);
  const progress = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeCount = Math.max(1, Math.min(words.length, Math.ceil(progress * words.length)));

  const hasBox = effect === "pill_classic" || effect === "karaoke_fill";
  const boxBg = effect === "karaoke_fill" ? "#111827" : theme.palette.primary;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, ...style }}>
      {label ? (
        <span
          style={{
            fontFamily: fonts.mono,
            fontSize: 22,
            fontWeight: 700,
            color: theme.palette.inkMuted,
            textTransform: "uppercase",
            letterSpacing: 1.2,
          }}
        >
          {label}
        </span>
      ) : null}
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 12px",
          padding: hasBox ? "16px 28px" : "8px 16px",
          borderRadius: effect === "pill_classic" ? 999 : 16,
          backgroundColor: hasBox ? boxBg : "transparent",
          border: hasBox ? `4px solid ${theme.palette.ink}` : "none",
          boxShadow: hasBox ? `6px 6px 0 ${theme.palette.ink}` : "none",
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize,
          lineHeight: 1.2,
          textAlign: "center",
        }}
      >
        {words.map((word, idx) => {
          const isActive = idx < activeCount;
          const isCurrent = idx === activeCount - 1;
          const highlight = theme.palette.accentSoft ?? "#FFD166";

          if (effect === "capcut_box_word") {
            return (
              <span
                key={`${idx}-${word}`}
                style={{
                  padding: "4px 12px",
                  borderRadius: 10,
                  color: isCurrent ? theme.palette.ink : "#FFFFFF",
                  backgroundColor: isCurrent ? highlight : "rgba(17, 24, 39, 0.72)",
                  border: `3px solid ${theme.palette.ink}`,
                  transform: isCurrent ? "scale(1.08)" : "scale(1)",
                }}
              >
                {word}
              </span>
            );
          }

          if (effect === "minimal_outline") {
            return (
              <span
                key={`${idx}-${word}`}
                style={{
                  color: isActive ? highlight : "#FFFFFF",
                  textShadow: `0 4px 0 ${theme.palette.ink}, 0 0 12px rgba(0,0,0,0.6)`,
                }}
              >
                {word}
              </span>
            );
          }

          return (
            <span
              key={`${idx}-${word}`}
              style={{
                color: isActive ? highlight : "#FFFFFF",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

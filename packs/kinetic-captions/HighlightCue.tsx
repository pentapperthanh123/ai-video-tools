import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts } from "@core/fonts";

export interface HighlightCueProps {
  text: string;
  startFrame?: number;
  color?: string;
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

/**
 * HighlightCue: Pill từ khóa nhấn mạnh bật vào (spring pop) đúng nhịp lời đọc.
 */
export const HighlightCue: React.FC<HighlightCueProps> = ({
  text,
  startFrame = 0,
  color,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fonts = loadThemeFonts(theme.typography);

  const s = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 12, stiffness: 200 },
  });
  const opacity = interpolate(frame, [startFrame, startFrame + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        display: "inline-block",
        padding: "10px 26px",
        borderRadius: 14,
        backgroundColor: color ?? theme.palette.secondary,
        color: "#FFFFFF",
        border: `4px solid ${theme.palette.ink}`,
        boxShadow: `6px 6px 0 ${theme.palette.ink}`,
        fontFamily: fonts.display,
        fontWeight: 800,
        fontSize: 38,
        opacity,
        transform: `scale(${0.65 + 0.35 * s})`,
        ...style,
      }}
    >
      {text}
    </span>
  );
};

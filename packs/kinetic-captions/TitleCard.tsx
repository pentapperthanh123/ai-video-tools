import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts } from "@core/fonts";

export interface TitleCardProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  startFrame?: number;
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

/**
 * TitleCard: Thẻ tiêu đề mở đầu/kết thúc có gạch nhấn wipe theo frame.
 */
export const TitleCard: React.FC<TitleCardProps> = ({
  kicker,
  title,
  subtitle,
  startFrame = 0,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const fonts = loadThemeFonts(theme.typography);
  const p = interpolate(frame, [startFrame, startFrame + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const bar = interpolate(frame, [startFrame + 8, startFrame + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 16,
        opacity: p,
        transform: `translateY(${(1 - p) * 28}px)`,
        ...style,
      }}
    >
      {kicker ? (
        <span
          style={{
            fontFamily: fonts.mono,
            fontSize: 26,
            fontWeight: 800,
            color: theme.palette.ink,
            backgroundColor: theme.palette.accent,
            border: `4px solid ${theme.palette.ink}`,
            borderRadius: 999,
            padding: "8px 22px",
            boxShadow: `5px 5px 0 ${theme.palette.ink}`,
          }}
        >
          {kicker}
        </span>
      ) : null}
      <div
        style={{
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: 72,
          lineHeight: 1.08,
          color: theme.palette.ink,
        }}
      >
        {title}
      </div>
      <div
        style={{
          width: `${bar * 62}%`,
          height: 10,
          borderRadius: 999,
          backgroundColor: theme.palette.secondary,
          border: `3px solid ${theme.palette.ink}`,
        }}
      />
      {subtitle ? (
        <div
          style={{
            fontFamily: fonts.body,
            fontWeight: 600,
            fontSize: 32,
            color: theme.palette.inkMuted,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

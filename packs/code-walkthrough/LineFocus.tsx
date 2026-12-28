import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { fontsOf } from "./theme";

export interface LineFocusProps {
  /** Nhãn/số dòng hiển thị trong pill (vd: "L12–L18" hoặc "→ build()"). */
  label: string;
  /** Vị trí dọc (0..1) trong khung chứa. */
  y?: number;
  /** Vị trí ngang (0..1) trong khung chứa. */
  x?: number;
  /** Frame bắt đầu hiện. */
  startFrame?: number;
  /** Theme của kênh. */
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

/**
 * LineFocus: Pill/con trỏ làm nổi dòng hoặc đoạn code đang được VO giải thích.
 */
export const LineFocus: React.FC<LineFocusProps> = ({
  label,
  x,
  y,
  startFrame = 0,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const fonts = fontsOf(theme);

  const progress = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pulse = 0.96 + 0.04 * Math.sin(Math.max(0, frame - startFrame) * 0.18);

  const posStyle: React.CSSProperties =
    x !== undefined || y !== undefined
      ? {
          position: "absolute",
          left: x !== undefined ? `${x * 100}%` : undefined,
          top: y !== undefined ? `${y * 100}%` : undefined,
        }
      : {};

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 18px",
        borderRadius: 999,
        backgroundColor: theme.palette.accent,
        color: theme.palette.ink,
        border: `3px solid ${theme.palette.ink}`,
        fontFamily: fonts.mono,
        fontWeight: 700,
        fontSize: 22,
        boxShadow: `0 6px 0 ${theme.palette.ink}`,
        opacity: progress,
        transform: `translateY(${(1 - progress) * 10}px) scale(${pulse})`,
        ...posStyle,
        ...style,
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: theme.palette.ink,
        }}
      />
      <span>{label}</span>
    </div>
  );
};

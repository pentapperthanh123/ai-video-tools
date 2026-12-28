import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { defaultCodePalette, type TokenPalette } from "./highlight";
import { fontsOf } from "./theme";

export interface DiffLine {
  type: "context" | "add" | "remove";
  text: string;
}

export interface DiffViewProps {
  /** Danh sách dòng diff (trước / sau). */
  lines: DiffLine[];
  /** Tiêu đề file. */
  title?: string;
  /** Cỡ chữ (px). */
  fontSize?: number;
  /** Frame bắt đầu hiện. */
  startFrame?: number;
  /** Độ trễ giữa mỗi dòng (frame). */
  staggerFrames?: number;
  /** Theme của kênh. */
  theme: ThemeTokens;
  palette?: Partial<TokenPalette>;
  style?: React.CSSProperties;
}

/**
 * DiffView: Khối so sánh code trước/sau (remove / add / context), hiện dần theo frame.
 */
export const DiffView: React.FC<DiffViewProps> = ({
  lines,
  title,
  fontSize = 24,
  startFrame = 0,
  staggerFrames = 4,
  theme,
  palette,
  style,
}) => {
  const frame = useCurrentFrame();
  const fonts = fontsOf(theme);
  const p: TokenPalette = {
    ...defaultCodePalette(theme.palette.accent, theme.palette.ink),
    ...palette,
  };

  return (
    <div
      style={{
        backgroundColor: p.bg,
        border: `3px solid ${p.border}`,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 18px 40px rgba(0, 0, 0, 0.35)",
        fontFamily: fonts.mono,
        ...style,
      }}
    >
      {title !== undefined && (
        <div
          style={{
            backgroundColor: p.surface,
            borderBottom: `2px solid ${p.border}`,
            padding: "12px 20px",
            color: p.muted,
            fontSize: Math.max(16, fontSize - 5),
          }}
        >
          {title}
        </div>
      )}

      <div style={{ padding: "16px 0" }}>
        {lines.map((line, i) => {
          const lineStart = startFrame + i * staggerFrames;
          const opacity = interpolate(frame, [lineStart, lineStart + 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const prefix = line.type === "add" ? "+" : line.type === "remove" ? "-" : " ";
          const bg =
            line.type === "add" ? p.addBg : line.type === "remove" ? p.removeBg : "transparent";
          const color =
            line.type === "add" ? p.addText : line.type === "remove" ? p.removeText : p.text;

          return (
            <div
              key={i}
              style={{
                display: "flex",
                padding: "4px 20px",
                fontSize,
                lineHeight: 1.5,
                whiteSpace: "pre",
                backgroundColor: bg,
                color,
                opacity,
              }}
            >
              <span style={{ width: 28, flexShrink: 0, fontWeight: 700, userSelect: "none" }}>
                {prefix}
              </span>
              <span>{line.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

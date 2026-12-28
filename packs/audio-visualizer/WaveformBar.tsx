import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";

export interface WaveformBarProps {
  /** Số thanh cột sóng âm. */
  bars?: number;
  /** Chiều cao tối đa (px). */
  height?: number;
  /** Khoảng cách giữa các cột (px). */
  gap?: number;
  /** Màu thanh (mặc định dùng accent/primary của theme). */
  color?: string;
  /** Seed cố định để sóng âm deterministic giữa các luồng render. */
  seed?: number;
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

/**
 * WaveformBar: Dải cột sóng âm chuyển động mượt, deterministic theo `useCurrentFrame()`.
 */
export const WaveformBar: React.FC<WaveformBarProps> = ({
  bars = 28,
  height = 140,
  gap = 8,
  color,
  seed = 7,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap,
        height,
        ...style,
      }}
    >
      {Array.from({ length: bars }, (_, i) => {
        const phase = seed * 1.3 + i * 0.48;
        const w1 = Math.abs(Math.sin(t * 4.2 + phase));
        const w2 = Math.abs(Math.sin(t * 2.1 - phase * 0.7));
        const env = 0.25 + 0.75 * Math.sin(((i + 0.5) / bars) * Math.PI);
        const h = Math.max(12, Math.round(height * env * (0.28 + 0.72 * (0.65 * w1 + 0.35 * w2))));

        return (
          <div
            key={i}
            style={{
              flex: 1,
              maxWidth: 18,
              height: h,
              borderRadius: 999,
              backgroundColor: color ?? (i % 3 === 0 ? theme.palette.accent : theme.palette.primary),
              border: `2px solid ${theme.palette.ink}`,
            }}
          />
        );
      })}
    </div>
  );
};

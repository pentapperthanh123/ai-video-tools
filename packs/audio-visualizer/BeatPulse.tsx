import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts } from "@core/fonts";

export interface BeatPulseProps {
  /** Nhịp BPM để đập đồng bộ theo frame. */
  bpm?: number;
  /** Nhãn trung tâm (vd: "-16 LUFS" hoặc "BEAT"). */
  label?: string;
  /** Kích thước vòng tròn (px). */
  size?: number;
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

/**
 * BeatPulse: Vòng tròn đập theo BPM bằng `useCurrentFrame()`.
 */
export const BeatPulse: React.FC<BeatPulseProps> = ({
  bpm = 120,
  label = "BEAT",
  size = 200,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fonts = loadThemeFonts(theme.typography);

  const beatsPerSec = bpm / 60;
  const beatPhase = ((frame / fps) * beatsPerSec) % 1;
  const pulse = Math.pow(1 - beatPhase, 3);
  const scale = 1 + pulse * 0.14;
  const ringScale = 1 + beatPhase * 0.55;
  const ringOpacity = Math.max(0, (1 - beatPhase) * 0.65);

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `5px solid ${theme.palette.accent}`,
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
        }}
      />
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: theme.palette.secondary,
          border: `5px solid ${theme.palette.ink}`,
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFFF",
          fontFamily: fonts.mono,
          fontWeight: 800,
          fontSize: Math.round(size * 0.16),
          textAlign: "center",
        }}
      >
        <span>{label}</span>
        <span style={{ fontSize: Math.round(size * 0.1), opacity: 0.85 }}>{bpm} BPM</span>
      </div>
    </div>
  );
};

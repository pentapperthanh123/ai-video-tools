import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts } from "@core/fonts";

export interface AudioBusItem {
  name: string;
  target: string;
  color: string;
  levelBase: number;
  freq: number;
}

export interface AudioBusMeterProps {
  buses?: AudioBusItem[];
  theme: ThemeTokens;
  style?: React.CSSProperties;
}

const DEFAULT_BUSES: AudioBusItem[] = [
  { name: "VO", target: "-16 LUFS", color: "#58A6FF", levelBase: 0.84, freq: 5.2 },
  { name: "Hero SFX", target: "-6 dBTP", color: "#F85149", levelBase: 0.62, freq: 3.1 },
  { name: "Micro UI", target: "-12 dB", color: "#F2CC60", levelBase: 0.48, freq: 7.4 },
  { name: "Ambience", target: "-24 dB", color: "#39C5CF", levelBase: 0.34, freq: 1.8 },
  { name: "BGM", target: "-18 dB", color: "#BC8CFF", levelBase: 0.56, freq: 2.9 },
];

/**
 * AudioBusMeter: Hiển thị 5 thanh đo mức âm lượng của pipeline 5-bus (VO / SFX / UI / Ambience / BGM).
 */
export const AudioBusMeter: React.FC<AudioBusMeterProps> = ({
  buses = DEFAULT_BUSES,
  theme,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fonts = loadThemeFonts(theme.typography);
  const t = frame / fps;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, width: "100%", ...style }}>
      {buses.map((bus, i) => {
        const mod = 0.72 + 0.28 * Math.sin(t * bus.freq + i * 1.4);
        const pct = Math.min(98, Math.max(12, Math.round(bus.levelBase * mod * 100)));
        return (
          <div key={bus.name} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 170,
                fontFamily: fonts.mono,
                fontWeight: 700,
                fontSize: 28,
                color: theme.palette.ink,
              }}
            >
              {bus.name}
            </div>
            <div
              style={{
                flex: 1,
                height: 28,
                borderRadius: 999,
                backgroundColor: theme.palette.surfaceAlt,
                border: `3px solid ${theme.palette.ink}`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  borderRadius: 999,
                  backgroundColor: bus.color,
                }}
              />
            </div>
            <div
              style={{
                width: 148,
                textAlign: "right",
                fontFamily: fonts.mono,
                fontWeight: 700,
                fontSize: 24,
                color: theme.palette.inkMuted,
              }}
            >
              {bus.target}
            </div>
          </div>
        );
      })}
    </div>
  );
};

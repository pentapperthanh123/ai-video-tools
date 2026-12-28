import React from "react";
import { AbsoluteFill } from "remotion";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { loadThemeFonts } from "@core/fonts";

const fonts = loadThemeFonts(NEO_BRUTALIST_PAPER.typography);

/** Shared header badge for pack demo videos so viewers immediately know which pack & components are shown. */
export const DemoHeader: React.FC<{
  packId: string;
  subtitle: string;
  accent?: string;
  dark?: boolean;
}> = ({ packId, subtitle, accent = NEO_BRUTALIST_PAPER.palette.accent, dark = false }) => {
  const ink = dark ? "#F8FAFC" : NEO_BRUTALIST_PAPER.palette.ink;
  const pillBg = dark ? "#1E293B" : NEO_BRUTALIST_PAPER.palette.surface;
  return (
    <div
      style={{
        position: "absolute",
        top: 68,
        left: 56,
        right: 56,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        zIndex: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span
          style={{
            background: accent,
            color: NEO_BRUTALIST_PAPER.palette.ink,
            border: `4px solid ${ink}`,
            borderRadius: 12,
            padding: "8px 20px",
            fontFamily: fonts.mono,
            fontWeight: 800,
            fontSize: 32,
            boxShadow: `6px 6px 0 ${dark ? "rgba(0,0,0,0.45)" : ink}`,
          }}
        >
          PACK DEMO
        </span>
        <span
          style={{
            background: pillBg,
            color: ink,
            border: `4px solid ${ink}`,
            borderRadius: 12,
            padding: "8px 22px",
            fontFamily: fonts.mono,
            fontWeight: 700,
            fontSize: 30,
          }}
        >
          {packId}
        </span>
      </div>
      <div
        style={{
          fontFamily: fonts.body,
          fontWeight: 700,
          fontSize: 30,
          color: dark ? "#CBD5E1" : NEO_BRUTALIST_PAPER.palette.ink,
          display: "inline-block",
          alignSelf: "flex-start",
          background: dark ? "transparent" : "rgba(255, 251, 243, 0.86)",
          padding: dark ? 0 : "6px 14px",
          borderRadius: 10,
          border: dark ? "none" : `2px solid ${NEO_BRUTALIST_PAPER.palette.ink}`,
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

export const DemoFooter: React.FC<{
  components: string[];
  dark?: boolean;
}> = ({ components, dark = false }) => {
  const ink = dark ? "#E2E8F0" : NEO_BRUTALIST_PAPER.palette.ink;
  const bg = dark ? "rgba(15, 23, 42, 0.85)" : NEO_BRUTALIST_PAPER.palette.surface;
  return (
    <div
      style={{
        position: "absolute",
        bottom: 64,
        left: 56,
        right: 56,
        display: "flex",
        flexWrap: "wrap",
        gap: 12,
        justifyContent: "center",
        zIndex: 20,
      }}
    >
      {components.map((name) => (
        <span
          key={name}
          style={{
            fontFamily: fonts.mono,
            fontWeight: 700,
            fontSize: 26,
            color: ink,
            background: bg,
            border: `3px solid ${ink}`,
            borderRadius: 999,
            padding: "8px 20px",
          }}
        >
          {name}
        </span>
      ))}
    </div>
  );
};

export const DemoCanvas: React.FC<{
  background: string;
  children: React.ReactNode;
}> = ({ background, children }) => (
  <AbsoluteFill style={{ background, overflow: "hidden" }}>{children}</AbsoluteFill>
);

import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { BLUE, body, ClockProvider, display, GOLD, Ink, PAPER, Put, Sheet, W } from "../../sheet/kit";
import { BACH_HO } from "../../three/sets/bachHo";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [BACH_HO.id]: BACH_HO }, shots: [COVER_SHOT], overlays: [] };

/** a name sign in one of Mèo Mệ's hands */
const Sign: React.FC<{ readonly x: number; readonly r: number; readonly bg: string; readonly children: React.ReactNode }> = ({ x, r, bg, children }) => (
  <Put x={x} y={1226} r={r}>
    <div style={{ background: bg, border: `7px solid ${INK}`, borderRadius: 18, boxShadow: `8px 10px 0 ${INK}`, padding: "16px 24px 8px", position: "relative" }}>
      <div style={{ position: "absolute", inset: 6, border: `4px solid ${PAPER}`, borderRadius: 10, opacity: 0.75 }} />
      <div style={display(66, PAPER)}>{children}</div>
    </div>
  </Put>
);

export const Ep06Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={295} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP 06</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={446} r={-3}><Ink size={164}>3 CÂY CẦU</Ink></Put>
          <Put x={W / 2} y={634} r={2}><Ink size={164} color={GOLD}>TRÁO TÊN?</Ink></Put>
          <Sign x={178} r={-7} bg={BLUE}>BẠCH HỔ</Sign>
          <Sign x={902} r={7} bg="#c23f31">DÃ VIÊN</Sign>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { SETS } from "./set";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: SETS, shots: [COVER_SHOT], overlays: [] };

export const Ep13Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={COVER_SHOT.a + 1.8} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={248} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}>
            <span style={{ color: GOLD }}>TẬP 13</span>&nbsp;&nbsp;HUẾ CỦA TUI
          </Put>
          <Put x={W / 2} y={392} r={-3}><Ink size={126} color={PAPER}>HỒ THỦY TIÊN</Ink></Put>
          <Put x={W / 2} y={528} r={2}><Ink size={84} color={GOLD}>CON RỒNG 70 TỶ</Ink></Put>
          <Stamp x={W / 2} y={662} at={0} until={99} size={58} color={RED} r={-3}>NỔI NHỜ BỎ HOANG</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

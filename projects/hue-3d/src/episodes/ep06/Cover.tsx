import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { BACH_HO } from "../../three/sets/bachHo";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [BACH_HO.id]: BACH_HO }, shots: [COVER_SHOT], overlays: [] };

export const Ep06Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={306} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}>
            <span style={{ color: GOLD }}>TẬP 06</span>&nbsp;&nbsp;HUẾ CỦA TUI
          </Put>
          <Put x={W / 2} y={456} r={-3}><Ink size={140} color={GOLD}>BẠCH HỔ</Ink></Put>
          <Put x={W / 2} y={624} r={2}><Ink size={136} color={PAPER}>⇄ DÃ VIÊN</Ink></Put>
          <Stamp x={W / 2} y={1492} at={0} until={99} size={94} color={RED} r={-4}>CÚ TRÁO TÊN!</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

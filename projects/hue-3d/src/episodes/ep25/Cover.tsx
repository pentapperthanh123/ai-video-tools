import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { SETS } from "./set";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: SETS, shots: [COVER_SHOT], overlays: [] };

export const Ep25Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={COVER_SHOT.a + 1.5} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={248} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}>
            <span style={{ color: GOLD }}>TẬP 25</span>&nbsp;&nbsp;HUẾ CỦA TUI
          </Put>
          <Put x={W / 2} y={392} r={-2.5}><Ink size={118} color={PAPER}>KINH THÀNH HUẾ</Ink></Put>
          <Put x={W / 2} y={528} r={2}><Ink size={76} color={GOLD}>3 LỚP · 13 CỬA NGOÀI</Ink></Put>
          <Stamp x={W / 2} y={662} at={0} until={99} size={56} color={RED} r={-3}>MỞ LẠI CỬA KẺ TRÀI</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};


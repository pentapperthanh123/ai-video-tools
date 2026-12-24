import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, Sheet, Stamp, TEAL, W } from "../../sheet/kit";
import { THAO_LONG } from "../../three/sets/thaoLong";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [THAO_LONG.id]: THAO_LONG }, shots: [COVER_SHOT], overlays: [] };

export const Ep07Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={306} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}>
            <span style={{ color: GOLD }}>TẬP 07</span>&nbsp;&nbsp;HUẾ CỦA TUI
          </Put>
          <Put x={W / 2} y={462} r={-3}><Ink size={136} color={GOLD}>THẢO LONG</Ink></Put>
          <Put x={W / 2} y={634} r={2}><Ink size={120} color={PAPER}>CHẶN MẶN!</Ink></Put>
          <Stamp x={W / 2} y={1492} at={0} until={99} size={94} color={TEAL} r={-4}>15 KHOANG CỐNG</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

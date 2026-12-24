import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { EP04_BRIDGE, SET_ID } from "./set";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [SET_ID]: EP04_BRIDGE }, shots: [COVER_SHOT], overlays: [] };

export const Ep04Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={295} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP 04</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={440} r={-3}><Ink size={136} color={RED}>3 LẦN SẬP</Ink></Put>
          <Put x={W / 2} y={598} r={2}><Ink size={114} color={GOLD}>CÙNG RƠI VÀO</Ink></Put>
          <Put x={W / 2} y={744} r={-2}><Ink size={128} color={PAPER}>BỜ BẮC?</Ink></Put>
          <Stamp x={W / 2} y={1450} at={0} until={99} size={78} color={RED} r={-4}>1904 · 1946 · 1968</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { EP03_BRIDGE, SET_ID } from "./set";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [SET_ID]: EP03_BRIDGE }, shots: [COVER_SHOT], overlays: [] };

export const Ep03Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={295} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP 03</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={435} r={-3}><Ink size={136} color={GOLD}>LỐI ĐI BỘ</Ink></Put>
          <Put x={W / 2} y={592} r={2}><Ink size={126} color={PAPER}>TREO NGOÀI</Ink></Put>
          <Put x={W / 2} y={736} r={-2}><Ink size={118} color="#89c9ff">VÒM THÉP?</Ink></Put>
          <Stamp x={W / 2} y={1445} at={0} until={99} size={86} color={RED} r={-4}>1900 → 1939</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

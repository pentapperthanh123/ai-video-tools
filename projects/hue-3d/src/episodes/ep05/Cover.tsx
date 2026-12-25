import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { PHU_XUAN } from "../../three/sets/phuXuan";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [PHU_XUAN.id]: PHU_XUAN }, shots: [COVER_SHOT], overlays: [] };

export const Ep05Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={295} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}><span style={{ color: GOLD }}>TẬP 05</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={470} r={-3}><Ink size={170} color={GOLD}>CẦU MỚI</Ink></Put>
          <Put x={W / 2} y={636} r={2}><Ink size={128} color={PAPER}>HƠN 50 TUỔI?</Ink></Put>
          <Stamp x={W / 2} y={786} at={0} until={99} size={74} color={RED} r={-3}>CẦU PHÚ XUÂN</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { THIEN_MU } from "../../three/sets/thienMu";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [THIEN_MU.id]: THIEN_MU }, shots: [COVER_SHOT], overlays: [] };

export const Ep11Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={276} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}><span style={{ color: GOLD }}>TẬP 11</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={426} r={-3}><Ink size={132} color={PAPER}>THÁP 7 TẦNG</Ink></Put>
          <Put x={W / 2} y={568} r={2}><Ink size={92} color={GOLD}>THANG DỪNG TẦNG 6?</Ink></Put>
          <Stamp x={W / 2} y={704} at={0} until={99} size={66} color={RED} r={-3}>CHÙA THIÊN MỤ</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

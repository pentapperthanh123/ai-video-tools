import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { THIEN_MU } from "../../three/sets/thienMu";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [THIEN_MU.id]: THIEN_MU }, shots: [COVER_SHOT], overlays: [] };

export const Ep09Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={262} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}><span style={{ color: GOLD }}>TẬP 09</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={444} r={-3}><Ink size={176} color={GOLD}>7 NĂM</Ink></Put>
          <Put x={W / 2} y={612} r={2}><Ink size={150} color={PAPER}>KIÊNG TÊN</Ink></Put>
          <Stamp x={W / 2} y={768} at={0} until={99} size={70} color={RED} r={-3}>CHÙA THIÊN MỤ</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

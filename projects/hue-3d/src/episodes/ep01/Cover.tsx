// EP01 cover: the whole bridge by day with its two rows of vày in two colours, and the question in big letters.
// All lettering stays inside the middle 3:4, the part a profile grid keeps.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { EP01_BRIDGE, SET_ID } from "./set";
import { COVER_SHOT } from "./shots";
import { body, ClockProvider, GOLD, Ink, MascotFrame, PAPER, Put, RED, Sheet, Stamp, W } from "./ui";

const STAGE: Episode3D = { sets: { [SET_ID]: EP01_BRIDGE }, shots: [COVER_SHOT], overlays: [] };

export const Ep01Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={40}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={322} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP 01</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={498} r={-3}><Ink size={218} color={GOLD}>6 VÀI</Ink></Put>
          <Put x={W / 2} y={698} r={-3}><Ink size={204} color={PAPER}>12 NHỊP?</Ink></Put>
          <Stamp x={W / 2} y={1500} at={0} until={99} size={132} color={RED} r={-4}>ĐẾM ĐÂU RA?</Stamp>
          <MascotFrame act={{ t: 0, pose: "shrug_question", bg: GOLD }} x={862} y={1222} d={320} talk={false} />
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

// EP02 cover: the bridge end with its two real boards, and the question in big letters.
// All lettering stays inside the middle 3:4, the part a profile grid keeps.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { MascotFrame } from "../../sheet/chrome";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { EP02_BRIDGE, SET_ID } from "./set";
import { COVER_SHOT } from "./shots";
import { Boards, C_TRANG } from "./ui";

const STAGE: Episode3D = { sets: { [SET_ID]: EP02_BRIDGE }, shots: [COVER_SHOT], overlays: [] };

export const Ep02Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Boards shot={COVER_SHOT} />
          <Put x={W / 2} y={322} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP 02</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={476} r={-3}><Ink size={196} color={GOLD}>TRƯỜNG</Ink></Put>
          <Put x={W / 2} y={668} r={-3}><Ink size={196} color={C_TRANG}>TRÀNG</Ink></Put>
          <Stamp x={W / 2} y={1500} at={0} until={99} size={120} color={RED} r={-4}>TÊN NÀO ĐÚNG?</Stamp>
          <MascotFrame acts={[{ t: 0, pose: "shrug_question", bg: GOLD }]} x={W / 2} y={1272} d={272} />
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

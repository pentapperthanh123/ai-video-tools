import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, Sheet, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { BONUS_BRIDGE } from "./bridgeSet";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [BONUS_BRIDGE.id]: BONUS_BRIDGE }, shots: [COVER_SHOT], overlays: [] };

export const BonusCover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={292} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP PHỤ</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={420} r={-3}><Ink size={112} color={PAPER}>AI XÂY CẦU</Ink></Put>
          <Put x={W / 2} y={558} r={1}><Ink size={124} color={GOLD}>TRƯỜNG TIỀN?</Ink></Put>
          <Put x={W / 2} y={706} r={-2}><Ink size={112} color="#ff6b52">CÓ PHẢI EIFFEL?</Ink></Put>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

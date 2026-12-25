import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, Sheet, W } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { EP08_MAP } from "./mapSet";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [EP08_MAP.id]: EP08_MAP }, shots: [COVER_SHOT], overlays: [] };

export const Ep08Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={292} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px", letterSpacing: 1 }}><span style={{ color: GOLD }}>TẬP 08</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
          <Put x={W / 2} y={424} r={-3}><Ink size={122} color={PAPER}>HUẾ CÓ THÊM</Ink></Put>
          <Put x={W / 2} y={584} r={1}><Ink size={158} color={GOLD}>2 CÂY CẦU</Ink></Put>
          <Put x={W / 2} y={746} r={-2}><Ink size={142} color={PAPER}>NÀO?</Ink></Put>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

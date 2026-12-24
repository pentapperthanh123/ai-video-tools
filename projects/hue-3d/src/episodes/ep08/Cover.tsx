import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { body, ClockProvider, GOLD, Ink, PAPER, Put, RED, Sheet, Stamp, W } from "../../sheet/kit";
import { NGUYEN_HOANG } from "../../three/sets/nguyenHoang";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { INK, REF_W } from "../../tokens";
import { COVER_SHOT } from "./shots";

const STAGE: Episode3D = { sets: { [NGUYEN_HOANG.id]: NGUYEN_HOANG }, shots: [COVER_SHOT], overlays: [] };

export const Ep08Cover: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} stillAt={0} showChip={false} />
      <ClockProvider value={0.5}>
        <Sheet u={width / REF_W}>
          <Put x={W / 2} y={306} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}>
            <span style={{ color: GOLD }}>TẬP 08</span>&nbsp;&nbsp;HUẾ CỦA TUI
          </Put>
          <Put x={W / 2} y={462} r={-3}><Ink size={116} color={GOLD}>64 LỌNG VÀNG</Ink></Put>
          <Put x={W / 2} y={620} r={2}><Ink size={88} color={PAPER}>&amp; CỬA BIỂN 2,36 KM</Ink></Put>
          <Stamp x={W / 2} y={1492} at={0} until={99} size={94} color={RED} r={-4}>2025 · 2026</Stamp>
        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { Chapters } from "./chapters";
import { SETS } from "./set";
import { SHOTS } from "./shots";

export { SETS };
const COVER = "covers/ep16.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };

export const Ep16Body: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} showChip={false} />
      <ClockProvider value={t}>
        <Sheet u={width / REF_W}>
          <Chapters />
          <TopBar tag="TẬP 16" chapters={CHAPTERS} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? (
        <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      ) : null}
    </AbsoluteFill>
  );
};


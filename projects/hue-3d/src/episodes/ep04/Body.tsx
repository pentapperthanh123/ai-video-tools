import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneEnterScale } from "@core/transitions";
import { TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { BrushWipe, PageWipe } from "../../sheet/wipes";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { Chapter1, Chapter2, Chapter3, Chapter4, Chapter5 } from "./chapters";
import { EP04_BRIDGE, SET_ID } from "./set";
import { SHOTS } from "./shots";
import { CH } from "./ui";

export const SETS = { [SET_ID]: EP04_BRIDGE };
const COVER = "covers/ep04.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };

export const Ep04Body: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const steady = durationInFrames > 1 ? 1 / sceneEnterScale(frame, fps, durationInFrames) : 1;
  return (
    <AbsoluteFill style={{ transform: `scale(${steady})`, transformOrigin: "50% 62%" }}>
      <Stage3D ep={STAGE} showChip={false} />
      <ClockProvider value={t}>
        <Sheet u={width / REF_W}>
          <Chapter1 />
          <Chapter2 />
          <Chapter3 />
          <Chapter4 />
          <Chapter5 />
          <BrushWipe at={CH.c2.start} />
          <PageWipe at={CH.c3.start} />
          <BrushWipe at={CH.c4.start} />
          <PageWipe at={CH.c5.start} />
          <TopBar tag="TẬP 04" chapters={CHAPTERS} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

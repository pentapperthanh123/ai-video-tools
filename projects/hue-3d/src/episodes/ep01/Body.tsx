// EP01 body and cover: camera stage (3D) below, chapter graphics above it, fixed chrome on top.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneEnterScale } from "@core/transitions";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { Chapter1 } from "./chapter1";
import { BlueprintLens, Chapter2 } from "./chapter2";
import { Chapter3 } from "./chapter3";
import { Chapter4 } from "./chapter4";
import { Chapter5 } from "./chapter5";
import { Transitions } from "./fx";
import { EP01_BRIDGE, SET_ID } from "./set";
import { SHOTS } from "./shots";
import { CH, ClockProvider, MascotFrame, Sheet, TopBar } from "./ui";

const SETS = { [SET_ID]: EP01_BRIDGE };
/** Frame 0 is the cover: players and TikTok take a video's first frame as its thumbnail. Rendered cover, copied by tools/make_cover.py. */
const COVER = "covers/ep01.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };

export const Ep01Body: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  // the engine zooms every scene by 1–2 %; undo it here so captions and labels stay exactly where they are placed
  const steady = durationInFrames > 1 ? 1 / sceneEnterScale(frame, fps, durationInFrames) : 1;
  return (
    <AbsoluteFill style={{ transform: `scale(${steady})`, transformOrigin: "50% 62%" }}>
      <Stage3D ep={STAGE} showChip={false} />
      <ClockProvider value={t}>
        <BlueprintLens u={width / REF_W} />
        <Sheet u={width / REF_W}>
          <Chapter1 />
          <Chapter2 />
          <Chapter3 />
          <Chapter4 />
          <Chapter5 />
          <Transitions page={CH.c3.start} cloud={CH.c4.start} iris={CH.c5.start} />
          <TopBar />
          <MascotFrame />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

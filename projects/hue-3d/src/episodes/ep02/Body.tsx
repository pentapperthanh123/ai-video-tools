// EP02 body: camera stage (3D) below, chapter graphics above it, transitions, then the fixed chrome on top.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneEnterScale } from "@core/transitions";
import { MascotFrame, TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { BrushWipe, CoinWipe, PageWipe, RollerWipe } from "../../sheet/wipes";
import { WORKSHOP } from "../../three/sets/workshop";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { Chapter1 } from "./chapter1";
import { Chapter2 } from "./chapter2";
import { Chapter3 } from "./chapter3";
import { Chapter4 } from "./chapter4";
import { Chapter5 } from "./chapter5";
import { EP02_BRIDGE, SET_ID } from "./set";
import { SHOTS } from "./shots";
import { ACTS, CH, SPOKEN } from "./ui";

export const SETS = { [SET_ID]: EP02_BRIDGE, [WORKSHOP.id]: WORKSHOP };
/** Frame 0 is the cover: players and TikTok take a video's first frame as its thumbnail. Rendered cover, copied by tools/make_cover.py. */
const COVER = "covers/ep02.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };

export const Ep02Body: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  // the engine zooms every scene by 1–2 %; undo it here so captions and labels stay exactly where they are placed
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
          <CoinWipe at={CH.c2.start} legend={["canh", "hung", "thuan", "bao"]} />
          <PageWipe at={CH.c3.start} />
          <BrushWipe at={CH.c4.start} />
          <RollerWipe at={CH.c5.start} />
          <TopBar tag="TẬP 02" chapters={CHAPTERS} />
          <MascotFrame acts={ACTS} talk={SPOKEN} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

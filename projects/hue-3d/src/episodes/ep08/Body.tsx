import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneEnterScale } from "@core/transitions";
import { TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { BrushWipe, PageWipe, RollerWipe } from "../../sheet/wipes";
import { NGUYEN_HOANG } from "../../three/sets/nguyenHoang";
import { THUAN_AN } from "../../three/sets/thuanAn";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { Chapters } from "./chapters";
import { T_FIRST } from "./counts";
import { EP08_MAP } from "./mapSet";
import { SHOTS } from "./shots";
import { CH } from "./ui";

export const SETS = { [EP08_MAP.id]: EP08_MAP, [NGUYEN_HOANG.id]: NGUYEN_HOANG, [THUAN_AN.id]: THUAN_AN };
const COVER = "covers/ep08.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };

export const Ep08Body: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const steady = durationInFrames > 1 ? 1 / sceneEnterScale(frame, fps, durationInFrames) : 1;
  return (
    <AbsoluteFill style={{ transform: `scale(${steady})`, transformOrigin: "50% 62%" }}>
      <Stage3D ep={STAGE} showChip={false} />
      <ClockProvider value={t}>
        <Sheet u={width / REF_W}>
          <Chapters />
          <PageWipe at={T_FIRST} />
          <RollerWipe at={CH.c3.start} coat="#f3c445" />
          <BrushWipe at={CH.c4.start} />
          <PageWipe at={CH.c5.start} />
          <TopBar tag="TẬP 08" chapters={CHAPTERS} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

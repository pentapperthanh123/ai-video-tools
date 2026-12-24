import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneEnterScale } from "@core/transitions";
import { TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { BrushWipe, PageWipe, RollerWipe } from "../../sheet/wipes";
import { EIFFEL } from "../../three/sets/eiffel";
import { TRUONG_TIEN } from "../../three/sets/truongTien";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { Chapters } from "./chapters";
import { SHOTS } from "./shots";
import { CH } from "./ui";

export const SETS = { [EIFFEL.id]: EIFFEL, [TRUONG_TIEN.id]: TRUONG_TIEN };
const COVER = "covers/bonus.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };

export const BonusBody: React.FC = () => {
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
          <PageWipe at={CH.c2.start} />
          <BrushWipe at={CH.c3.start} />
          <RollerWipe at={CH.c4.start} coat="#cfd8e0" />
          <PageWipe at={CH.c5.start} />
          <TopBar tag="TẬP PHỤ" chapters={CHAPTERS} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

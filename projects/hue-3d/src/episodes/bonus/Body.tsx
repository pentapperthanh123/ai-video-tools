import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneEnterScale } from "@core/transitions";
import { TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { BrushWipe, PageWipe, RollerWipe } from "../../sheet/wipes";
import { EIFFEL } from "../../three/sets/eiffel";
import { EIFFEL_NET } from "../../three/sets/eiffelNet";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { BONUS_BRIDGE } from "./bridgeSet";
import { Chapters } from "./chapters";
import { T_1937, T_ROOM } from "./counts";
import { SHOTS } from "./shots";
import { CH } from "./ui";

export const SETS = { [EIFFEL.id]: EIFFEL, [EIFFEL_NET.id]: EIFFEL_NET, [BONUS_BRIDGE.id]: BONUS_BRIDGE };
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
          <PageWipe at={T_ROOM} />
          <BrushWipe at={CH.c3.start} />
          <RollerWipe at={T_1937} coat="#cfd8e0" />
          <PageWipe at={CH.c5.start} />
          <TopBar tag="TẬP PHỤ" chapters={CHAPTERS} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

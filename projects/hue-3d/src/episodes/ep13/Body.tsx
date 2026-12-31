import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TopBar } from "../../sheet/chrome";
import { ClockProvider, Sheet } from "../../sheet/kit";
import { BrushWipe, PageWipe } from "../../sheet/wipes";
import { Episode3D, Stage3D } from "../../three/Stage3D";
import { REF_W } from "../../tokens";
import { CHAPTERS } from "./beats";
import { Chapters, splitX } from "./chapters";
import { SETS } from "./set";
import { MOSS_SHOT, SHOTS, T } from "./shots";
import { CH } from "./ui";

export { SETS };
const COVER = "covers/ep13.png";
const STAGE: Episode3D = { sets: SETS, shots: SHOTS, overlays: [] };
/** câu hỏi cuối: cùng góc máy, thời bỏ hoang, đặt bên trái vạch chia */
const MOSS: Episode3D = { sets: SETS, shots: [MOSS_SHOT], overlays: [] };

export const Ep13Body: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill>
      <Stage3D ep={STAGE} showChip={false} />
      {t >= T.hoi ? <AbsoluteFill style={{ clipPath: `inset(0 ${Math.max(0, 100 - (splitX(t) / REF_W) * 100)}% 0 0)` }}><Stage3D ep={MOSS} showChip={false} /></AbsoluteFill> : null}
      <ClockProvider value={t}>
        <Sheet u={width / REF_W}>
          <Chapters />
          <PageWipe at={CH.c2.start} />
          <PageWipe at={CH.c3.start} />
          <BrushWipe at={CH.c4.start} />
          <PageWipe at={CH.c5.start} />
          <BrushWipe at={CH.c6.start} />
          <TopBar tag="TẬP 13" chapters={CHAPTERS} />
        </Sheet>
      </ClockProvider>
      {frame === 0 && durationInFrames > 1 ? <Img src={staticFile(COVER)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
    </AbsoluteFill>
  );
};

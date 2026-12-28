import React from "react";
import { RevealProvider } from "@core/layout/Reveal";
import { loadThemeFonts } from "@core/fonts";
import { ComicCard, DistressedStamp, PaperTexture, SkyBand, TimelineStrip } from "@packs/comic-explainer";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

const T = NEO_BRUTALIST_PAPER;
const fonts = loadThemeFonts(T.typography);

export const PackDemoComicExplainer: React.FC = () => {
  return (
    <RevealProvider offsetSec={0}>
      <DemoCanvas background={T.palette.canvas}>
        <SkyBand
          theme={T}
          horizonYRatio={0.42}
          skyTop="#D7E6EA"
          skyBottom={T.palette.canvas}
          clouds={[
            { id: "demo-c1", cx: 0.2, cy: 0.19, wRatio: 0.24 },
            { id: "demo-c2", cx: 0.78, cy: 0.24, wRatio: 0.28 },
          ]}
        />
        <PaperTexture theme={T} seed={7} opacity={0.65} id="demo-paper" />

        <DemoHeader
          packId="comic-explainer"
          subtitle="Giấy comic · viền tay Rough.js · đóng dấu · timeline"
          accent={T.palette.accent}
        />

        <ComicCard
          id="demo-card-1"
          theme={T}
          rect={{ x: 0.07, y: 0.24, w: 0.86, h: 0.28 }}
          seed={19}
          padRatio={0.05}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18, justifyContent: "center", height: "100%" }}>
            <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 54, color: T.palette.primary, lineHeight: 1.1 }}>
              Khung chuyện minh hoạ
            </div>
            <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 32, color: T.palette.ink, lineHeight: 1.4 }}>
              Viền vẽ tay deterministic bằng Rough.js, bóng cứng neo-brutalist và họa tiết giấy grain + halftone.
            </div>
          </div>
        </ComicCard>

        <ComicCard
          id="demo-card-2"
          theme={T}
          rect={{ x: 0.07, y: 0.56, w: 0.86, h: 0.14 }}
          seed={29}
          fill={T.palette.accentSoft}
          padRatio={0.04}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "100%", paddingInline: 12 }}>
            <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 40, color: T.palette.ink }}>
              Đóng dấu theo nhịp VO
            </span>
            <span style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 28, color: T.palette.secondary }}>
              at = 1.6s
            </span>
          </div>
        </ComicCard>

        <DistressedStamp
          id="demo-stamp"
          theme={T}
          text="ĐÃ DUYỆT"
          cx={0.68}
          cy={0.49}
          widthRatio={0.42}
          rotate={-10}
          color={T.palette.secondary}
          at={1.6}
          seed={5}
        />

        <TimelineStrip
          id="demo-timeline"
          theme={T}
          yRatio={0.75}
          x0Ratio={0.12}
          x1Ratio={0.88}
          tickRatio={0.045}
          items={[
            { id: "t1", label: "Hook", sub: "0–3s", at: 0.5, active: true },
            { id: "t2", label: "Bối cảnh", sub: "3–15s", at: 1.4 },
            { id: "t3", label: "Cao trào", sub: "15–35s", at: 2.3 },
            { id: "t4", label: "Kết", sub: "35–45s", at: 3.2, active: true },
          ]}
        />

        <DemoFooter components={["ComicCard", "DistressedStamp", "TimelineStrip", "PaperTexture", "SkyBand"]} />
      </DemoCanvas>
    </RevealProvider>
  );
};

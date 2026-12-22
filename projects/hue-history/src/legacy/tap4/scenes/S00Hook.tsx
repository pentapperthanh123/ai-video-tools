import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Hl,
  HuongRiverMap,
  Mascot,
  PanelSvg,
  PaperDefs,
  PLACES,
  SceneLayout,
  SpeechBubble,
  Stamp,
  STAMPS,
  Tag,
} from "../../../shared";
import { Couple, CurseRibbon, PhuocDuyenTower, TempleYard } from "../art";

/** VO 00:00–00:16 — "Đừng dắt nhau lên chùa Thiên Mụ kẻo chia tay!" → 3 cú lật: trước 1601 · chuông Bảo vật không đánh · lễ hằng thuận. */
const FlipCard: React.FC<{ readonly n: string; readonly title: string; readonly sub: string; readonly w: number; readonly shadow?: string }> = ({ n, title, sub, w, shadow = C.indigo }) => (
  <DossierCard w={w} title={`CÚ LẬT ${n}`} attach={["clip"]} bg="#FFF6D8" shadow={shadow} padding="10px 16px">
    <div style={{ fontFamily: FONT_BODY, fontSize: 30, fontWeight: 900, color: C.indigo, lineHeight: 1.08 }}>{title}</div>
    <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 700, color: C.indigoSoft, marginTop: 4, lineHeight: 1.15 }}>{sub}</div>
  </DossierCard>
);

export const Ep04S00Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · MỞ ĐẦU"
    badge="CHÙA HƠN 425 TUỔI"
    titleSize={80}
    title={
      <>
        <span style={{ textDecoration: "line-through", textDecorationColor: C.terracotta, textDecorationThickness: 8, fontSize: 64 }}>LỜI NGUYỀN CHIA TAY?</span>
        <br />
        <Hl>3 CÚ LẬT SỰ THẬT</Hl>
      </>
    }
  >
    <Backdrop gid="e4s0" horizon={960} reflections={[{ x: 700, w: 240 }]} boat={{ x: 560, y: 1170, s: 0.75 }} clouds={[{ x: 410, y: 520, s: 0.7 }, { x: 760, y: 610, s: 0.6 }]} />
    <PanelSvg>
      <PaperDefs id="e4s0y" />
      <TempleYard y={866} h={94} gid="e4s0y" />
      <PhuocDuyenTower x={712} y={880} s={0.6} gid="e4s0-t" lock={false} />
    </PanelSvg>

    {/* map zoom on Thiên Mụ (reused river map, Tập 3) */}
    <At x={22} y={26} rotate={-2}>
      <DossierCard w={360} title="BẢN ĐỒ SÔNG HƯƠNG" attach={["tapeCorners"]} padding="8px">
        <div style={{ borderRadius: 8, overflow: "hidden", border: `3px solid ${C.ink}` }}>
          <HuongRiverMap
            width={336}
            height={200}
            id="e4s0-map"
            view={[148, 196, 260, 154]}
            bridges={[]}
            labels={["thienMu"]}
            showBanks={false}
            extra={
              <g>
                <circle cx={PLACES.thienMu.x + 26} cy={PLACES.thienMu.y - 20} r="26" fill="none" stroke={C.gold} strokeWidth="5" strokeDasharray="8 5" />
              </g>
            }
          />
        </div>
      </DossierCard>
    </At>

    {/* 3 flip cards around the tower */}
    <At x={420} y={36} rotate={2}>
      <FlipCard n="①" w={330} title="Có chùa trước năm 1601" sub="trên đồi Hà Khê" />
    </At>
    <At x={24} y={340} rotate={-2}>
      <FlipCard n="②" w={340} title="Chuông cổ không đánh" sub="chuông Bảo vật Quốc gia" shadow={C.terracotta} />
    </At>
    <At x={472} y={226} rotate={-1}>
      <FlipCard n="③" w={330} title="Có làm lễ hằng thuận" sub="chúc phúc đôi sắp cưới" shadow={C.stampGreen} />
    </At>
    <PanelSvg>
      <DashedArrow from={[752, 120]} to={[748, 480]} bend={-170} color={C.gold} />
      <DashedArrow from={[300, 490]} to={[640, 640]} bend={30} color={C.terracotta} />
      <DashedArrow from={[640, 384]} to={[694, 478]} bend={14} color={C.stampGreen} />
    </PanelSvg>

    {/* couple stopped by the "Lời nguyền" ribbon */}
    <PanelSvg>
      <Couple x={120} y={872} s={1.05} />
      <CurseRibbon x={214} y={742} w={210} label="Lời nguyền" rotate={-6} />
    </PanelSvg>
    <At x={20} y={560} rotate={-6}>
      <Stamp id="e4s0-st" text={STAMPS.TIN_DON} size={46} rotate={-6} />
    </At>
    <At x={516} y={900} rotate={-2}>
      <Tag size={20}>1601 → 2026: hơn 425 năm</Tag>
    </At>

    {/* mascot pulls the ribbon aside */}
    <At x={410} y={632}>
      <Mascot pose="pointing" height={244} flip />
    </At>
    <At x={378} y={500}>
      <SpeechBubble w={260} tail="bottom-right" size={28}>
        Khoan tin đã, nghe tui nè!
      </SpeechBubble>
    </At>
  </SceneLayout>
);

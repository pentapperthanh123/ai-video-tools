import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { DaiHongChung, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S1 (ep11-s01-hook): Đại Hồng Chung Thiên Mụ nặng "3.285 kg"? Nghe quen tai nhưng sai đúng 1 chữ! */
export const Ep11S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11 · MỞ ĐẦU"
    badge="ĐÍNH CHÍNH ĐƠN VỊ"
    titleSize={82}
    title={
      <>
        CHUÔNG NẶNG <Hl>“3.285 KG”?</Hl>
        <br />
        SAI ĐÚNG 1 CHỮ!
      </>
    }
  >
    <Backdrop gid="e11s1" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 240, s: 0.8 }, { x: 410, y: 235, s: 0.76 }, { x: 740, y: 240, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s1_bell} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="ĐẠI HỒNG CHUNG" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Nhiều nơi hay truyền tai:</div>
          <Beat inline at={B.s1_kg} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.terracotta }}>NẶNG 3.285 KG?</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_one} fx="right">
      <At x={492} y={24} rotate={1.5}>
        <DossierCard w={392} title="SOI LẠI CHO CHUẨN" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.ink }}>
            Nghe quen tai nhưng sai đúng 1 chữ: <span style={{ color: C.terracotta, border: `3px solid ${C.terracotta}`, borderRadius: 99, padding: "0 8px" }}>KG</span>!
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e11s1" y={730} h={100} />
      <PineTree x={78} y={736} s={1.08} />
      <PineTree x={900} y={736} s={1.06} dark />
      <DaiHongChung x={480} y={734} s={1.9} dims hung />
    </PanelSvg>

    <Beat at={B.s1_heavy} fx="left">
      <At x={40} y={320} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Cao 2,40 m · Đường kính miệng 1,40 m
        </Tag>
      </At>
      <At x={24} y={890} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Đúc năm 1710 thời chúa Nguyễn Phúc Chu
        </Tag>
      </At>
      <At x={24} y={966} rotate={0.5}>
        <Tag size={21} color={C.paperCard}>
          Treo tĩnh tại lầu chuông chùa Thiên Mụ
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_ear} fx="rise">
      <MascotAnchor id="e11s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_one} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e11s1-bub" w={256} tail="right" size={24}>
          Sai đúng 1 chữ ở chỗ mô?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

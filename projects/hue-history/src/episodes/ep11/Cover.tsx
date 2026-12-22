import React from "react";
import { At, Backdrop, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag, Tint } from "../../shared";
import { AustinA95, DaiHongChung, PineTree, SteleTurtle, TempleYard } from "../../legacy/tap4/art";

/** Cover still for Tập 11 (micro): Chuông 3.285 cân (≠ kg), bia đá 1715 & chiếc xe xanh DBA 599. */
export const Ep11Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11"
    badge="2 BẢO VẬT & DBA 599"
    titleSize={80}
    title={
      <>
        <Tint>3.285 CÂN ≠ KG</Tint> &amp;
        <br />
        <Hl>XE XANH DBA 599</Hl>
      </>
    }
  >
    <Backdrop gid="e11c" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 46, y: 245, s: 0.8 }, { x: 410, y: 235, s: 0.76 }, { x: 740, y: 245, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <PanelSvg>
      <TempleYard gid="e11c" y={730} h={100} />
      <PineTree x={74} y={736} s={1.06} />
      <PineTree x={910} y={736} s={0.96} dark />
      <DaiHongChung x={210} y={736} s={1.45} hung />
      <SteleTurtle x={510} y={746} s={0.92} gid="e11c-st" />
      <AustinA95 x={560} y={580} s={0.96} />
    </PanelSvg>

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={440} title="ĐẠI HỒNG CHUNG (1710)" attach={["clip"]} padding="10px 16px" shadow={C.gold}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>3.285 CÂN ≈ 1.985,8 KG</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Không phải 3.285 kg · Bảo vật Quốc gia (2013)</div>
      </DossierCard>
    </At>

    <At x={510} y={24} rotate={1.5}>
      <DossierCard w={374} title="BIA 1715 & DI VẬT" tabColor={C.silverLight} attach={["pin"]} padding="10px 16px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.indigo }}>Bia rùa (2020) · Xe Austin A95</div>
      </DossierCard>
    </At>

    <At x={46} y={264}>
      <Stamp id="e11c-bv" text="BẢO VẬT QUỐC GIA" color="green" size={28} rotate={-7} />
    </At>

    <At x={510} y={290} rotate={1}>
      <DossierCard w={440} title="CHÚ Ý ĐƠN VỊ ĐO CỔ" tabColor={C.goldSoft} attach={["tape"]} padding="8px 14px" shadow={C.indigo}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1.28 }}>
          1 cân ta xưa ≈ 0,6045 kg — khác hẳn 3.285 kg nếu hiểu nhầm!
        </div>
      </DossierCard>
    </At>

    <At x={46} y={376} rotate={-1}>
      <Tag size={20} color={C.paperCard}>
        3.285 cân ≈ 1.985,8 kg
      </Tag>
    </At>

    <At x={46} y={444} rotate={1}>
      <Tag size={20} color={C.goldSoft}>
        Đúc năm 1710 · Bảo vật 2013
      </Tag>
    </At>

    <At x={520} y={436} rotate={-1}>
      <Tag size={20} color={C.paperCard}>
        Xe xanh Austin DBA 599
      </Tag>
    </At>

    <At x={520} y={504} rotate={0.5}>
      <Tag size={20} color={C.goldSoft}>
        Di vật năm 1963 đưa về Huế 1964
      </Tag>
    </At>

    <At x={24} y={870} rotate={-1}>
      <DossierCard w={374} title="CHÚ Ý ĐƠN VỊ CÂN TA" tabColor={C.goldSoft} attach={["tape"]} padding="8px 14px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.ink }}>1 cân ta ≈ 0,6045 kg · không phải 3,2 tấn!</div>
      </DossierCard>
    </At>

    <At x={24} y={992} rotate={0.5}>
      <Tag size={20} color={C.goldSoft}>
        Hai bảo vật 1710 &amp; 1715
      </Tag>
    </At>

    <MascotAnchor id="e11c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={310} flip />
    <At x={426} y={1026}>
      <SpeechBubble id="e11c-bub" w={284} tail="right" size={25}>
        Cân xưa ≠ ký ngày nay!
      </SpeechBubble>
    </At>
  </SceneLayout>
);

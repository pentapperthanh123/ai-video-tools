import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { DaiHongChung, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S2 (ep11-s02-can-xua): Không phải kg mà là cân (đơn vị cổ): 3.285 cân ≈ 1.985,8 kg. */
export const Ep11S02CanXua: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11 · HỒI 1"
    badge="3.285 CÂN ≈ 1.985,8 KG"
    titleSize={80}
    title={
      <>
        TRẬT LẤT! KHÔNG PHẢI <Hl>KG</Hl>,
        <br />
        MÀ LÀ <Hl>CÂN CỔ</Hl>!
      </>
    }
  >
    <Backdrop gid="e11s2" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 46, y: 300, s: 0.8 }, { x: 420, y: 290, s: 0.76 }, { x: 740, y: 300, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s2_3285} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={410} title="ĐƠN VỊ ĐO XƯA" attach={["clip"]} padding="12px 16px">
          <Beat inline at={B.s2_notkg} fx="fade">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigoSoft, textDecoration: "line-through" }}>3.285 KG</div>
          </Beat>
          <Beat inline at={B.s2_can} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 42, fontWeight: 800, color: C.terracotta }}>3.285 CÂN!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_kg} fx="right">
      <At x={476} y={24} rotate={1}>
        <DossierCard w={406} title="QUY ĐỔI SANG KG NAY" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px" shadow={C.stampGreen}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.indigoSoft }}>3.285 cân cổ quy ra hiện đại:</div>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.stampGreen }}>≈ 1.985,8 KG</div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_trat} fx="slam" origin={[230, 290]}>
      <At x={44} y={258}>
        <Stamp id="e11s2-tl" text="TRẬT LẤT!" color="red" size={40} rotate={-8} />
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e11s2" y={730} h={100} />
      <PineTree x={74} y={736} s={1.06} />
      <PineTree x={900} y={736} s={1.06} dark />
      <DaiHongChung x={340} y={734} s={1.65} dims hung />
    </PanelSvg>
    <Beat at={B.s2_conv} fx="fade">
      <PanelSvg>
        <DashedArrow from={[434, 110]} to={[474, 110]} bend={-12} color={C.stampGreen} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s2_old} fx="pop" origin={[680, 460]}>
      <At x={520} y={390} rotate={1}>
        <DossierCard w={436} title="QUY ĐỔI ĐƠN VỊ CÂN TA XƯA" tabColor={C.goldSoft} attach={["tape"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo }}>1 CÂN TA ≈ 0,6045 KG</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>
            Khác hẳn 3,2 tấn nếu hiểu nhầm là kg!
          </div>
        </DossierCard>
      </At>
      <At x={24} y={890} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          3.285 cân × 0,6045 ≈ 1.985,8 kg (gần 2 tấn)
        </Tag>
      </At>
      <At x={24} y={966} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Chú ý chữ “CÂN” cổ ≠ kilôgam hiện đại!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_can} fx="rise">
      <MascotAnchor id="e11s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s2_kg} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e11s2-bub" w={266} tail="right" size={24}>
          Gần 2 tấn, khoảng 1.985,8 kg!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

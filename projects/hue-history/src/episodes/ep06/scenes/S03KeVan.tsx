import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { KeVanWoodBridge, LoiTeStele } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S3 (ep06-s03-ke-van): Bạch Hổ vốn là cầu gỗ nhỏ qua sông Kẻ Vạn (Lợi Tế), 1990 sập → xây lại thành cầu Kim Long. */
export const Ep06S03KeVan: React.FC = () => (
  <SceneLayout
    kicker="TẬP 06 · HỒI 2"
    badge="SÔNG KẺ VẠN · 1990"
    titleSize={82}
    title={
      <>
        BẠCH HỔ GỐC Ở
        <br />
        <Hl>SÔNG KẺ VẠN!</Hl>
      </>
    }
  >
    <Backdrop gid="e06s3" variant="sepia" horizon={670} boat={{ x: 210, y: 1105, s: 1.08 }} clouds={[{ x: 46, y: 440, s: 0.82 }, { x: 490, y: 445, s: 0.78 }, { x: 650, y: 435, s: 0.82 }, { x: 780, y: 440, s: 0.82 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s3_kv} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="SÔNG KẺ VẠN (XƯA)" attach={["tape"]} padding="10px 14px">
          <svg width="396" height="170" viewBox="0 0 430 185" style={{ display: "block" }}>
            <rect width="430" height="185" rx="8" fill="#EFE5CF" />
            <KeVanWoodBridge x={10} y={32} s={1.02} label="BẠCH HỔ" />
            <LoiTeStele x={312} y={8} s={0.95} />
          </svg>
          <Beat inline at={B.s3_go} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, marginTop: 6 }}>Cầu gỗ nhỏ BẠCH HỔ · còn gọi: Lợi Tế</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_1990} fx="right">
      <At x={490} y={28} rotate={1.5}>
        <DossierCard w={394} title="BIẾN CỐ 1990 → NAY" tabColor={C.terracottaSoft} attach={["pin"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.terracotta }}>1990: SẬP CẦU GỖ!</div>
          <svg width="356" height="140" viewBox="0 0 356 140" style={{ display: "block", marginTop: 6 }}>
            <rect width="356" height="140" rx="8" fill="#E6DEC8" />
            <KeVanWoodBridge x={38} y={6} s={1} label="KIM LONG" broken={false} />
          </svg>
          <Beat inline at={B.s3_xay} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.indigo, marginTop: 6 }}>Xây lại thành cầu mới:</div>
          </Beat>
          <Beat inline at={B.s3_kl} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.stampGreen }}>CẦU KIM LONG</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_bh} fx="left">
      <At x={28} y={376} rotate={-2}>
        <Tag size={22} color={C.goldSoft}>
          Biển gốc: BẠCH HỔ · LỢI TẾ
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_sap} fx="slam" origin={[230, 560]}>
      <At x={46} y={480}>
        <Stamp id="e06s3-sap" text="1990 · SẬP!" color="red" size={40} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s3_1990} fx="wipe" box={[440, 150, 70, 80]}>
      <PanelSvg>
        <DashedArrow from={[454, 180]} to={[494, 180]} bend={-16} color={C.terracotta} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s3_sap} fx="fade">
      <PanelSvg>
        <KeVanWoodBridge x={-10} y={630} s={1.68} label="BẠCH HỔ (CŨ)" broken />
      </PanelSvg>
    </Beat>
    <Beat at={B.s3_xay} fx="rise">
      <PanelSvg>
        <KeVanWoodBridge x={510} y={630} s={1.68} label="KIM LONG" />
      </PanelSvg>
    </Beat>
    <Beat at={B.s3_xay} fx="left">
      <At x={24} y={886} rotate={-1}>
        <DossierCard w={440} title="CHUYỂN ĐỔI TÊN CẦU" tabColor={C.goldSoft} attach={["tape"]} padding="8px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1.28 }}>
            Cầu gỗ Bạch Hổ (sông Kẻ Vạn) sập 1990 → xây lại thành <span style={{ color: C.stampGreen }}>Cầu Kim Long</span> ngày nay.
          </div>
        </DossierCard>
      </At>
      <At x={24} y={1038} rotate={0.5}>
        <Tag size={22} color={C.paperCard}>
          Gốc ở sông Kẻ Vạn (cầu Lợi Tế)
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_sap} fx="rise">
      <MascotAnchor id="e06s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="surprised" height={300} flip />
    </Beat>
    <Beat at={B.s3_kl} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e06s3-bub" w={274} tail="right" size={24}>
          Tên Bạch Hổ gốc ở Kẻ Vạn!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

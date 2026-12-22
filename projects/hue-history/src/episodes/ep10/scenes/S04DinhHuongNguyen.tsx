import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, StormIcon, Tag } from "../../../shared";
import { DharmaWheel, HuongNguyenGhost, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S4 (ep10-s04-dinh-huong-nguyen): Đình Hương Nguyện có bánh xe Pháp luân trên nóc; bị bão năm 1904 đánh sập. */
export const Ep10S04DinhHuongNguyen: React.FC = () => (
  <SceneLayout
    kicker="TẬP 10 · HỒI 3"
    badge="ĐÌNH HƯƠNG NGUYỆN · 1904"
    titleSize={80}
    title={
      <>
        ĐÌNH HƯƠNG NGUYỆN
        <br />
        <Hl>&amp; CƠN BÃO 1904!</Hl>
      </>
    }
  >
    <Backdrop gid="e10s4" variant="storm" horizon={860} boat={false} clouds={[{ x: 46, y: 240, s: 0.78 }, { x: 740, y: 240, s: 0.78 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s4_name} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={430} title="ĐÌNH HƯƠNG NGUYỆN" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Ngôi đình từng dựng ngay phía trước tháp</div>
          <Beat inline at={B.s4_roof} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta, marginTop: 4 }}>Nóc đình đội bánh xe lớn</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_wheel} fx="right">
      <At x={486} y={24} rotate={1}>
        <DossierCard w={398} title="PHÁP LUÂN" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.indigo}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width="76" height="76" viewBox="-50 -50 100 100">
              <DharmaWheel x={0} y={0} s={0.85} />
            </svg>
            <Beat inline at={B.s4_dharma} fx="fade">
              <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigo }}>= Bánh xe pháp của nhà Phật (8 nan)</div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e10s4" y={820} h={90} />
      <HuongNguyenGhost x={480} y={820} s={1.38} wind />
      <DharmaWheel x={480} y={400} s={1.08} />
    </PanelSvg>

    <Beat at={B.s4_storm} fx="drop">
      <PanelSvg>
        <StormIcon x={640} y={250} s={1.1} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s4_collapse} fx="slam" origin={[280, 620]}>
      <At x={56} y={540}>
        <Stamp id="e10s4-sap" text="SẬP · BÃO 1904!" color="red" size={44} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s4_collapse} fx="left">
      <At x={36} y={870}>
        <Tag size={22} color={C.paperCard}>
          Sau trận bão lớn 1904, ngôi đình không còn nữa
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_storm} fx="rise">
      <MascotAnchor id="e10s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="surprised" height={300} flip />
    </Beat>
    <Beat at={B.s4_collapse} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e10s4-bub" w={256} tail="right" size={24}>
          Bão Giáp Thìn 1904 đánh sập!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

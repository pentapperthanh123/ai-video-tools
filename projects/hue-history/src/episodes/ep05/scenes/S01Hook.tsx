import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble } from "../../../shared";
import { MoiSticker, PhuXuanBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S1 (ep05-s01-hook): Cầu Phú Xuân xây 1970 (>50 tuổi), dân gian vẫn gọi Cầu Mới — Mới chỗ mô? */
export const Ep05S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 05 · MỞ ĐẦU"
    badge="1970 → HƠN 50 TUỔI"
    titleSize={84}
    title={
      <>
        CẦU PHÚ XUÂN
        <br />
        <Hl>MỚI CHỖ MÔ?</Hl>
      </>
    }
  >
    <Backdrop gid="e05s1" variant="day" horizon={700} boat={{ x: 190, y: 1120, s: 0.8 }} clouds={[{ x: 42, y: 245, s: 0.76 }, { x: 740, y: 250, s: 0.78 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s1_name} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={420} title="CẦU PHÚ XUÂN" attach={["pin"]} padding="10px 16px">
          <Beat inline at={B.s1_1970} fx="fade">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>XÂY NĂM 1970</div>
          </Beat>
          <Beat inline at={B.s1_tuoi} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>→ HƠN 50 TUỔI RỒI!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_dan} fx="right">
      <At x={516} y={28} rotate={1.5}>
        <DossierCard w={360} title="DÂN GIAN GỌI" tabColor={C.goldSoft} attach={["tape"]} padding="10px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.terracotta }}>“CẦU MỚI”</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 700, color: C.indigoSoft }}>Tên quen miệng qua bao thế hệ</div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <PhuXuanBridge x={-12} y={520} w={1008} spans={8} />
      <DashedArrow from={[220, 210]} to={[300, 540]} bend={-20} color={C.indigo} />
    </PanelSvg>
    <Beat at={B.s1_moi} fx="slam" origin={[560, 590]}>
      <PanelSvg>
        <MoiSticker x={560} y={592} s={1.1} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s1_mo - 0.3} fx="rise">
      <MascotAnchor id="e05s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_mo} fx="pop" origin={[710, 1080]}>
      <At x={476} y={1030}>
        <SpeechBubble id="e05s1-bub" w={240} tail="right" size={28}>
          Mới chỗ mô?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

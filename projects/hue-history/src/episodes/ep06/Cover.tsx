import React from "react";
import { At, Backdrop, C, DossierCard, FONT_BODY, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tint } from "../../shared";
import { BachHoRailSegment, DaVienRoadBridge, FlyingNameBoard } from "../../legacy/tap3/art";

/** Cover still for Tập 06 (micro): Cú tráo tên Bạch Hổ – Dã Viên (và cầu Kim Long). */
export const Ep06Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 06"
    badge="BẠCH HỔ ↔ DÃ VIÊN"
    titleSize={84}
    title={
      <>
        <Tint>CÚ TRÁO TÊN</Tint>
        <br />
        <Hl>BẠCH HỔ – DÃ VIÊN</Hl>
      </>
    }
  >
    <Backdrop gid="e06c" variant="day" horizon={730} boat={{ x: 185, y: 1110, s: 0.85 }} clouds={[{ x: 48, y: 240, s: 0.78 }, { x: 740, y: 220, s: 0.8 }]} reflections={[{ x: 492, w: 860 }]} />

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={440} title="HỒI ĐẦU (1908)" attach={["clip"]} padding="10px 16px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.ink }}>Cầu đường sắt từng tên “DÃ VIÊN”</div>
      </DossierCard>
    </At>

    <At x={526} y={24} rotate={1.5}>
      <DossierCard w={360} title="VỀ SAU" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.terracotta }}>Lại đổi sang “BẠCH HỔ” & “KIM LONG”!</div>
      </DossierCard>
    </At>

    <PanelSvg>
      <DaVienRoadBridge x={-12} y={530} w={1008} />
      <BachHoRailSegment x={-12} y={640} w={1008} n={5} train bikes />
      <FlyingNameBoard x={300} y={400} text="BẠCH HỔ" color={C.indigo} size={28} rotate={-6} />
      <FlyingNameBoard x={690} y={400} text="DÃ VIÊN" color={C.terracotta} size={28} rotate={6} />
    </PanelSvg>

    <At x={130} y={794}>
      <Stamp id="e06c-st" text="TRÁO TÊN!" color="red" size={44} rotate={-8} />
    </At>

    <MascotAnchor id="e06c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={310} flip />
    <At x={410} y={1026}>
      <SpeechBubble id="e06c-bub" w={300} tail="right" size={28}>
        Cầu mô tên chi hè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);


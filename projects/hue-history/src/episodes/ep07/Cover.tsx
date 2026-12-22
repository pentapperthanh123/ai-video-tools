import React from "react";
import { At, Backdrop, C, DossierCard, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag, Tint } from "../../shared";
import { ThaoLongElevation } from "../../legacy/tap3/art";

/** Cover still for Tập 07 (micro): Cây cầu “kiêm nghề” chặn nước mặn ở Huế (Cầu – Đập Thảo Long). */
export const Ep07Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07"
    badge="CẦU – ĐẬP THẢO LONG"
    titleSize={82}
    title={
      <>
        <Tint>CÂY CẦU</Tint> “KIÊM NGHỀ”
        <br />
        <Hl>CHẶN NƯỚC MẶN</Hl>
      </>
    }
  >
    <Backdrop gid="e07c" variant="day" horizon={720} boat={{ x: 185, y: 1110, s: 0.85 }} clouds={[{ x: 48, y: 390, s: 0.78 }, { x: 740, y: 390, s: 0.8 }]} reflections={[{ x: 492, w: 860 }]} />

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={430} title="TẦNG TRÊN · GIAO THÔNG" attach={["clip"]} padding="10px 16px">
        <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>DÀI 571 m · XE CHẠY</div>
      </DossierCard>
    </At>

    <At x={492} y={24} rotate={1.5}>
      <DossierCard w={390} title="TẦNG DƯỚI · THỦY LỢI" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>15 KHOANG CỐNG CHẶN MẶN</div>
      </DossierCard>
    </At>

    <PanelSvg>
      <ThaoLongElevation x={-10} y={530} s={1.14} />
    </PanelSvg>

    <At x={36} y={910} rotate={-1}>
      <Tag size={24} color={C.goldSoft}>
        Ngọt giữ phía sông · Mặn chặn phía biển!
      </Tag>
    </At>
    <At x={58} y={210}>
      <Stamp id="e07c-st" text="1 CẦU · 2 NGHỀ!" color="green" size={34} rotate={-8} />
    </At>

    <MascotAnchor id="e07c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={310} flip />
    <At x={410} y={1026}>
      <SpeechBubble id="e07c-bub" w={300} tail="right" size={26}>
        Cầu chi giữ ngọt chặn mặn?
      </SpeechBubble>
    </At>
  </SceneLayout>
);

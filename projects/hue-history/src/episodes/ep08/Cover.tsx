import React from "react";
import { At, Backdrop, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tint } from "../../shared";
import { NguyenHoangBridge, ThuanAnBridge } from "../../legacy/tap3/art";

/** Cover still for Tập 08 (micro): “Hạc chầu Thiên Mụ” & cầu vượt cửa biển Thuận An (~2,36 km). */
export const Ep08Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08"
    badge="2025 · 2026"
    titleSize={82}
    title={
      <>
        <Tint>HẠC CHẦU THIÊN MỤ</Tint>
        <br />
        &amp; <Hl>CẦU VƯỢT BIỂN</Hl>
      </>
    }
  >
    <Backdrop gid="e08c" variant="day" horizon={740} boat={{ x: 185, y: 1110, s: 0.85 }} clouds={[{ x: 46, y: 240, s: 0.78 }, { x: 740, y: 240, s: 0.8 }]} reflections={[{ x: 492, w: 860 }]} />

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={420} title="26/3/2025 · SÔNG HƯƠNG" attach={["clip"]} padding="10px 16px" shadow={C.gold}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo }}>CẦU NGUYỄN HOÀNG</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta }}>64 lọng vàng · rộng 43 m (6 làn)</div>
      </DossierCard>
    </At>

    <At x={480} y={24} rotate={1.5}>
      <DossierCard w={404} title="30/4/2026 · CỬA BIỂN" tabColor={C.silverLight} attach={["pin"]} padding="10px 16px" shadow={C.indigo}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo }}>CẦU THUẬN AN</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta }}>Dài ~2,36 km · 2 tháp chữ A</div>
      </DossierCard>
    </At>

    <PanelSvg>
      <NguyenHoangBridge x={-12} y={390} s={1.12} />
      <ThuanAnBridge x={-12} y={660} s={1.12} piers={14} />
    </PanelSvg>

    <At x={48} y={262}>
      <Stamp id="e08c-st" text="2 CÂY CẦU MỚI!" color="green" size={30} rotate={-7} />
    </At>

    <MascotAnchor id="e08c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={310} flip />
    <At x={410} y={1026}>
      <SpeechBubble id="e08c-bub" w={300} tail="right" size={26}>
        2025 &amp; 2026 Huế có 2 cầu mới!
      </SpeechBubble>
    </At>
  </SceneLayout>
);

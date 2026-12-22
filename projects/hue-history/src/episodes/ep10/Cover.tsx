import React from "react";
import { At, Backdrop, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tint } from "../../shared";
import { DharmaWheel, HuongNguyenGhost, PhuocDuyenTower, TempleYard } from "../../legacy/tap4/art";

/** Cover still for Tập 10 (micro): Tháp Phước Duyên 7 tầng & ngôi đình “biến mất” năm 1904. */
export const Ep10Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 10"
    badge="1844 · BÃO 1904"
    titleSize={82}
    title={
      <>
        <Tint>THÁP 7 TẦNG</Tint> &amp; NGÔI ĐÌNH
        <br />
        <Hl>“BIẾN MẤT” 1904</Hl>
      </>
    }
  >
    <Backdrop gid="e10c" variant="day" horizon={860} boat={{ x: 185, y: 1110, s: 0.85 }} clouds={[{ x: 48, y: 240, s: 0.78 }, { x: 740, y: 240, s: 0.78 }]} reflections={[{ x: 492, w: 840 }]} />

    <PanelSvg>
      <TempleYard gid="e10c" y={810} h={90} />
      <PhuocDuyenTower x={240} y={830} s={0.9} cutaway gid="e10c-pd" />
      <HuongNguyenGhost x={710} y={810} s={1.08} />
      <DharmaWheel x={710} y={480} s={0.9} />
    </PanelSvg>

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={410} title="NGÔI ĐÌNH 1904" tabColor={C.terracottaSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.terracotta }}>BIẾN MẤT SAU BÃO THÌN</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Phía trước tháp từng có đình Hương Nguyện</div>
      </DossierCard>
    </At>

    <At x={460} y={24} rotate={1.5}>
      <DossierCard w={420} title="THÁP PHƯỚC DUYÊN (1844)" attach={["clip"]} padding="10px 16px" shadow={C.gold}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>7 TẦNG · BÁT GIÁC · 21 m</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta }}>Thuở đầu mang tên “Tháp Từ Nhân”</div>
      </DossierCard>
    </At>

    <At x={486} y={288}>
      <Stamp id="e10c-st" text="ĐÌNH 1904 ĐI MÔ?" color="red" size={30} rotate={-6} />
    </At>

    <MascotAnchor id="e10c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={310} flip />
    <At x={410} y={1026}>
      <SpeechBubble id="e10c-bub" w={300} tail="right" size={26}>
        Cầu thang xoắn &amp; đình 1904!
      </SpeechBubble>
    </At>
  </SceneLayout>
);

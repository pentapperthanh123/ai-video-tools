import React from "react";
import { At, Backdrop, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tint } from "../../shared";
import { BlessingCard, Couple, CrackedHeart, GiaLongBellTower, PineTree, TempleYard } from "../../legacy/tap4/art";

/** Cover still for Tập 12 (micro): Lời nguyền chia tay Chùa Thiên Mụ, lễ hằng thuận & chuông 1815 (108 tiếng). */
export const Ep12Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 12"
    badge="LỜI NGUYỀN & 108 TIẾNG CHUÔNG"
    titleSize={80}
    title={
      <>
        <Tint>ĐI CHÙA THIÊN MỤ</Tint>
        <br />
        CÓ THẬT <Hl>CHIA TAY</Hl>?
      </>
    }
  >
    <Backdrop gid="e12c" variant="dusk" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 46, y: 240, s: 0.78 }, { x: 420, y: 235, s: 0.74 }, { x: 740, y: 240, s: 0.8 }]} reflections={[{ x: 492, w: 940, color: C.goldSoft }]} />

    <PanelSvg>
      <TempleYard gid="e12c-ty" y={730} h={100} />
      <PineTree x={74} y={736} s={1.06} />
      <PineTree x={900} y={736} s={1.06} dark />
      <Couple x={220} y={734} s={1.42} />
      <CrackedHeart x={220} y={380} s={0.86} />
      <GiaLongBellTower x={710} y={736} s={1.22} lit />
      <BlessingCard x={355} y={530} s={0.78} />
    </PanelSvg>

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={430} title="TIN ĐỒN DÂN GIAN" tabColor={C.terracottaSoft} attach={["clip"]} padding="10px 16px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>LÊN CHÙA LÀ CHIA TAY?</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Thực tế chùa từng tổ chức Lễ Hằng Thuận!</div>
      </DossierCard>
    </At>

    <At x={500} y={24} rotate={1.5}>
      <DossierCard w={384} title="CHUÔNG 1815" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.gold}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.indigo }}>108 TIẾNG CHUÔNG</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Nắm tay nhau mà nghe tiếng chuông</div>
      </DossierCard>
    </At>

    <At x={48} y={258}>
      <Stamp id="e12c-st" text="TIN ĐỒN THÔI!" color="green" size={30} rotate={-7} />
    </At>

    <At x={24} y={880} rotate={-1}>
      <DossierCard w={390} title="LỄ HẰNG THUẬN & CHUÔNG 1815" tabColor={C.goldSoft} attach={["tape"]} padding="8px 14px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.ink }}>Chùa chúc phúc đôi lứa · không có lời nguyền!</div>
      </DossierCard>
    </At>

    <MascotAnchor id="e12c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    <At x={426} y={1026}>
      <SpeechBubble id="e12c-bub" w={290} tail="right" size={25}>
        Nghe 108 tiếng chuông 1815 nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);


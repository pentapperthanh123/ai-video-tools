import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { GiaLongBellTower, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S4 (ep12-s04-chuong-1815): Nhớ chi ở Thiên Mụ? Không phải lời nguyền, mà tiếng chuông đúc năm 1815! */
export const Ep12S04Chuong1815: React.FC = () => (
  <SceneLayout
    kicker="TẬP 12 · HỒI 3"
    badge="NĂM 1815 · LẦU CHUÔNG"
    titleSize={82}
    title={
      <>
        ĐIỀU ĐÁNG NHỚ NHẤT:
        <br />
        <Hl>TIẾNG CHUÔNG 1815</Hl>!
      </>
    }
  >
    <Backdrop gid="e12s4" variant="dusk" horizon={820} boat={{ x: 205, y: 1110, s: 1.04 }} clouds={[{ x: 46, y: 260, s: 0.8 }, { x: 410, y: 250, s: 0.76 }, { x: 740, y: 260, s: 0.8 }]} reflections={[{ x: 492, w: 940, color: C.goldSoft }]} />

    <PanelSvg>
      <TempleYard gid="e12s4-ty" y={800} h={90} />
      <PineTree x={78} y={806} s={1.0} />
      <PineTree x={900} y={806} s={0.98} dark />
      <GiaLongBellTower x={520} y={806} s={1.8} swing lit />
    </PanelSvg>

    <Beat at={B.s4_q} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={430} title="NHỚ CHI Ở THIÊN MỤ?" attach={["clip"]} padding="12px 16px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo }}>KHÔNG PHẢI LỜI NGUYỀN!</div>
          <Beat inline at={B.s4_notcurse} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>
              Mà là thanh âm vang vọng bên đồi Hà Khê
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_bell} fx="right">
      <At x={500} y={24} rotate={1}>
        <DossierCard w={456} title="CỔ VẬT ĐỜI GIA LONG" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px" shadow={C.gold}>
          <Beat inline at={B.s4_1815} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 36, fontWeight: 800, color: C.terracotta }}>CHUÔNG ĐÚC NĂM 1815</div>
          </Beat>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, marginTop: 4 }}>
            Treo trên lầu chuông trước chùa Thiên Mụ!
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_1815} fx="slam" origin={[200, 340]}>
      <At x={40} y={280}>
        <Stamp id="e12s4-st" text="CHUÔNG ĐÚC 1815!" color="gold" size={30} rotate={-7} />
      </At>
      <At x={24} y={930} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Mỗi buổi chiều vọng xuống sông Hương — không phải quả 1710 treo tĩnh!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_bell} fx="rise">
      <MascotAnchor id="e12s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s4_1815} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1028}>
        <SpeechBubble id="e12s4-bub" w={274} tail="right" size={24}>
          Quả chuông 1815 ni mới thỉnh!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

import React from "react";
import { At, Backdrop, Beat, C, CoinBag, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { ThaoLongElevation, Wrench } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S5 (ep07-s05-dai-tu): Đập đang đại tu ~349 tỷ đồng (6 cửa thay mới, 9 cửa đại tu). */
export const Ep07S05DaiTu: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07 · HỒI 4"
    badge="ĐẠI TU ~349 TỶ"
    titleSize={82}
    title={
      <>
        ĐẠI TU CẢ ĐẬP:
        <br />
        <Hl>~349 TỶ ĐỒNG!</Hl>
      </>
    }
  >
    <Backdrop gid="e07s5" variant="day" horizon={700} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 360, s: 0.74 }, { x: 740, y: 360, s: 0.74 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s5_dt} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={450} title="DỰ ÁN ĐẠI TU" attach={["clip"]} padding="12px 16px" shadow={C.terracotta}>
          <Beat inline at={B.s5_kp} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Tổng kinh phí phê duyệt:</div>
          </Beat>
          <Beat inline at={B.s5_349} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 44, fontWeight: 800, color: C.terracotta }}>~349 TỶ ĐỒNG</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_6} fx="right">
      <At x={516} y={24} rotate={1}>
        <DossierCard w={368} title="PHÂN CHIA 15 CỬA" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px">
          <Beat inline at={B.s5_moi} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.terracotta }}>• 6 CỬA: THAY MỚI</div>
          </Beat>
          <Beat inline at={B.s5_9} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo, marginTop: 4 }}>• 9 CỬA: ĐẠI TU</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_349} fx="drop">
      <PanelSvg>
        <CoinBag x={356} y={140} s={0.95} label="349 tỷ" />
      </PanelSvg>
    </Beat>
    <PanelSvg>
      <ThaoLongElevation x={-10} y={490} s={1.14} />
      <Wrench x={680} y={430} s={1.3} rotate={-25} />
    </PanelSvg>

    <Beat at={B.s5_moi} fx="left">
      <At x={32} y={880} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          6 cửa thay mới + 9 cửa bảo dưỡng lớn
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_dt2 - 0.2} fx="rise">
      <MascotAnchor id="e07s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_dt2} fx="pop" origin={[700, 1080]}>
      <At x={448} y={1026}>
        <SpeechBubble id="e07s5-bub" w={268} tail="right" size={24}>
          Nâng cấp lớn cho 15 cửa cống!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { ThaoLongElevation } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S1 (ep07-s01-hook): Ở Huế có cây cầu kiêm hai nghề: tầng trên xe chạy, tầng dưới là hàng cửa lớn — nghề thứ hai làm chi? */
export const Ep07S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07 · MỞ ĐẦU"
    badge="1 CẦU · 2 NGHỀ"
    titleSize={82}
    title={
      <>
        TRÊN <Hl>XE CHẠY</Hl>,
        <br />
        DƯỚI CỬA CỐNG LỚN!
      </>
    }
  >
    <Backdrop gid="e07s1" variant="day" horizon={700} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 360, s: 0.76 }, { x: 740, y: 360, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s1_2nghe} fx="drop">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={420} title="1 CẦU · 2 NGHỀ" attach={["clip"]} padding="10px 16px">
          <Beat inline at={B.s1_tren} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.indigo }}>Tầng trên: mặt đường xe chạy</div>
          </Beat>
          <Beat inline at={B.s1_duoi} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>Tầng dưới: dãy 15 cửa cống khổng lồ!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_xe} fx="pop" origin={[680, 120]}>
      <At x={520} y={40} rotate={2}>
        <Tag size={24} color={C.silverLight}>
          Tầng trên: XE CHẠY
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_cua} fx="pop" origin={[680, 220]}>
      <At x={500} y={130} rotate={1}>
        <Tag size={24} color={C.goldSoft}>
          Tầng dưới: HÀNG CỬA LỚN
        </Tag>
      </At>
    </Beat>

    <PanelSvg>
      <ThaoLongElevation x={-10} y={490} s={1.14} />
    </PanelSvg>

    <Beat at={B.s1_stamp} fx="slam" origin={[230, 960]}>
      <At x={46} y={880}>
        <Stamp id="e07s1-st" text="NGHỀ THỨ 2?" color="red" size={38} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s1_q - 0.2} fx="rise">
      <MascotAnchor id="e07s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_q} fx="pop" origin={[700, 1080]}>
      <At x={466} y={1026}>
        <SpeechBubble id="e07s1-bub" w={250} tail="right" size={26}>
          Nghề thứ hai làm chi?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

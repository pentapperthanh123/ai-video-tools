import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { DharmaWheel, HuongNguyenGhost, PhuocDuyenTower, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S1 (ep10-s01-hook): Tháp Phước Duyên 7 tầng đứng sừng sững, nhưng từng có một ngôi đình mang bánh xe Pháp luân — đi mô mất rồi? */
export const Ep10S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 10 · MỞ ĐẦU"
    badge="THÁP PHƯỚC DUYÊN · BÃO 1904"
    titleSize={82}
    title={
      <>
        CẠNH THÁP 7 TẦNG
        <br />
        <Hl>TỪNG CÓ NGÔI ĐÌNH?</Hl>
      </>
    }
  >
    <Backdrop gid="e10s1" variant="day" horizon={860} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 240, s: 0.75 }, { x: 740, y: 240, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s1_chua} fx="left">
      <At x={24} y={24} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          CHÙA THIÊN MỤ · ĐỒI HÀ KHÊ
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_tiers} fx="right">
      <At x={496} y={24} rotate={1}>
        <DossierCard w={404} title="7 TẦNG PHƯỚC DUYÊN" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.indigo }}>ĐỨNG SỪNG SỮNG</div>
          <Beat inline at={B.s1_wheel} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta }}>Trước kia trước tháp có ngôi đình đội bánh xe!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e10s1" y={820} h={90} />
      <PhuocDuyenTower x={240} y={840} s={0.9} tierNumbers gid="e10s1-pd" />
    </PanelSvg>

    <Beat at={B.s1_dinh} fx="fade">
      <PanelSvg>
        <HuongNguyenGhost x={710} y={820} s={1.08} />
        <DharmaWheel x={710} y={490} s={0.9} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s1_wheel} fx="pop" origin={[710, 460]}>
      <At x={580} y={390}>
        <Tag size={22} color={C.goldSoft}>
          BÁNH XE TRÊN NÓC?
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_where} fx="slam" origin={[680, 680]}>
      <At x={480} y={620}>
        <Stamp id="e10s1-wh" text="ĐI MÔ RỒI?" color="red" size={38} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s1_look} fx="rise">
      <MascotAnchor id="e10s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_where} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e10s1-bub" w={256} tail="right" size={24}>
          Ngôi đình trước tháp đi mô mất?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

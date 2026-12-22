import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { BachHoRailSegment, DaVienRoadBridge, FlyingNameBoard } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S1 (ep06-s01-hook): Cầu đường sắt 1908 nay gọi Bạch Hổ, tên gốc là Dã Viên — vì răng tráo nhau? */
export const Ep06S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 06 · MỞ ĐẦU"
    badge="1908 → NAY"
    titleSize={84}
    title={
      <>
        CẦU BẠCH HỔ
        <br />
        <Hl>TÊN GỐC DÃ VIÊN?</Hl>
      </>
    }
  >
    <Backdrop gid="e06s1" variant="day" horizon={720} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 240, s: 0.75 }, { x: 750, y: 250, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s1_rail} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="CẦU ĐƯỜNG SẮT" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.ink }}>Bắc qua sông Hương & Cồn Dã Viên</div>
          <Beat inline at={B.s1_1908} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta, marginTop: 4 }}>XÂY NĂM 1908</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_goc} fx="right">
      <At x={498} y={24} rotate={1.5}>
        <DossierCard w={380} title="TÊN GỐC LỊCH SỬ" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.indigoSoft }}>Tên ban đầu từng gọi:</div>
          <Beat inline at={B.s1_dv} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 36, fontWeight: 800, color: C.terracotta }}>CẦU DÃ VIÊN</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <DaVienRoadBridge x={-12} y={490} w={1008} />
      <BachHoRailSegment x={-12} y={610} w={1008} n={5} train bikes />
    </PanelSvg>
    <Beat at={B.s1_bh} fx="drop">
      <PanelSvg>
        <FlyingNameBoard x={310} y={410} text="BẠCH HỔ" color={C.indigo} size={26} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s1_dv} fx="pop" origin={[680, 410]}>
      <PanelSvg>
        <FlyingNameBoard x={690} y={410} text="DÃ VIÊN" color={C.terracotta} size={26} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s1_q} fx="fade">
      <PanelSvg>
        <DashedArrow from={[430, 410]} to={[566, 410]} bend={-26} color={C.terracotta} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s1_q} fx="left">
      <At x={36} y={796} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Đường bộ · đường sắt · sông Kẻ Vạn đổi tên nhau!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_stamp} fx="slam" origin={[230, 960]}>
      <At x={64} y={880}>
        <Stamp id="e06s1-st" text="TRÁO TÊN?" color="red" size={44} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s1_q - 0.2} fx="rise">
      <MascotAnchor id="e06s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_q} fx="pop" origin={[700, 1080]}>
      <At x={476} y={1028}>
        <SpeechBubble id="e06s1-bub" w={240} tail="right" size={26}>
          Răng lại tráo nhau?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

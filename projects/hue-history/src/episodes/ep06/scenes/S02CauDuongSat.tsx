import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { BachHoRailSegment, DimH } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S2 (ep06-s02-cau-duong-sat): Cầu đường sắt gồm 2 đoạn (bờ bắc 302,1 m + bờ nam 102,7 m); hồi đầu tên Dã Viên, sau quen gọi Bạch Hổ. */
export const Ep06S02CauDuongSat: React.FC = () => (
  <SceneLayout
    kicker="TẬP 06 · HỒI 1"
    badge="302,1 m + 102,7 m"
    titleSize={82}
    title={
      <>
        CẦU SẮT <Hl>2 ĐOẠN</Hl>
        <br />
        CỒN DÃ VIÊN
      </>
    }
  >
    <Backdrop gid="e06s2" variant="day" horizon={760} boat={{ x: 180, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 460, s: 0.74 }, { x: 740, y: 450, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s2_dau} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={410} title="HỒI ĐẦU (XƯA)" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: C.indigoSoft }}>Tên gốc ban đầu:</div>
          <Beat inline at={B.s2_dv} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>CẦU DÃ VIÊN</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_sau} fx="right">
      <At x={476} y={24} rotate={1.5}>
        <DossierCard w={406} title="VỀ SAU (DÂN QUEN GỌI)" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: C.indigoSoft }}>Tên quen miệng trên đường sắt:</div>
          <Beat inline at={B.s2_bh} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.terracotta }}>CẦU BẠCH HỔ</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_two} fx="pop" origin={[492, 220]}>
      <At x={330} y={208} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Gồm 2 ĐOẠN qua Cồn Dã Viên
        </Tag>
      </At>
    </Beat>

    <PanelSvg>
      <DashedArrow from={[434, 110]} to={[474, 110]} bend={-12} color={C.terracotta} />
      {/* South segment (102.7 m, left) */}
      <BachHoRailSegment x={-12} y={596} w={330} n={2} bikes />
      {/* Cồn Dã Viên islet */}
      <ellipse cx={390} cy={740} rx={96} ry={34} fill="#A8B88C" stroke={C.ink} strokeWidth="4" />
      <rect x={318} y={698} width={144} height="12" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
      {/* North segment (302.1 m, right) */}
      <BachHoRailSegment x={460} y={596} w={540} n={4} train bikes />
    </PanelSvg>
    <Beat at={B.s2_south} fx="wipe" box={[20, 770, 320, 90]} wipeSec={0.6}>
      <PanelSvg>
        <DimH x1={20} x2={310} y={810} label="Bờ Nam · 102,7 m" size={20} color={C.indigo} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s2_north} fx="wipe" box={[450, 770, 520, 90]} wipeSec={0.6}>
      <PanelSvg>
        <DimH x1={470} x2={964} y={810} label="Bờ Bắc · 302,1 m" size={20} color={C.terracotta} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s2_302} fx="left">
      <At x={520} y={516} rotate={1}>
        <Tag size={21} color={C.goldSoft}>
          Đoạn bờ bắc: 302,1 m
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s2_102} fx="left">
      <At x={28} y={516} rotate={-1}>
        <Tag size={21} color={C.silverLight}>
          Đoạn bờ nam: 102,7 m
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_two} fx="rise">
      <MascotAnchor id="e06s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s2_bh} fx="pop" origin={[700, 1080]}>
      <At x={436} y={1026}>
        <SpeechBubble id="e06s2-bub" w={280} tail="right" size={24}>
          Tên hồi đầu khác tên về sau!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

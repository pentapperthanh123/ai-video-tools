import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { NineCharSeal, PineTree, SteleTurtle, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S5 (ep11-s05-an-chin-chu): Trên bia khắc 1.250 chữ Hán, đầu bia đóng ấn 9 chữ lên hai chữ 天姥 (Thiên Mụ). */
export const Ep11S05AnChinChu: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11 · HỒI 4"
    badge="1.250 CHỮ HÁN · ẤN 9 CHỮ"
    titleSize={66}
    title={
      <>
        <Hl>1.250 CHỮ HÁN</Hl> &amp; DẤU
        <br />
        ẤN 9 CHỮ ĐỈNH BIA!
      </>
    }
  >
    <Backdrop gid="e11s5" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 270, s: 0.8 }, { x: 410, y: 255, s: 0.76 }, { x: 740, y: 270, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s5_1250} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={430} title="NỘI DUNG MẶT BIA" attach={["clip"]} padding="12px 16px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 42, fontWeight: 800, color: C.indigo }}>1.250 CHỮ HÁN</div>
          <Beat inline at={B.s5_carve} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Chạm khắc sắc nét kể lịch sử dựng chùa</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_seal} fx="right">
      <At x={490} y={24} rotate={1}>
        <DossierCard w={394} title="ĐỈNH BIA" tabColor={C.terracottaSoft} attach={["pin"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="86" height="86" viewBox="-45 -45 90 90">
              <NineCharSeal x={0} y={0} side={76} />
            </svg>
            <div>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>ẤN 9 CHỮ (3×3)</div>
              <Beat inline at={B.s5_tm} fx="pop">
                <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.indigo }}>Đè lên chữ 天姥 (Thiên Mụ)!</div>
              </Beat>
            </div>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e11s5" y={730} h={100} />
      <PineTree x={78} y={736} s={1.08} />
      <PineTree x={900} y={736} s={1.06} dark />
      <SteleTurtle x={310} y={744} s={1.18} seal sealOpacity={0.95} gid="e11s5-st" />
    </PanelSvg>

    <Beat at={B.s5_over} fx="pop" origin={[640, 360]}>
      <At x={460} y={306} rotate={1}>
        <Tag size={20} color={C.goldSoft}>
          Ấn đóng đè chữ 天姥 = THIÊN MỤ
        </Tag>
      </At>
      <At x={520} y={410} rotate={-1}>
        <DossierCard w={436} title="BÍ MẬT CHỮ 天姥 (THIÊN MỤ)" tabColor={C.goldSoft} attach={["tape"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1.3 }}>
            1.250 chữ Hán khắc rõ nét, dấu ấn vuông 9 chữ đóng ngay phần đầu bia đá 1715.
          </div>
        </DossierCard>
      </At>
      <At x={24} y={890} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Chứng tích chữ Thiên Mụ vẫn hiện rõ trên đầu bia cổ
        </Tag>
      </At>
      <At x={24} y={966} rotate={0.5}>
        <Tag size={21} color={C.goldSoft}>
          Khắc năm 1715 · 1.250 chữ Hán sắc nét
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_look} fx="rise">
      <MascotAnchor id="e11s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s5_tm} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e11s5-bub" w={266} tail="right" size={24}>
          Dấu ấn 9 chữ đóng ngay đỉnh bia!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

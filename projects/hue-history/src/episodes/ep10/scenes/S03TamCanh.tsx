import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { OctagonPlan, PhuocDuyenTower, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S3 (ep10-s03-tam-canh): Hình bát giác (8 cạnh), 7 tầng, cao 21 m; bên trong có cầu thang xoắn ốc. */
export const Ep10S03TamCanh: React.FC = () => (
  <SceneLayout
    kicker="TẬP 10 · HỒI 2"
    badge="KIẾN TRÚC 7 TẦNG · 21 m"
    titleSize={66}
    title={
      <>
        <Hl>BÁT GIÁC 7 TẦNG</Hl>
        <br />
        CẦU THANG XOẮN ỐC!
      </>
    }
  >
    <Backdrop gid="e10s3" variant="day" horizon={860} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 260, s: 0.74 }, { x: 740, y: 260, s: 0.74 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s3_oct} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={420} title="MẶT BẰNG BÁT GIÁC" attach={["clip"]} padding="10px 16px">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="130" height="130" viewBox="-70 -70 140 140">
              <OctagonPlan x={0} y={0} s={0.95} />
            </svg>
            <Beat inline at={B.s3_8} fx="pop">
              <div>
                <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>8 CẠNH</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta }}>7 tầng thu nhỏ dần lên đỉnh</div>
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_h} fx="right">
      <At x={480} y={24} rotate={1}>
        <DossierCard w={404} title="MẶT CẮT BÊN TRONG" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.terracotta }}>CAO 21 m</div>
          <Beat inline at={B.s3_inside} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Lõi rỗng đặt cầu thang xoắn ốc đi lên các tầng!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e10s3" y={820} h={90} />
      <PhuocDuyenTower x={360} y={840} s={0.92} cutaway tierNumbers gid="e10s3-pd" />
    </PanelSvg>

    <Beat at={B.s3_tiers} fx="left">
      <At x={40} y={340} rotate={-2}>
        <Tag size={22} color={C.paperCard}>
          1 → 7 tầng · cao 21 m
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_stair} fx="pop" origin={[640, 560]}>
      <At x={490} y={540} rotate={1}>
        <Tag size={21} color={C.goldSoft}>
          CẦU THANG XOẮN ỐC BÊN TRONG
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_stair} fx="rise">
      <MascotAnchor id="e10s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s3_stair} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e10s3-bub" w={274} tail="right" size={24}>
          Bên trong có cầu thang xoắn ốc!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { Long, NguyenHoangBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S4 (ep08-s04-64-long): Dọc thân cầu có hàng lọng vàng, tổng cộng 64 cây — đi ngang nhớ đếm lại thử! */
export const Ep08S04SauMuoiTuLong: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08 · HỒI 3"
    badge="CHI TIẾT ĐẶC TRƯNG"
    titleSize={62}
    title={
      <>
        HÀNG <Hl>64 LỌNG VÀNG</Hl>
        <br />
        TRÊN CẦU NGUYỄN HOÀNG
      </>
    }
  >
    <Backdrop gid="e08s4" variant="day" horizon={740} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 310, s: 0.74 }, { x: 740, y: 310, s: 0.76 }]} reflections={[{ x: 492, w: 840, color: C.goldSoft }]} />

    <Beat at={B.s4_look} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="CẬN CẢNH LỌNG VÀNG" attach={["clip"]} padding="10px 16px" shadow={C.gold}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="86" height="106" viewBox="-40 -90 80 100">
              <Long x={0} y={0} s={1.6} />
            </svg>
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 800, color: C.ink }}>
              Đèn chiếu sáng cách điệu hình lọng vàng cung đình Huế
            </div>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_64} fx="slam" origin={[700, 140]}>
      <At x={526} y={40}>
        <Stamp id="e08s4-64" text="64 LỌNG!" color="gold" size={50} rotate={-6} />
      </At>
    </Beat>

    <PanelSvg>
      <NguyenHoangBridge x={-12} y={400} s={1.12} crane />
    </PanelSvg>

    <Beat at={B.s4_long} fx="left">
      <At x={36} y={356} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Hàng lọng vàng chạy dọc hai bên thành cầu
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_count} fx="pop" origin={[260, 880]}>
      <At x={48} y={840} rotate={-1}>
        <DossierCard w={370} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>ĐẾM THỬ NHA!</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: C.ink }}>Đi ngang qua cầu nhớ đếm đủ 64 cây!</div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_look} fx="rise">
      <MascotAnchor id="e08s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s4_count} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e08s4-bub" w={266} tail="right" size={24}>
          Chẵn 64 cây lọng vàng nghen!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);


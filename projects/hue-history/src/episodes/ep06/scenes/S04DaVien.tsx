import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { DaVienRoadBridge, FlyingNameBoard } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S4 (ep06-s04-da-vien): Cầu đường bộ mới khánh thành 31/8/2012; tháng 12/2012 tên Dã Viên được >77% phiếu chọn. */
export const Ep06S04DaVien: React.FC = () => (
  <SceneLayout
    kicker="TẬP 06 · HỒI 3"
    badge="31/8/2012 → 12/2012"
    titleSize={82}
    title={
      <>
        CẦU ĐƯỜNG BỘ MỚI:
        <br />
        <Hl>&gt;77% CHỌN DÃ VIÊN</Hl>
      </>
    }
  >
    <Backdrop gid="e06s4" variant="day" horizon={740} boat={{ x: 190, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 400, s: 0.74 }, { x: 750, y: 390, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s4_kt} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={404} title="KHÁNH THÀNH" attach={["clip"]} padding="12px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Cầu đường bộ qua Cồn Dã Viên</div>
          <Beat inline at={B.s4_date} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo, marginTop: 4 }}>31 / 08 / 2012</div>
          </Beat>
          <Beat inline at={B.s4_bo} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.terracotta, marginTop: 4 }}>Kiến trúc 6 vọng lâu đặc trưng</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_t12} fx="right">
      <At x={468} y={24} rotate={1.5}>
        <DossierCard w={414} title="CHỌN TÊN · 12/2012" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px" shadow={C.stampGreen}>
          <Beat inline at={B.s4_chon} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.ink }}>Phiếu bầu chốt tên chính thức: DÃ VIÊN</div>
          </Beat>
          <Beat inline at={B.s4_77} fx="pop">
            <div style={{ marginTop: 10 }}>
              <div style={{ width: "100%", height: 28, borderRadius: 10, border: `3px solid ${C.ink}`, background: C.paper, overflow: "hidden" }}>
                <div style={{ width: "78%", height: "100%", background: C.stampGreen }} />
              </div>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.stampGreen, marginTop: 4 }}>HƠN 77% PHIẾU!</div>
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <DaVienRoadBridge x={-12} y={560} w={1008} />
    </PanelSvg>
    <Beat at={B.s4_dv} fx="right">
      <PanelSvg>
        <FlyingNameBoard x={492} y={460} text="CẦU DÃ VIÊN" color={C.stampGreen} size={30} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s4_77} fx="slam" origin={[260, 880]}>
      <At x={56} y={790}>
        <Stamp id="e06s4-ok" text="CHỐT TÊN DÃ VIÊN" color="green" size={32} rotate={-6} />
      </At>
    </Beat>

    <Beat at={B.s4_bo} fx="left">
      <At x={36} y={960} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          6 vọng lâu trên cầu đường bộ mới
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_phieu - 0.2} fx="rise">
      <MascotAnchor id="e06s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s4_phieu} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e06s4-bub" w={274} tail="right" size={24}>
          Hơn 77% phiếu chọn Dã Viên!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { DimH, NguyenHoangBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S2 (ep08-s02-nguyen-hoang): Cây thứ nhất: cầu Nguyễn Hoàng, thông xe 26/3/2025, dài khoảng 380 m. */
export const Ep08S02NguyenHoang: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08 · HỒI 1"
    badge="26/3/2025 · ~380 m"
    titleSize={64}
    title={
      <>
        CẦU <Hl>NGUYỄN HOÀNG</Hl>
        <br />
        “HẠC CHẦU THIÊN MỤ”
      </>
    }
  >
    <Backdrop gid="e08s2" variant="day" horizon={740} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 310, s: 0.75 }, { x: 740, y: 310, s: 0.76 }]} reflections={[{ x: 492, w: 840, color: C.goldSoft }]} />

    <Beat at={B.s2_name} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="CÂY THỨ NHẤT · SÔNG HƯƠNG" attach={["clip"]} padding="12px 18px" shadow={C.gold}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
            <div>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.indigo }}>CẦU NGUYỄN HOÀNG</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.terracotta }}>Trụ chữ V tạo hình “Hạc chầu Thiên Mụ”</div>
            </div>
            <Beat inline at={B.s2_open} fx="pop">
              <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.paperCard, background: C.stampGreen, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "8px 14px" }}>
                THÔNG XE: 26/3/2025
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <NguyenHoangBridge x={-12} y={400} s={1.12} crane />
    </PanelSvg>

    <Beat at={B.s2_len} fx="wipe" box={[20, 770, 944, 80]} wipeSec={0.8}>
      <PanelSvg>
        <DimH x1={26} x2={956} y={810} label="Chiều dài: khoảng 380 m" size={24} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s2_380} fx="left">
      <At x={36} y={870} rotate={-1}>
        <Tag size={24} color={C.goldSoft}>
          Nhịp chính vòm thép vàng · dài ~380 m
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_first} fx="rise">
      <MascotAnchor id="e08s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s2_380} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e08s2-bub" w={274} tail="right" size={24}>
          Thông xe đúng dịp 26/3/2025!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);


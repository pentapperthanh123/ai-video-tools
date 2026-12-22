import React from "react";
import {
  At,
  Backdrop,
  C,
  DossierCard,
  Hl,
  Mascot,
  NotEqual,
  PanelSvg,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
} from "../../../shared";
import { NguyenHoangBridge, PhuXuanBridge, RiverStrip8, RoadSign, Taxi } from "../art";
import { Line } from "../ui";

/** VO 00:00–00:15 — "Qua cầu Mới nha" ≠ cầu vòm vàng 2025; Cầu Mới hơn 50 tuổi; sông Hương cuối 2026 có mấy cầu? */
export const Ep03S00Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · MỞ ĐẦU"
    badge="CẦU MỚI = HƠN 50 TUỔI?"
    titleSize={86}
    title={
      <>
        “QUA CẦU MỚI”
        <br />
        <Hl>≠ CẦU 2025!</Hl>
      </>
    }
  >
    <Backdrop gid="e3s0" horizon={1000} boat={{ x: 560, y: 1150, s: 0.8 }} clouds={[{ x: 420, y: 24, s: 0.7 }, { x: 760, y: 250, s: 0.6 }]} />

    {/* L3a: taxi passes the "Cầu Mới" sign */}
    <PanelSvg>
      <RoadSign x={30} y={30} s={0.95} text="CẦU MỚI" />
      <Taxi x={330} y={196} s={1.15} />
      <line x1="300" y1="290" x2="640" y2="290" stroke={C.ink} strokeWidth="5" />
      <line x1="300" y1="298" x2="640" y2="298" stroke={C.silverDark} strokeWidth="4" strokeDasharray="24 16" />
    </PanelSvg>
    <At x={268} y={112} rotate={-2}>
      <Tag size={22}>Bác tài: “Qua cầu Mới nha!”</Tag>
    </At>
    <At x={636} y={24} rotate={2}>
      <DossierCard w={244} title="CÂU HỎI" attach={["pin"]} padding="10px 14px" shadow={C.terracotta}>
        <Line size={22}>Sông Hương cuối 2026 có mấy cây cầu?</Line>
      </DossierCard>
    </At>

    {/* L3b: wrong guess (2025 golden arch) vs the real "Cầu Mới" */}
    <At x={24} y={344}>
      <Polaroid w={410} h={220} caption="Cầu vòm vàng · 2025" kind="illustrated_reconstruction" rotate={-3}>
        <svg width="378" height="220" viewBox="0 0 378 220">
          <rect width="378" height="220" fill="#DCE8EA" />
          <rect y="168" width="378" height="52" fill={C.river} />
          <NguyenHoangBridge x={-6} y={-6} s={0.43} crane={false} />
        </svg>
      </Polaroid>
    </At>
    <At x={70} y={380}>
      <Stamp id="e3s0-sai" text="SAI!" size={78} rotate={-12} />
    </At>
    <At x={466} y={356}>
      <Polaroid w={410} h={220} caption="Cầu Phú Xuân · khởi công 1970" kind="illustrated_reconstruction" rotate={2}>
        <svg width="378" height="220" viewBox="0 0 378 220">
          <rect width="378" height="220" fill="#E3D3B4" />
          <rect y="150" width="378" height="70" fill={C.river} />
          <PhuXuanBridge x={-10} y={40} s={0.5} w={800} spans={6} />
        </svg>
      </Polaroid>
    </At>
    <At x={616} y={378} rotate={6}>
      <Tag size={26} color={C.goldSoft}>54–55 TUỔI</Tag>
    </At>
    <At x={540} y={440}>
      <Stamp id="e3s0-moi" text="CẦU MỚI" size={50} rotate={-6} color="green" />
    </At>
    <At x={384} y={420}>
      <NotEqual size={120} />
    </At>

    {/* L4: 8 unlit dots on the river map */}
    <At x={24} y={700} rotate={-1}>
      <DossierCard w={540} title="BẢN ĐỒ 8 CẦU SÔNG HƯƠNG (2026)" attach={["tape"]} padding="8px 10px">
        <svg width="510" height="112" viewBox="0 0 510 112">
          <RiverStrip8 x={-4} y={4} s={0.6} />
        </svg>
        <Line size={20} color={C.indigoSoft}>8 chấm… chưa sáng cái mô!</Line>
      </DossierCard>
    </At>

    {/* L5 */}
    <At x={666} y={764}>
      <Mascot pose="surprised" height={290} />
    </At>
    <At x={578} y={652}>
      <SpeechBubble w={290} tail="bottom-right" size={30}>
        Ủa, Mới mà già rứa?
      </SpeechBubble>
    </At>
  </SceneLayout>
);

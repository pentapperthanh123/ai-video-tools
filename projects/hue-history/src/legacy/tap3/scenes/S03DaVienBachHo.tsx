import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  Hl,
  Mascot,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
} from "../../../shared";
import { BachHoRailSegment, DaVienRoadBridge, FlyingNameBoard, KeVanWoodBridge, LoiTeStele, MapChip } from "../art";
import { Line, NB } from "../ui";

/** VO 01:40–02:28 — ③ Dã Viên (đường bộ, 2012) & ④ Bạch Hổ (đường sắt, 1908): cú hoán đổi tên Bạch Hổ → Lợi Tế → Kim Long. */
export const Ep03S03DaVienBachHo: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · HỒI 3"
    badge="CỒN DÃ VIÊN"
    titleSize={80}
    title={
      <>
        <NB n={3} />
        <NB n={4} /> CÚ TRÁO TÊN
        <br />
        <Hl>BẠCH HỔ ↔ DÃ VIÊN</Hl>
      </>
    }
  >
    <Backdrop gid="e3s3" horizon={600} boat={false} clouds={[{ x: 500, y: 330, s: 0.55 }]} />

    {/* L4a: twist — sông Kẻ Vạn */}
    <At x={18} y={20} rotate={-1.5}>
      <DossierCard w={470} title="SÔNG KẺ VẠN · THỜI GIA LONG" attach={["tape"]} padding="6px 14px 10px">
        <svg width="440" height="190" viewBox="0 0 440 190">
          <rect x="0" y="0" width="440" height="190" rx="8" fill="#EFE5CF" />
          <KeVanWoodBridge x={4} y={46} s={1.05} label="KIM LONG" />
          <LoiTeStele x={318} y={14} s={0.95} />
        </svg>
        <Line size={20}>Cầu gỗ “Bạch Hổ” → đổi tên Lợi Tế</Line>
        <Line size={20} color={C.terracotta}>1990 sập vì quá tải → xây mới: Kim Long</Line>
      </DossierCard>
    </At>

    {/* L4b: vote card */}
    <At x={512} y={22} rotate={1.5}>
      <DossierCard w={370} title="12/2012 · HĐND TỈNH" attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
        <Line size={19} color={C.indigoSoft} weight={700}>
          Lúc đầu đặt: cầu đường bộ Bạch Hổ
        </Line>
        <Line size={26}>Hơn 77% phiếu chốt tên</Line>
        <Line size={34} color={C.stampGreen} weight={900}>
          CẦU DÃ VIÊN
        </Line>
      </DossierCard>
    </At>
    <At x={470} y={248} rotate={-1}>
      <Tag size={17} color={C.goldSoft}>Bản đồ 1968: cầu sắt vốn tên “Dã Viên”</Tag>
    </At>

    {/* L3: hero — road bridge (back) + railway (front) across Cồn Dã Viên */}
    <PanelSvg>
      <DaVienRoadBridge x={-4} y={420} w={992} />
      {/* islet */}
      <ellipse cx="300" cy="712" rx="96" ry="28" fill="#B6C49A" stroke={C.ink} strokeWidth="4" />
      {[250, 290, 334].map((x) => (
        <circle key={x} cx={x} cy={696} r="14" fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
      ))}
      <BachHoRailSegment x={22} y={560} w={208} n={1} />
      <BachHoRailSegment x={370} y={560} w={596} n={3} train bikes />
      <MapChip x={126} y={770} text="đoạn bờ nam 102,7 m" size={18} anchor="middle" />
      <MapChip x={620} y={770} text="đoạn bờ bắc 302,1 m" size={18} anchor="middle" />
      <MapChip x={300} y={808} text="Cồn Dã Viên · tên vua Tự Đức đặt (1868)" size={17} anchor="middle" fill={C.goldSoft} />
      {/* flying name board: Kẻ Vạn → railway bridge */}
      <DashedArrow from={[470, 250]} to={[468, 360]} bend={-30} color={C.indigo} />
      <DashedArrow from={[560, 410]} to={[640, 590]} bend={-20} color={C.indigo} />
    </PanelSvg>
    <At x={0} y={0}>
      <svg width="984" height="1000" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <FlyingNameBoard x={520} y={390} text="BẠCH HỔ" size={30} rotate={-8} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={400 - i * 8} y1={370 + i * 18} x2={364 - i * 8} y2={356 + i * 18} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        ))}
      </svg>
    </At>

    {/* L4c: fact cards */}
    <At x={18} y={850} rotate={-1}>
      <DossierCard w={440} attach={["pin"]} padding="8px 14px" shadow={C.indigo}>
        <Line size={23} weight={900}>
          <NB n={3} size={1.3} /> CẦU DÃ VIÊN · đường bộ
        </Line>
        <Line size={18}>31/8/2012 · 542,5 m × 24,5 m · 6 vọng lâu</Line>
      </DossierCard>
    </At>
    <At x={470} y={852} rotate={1}>
      <DossierCard w={268} attach={["tape"]} padding="8px 12px" shadow={C.terracotta}>
        <Line size={21} weight={900}>
          <NB n={4} size={1.3} /> CẦU SẮT BẠCH HỔ
        </Line>
        <Line size={18}>đường sắt · xây năm 1908</Line>
      </DossierCard>
    </At>
    <At x={612} y={480}>
      <Stamp id="e3s3-st" text="TRÁO TÊN!" size={34} rotate={-8} color="indigo" />
    </At>

    {/* L5 */}
    <At x={738} y={810}>
      <Mascot pose="shrug_question" height={230} />
    </At>
    <At x={690} y={630}>
      <SpeechBubble w={190} tail="bottom-right" size={24}>
        Xoắn não chưa hè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);

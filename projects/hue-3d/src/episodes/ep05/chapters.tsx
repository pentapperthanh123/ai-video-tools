import React from "react";
import { INK } from "../../tokens";
import {
  body,
  box,
  Dim,
  display,
  drift,
  GOLD,
  Ink,
  PAPER,
  Pill,
  Pin,
  pop,
  Put,
  RED,
  Stamp,
  TEAL,
  useT,
  W,
  win,
} from "../../sheet/kit";
import { PX } from "../../three/sets/phuXuan";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{
  at: number;
  until: number;
  y: number;
  size: number;
  color?: string;
  r?: number;
  children: React.ReactNode;
}> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}>
      <Ink size={size} color={color}>{children}</Ink>
    </Put>
  );
};

/** Proportional deck-width bar comparison: Phú Xuân 17 m vs Trường Tiền 5,6 m. */
const WidthCompareCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={458} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 26px"), width: 840 }}>
      <div style={{ ...body(32, INK), textAlign: "center", marginBottom: 8 }}>SO ĐỘ RỘNG MẶT CẦU (GẤP &gt; 3 LẦN)</div>
      <svg width={780} height={158} viewBox="0 0 780 158" style={{ display: "block", margin: "0 auto" }}>
        <text x={14} y={32} style={{ ...display(24, INK) }}>PHÚ XUÂN (1970)</text>
        <rect x={14} y={44} width={600} height={34} rx={8} fill={GOLD} stroke={INK} strokeWidth={4} />
        <text x={314} y={69} textAnchor="middle" style={{ ...display(24, INK) }}>RỘNG 17,0 m</text>
        <text x={14} y={108} style={{ ...display(24, INK) }}>TRƯỜNG TIỀN (LÒNG XE)</text>
        <rect x={14} y={120} width={198} height={32} rx={8} fill="#89c9ff" stroke={INK} strokeWidth={4} />
        <text x={228} y={144} style={{ ...display(24, RED) }}>5,6 m</text>
      </svg>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_1970 - 0.15;
  const cut2 = B.c2_sosanh - 0.15;
  const cut3 = B.c3_no - 0.15;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={335} size={108} color={PAPER} r={-2}>XÂY NĂM 1970</Big>
          <Stamp x={W / 2} y={485} at={B.c1_moi} until={cut1} size={112} color={RED} r={-5}>MỚI!</Stamp>
          <Pin shot={shotOf("c1a")} at={B.c1_phuxuan} until={cut1} world={[-16, PX.DECK + 0.8, 0]} size={34} bg={GOLD} lift={95}>CẦU PHÚ XUÂN</Pin>
          <Pill x={W / 2} y={330} at={cut1} until={CH.c1.end} size={40} bg={GOLD} fg={INK}>1970 → NAY · HƠN 50 TUỔI</Pill>
          <Stamp x={W / 2} y={475} at={B.c1_1970} until={CH.c1.end} size={86} color={RED} r={-3}>VẪN GỌI CẦU MỚI?</Stamp>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c2.start + 0.1} until={cut2} size={40} bg={INK} fg={GOLD}>HỒ SƠ CẦU PHÚ XUÂN (1970)</Pill>
          <Big at={B.c2_dai} until={cut2} y={445} size={118} color={GOLD} r={-2}>374,65 m</Big>
          <Pill x={W / 2} y={562} at={B.c2_rong} until={cut2} size={42} bg={PAPER} fg={INK}>Mặt cầu bê tông rộng 17 m</Pill>
          <Dim shot={shotOf("c2a")} at={B.c2_rong} until={cut2} a={[-8, PX.DECK + 0.7, -PX.W / 2]} b={[-8, PX.DECK + 0.7, PX.W / 2]} color="#dff0ff" width={7} />
          <Pin shot={shotOf("c2a")} at={B.c2_rong} until={cut2} world={[-8, PX.DECK + 0.7, 0]} size={34} bg={GOLD} lift={88}>RỘNG 17 m</Pin>
          <WidthCompareCard at={cut2} until={CH.c2.end} />
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Pill x={W / 2} y={315} at={CH.c3.start + 0.1} until={cut3} size={40} bg={TEAL} fg={PAPER}>SAU BIẾN CỐ NĂM 1968</Pill>
          <Big at={B.c3_phao} until={cut3} y={445} size={108} color={GOLD} r={2}>CẦU PHAO TẠM</Big>
          <Pin shot={shotOf("c3a")} at={B.c3_phao} until={cut3} world={[-10, 2.2, 22]} size={34} bg={GOLD} lift={105}>CẦU PHAO 1968</Pin>
          <Pill x={W / 2} y={335} at={cut3} until={CH.c3.end} size={38} bg={GOLD} fg={INK}>1970 · Cầu bê tông thay cầu phao</Pill>
          <Pin shot={shotOf("c3b")} at={B.c3_no} until={CH.c3.end} world={[-8, PX.DECK + 0.8, 0]} size={34} bg={PAPER} lift={95}>PHÚ XUÂN (1970)</Pin>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={308} at={CH.c4.start + 0.1} until={CH.c4.end} size={40} bg={RED} fg={PAPER}>HAI LÝ DO VẪN GỌI “MỚI”</Pill>
          <Put x={W / 2} y={468} o={win(t, CH.c4.start + 0.1, CH.c4.end, 0.1, 0.14)} s={0.74 + 0.26 * pop(t, CH.c4.start + 0.1)} style={{ ...box(PAPER, INK, "16px 26px"), width: 840, textAlign: "center" }}>
            <div style={{ ...body(34, INK) }}>• Mới so với cầu phao tạm (1968)</div>
            <div style={{ ...body(34, t >= B.c4_tt ? TEAL : INK), marginTop: 6 }}>• Mới hơn anh cả Trường Tiền</div>
          </Put>
          <Pin shot={shotOf("c4a")} at={B.c4_so} until={B.c4_tt - 0.15} world={[-12, 2.2, 22]} size={32} bg={TEAL} fg={PAPER} lift={90}>CẦU PHAO CŨ</Pin>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <Stamp x={W / 2} y={460} at={B.c5_chua} until={B.c5_quen - 0.15} size={62} color={RED} r={-3}>CHƯA RÕ AI ĐẶT TÊN</Stamp>
          <Pill x={W / 2} y={325} at={B.c5_quen - 0.1} until={CH.c5.end + 0.5} size={38} bg={PAPER} fg={INK}>Gọi lâu ngày thành thói quen</Pill>
        </>
      )}
    </>
  );
};

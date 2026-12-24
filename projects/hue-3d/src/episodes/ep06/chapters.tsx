import React from "react";
import { INK } from "../../tokens";
import {
  body,
  box,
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
import { BH } from "../../three/sets/bachHo";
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

/** Visual swap diagram summarizing how the 3 bridge names shifted across Huế history. */
const SwapSummaryCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={445} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 24px"), width: 850 }}>
      <div style={{ ...body(32, RED), textAlign: "center", marginBottom: 8 }}>BẢNG ĐỐI CHIẾU 3 CÂY CẦU</div>
      <svg width={790} height={188} viewBox="0 0 790 188" style={{ display: "block", margin: "0 auto" }}>
        {[
          { y: 6, left: "CẦU SẮT (1908)", right: "→ BẠCH HỔ", bg: "#ffd7cc", badge: RED },
          { y: 68, left: "CẦU GỖ LỢI TẾ", right: "→ KIM LONG", bg: "#d9f4ef", badge: TEAL },
          { y: 130, left: "CẦU ĐƯỜNG BỘ (2012)", right: "→ DÃ VIÊN", bg: "#fff1c2", badge: GOLD },
        ].map((row, idx) => (
          <g key={idx}>
            <rect x={8} y={row.y} width={356} height={46} rx={10} fill={row.bg} stroke={INK} strokeWidth={4} />
            <text x={186} y={row.y + 31} textAnchor="middle" style={{ ...display(24, INK) }}>{row.left}</text>
            <rect x={426} y={row.y} width={356} height={46} rx={10} fill={row.badge} stroke={INK} strokeWidth={4} />
            <text x={604} y={row.y + 31} textAnchor="middle" style={{ ...display(26, idx === 2 ? INK : PAPER) }}>{row.right}</text>
          </g>
        ))}
      </svg>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_hoi - 0.15;
  const cut2 = B.c2_ten - 0.15;
  const cut3 = B.c3_1990 - 0.15;
  const cut4 = B.c4_vong - 0.8;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={325} size={108} color={PAPER} r={-2}>BẠCH HỔ (1908)</Big>
          <Stamp x={W / 2} y={465} at={B.c1_dv} until={cut1} size={86} color={RED} r={-4}>TÊN GỐC: DÃ VIÊN!</Stamp>
          <Pill x={W / 2} y={330} at={cut1} until={CH.c1.end} size={38} bg={GOLD} fg={INK}>3 cây cầu quanh Cồn Dã Viên</Pill>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c2.start + 0.1} until={cut2} size={38} bg={INK} fg={GOLD}>CỒN DÃ VIÊN · CHIA ĐÔI SÔNG</Pill>
          <Pin shot={shotOf("c2a")} at={B.c2_bac} until={cut2} world={[40, BH.DECK + 3.2, BH.RAIL_Z]} size={32} bg={RED} fg={PAPER} lift={92}>BẮC: 302,1 m</Pin>
          <Pin shot={shotOf("c2a")} at={B.c2_nam} until={cut2} world={[-115, BH.DECK + 3.2, BH.RAIL_Z]} size={32} bg={GOLD} lift={88}>NAM: 102,7 m</Pin>
          <Pill x={W / 2} y={315} at={cut2} until={CH.c2.end} size={36} bg={PAPER} fg={INK}>Quen miệng gọi luôn Cầu Bạch Hổ</Pill>
          <Stamp x={W / 2} y={460} at={B.c2_ten} until={CH.c2.end} size={74} color={RED} r={-3}>DÃ VIÊN → BẠCH HỔ</Stamp>
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Pill x={W / 2} y={315} at={CH.c3.start + 0.1} until={cut3} size={38} bg={TEAL} fg={PAPER}>SÔNG KẺ VẠN · CẦU GỖ LỢI TẾ</Pill>
          <Big at={B.c3_1990 - 0.1} until={CH.c3.end} y={355} size={102} color={GOLD} r={2}>SẬP NĂM 1990</Big>
          <Pill x={W / 2} y={475} at={B.c3_kl} until={CH.c3.end} size={38} bg={PAPER} fg={INK}>Xây lại kiên cố → Cầu Kim Long</Pill>
          <Pin shot={shotOf("c3b")} at={B.c3_kl} until={CH.c3.end} world={[BH.BANK_X + 34, BH.BANK + 1.5, -120]} size={32} bg={TEAL} fg={PAPER} lift={92}>CẦU KIM LONG</Pin>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c4.start + 0.1} until={cut4} size={38} bg={GOLD} fg={INK}>CẦU DÃ VIÊN · THÔNG XE 31/8/2012</Pill>
          <Pill x={W / 2} y={410} at={B.c4_2012} until={cut4} size={36} bg={INK} fg={GOLD}>Chốt tên 12/2012 (&gt;77% phiếu)</Pill>
          <Pill x={W / 2} y={315} at={cut4} until={CH.c4.end} size={36} bg={INK} fg={GOLD}>Dài 542,5 m · Rộng 24,5 m</Pill>
          <Big at={B.c4_vong - 0.5} until={CH.c4.end} y={435} size={78} color={PAPER} r={-2}>5 NHỊP · 6 VỌNG LÂU</Big>
          <Pin shot={shotOf("c4b")} at={B.c4_vong} until={CH.c4.end} world={[-92, BH.DECK + 6.5, BH.ROAD_Z + 11.05]} size={32} bg={GOLD} lift={88}>VỌNG LÂU</Pin>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <SwapSummaryCard at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} />
        </>
      )}
    </>
  );
};

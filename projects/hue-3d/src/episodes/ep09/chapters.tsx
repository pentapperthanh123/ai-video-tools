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

/** 3-milestone timeline diagram strictly verifying 1555 -> (<1558) -> 1601 -> 1862 without fabricated anecdotes. */
const TimelineCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={448} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 24px"), width: 850 }}>
      <div style={{ ...body(32, RED), textAlign: "center", marginBottom: 8 }}>3 MỐC LỊCH SỬ CHÙA THIÊN MỤ</div>
      <svg width={790} height={130} viewBox="0 0 790 130" style={{ display: "block", margin: "0 auto" }}>
        <line x1={80} y1={42} x2={710} y2={42} stroke={INK} strokeWidth={5} />
        {[
          { x: 135, yr: "1555", sub: "Ô châu cận lục", bg: GOLD },
          { x: 395, yr: "1601", sub: "Dựng lại quy mô", bg: TEAL },
          { x: 655, yr: "1862", sub: "Đổi tên Linh Mụ", bg: RED },
        ].map((n, i) => (
          <g key={i}>
            <rect x={n.x - 86} y={14} width={172} height={54} rx={12} fill={n.bg} stroke={INK} strokeWidth={4} />
            <text x={n.x} y={49} textAnchor="middle" style={{ ...display(30, i === 0 ? INK : PAPER) }}>{n.yr}</text>
            <text x={n.x} y={100} textAnchor="middle" style={{ ...display(22, INK) }}>{n.sub}</text>
          </g>
        ))}
      </svg>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_truoc - 0.15;
  const cut2 = B.c2_1558 - 1.5;
  const cut3 = B.c3_dunglai - 0.4;
  const cut4 = B.c4_hai - 0.4;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={335} size={92} color={GOLD} r={-2}>THIÊN MỤ · 1601?</Big>
          <Pill x={W / 2} y={460} at={B.c1_1601} until={cut1} size={36} bg={INK} fg={PAPER}>Trên đồi Hà Khê bên sông Hương</Pill>
          <Stamp x={W / 2} y={420} at={cut1} until={CH.c1.end} size={82} color={RED} r={-4}>CÓ TỪ TRƯỚC ĐÓ!</Stamp>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c2.start + 0.1} until={cut2} size={38} bg={INK} fg={GOLD}>Ô CHÂU CẬN LỤC · 1555</Pill>
          <Pill x={W / 2} y={415} at={B.c2_1555} until={cut2} size={36} bg={PAPER} fg={INK}>Thư tịch cổ đã chép tên chùa</Pill>
          <Pin shot={shotOf("c2a")} at={B.c2_1555} until={cut2} world={[-1.5, 4.9, -2]} size={32} bg={GOLD} lift={88}>SÁCH CỔ 1555</Pin>
          <Big at={cut2} until={CH.c2.end} y={355} size={98} color={GOLD} r={-2}>TRƯỚC 1558!</Big>
          <Pill x={W / 2} y={480} at={B.c2_1558} until={CH.c2.end} size={36} bg={PAPER} fg={INK}>Sớm hơn mốc đầu thế kỷ XVII</Pill>
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Pill x={W / 2} y={325} at={CH.c3.start + 0.1} until={cut3} size={38} bg={TEAL} fg={PAPER}>Vậy con số 1601 là gì?</Pill>
          <Stamp x={W / 2} y={405} at={cut3} until={CH.c3.end} size={84} color={TEAL} r={-3}>DỰNG LẠI 1601</Stamp>
          <Pill x={W / 2} y={550} at={B.c3_dunglai} until={CH.c3.end} size={36} bg={PAPER} fg={INK}>Thường gắn với chúa Nguyễn Hoàng</Pill>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c4.start + 0.1} until={cut4} size={38} bg={GOLD} fg={INK}>1862 · VUA TỰ ĐỨC ĐỔI TÊN</Pill>
          <Pill x={W / 2} y={415} at={B.c4_1862} until={cut4} size={36} bg={INK} fg={GOLD}>Thiên Mụ → Linh Mụ</Pill>
          <Big at={cut4} until={CH.c4.end} y={355} size={78} color={PAPER} r={2}>THIÊN MỤ / LINH MỤ</Big>
          <Pill x={W / 2} y={480} at={B.c4_hai} until={CH.c4.end} size={36} bg={INK} fg={GOLD}>Cả hai tên song hành tới nay</Pill>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <TimelineCard at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} />
        </>
      )}
    </>
  );
};

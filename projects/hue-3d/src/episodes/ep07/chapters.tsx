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
import { TL } from "../../three/sets/thaoLong";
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

/** Interactive 15-bay visual split card: 6 replaced gates (gold) + 9 overhauled gates (teal). */
const GateSplitCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const show6 = t >= B.c4_6 - 0.1;
  const show9 = t >= B.c4_9 - 0.1;
  return (
    <Put x={W / 2} y={445} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 24px"), width: 850 }}>
      <div style={{ ...body(32, RED), textAlign: "center", marginBottom: 10 }}>15 KHOANG CỐNG · ĐẠI TU ≈ 349 TỶ</div>
      <svg width={790} height={110} viewBox="0 0 790 110" style={{ display: "block", margin: "0 auto" }}>
        {Array.from({ length: 15 }, (_, i) => {
          const isNew = i < 6;
          const fill = isNew ? (show6 ? GOLD : "#e5dfd3") : (show9 ? TEAL : "#e5dfd3");
          return <rect key={i} x={8 + i * 52} y={8} width={44} height={48} rx={6} fill={fill} stroke={INK} strokeWidth={3.5} />;
        })}
        <text x={158} y={90} textAnchor="middle" style={{ ...display(24, "#9e7000") }}>6 CỬA THAY MỚI</text>
        <text x={556} y={90} textAnchor="middle" style={{ ...display(24, TEAL) }}>9 CỬA ĐẠI TU</text>
      </svg>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_cua - 0.15;
  const cut2 = B.c2_315 - 0.15;
  const cut3 = B.c3_dong - 2.1;
  const cut4 = B.c4_6 - 0.3;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={330} size={114} color={GOLD} r={-2}>CẦU 2 NGHỀ?</Big>
          <Pill x={W / 2} y={458} at={B.c1_hai} until={cut1} size={36} bg={INK} fg={PAPER}>Trên: đường xe · Dưới: đập cống</Pill>
          <Pill x={W / 2} y={325} at={cut1} until={CH.c1.end} size={38} bg={GOLD} fg={INK}>CẦU – ĐẬP THẢO LONG</Pill>
          <Pin shot={shotOf("c1b")} at={B.c1_cua} until={CH.c1.end} world={[-88, 6.2, 4]} size={34} bg={TEAL} fg={PAPER} lift={92} dx={-36}>15 CỬA CỐNG</Pin>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Big at={B.c2_571 - 0.2} until={cut2} y={330} size={116} color={GOLD} r={-2}>DÀI 571 m</Big>
          <Pill x={W / 2} y={455} at={B.c2_15} until={cut2} size={38} bg={PAPER} fg={INK}>15 khoang cống đều tăm tắp</Pill>
          <Pill x={W / 2} y={325} at={cut2} until={CH.c2.end} size={38} bg={INK} fg={GOLD}>Mỗi cửa thoát lũ rộng 31,5 m</Pill>
          <Dim shot={shotOf("c2b")} at={B.c2_315} until={CH.c2.end} a={[-88, TL.DECK + 0.5, 4.5]} b={[-72, TL.DECK + 0.5, 4.5]} color={GOLD} width={7} />
          <Pin shot={shotOf("c2b")} at={B.c2_315} until={CH.c2.end} world={[-80, TL.DECK + 0.5, 4.5]} size={32} bg={GOLD} lift={88}>31,5 m / CỬA</Pin>
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Stamp x={W / 2} y={375} at={B.c3_man - 0.4} until={cut3} size={100} color={TEAL} r={-4}>CHẶN MẶN!</Stamp>
          <Pill x={W / 2} y={505} at={B.c3_man} until={cut3} size={36} bg={INK} fg={GOLD}>Ngăn triều biển đẩy ngược mùa khô</Pill>
          <Pill x={W / 2} y={325} at={cut3} until={CH.c3.end} size={38} bg={TEAL} fg={PAPER}>Đóng kín 15 cửa · Giữ ngọt thượng nguồn</Pill>
          <Pin shot={shotOf("c3b")} at={B.c3_dong} until={CH.c3.end} world={[-48, 4.5, 4]} size={32} bg={GOLD} lift={92}>ĐÓNG CỬA NGĂN MẶN</Pin>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c4.start + 0.1} until={cut4} size={38} bg={INK} fg={GOLD}>Vùng nước lợ/mặn làm cửa nhanh xuống cấp</Pill>
          <Stamp x={W / 2} y={445} at={B.c4_349} until={cut4} size={86} color={RED} r={-3}>ĐẠI TU ≈ 349 TỶ</Stamp>
          <GateSplitCard at={cut4} until={CH.c4.end} />
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <Pill x={W / 2} y={315} at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} size={38} bg={PAPER} fg={INK}>Dự kiến hoàn thành dự án</Pill>
          <Stamp x={W / 2} y={448} at={B.c5_2027 - 0.5} until={CH.c5.end + 0.5} size={88} color={TEAL} r={-3}>31/12/2027</Stamp>
        </>
      )}
    </>
  );
};

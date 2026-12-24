// EP02 · chương 1: một đầu cầu, hai tấm biển, hai cái tên.
import React from "react";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { FACE } from "./set";
import { shotOf } from "./shots";
import { drift, GOLD, Ink, PAPER, Pill, Pin, pj, pop, Put, ramp, Stamp, Svg, useT, W, win } from "../../sheet/kit";
import { Boards, C_TRANG, C_TRUONG, CH } from "./ui";

/** hand-drawn ring around a board */
const Ring: React.FC<{ shot: string; which: "concrete" | "steel"; at: number; until: number; color: string }> = ({ shot, which, at, until, color }) => {
  const t = useT(), s = shotOf(shot);
  if (t < at || t >= until) return null;
  const p = FACE[which]().map((q) => pj(s, t, q)), xs = p.map((q) => q.x), ys = p.map((q) => q.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, rx = (Math.max(...xs) - Math.min(...xs)) * 0.72 + 16, ry = (Math.max(...ys) - Math.min(...ys)) * 0.68 + 18;
  const d = `M${cx - rx * 0.9} ${cy - ry * 0.5}C${cx - rx * 0.3} ${cy - ry * 1.25} ${cx + rx * 1.1} ${cy - ry * 1.1} ${cx + rx} ${cy}C${cx + rx * 0.94} ${cy + ry * 1.15} ${cx - rx * 0.86} ${cy + ry * 1.2} ${cx - rx} ${cy + ry * 0.1}C${cx - rx * 1.08} ${cy - ry * 0.7} ${cx - rx * 0.2} ${cy - ry * 1.12} ${cx + rx * 0.4} ${cy - ry * 0.98}`;
  const k = ramp(t, at, 0.36), line = { d, fill: "none", strokeLinecap: "round" as const, pathLength: 1, strokeDasharray: `${k} 2` };
  return <Svg o={win(t, at, until, 0.03)}><path {...line} stroke={INK} strokeWidth={17} /><path {...line} stroke={color} strokeWidth={9} /></Svg>;
};

const Big: React.FC<{ at: number; until: number; y: number; size: number; color?: string; r?: number; x?: number; children: React.ReactNode }> = ({ at, until, y, size, color = PAPER, r = 0, x = W / 2, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={x} y={y} o={win(t, at, until, 0.05, 0.12)} s={0.55 + 0.45 * pop(t, at, 11, 230)} r={r + drift(t, 0.6, 2.4, y)}><Ink size={size} color={color}>{children}</Ink></Put>;
};

export const Chapter1: React.FC = () => {
  const t = useT(), end = CH.c1.end;
  if (t >= end + 0.4) return null;
  const c1 = B.c1_phai - 0.06, c2 = B.c1_trai - 0.08, c3 = B.c1_hoi - 0.08;
  return (
    <>
      <Boards shot={shotOf("c1a")} />
      <Boards shot={shotOf("c1b")} truong={B.c1_truong} />
      <Boards shot={shotOf("c1c")} trang={B.c1_trang} />
      <Boards shot={shotOf("c1d")} />
      <Ring shot="c1a" which="concrete" at={B.c1_bien} until={c1} color={C_TRUONG} />
      <Ring shot="c1a" which="steel" at={B.c1_bien + 0.14} until={c1} color={C_TRANG} />
      <Big at={B.c1_dau} until={c1} y={330} size={104} r={-2}>1 ĐẦU CẦU</Big>
      <Big at={B.c1_bien} until={c1} y={458} size={140} color={GOLD} r={1.5}>2 TẤM BIỂN</Big>
      <Big at={B.c1_ten} until={c1} y={616} size={158} color={C_TRANG} r={-2}>2 CÁI TÊN</Big>
      <Pill x={W / 2} y={330} at={c1 + 0.04} until={c2} size={48} bg={PAPER} fg={INK}>Biển bê tông, bên phải</Pill>
      <Big at={B.c1_truong} until={c2} y={468} size={146} color={C_TRUONG} r={-2}>TRƯỜNG TIỀN</Big>
      <Pill x={W / 2} y={330} at={c2 + 0.04} until={c3} size={48} bg={PAPER} fg={INK}>Bảng sắt, bên trái</Pill>
      <Big at={B.c1_trang} until={c3} y={468} size={152} color={C_TRANG} r={2}>TRÀNG TIỀN</Big>
      <Pin shot={shotOf("c1d")} at={c3 + 0.05} until={end + 0.02} world={[-123.4, 12.4, 5.4]} size={48} bg={C_TRUONG} lift={70} dx={-60}>TRƯỜNG TIỀN</Pin>
      <Pin shot={shotOf("c1d")} at={c3 + 0.16} until={end + 0.02} world={[-121.2, 13.1, -3.75]} size={48} bg={C_TRANG} lift={64} dx={64}>TRÀNG TIỀN</Pin>
      <Stamp x={W / 2} y={450} at={B.c1_goc - 0.22} until={end + 0.02} size={118} r={-5}>TÊN NÀO LÀ GỐC?</Stamp>
    </>
  );
};

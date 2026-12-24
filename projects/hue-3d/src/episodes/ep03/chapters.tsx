// EP03 chapters 1-5: safe-zone-compliant poster overlays, Dim/Pin 3D annotations, & unobstructed CrossSectionCard SVG.
import React from "react";
import { INK } from "../../tokens";
import { body, box, Dim, drift, GOLD, Ink, PAPER, Pill, Pin, pop, Put, RED, Stamp, TEAL, useT, W, win } from "../../sheet/kit";
import { TT, ttX } from "../../three/sets/truongTien";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{ at: number; until: number; y: number; size: number; color?: string; r?: number; children: React.ReactNode }> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}><Ink size={size} color={color}>{children}</Ink></Put>;
};

const CrossSectionCard: React.FC<{ at: number; until: number; mode: "1900" | "1939" }> = ({ at, until, mode }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const s = 0.74 + 0.26 * pop(t, at, 12, 200);
  return (
    <Put x={W / 2} y={505} o={win(t, at, until, 0.1, 0.16)} s={s} style={{ ...box(PAPER, INK, "20px 26px 22px"), width: 880 }}>
      <div style={{ ...body(32, mode === "1900" ? "#5a636e" : "#174a9c"), textAlign: "center", marginBottom: 8 }}>
        {mode === "1900" ? "THIẾT KẾ 1900 · RỘNG 6 m (TRONG VÒM)" : "ĐẠI TU 1937–1939 · ĐI NGOÀI · XE TRONG"}
      </div>
      <svg width={812} height={168} viewBox="0 0 812 168">
        {mode === "1900" ? (
          <>
            <text x={406} y={24} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK}>←── 6,0 m (gọn trong vòm) ──→</text>
            <rect x={140} y={38} width={22} height={116} fill="#6f7a85" stroke={INK} strokeWidth={5} />
            <rect x={650} y={38} width={22} height={116} fill="#6f7a85" stroke={INK} strokeWidth={5} />
            <rect x={162} y={78} width={78} height={48} fill={GOLD} stroke={INK} strokeWidth={4} />
            <rect x={240} y={78} width={332} height={48} fill="#89c9ff" stroke={INK} strokeWidth={4} />
            <rect x={572} y={78} width={78} height={48} fill={GOLD} stroke={INK} strokeWidth={4} />
            <text x={201} y={110} textAnchor="middle" fontSize={22} fontWeight={800} fill={INK}>0,75</text>
            <text x={406} y={112} textAnchor="middle" fontSize={30} fontWeight={800} fill={INK}>4,5 m</text>
            <text x={611} y={110} textAnchor="middle" fontSize={22} fontWeight={800} fill={INK}>0,75</text>
          </>
        ) : (
          <>
            {/* Place side & center labels strictly inside their truss bays so text NEVER crosses steel truss bars at x=184..206 and x=606..628 */}
            <text x={104} y={26} textAnchor="middle" fontSize={22} fontWeight={800} fill="#b26a00">ĐI NGOÀI</text>
            <text x={406} y={26} textAnchor="middle" fontSize={24} fontWeight={800} fill="#174a9c">← XE CHẠY TRONG →</text>
            <text x={708} y={26} textAnchor="middle" fontSize={22} fontWeight={800} fill="#b26a00">ĐI NGOÀI</text>
            <rect x={24} y={78} width={160} height={48} fill={GOLD} stroke={INK} strokeWidth={4} />
            <rect x={184} y={38} width={22} height={116} fill="#6f7a85" stroke={INK} strokeWidth={5} />
            <rect x={206} y={78} width={400} height={48} fill="#89c9ff" stroke={INK} strokeWidth={4} />
            <rect x={606} y={38} width={22} height={116} fill="#6f7a85" stroke={INK} strokeWidth={5} />
            <rect x={628} y={78} width={160} height={48} fill={GOLD} stroke={INK} strokeWidth={4} />
            <text x={104} y={110} textAnchor="middle" fontSize={28} fontWeight={800} fill={INK}>1,95 m</text>
            <text x={406} y={112} textAnchor="middle" fontSize={32} fontWeight={800} fill={INK}>5,6 m (XE)</text>
            <text x={708} y={110} textAnchor="middle" fontSize={28} fontWeight={800} fill={INK}>1,95 m</text>
          </>
        )}
      </svg>
    </Put>
  );
};

export const Chapter1: React.FC = () => {
  const t = useT(), end = CH.c1.end;
  if (t >= end + 0.3) return null;
  const cut1 = B.c1_xe - 0.1;
  return (
    <>
      <Big at={0.12} until={cut1} y={330} size={86} color={PAPER} r={-2}>ĐI BỘ TRÊN CẦU</Big>
      <Big at={B.c1_ngoai} until={cut1} y={452} size={88} color={GOLD} r={2}>TREO NGOÀI VÒM!</Big>
      <Pin shot={shotOf("c1a")} at={B.c1_ngoai} until={cut1} world={[-80, TT.DECK + 0.4, 4.9]} size={36} bg={GOLD} lift={118} dx={-24}>TREO NGOÀI SÔNG</Pin>
      <Pill x={W / 2} y={325} at={B.c1_xe} until={end} size={40} bg="#174a9c" fg={PAPER}>Xe chạy giữa lòng cầu</Pill>
      <Stamp x={W / 2} y={485} at={B.c1_hoi} until={end} size={96} color={RED} r={-4}>VÌ SAO?</Stamp>
    </>
  );
};

export const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  return (
    <>
      <CrossSectionCard at={start + 0.15} until={end} mode="1900" />
      <Pill x={W / 2} y={715} at={B.c2_sau} until={B.c2_long} size={40} bg={GOLD} fg={INK}>Tổng mặt cầu 6 m · Lòng xe 4,5 m</Pill>
      <Pill x={W / 2} y={715} at={B.c2_long} until={end} size={38} bg={RED} fg={PAPER}>Hai lề đi bộ ép sát thép · chỉ 0,75 m</Pill>
      <Dim shot={shotOf("c2a")} at={B.c2_sau} until={B.c2_long - 0.15} a={[-68, TT.DECK + 0.6, -4.3]} b={[-68, TT.DECK + 0.6, 4.3]} color={GOLD} width={7} />
      <Pin shot={shotOf("c2b")} at={B.c2_long} until={end} world={[-78, TT.DECK + 0.4, 0]} size={36} bg="#89c9ff" lift={62}>LÒNG XE 4,5 m</Pin>
      <Pin shot={shotOf("c2b")} at={B.c2_le} until={end} world={[-84, TT.DECK + 0.4, -3.6]} size={34} bg={GOLD} lift={78} dx={-24}>LỀ 0,75 m</Pin>
    </>
  );
};

export const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  return (
    <>
      <Pill x={W / 2} y={310} at={start + 0.15} until={B.c3_doi - 0.15} size={44} bg={GOLD} fg={INK}>ĐẠI TU 1937–1939 · 29 THÁNG</Pill>
      <Pill x={W / 2} y={405} at={B.c3_eiffel} until={B.c3_doi - 0.15} size={36} bg={PAPER} fg={INK}>Hậu duệ hãng Eiffel tham gia</Pill>
      <CrossSectionCard at={B.c3_doi - 0.1} until={B.c3_chot - 0.15} mode="1939" />
      <Dim shot={shotOf("c3b")} at={B.c3_195} until={B.c3_chot - 0.15} a={[-84, TT.DECK + 0.6, 3.6]} b={[-84, TT.DECK + 0.6, 5.8]} color={PAPER} width={7} />
      <Pin shot={shotOf("c3b")} at={B.c3_56} until={B.c3_chot - 0.15} world={[-84, TT.DECK + 0.4, 0]} size={36} bg="#89c9ff" lift={62}>XE 5,6 m</Pin>
      <Big at={B.c3_chot} until={end} y={340} size={96} color={GOLD} r={-2}>NGƯỜI ĐI NGOÀI</Big>
      <Big at={B.c3_chot + 0.2} until={end} y={468} size={94} color={TEAL} r={2}>XE CHẠY TRONG</Big>
    </>
  );
};

export const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  return (
    <>
      <Big at={start + 0.15} until={B.c4_1995 - 0.15} y={365} size={116} color={GOLD} r={-2}>10 BAO LƠN</Big>
      <Pill x={W / 2} y={495} at={B.c4_muoi} until={B.c4_ngam} size={38} bg={PAPER} fg={INK}>5 trụ × 2 bên = 10 bao lơn</Pill>
      <Pill x={W / 2} y={495} at={B.c4_ngam} until={B.c4_1995 - 0.15} size={36} bg={TEAL} fg={PAPER}>Dừng chân hóng gió sông Hương</Pill>
      <Pin shot={shotOf("c4a")} at={B.c4_muoi} until={B.c4_1995 - 0.15} world={[ttX(2) - 0.6, TT.DECK + 0.4, 7.1]} size={34} bg={GOLD} lift={88} dx={-90}>BAO LƠN TRỤ 2</Pin>
      <Big at={B.c4_1995 - 0.1} until={end} y={375} size={126} color={RED} r={2}>1995</Big>
      <Stamp x={W / 2} y={535} at={B.c4_cat} until={end} size={92} color={RED} r={-5}>CẮT BỎ HẾT</Stamp>
    </>
  );
};

export const Chapter5: React.FC = () => {
  const t = useT(), { start, end } = CH.c5;
  if (t < start - 0.1 || t >= end + 0.5) return null;
  const cutNep = B.c5_nep - 0.15;
  return (
    <>
      <Pill x={W / 2} y={310} at={start + 0.15} until={cutNep} size={42} bg={TEAL} fg={PAPER}>PHỤC HỒI TỪ 8/2017</Pill>
      <Big at={B.c5_luc} until={cutNep} y={435} size={96} color={GOLD} r={-2}>NỬA LỤC GIÁC</Big>
      <Pill x={W / 2} y={548} at={B.c5_baodai} until={cutNep} size={36} bg={PAPER} fg={INK}>Rộng 1,25 m · Hoa văn thời Bảo Đại</Pill>
      <Pin shot={shotOf("c5a")} at={B.c5_luc} until={cutNep} world={[ttX(2) - 0.6, TT.DECK + 0.4, 7.2]} size={34} bg={GOLD} lift={84} dx={-90}>RỘNG 1,25 m</Pin>
      <Big at={B.c5_nep} until={end + 0.5} y={340} size={96} color={GOLD} r={-2}>NGƯỜI ĐI NGOÀI</Big>
      <Big at={B.c5_nep + 0.2} until={end + 0.5} y={468} size={94} color={TEAL} r={2}>XE CHẠY TRONG</Big>
    </>
  );
};

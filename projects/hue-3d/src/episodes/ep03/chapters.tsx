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

/** Bridge cross-section. Every part appears on the word that names it, never before (BEATS). */
const CrossSectionCard: React.FC<{ at: number; until: number; mode: "1900" | "1939" }> = ({ at, until, mode }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const s = 0.74 + 0.26 * pop(t, at, 12, 200), on = (beat: number) => win(t, beat, until + 1, 0.16);
  const old = mode === "1900", road = old ? B.c2_long : B.c3_56, side = old ? B.c2_hai : B.c3_doi;
  const [x0, x1, bar] = old ? [162, 650, 0] : [206, 606, 1]; // clear width between the trusses
  const walks = old ? [[162, 78], [572, 78]] : [[24, 160], [628, 160]];
  const lane = old ? [240, 332] : [206, 400];
  return (
    <Put x={W / 2} y={505} o={win(t, at, until, 0.1, 0.16)} s={s} style={{ ...box(PAPER, INK, "20px 26px 22px"), width: 880 }}>
      <div style={{ ...body(32, old ? "#5a636e" : "#174a9c"), textAlign: "center", marginBottom: 8 }}>
        {old ? "THIẾT KẾ NĂM 1900" : "ĐẠI TU 1937–1939 · DỜI LỐI ĐI RA NGOÀI"}
      </div>
      <svg width={812} height={168} viewBox="0 0 812 168">
        <rect x={x0} y={78} width={x1 - x0} height={48} fill="#e3ddd0" stroke={INK} strokeWidth={4} />
        <g opacity={on(road)}><rect x={lane[0]} y={78} width={lane[1]} height={48} fill="#89c9ff" stroke={INK} strokeWidth={4} /></g>
        <g opacity={on(side)}>{walks.map(([x, w]) => <rect key={x} x={x} y={78} width={w} height={48} fill={GOLD} stroke={INK} strokeWidth={4} />)}</g>
        {[x0 - 22, x1].map((x) => <rect key={x} x={x} y={38} width={22} height={116} fill="#6f7a85" stroke={INK} strokeWidth={5} />)}
        {bar ? (
          <>
            {/* labels stay inside their own bay, so no text crosses a truss bar */}
            <g opacity={on(side)} textAnchor="middle" fontSize={22} fontWeight={800} fill="#b26a00"><text x={104} y={26}>ĐI NGOÀI</text><text x={708} y={26}>ĐI NGOÀI</text></g>
            <text opacity={on(road)} x={406} y={26} textAnchor="middle" fontSize={24} fontWeight={800} fill="#174a9c">← XE CHẠY TRONG →</text>
            <g opacity={on(B.c3_195)} textAnchor="middle" fontSize={28} fontWeight={800} fill={INK}><text x={104} y={112}>1,95 m</text><text x={708} y={112}>1,95 m</text></g>
            <text opacity={on(B.c3_56)} x={406} y={112} textAnchor="middle" fontSize={32} fontWeight={800} fill={INK}>5,6 m (XE)</text>
          </>
        ) : (
          <>
            <text opacity={on(B.c2_sau)} x={406} y={24} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK}>←── 6,0 m (gọn trong vòm) ──→</text>
            <text opacity={on(B.c2_45)} x={406} y={112} textAnchor="middle" fontSize={30} fontWeight={800} fill={INK}>4,5 m</text>
            <g opacity={on(B.c2_le)} textAnchor="middle" fontSize={22} fontWeight={800} fill={INK}><text x={201} y={110}>0,75</text><text x={611} y={110}>0,75</text></g>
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
      <Pin shot={shotOf("c1a")} at={B.c1_treo} until={cut1} world={[-85, TT.DECK - 0.1, TT.WALK1]} size={40} bg={GOLD} lift={150} dx={50} down>TREO NGOÀI SÔNG</Pin>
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
      <Pill x={W / 2} y={715} at={B.c2_sau} until={B.c2_long - 0.15} size={40} bg={GOLD} fg={INK}>Cả mặt cầu chỉ rộng 6 m</Pill>
      <Pill x={W / 2} y={715} at={B.c2_long} until={B.c2_hai - 0.05} size={40} bg="#174a9c" fg={PAPER}>Lòng xe đã chiếm 4,5 m</Pill>
      <Pill x={W / 2} y={715} at={B.c2_hai} until={end} size={38} bg={RED} fg={PAPER}>Hai lề đi bộ ép sát vách thép</Pill>
      <Dim shot={shotOf("c2a")} at={B.c2_sau} until={B.c2_long - 0.15} a={[-68, TT.DECK + 0.6, -4.3]} b={[-68, TT.DECK + 0.6, 4.3]} color={GOLD} width={7} />
      <Pin shot={shotOf("c2b")} at={B.c2_45} until={B.c2_le - 0.1} world={[-78, TT.DECK + 0.4, 0]} size={36} bg="#89c9ff" lift={62}>LÒNG XE 4,5 m</Pin>
      <Pin shot={shotOf("c2b")} at={B.c2_le} until={end} world={[-72, TT.DECK + 0.6, -3.6]} size={36} bg={GOLD} lift={78} dx={50}>LỀ 0,75 m</Pin>
    </>
  );
};

export const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  return (
    <>
      <Pill x={W / 2} y={310} at={start + 0.15} until={B.c3_tu - 0.05} size={44} bg={RED} fg={PAPER}>CẦU NGÀY CÀNG QUÁ TẢI</Pill>
      <Pill x={W / 2} y={310} at={B.c3_tu} until={B.c3_doi - 0.15} size={44} bg={GOLD} fg={INK}>ĐẠI TU 1937–1939</Pill>
      <Pill x={W / 2} y={405} at={B.c3_29} until={B.c3_doi - 0.15} size={38} bg={GOLD} fg={INK}>Kéo dài 29 tháng</Pill>
      <Pill x={W / 2} y={494} at={B.c3_eiffel} until={B.c3_doi - 0.15} size={36} bg={PAPER} fg={INK}>Hậu duệ hãng Eiffel tham gia</Pill>
      <CrossSectionCard at={B.c3_doi - 0.1} until={B.c3_chot - 0.15} mode="1939" />
      <Dim shot={shotOf("c3b")} at={B.c3_195} until={B.c3_chot - 0.15} a={[-84, TT.DECK + 0.6, 3.6]} b={[-84, TT.DECK + 0.6, 5.8]} color={PAPER} width={7} />
      <Pin shot={shotOf("c3b")} at={B.c3_56} until={B.c3_chot - 0.15} world={[-84, TT.DECK + 0.4, 0]} size={36} bg="#89c9ff" lift={62} dx={-40}>XE 5,6 m</Pin>
      <Big at={B.c3_chot} until={end} y={340} size={96} color={GOLD} r={-2}>NGƯỜI ĐI NGOÀI</Big>
      <Big at={B.c3_xe} until={end} y={468} size={94} color={TEAL} r={2}>XE CHẠY TRONG</Big>
    </>
  );
};

export const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  return (
    <>
      <Pill x={W / 2} y={330} at={start + 0.15} until={B.c4_muoi - 0.05} size={44} bg={GOLD} fg={INK}>ĐỢT SỬA NĂM 1939</Pill>
      <Big at={B.c4_muoi} until={B.c4_1995 - 0.15} y={365} size={116} color={GOLD} r={-2}>10 BAO LƠN</Big>
      <Pill x={W / 2} y={495} at={B.c4_tru} until={B.c4_ngam} size={38} bg={PAPER} fg={INK}>5 trụ × 2 bên = 10 bao lơn</Pill>
      <Pill x={W / 2} y={495} at={B.c4_ngam} until={B.c4_1995 - 0.15} size={36} bg={TEAL} fg={PAPER}>Dừng chân ngắm sông</Pill>
      <Pin shot={shotOf("c4a")} at={B.c4_muoi} until={B.c4_ngam} world={[ttX(2) - 0.6, TT.DECK, 7.6]} size={36} bg={GOLD} lift={150} dx={70} down>BAO LƠN TRỤ 2</Pin>
      <Big at={B.c4_1995 - 0.1} until={end} y={375} size={126} color={RED} r={2}>1995</Big>
      <Stamp x={W / 2} y={535} at={B.c4_cat} until={end} size={92} color={RED} r={-5}>CẮT BỎ HẾT</Stamp>
    </>
  );
};

export const Chapter5: React.FC = () => {
  const t = useT(), { start, end } = CH.c5;
  if (t < start - 0.1 || t >= end + 0.5) return null;
  const stay = end + 0.5; // cards stay up to the last frame: the video stops here, with no outro
  return (
    <>
      <Pill x={W / 2} y={310} at={B.c5_thang} until={B.c5_hoi - 0.05} size={42} bg={TEAL} fg={PAPER}>TỪ THÁNG 8/2017</Pill>
      <Pill x={W / 2} y={310} at={B.c5_hoi} until={stay} size={42} bg={TEAL} fg={PAPER}>PHỤC HỒI TỪ 8/2017</Pill>
      <Big at={B.c5_luc} until={stay} y={435} size={96} color={GOLD} r={-2}>NỬA LỤC GIÁC</Big>
      <Pill x={W / 2} y={548} at={B.c5_baodai} until={stay} size={36} bg={PAPER} fg={INK}>Hoa văn thời Bảo Đại</Pill>
      <Pin shot={shotOf("c5a")} at={B.c5_125} until={stay} world={[ttX(2) - 0.6, TT.DECK + 0.4, 7.2]} size={34} bg={GOLD} lift={84} dx={-90}>RỘNG 1,25 m</Pin>
    </>
  );
};

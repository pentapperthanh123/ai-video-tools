// EP06 text layer: the two names are two street signs, always in the same colours (BẠCH HỔ blue, DÃ VIÊN red), so the viewer
// can follow them from bridge to bridge. Every word comes on its beat.
import React from "react";
import { INK } from "../../tokens";
import { clamp01, lerp, ramp, V3 } from "../../three/spec";
import { BLUE, body, box, Dim, display, drift, GOLD, GREEN, PAPER, Pill, pj, pop, Put, Stamp, TEAL, useT, W, win } from "../../sheet/kit";
import { Arrow, Big, Card, NameBoard, Tag } from "../../sheet/plus";
import { BEATS as B } from "./beats";
import { T_BREAK, T_OPEN, T_PAV, T_PLATE, T_SPAN } from "./counts";
import { pavilionTop } from "../../three/sets/bachHoRoad";
import { shotOf } from "./shots";
import { CH } from "./ui";

const BH_ = BLUE, DV = "#c23f31", KL = "#0f7d7d", OLD_WOOD = "#7a4a28";

/** one name on a sign that travels: centre (x, y) on the sheet, k = size */
const Plate: React.FC<{ readonly x: number; readonly y: number; readonly k: number; readonly o?: number; readonly r?: number; readonly bg: string; readonly children: React.ReactNode }> = ({ x, y, k, o = 1, r = 0, bg, children }) => (
  <Put x={x} y={y} o={o} s={k} r={r}>
    <div style={{ background: bg, color: PAPER, border: `7px solid ${INK}`, borderRadius: 20, boxShadow: `8px 10px 0 ${INK}`, padding: "14px 34px 8px", position: "relative" }}>
      <div style={{ position: "absolute", inset: 7, border: `4px solid ${PAPER}`, borderRadius: 11, opacity: 0.75 }} />
      <div style={display(84, PAPER)}>{children}</div>
    </div>
  </Put>
);

export const Chapter1: React.FC = () => {
  const t = useT(), { end } = CH.c1, a = shotOf("c1a");
  if (t >= end + 0.3) return null;
  return (
    <>
      <Big at={B.c1_ba} until={a.b} y={318} size={138} r={-2}>3 CÂY CẦU</Big>
      <Stamp x={W / 2} y={478} at={B.c1_trao} until={a.b} size={92} color={DV} r={-4}>TRÁO TÊN</Stamp>
      <NameBoard y={360} until={shotOf("c1b").b} names={[{ at: B.c1_bh, text: "BẠCH HỔ", sub: "Bây giờ", bg: BH_ }, { at: B.c1_bh_dv, text: "DÃ VIÊN", sub: "Hồi mới xây", bg: DV }]} />
      <NameBoard y={400} until={end} names={[{ at: B.c1_dv, text: "DÃ VIÊN", sub: "Bây giờ", bg: DV }, { at: B.c1_dv_bh, text: "BẠCH HỔ", sub: "Lúc khởi công", bg: BH_ }]} />
    </>
  );
};

export const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const b = shotOf("c2b"), c = shotOf("c2c"), tip = pj(b, t, [-62, 3.6, -76]);
  return (
    <>
      <Stamp x={W / 2} y={360} at={B.c2_1908} until={B.c2_con - 0.05} size={150} color={DV} r={-4}>1908</Stamp>
      <Tag shot={b} at={B.c2_con} until={b.b} world={[-62, 3.6, -76]} size={52} bg={GREEN} fg={PAPER} dir="down" far={96} dx={-190}>CỒN DÃ VIÊN</Tag>
      <NameBoard y={350} until={b.b} names={[{ at: B.c2_ten, text: "CẦU DÃ VIÊN", sub: "Tên đầu tiên", bg: DV }]} w={860} size={88} />
      {t < b.b ? <Arrow at={B.c2_ten + 0.12} until={b.b} x0={tip.x - 60} y0={tip.y - 60} x1={W / 2 - 30} y1={470} bend={-70} color={PAPER} /> : null}
      <Dim shot={c} at={B.c2_bac} until={c.b} a={[-38, 16, -56]} b={[149, 16, -56]} color="#ffffff" width={9} />
      <Tag shot={c} at={B.c2_bac} until={c.b} world={[56, 16, -56]} size={54} bg="#2f86c8" fg={PAPER} far={34} dx={-250}>BẮC 302,1 m</Tag>
      <Dim shot={c} at={B.c2_nam} until={c.b} a={[-149, 16, -56]} b={[-86, 16, -56]} color="#ffffff" width={9} />
      <Tag shot={c} at={B.c2_nam} until={c.b} world={[-114, 16, -56]} size={54} bg="#e8703a" fg={INK} far={34} dx={-250}>NAM 102,7 m</Tag>
    </>
  );
};

/** the name lands on the railway bridge and stays there */
const Stays: React.FC = () => {
  const t = useT(), s = shotOf("c3f"), at = 33.38, down = B.c3_olai;
  if (t < at || t >= s.b) return null;
  const p = pj(s, t, [92, 15.6, -46]), u = ramp(t, down, 0.34), hop = pop(t, at, 12, 210), hit = clamp01((t - down - 0.34) / 0.4);
  return <Plate x={lerp(W / 2, p.x, u)} y={lerp(330, p.y - 60, u)} k={(0.5 + 0.5 * hop) * lerp(1.05, 0.86, u) * (1 + 0.1 * Math.sin(hit * 12) * (1 - hit) * (hit > 0 ? 1 : 0))} r={lerp(drift(t, 1.2, 1.7), -2, u)} bg={BH_}>BẠCH HỔ</Plate>;
};

export const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const b = shotOf("c3b"), c = shotOf("c3c"), d = shotOf("c3d"), e = shotOf("c3e");
  return (
    <>
      <Big at={B.c3_hoi} until={shotOf("c3a").b} y={350} size={150} r={-3}>BẠCH HỔ?</Big>
      <NameBoard y={340} until={b.b} names={[{ at: B.c3_go, text: "BẠCH HỔ", sub: "Cây cầu gỗ", bg: BH_ }]} w={680} />
      <Tag shot={b} at={B.c3_kevan} until={b.b} world={[188.5, 0, -106.5]} size={46} bg={TEAL} fg={PAPER} dir="down" far={150} dx={240}>SÔNG KẺ VẠN</Tag>
      <NameBoard y={350} until={c.b} names={[{ at: c.a, text: "BẠCH HỔ", bg: BH_ }, { at: B.c3_loite - 0.14, text: "LỢI TẾ", sub: "Về sau", bg: OLD_WOOD }]} w={680} />
      <Pill x={W / 2} y={505} at={B.c3_gialong} until={c.b} size={44} bg={GOLD} fg={INK}>Từ đời vua Gia Long</Pill>
      <Big at={B.c3_1990} until={d.b} y={318} size={150} r={-2}>1990</Big>
      <Stamp x={W / 2} y={478} at={T_BREAK} until={d.b} size={124} color={DV} r={-5}>SẬP!</Stamp>
      <Pill x={W / 2} y={606} at={29.78} until={d.b} size={42} bg={INK} fg={PAPER}>Vì quá tải</Pill>
      <Big at={B.c3_betong} until={e.b} y={318} size={104} r={-2}>CẦU BÊ TÔNG</Big>
      <NameBoard y={480} until={e.b} names={[{ at: B.c3_kl, text: "KIM LONG", bg: KL }]} w={680} />
      <Stays />
    </>
  );
};

/** 77 of 100 parts of the bar fill up */
const Votes: React.FC = () => {
  const t = useT(), s = shotOf("c4e"), k = ramp(t, B.c4_77, 0.7);
  return (
    <Card at={B.c4_77} until={s.b} y={400} w={860}>
      <div style={{ textAlign: "center" }}><span style={display(118, DV)}>HƠN 77%</span></div>
      <div style={{ position: "relative", height: 62, border: `6px solid ${INK}`, borderRadius: 14, background: "#d8d2c4", overflow: "hidden", margin: "6px 0 8px" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${77.6 * k}%`, background: GREEN, borderRight: `6px solid ${INK}` }} />
      </div>
      <div style={{ ...body(44, INK), textAlign: "center", lineHeight: 1.1, opacity: clamp01((t - 47.86) / 0.12) }}>phiếu thuận</div>
    </Card>
  );
};

/** the plate leaves the railway bridge in the distance and lands on the road bridge */
const Moves: React.FC = () => {
  const t = useT(), s = shotOf("c4f"), at = 48.94;
  if (t < at || t >= s.b) return null;
  const from: V3 = [56, 15.4, -44], to: V3 = [0, 13.4, 19], p = pj(s, t, from), q = pj(s, t, to), u = ramp(t, T_PLATE[0], T_PLATE[1] - T_PLATE[0]), hit = clamp01((t - T_PLATE[1]) / 0.45);
  return <Plate x={lerp(p.x, q.x, u)} y={lerp(p.y - 36, q.y, u) - 300 * Math.sin(Math.PI * u)} k={(0.4 + 0.6 * pop(t, at, 12, 210)) * lerp(0.52, 0.98, u) * (1 + 0.1 * Math.sin(hit * 12) * (1 - hit))} r={lerp(0, -3, u) + 16 * Math.sin(Math.PI * 2 * u) * (1 - u)} bg={DV}>DÃ VIÊN</Plate>;
};

export const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const a = shotOf("c4a"), d = shotOf("c4d"), f = shotOf("c4f");
  return (
    <>
      <Tag shot={a} at={36.13} until={a.b} world={(q) => [Math.min(62, -119 + (59.6 * (q - T_SPAN[0])) / (T_SPAN[1] - T_SPAN[0])), 9, 28]} size={46} bg={GOLD} dir="down" far={150} dx={40}>CẦU ĐƯỜNG BỘ</Tag>
      <Tag shot={a} at={37.45} until={a.b} world={[70, 15, -44]} size={46} bg={PAPER} dir="down" far={210} dx={-10}>CẦU SẮT</Tag>
      <Pill x={W / 2} y={300} at={38.36} until={39.6} size={48} bg={GOLD} fg={INK}>Lúc khởi công</Pill>
      <NameBoard y={350} until={B.c4_2012 - 0.08} names={[{ at: 39.64, text: "CẦU ĐƯỜNG BỘ", bg: INK }, { at: B.c4_bh - 0.14, text: "BẠCH HỔ", sub: "Cầu đường bộ", bg: BH_ }]} w={760} />
      <Big at={B.c4_2012} until={d.a} y={322} size={142} r={-2}>31/8/2012</Big>
      <Stamp x={W / 2} y={486} at={T_OPEN} until={d.a} size={100} color={GREEN} r={-4}>THÔNG XE</Stamp>
      <Pill x={W / 2} y={286} at={44.02} until={d.b} size={48} bg={GOLD} fg={INK}>Tháng 12/2012</Pill>
      <NameBoard y={440} until={d.b} names={[{ at: 44.9, text: "BẠCH HỔ", bg: BH_ }, { at: B.c4_chot + 0.18, text: "DÃ VIÊN", sub: "Chốt tên", bg: DV }]} w={680} />
      <Votes />
      <Big at={48.62} until={f.b} y={318} size={84} r={-2}>TÊN CŨ CÓ CHỦ MỚI</Big>
      <Moves />
    </>
  );
};

// ---------------------------------------------------------------- the three rows to remember
const Train = <g><rect x={8} y={26} width={84} height={34} rx={6} fill="#c8372d" stroke={INK} strokeWidth={6} /><rect x={18} y={33} width={15} height={13} fill={PAPER} /><rect x={41} y={33} width={15} height={13} fill={PAPER} /><rect x={64} y={33} width={18} height={13} fill={PAPER} /><circle cx={26} cy={66} r={9} fill={INK} /><circle cx={74} cy={66} r={9} fill={INK} /><line x1={2} y1={78} x2={98} y2={78} stroke={INK} strokeWidth={6} /></g>;
const Pav = <g><path d="M 6 40 Q 30 34 50 10 Q 70 34 94 40 L 84 48 L 16 48 Z" fill="#e6ae3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={22} y={48} width={9} height={32} fill="#b5382b" stroke={INK} strokeWidth={4} /><rect x={69} y={48} width={9} height={32} fill="#b5382b" stroke={INK} strokeWidth={4} /><line x1={12} y1={81} x2={88} y2={81} stroke={INK} strokeWidth={8} /></g>;
const River = <g><path d="M 6 34 Q 50 14 94 34" fill="none" stroke={INK} strokeWidth={15} /><path d="M 6 34 Q 50 14 94 34" fill="none" stroke="#dcd8cd" strokeWidth={6} /><line x1={30} y1={28} x2={30} y2={58} stroke={INK} strokeWidth={9} /><line x1={70} y1={28} x2={70} y2={58} stroke={INK} strokeWidth={9} />{[58, 74].map((y) => <path key={y} d={`M 4 ${y} q 11.5 -10 23 0 t 23 0 t 23 0 t 23 0`} fill="none" stroke="#1a8f9c" strokeWidth={8} strokeLinecap="round" />)}</g>;
const ROWS = [
  { at: B.c5_bh - 0.18, name: 53.12, icon: Train, text: "Có tàu chạy", to: "BẠCH HỔ", bg: BH_ },
  { at: B.c5_dv - 0.02, name: 55.02, icon: Pav, text: "6 vọng lâu", to: "DÃ VIÊN", bg: DV },
  { at: B.c5_kl - 0.02, name: 57.12, icon: River, text: "Sông Kẻ Vạn", to: "KIM LONG", bg: KL },
] as const;

export const Chapter5: React.FC = () => {
  const t = useT(), { end } = CH.c5, at = 51.5;
  if (t < at || t >= end + 0.5) return null; // the card stays up to the last frame: the video stops here
  const row = 104, h = ROWS.reduce((n, q) => n + row * ramp(t, q.at - 0.1, 0.22), 0);
  return (
    <>
      <Put x={W / 2} y={252} ay={0} o={win(t, at, end + 1, 0.1)} s={0.74 + 0.26 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "0"), width: 900, overflow: "hidden" }}>
        <div style={{ ...body(38, PAPER), background: INK, padding: "8px 22px 10px", textAlign: "center" }}>Nhớ nhanh ba cây cầu</div>
        <div style={{ height: h, overflow: "hidden" }}>
          {ROWS.map((q) => (
            <div key={q.to} style={{ height: row, display: "flex", alignItems: "center", padding: "0 20px 0 18px", boxSizing: "border-box", borderTop: q === ROWS[0] ? "none" : `4px solid ${INK}`, opacity: clamp01((t - q.at) / 0.1) }}>
              <svg width={84} height={84} viewBox="0 0 100 100">{q.icon}</svg>
              <div style={{ ...body(44, INK), marginLeft: 16, flex: 1, whiteSpace: "nowrap" }}>{q.text}</div>
              <div style={{ ...display(54, PAPER), background: q.bg, border: `5px solid ${INK}`, borderRadius: 14, padding: "10px 20px 3px", opacity: clamp01((t - q.name) / 0.08), transform: `scale(${0.5 + 0.5 * pop(t, q.name, 11, 230)})` }}>{q.to}</div>
            </div>
          ))}
        </div>
      </Put>
      {T_PAV.map((at2, i) => { const s = shotOf("c5b"), n = [0, 3, 1, 4, 2, 5][i], p = pj(s, t, pavilionTop(n)); return t < at2 || t >= s.b || t < s.a ? null : (
        <Put key={i} x={p.x} y={p.y - 34} s={(0.3 + 0.7 * pop(t, at2, 11, 240)) * [1, 1, 0.8, 0.8, 0.66, 0.66][i]} style={{ ...display(54, PAPER), background: DV, border: `6px solid ${INK}`, borderRadius: 999, width: 78, height: 78, textAlign: "center", boxSizing: "border-box", paddingTop: 11 }}>{i + 1}</Put>
      ); })}
    </>
  );
};

export const Chapters: React.FC = () => <><Chapter1 /><Chapter2 /><Chapter3 /><Chapter4 /><Chapter5 /></>;


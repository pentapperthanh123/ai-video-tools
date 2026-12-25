// EP07 text layer. Colours keep their meaning: salt water dark blue, fresh water green, flood brown, repairs gold.
import React from "react";
import { INK } from "../../tokens";
import { clamp01, ramp } from "../../three/spec";
import { BLUE, body, Dim, display, GOLD, GREEN, PAPER, Pill, pj, pop, Put, Stamp, Svg, useT, W, win } from "../../sheet/kit";
import { Arrow, Big, NameBoard, Tag } from "../../sheet/plus";
import { bayX } from "../../three/sets/thaoLongDam";
import { cutAt, TL } from "../../three/sets/thaoLong";
import { BEATS as B } from "./beats";
import { T_BAY, T_FIX, T_NEW } from "./counts";
import { bikeX, shotOf } from "./shots";
import { CH } from "./ui";

const SALT = "#2450a8", FRESH = "#12806c", MUD = "#8a5526", RED = "#c23f31", NEW = "#1f86cc";

export const Chapter1: React.FC = () => {
  const t = useT(), { end } = CH.c1;
  if (t >= end + 0.3) return null;
  const a = shotOf("c1a"), b = shotOf("c1b"), c = shotOf("c1c"), d = shotOf("c1d"), e = shotOf("c1e");
  return (
    <>
      <Big at={B.c1_15} until={a.b} y={330} size={176} r={-2}>15</Big>
      <Big at={1.18} until={a.b} y={498} size={104} r={-2}>CÁNH CỬA THÉP</Big>
      <Dim shot={b} at={B.c1_30 - 0.1} until={b.b} a={[bayX(7) - 15.7, 0.1, 14.6]} b={[bayX(7) + 15.7, 0.1, 14.6]} color="#ffffff" width={10} />
      <Big at={B.c1_30} until={b.b} y={360} size={140} r={-2}>HƠN 30 m</Big>
      <Pill x={W / 2} y={502} at={B.c1_30 + 0.1} until={b.b} size={44} bg={GOLD} fg={INK}>Bề rộng mỗi cánh cửa</Pill>
      <Big at={B.c1_ram} until={c.b} y={340} size={92} r={-2}>NẰM RẠP DƯỚI NƯỚC</Big>
      <Tag shot={c} at={4.75} until={c.b} world={cutAt(0, -2.9, 9.4)} size={46} bg={GOLD} dir="up" far={330} dx={70}>CÁNH CỬA</Tag>
      <NameBoard y={390} until={d.b} names={[{ at: B.c1_ten, text: "ĐẬP THẢO LONG", bg: BLUE }]} w={900} size={96} />
      <NameBoard y={350} until={end} names={[{ at: e.a + 0.02, text: "CÂY CẦU", bg: INK }, { at: B.c1_gac - 0.14, text: "GÁC CỬA SÔNG", sub: "Kiêm thêm việc", bg: BLUE }]} w={800} size={92} />
    </>
  );
};

/** number of a bay on the water in front of it */
const BayNumbers: React.FC = () => {
  const t = useT(), s = shotOf("c2b");
  if (t < T_BAY[0] || t >= s.b) return null;
  return <>{T_BAY.map((_, k) => 14 - k).map((i) => {
    const p = pj(s, t, [bayX(i), 1, 28]), q = pj(s, t, [bayX(i) + 34.5, 1, 28]);
    const bayW = Math.hypot(q.x - p.x, q.y - p.y);
    const size = Math.max(20, Math.min(54, bayW * 0.44));
    const d = size * 1.28, bw = Math.max(2.5, size * 0.085);
    return t < T_BAY[i] || !p.on ? null : (
      <Put key={i} x={p.x} y={p.y} s={0.72 + 0.28 * pop(t, T_BAY[i], 14, 340)} style={{
        ...display(size * 0.78, PAPER),
        background: BLUE, border: `${bw.toFixed(1)}px solid ${INK}`, borderRadius: 999,
        width: d, height: d, display: "flex", alignItems: "center", justifyContent: "center",
        boxSizing: "border-box", lineHeight: 1,
      }}>{i + 1}</Put>
    );
  })}</>;
};

export const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const a = shotOf("c2a"), b = shotOf("c2b"), b2 = shotOf("c2b2"), f = shotOf("c2c"), g = shotOf("c2d"), l = shotOf("c2e");
  const lane = (z: number, x0: number, x1: number) => { const p = pj(a, t, [x0, 6.2, z]), q = pj(a, t, [x1, 6.2, z]); return { p, q }; };
  const L1 = lane(9.5, -205, -150), L2 = lane(-9.5, -150, -205);
  return (
    <>
      <Dim shot={a} at={B.c2_571 - 0.05} until={a.b} a={[TL.X0, 6, 17]} b={[TL.X1, 6, 17]} color="#ffffff" width={11} />
      <Big at={B.c2_571} until={a.b} y={330} size={168} r={-2}>571 m</Big>
      <Stamp x={W / 2} y={498} at={B.c2_lan} until={a.b} size={72} color={BLUE} r={-3}>2 LÀN XE</Stamp>
      {t >= B.c2_lan && t < a.b ? [L1, L2].map(({ p, q }, i) => <Arrow key={i} at={B.c2_lan + 0.1 + 0.12 * i} until={a.b} x0={p.x} y0={p.y} x1={q.x} y1={q.y} bend={0} color={i ? GOLD : PAPER} th={12} />) : null}
      <Big at={14.99} until={b.b} y={330} size={108} r={-2}>15 KHOANG CỐNG</Big>
      <BayNumbers />
      <Big at={15.95} until={b2.b} y={330} size={96} r={-2}>1 KHOANG = 1 CỬA</Big>
      <Pill x={W / 2} y={300} at={17.47} until={f.b} size={46} bg={GOLD} fg={INK}>Đề xuất xây đập sau</Pill>
      <Big at={B.c2_1999} until={f.b} y={428} size={110} r={-2}>LŨ LỊCH SỬ</Big>
      <Stamp x={W / 2} y={594} at={19.41} until={f.b} size={124} color={RED} r={-4}>1999</Stamp>
      <Pill x={W / 2} y={310} at={B.c2_2008} until={g.b} size={52} bg={INK} fg={PAPER}>Vận hành từ</Pill>
      <Big at={21.21} until={g.b} y={448} size={180} color={GOLD} r={-2}>2008</Big>
      <Pill x={W / 2} y={310} at={23.32} until={end} size={48} bg={GOLD} fg={INK}>Lối đi riêng cho tàu thuyền</Pill>
      <Tag shot={l} at={B.c2_au - 0.1} until={end} world={[TL.LOCK - 1.6, 0.2, 22]} size={72} bg={BLUE} fg={PAPER} dir="down" far={180} dx={-110}>ÂU THUYỀN</Tag>
    </>
  );
};

export const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c"), d = shotOf("c3d"), e = shotOf("c3e");
  const flow = (x: number, z0: number, z1: number) => [pj(e, t, [x, 0, z0]), pj(e, t, [x, 0, z1])] as const;
  return (
    <>
      <Pill x={W / 2} y={300} at={25.46} until={a.b} size={50} bg={GOLD} fg={INK}>Mùa khô</Pill>
      <Tag shot={a} at={B.c3_man} until={a.b} world={(q) => [40, 0, 96 - (130 * (Math.min(q, 27.9) - 25.4)) / 2.7]} size={66} bg={SALT} fg={PAPER} dir="down" far={120} dx={-120}>NƯỚC MẶN</Tag>
      <Tag shot={a} at={26.36} until={a.b} world={[60, 0, 200]} size={46} bg={PAPER} dir="up" far={90} dx={-40}>PHÁ TAM GIANG</Tag>
      <Tag shot={b} at={B.c3_xilanh} until={b.b} world={cutAt(6, -1.5, 11.2)} size={56} bg={RED} fg={PAPER} dir="up" far={430} dx={-150}>XI LANH THỦY LỰC</Tag>
      <Big at={B.c3_dung} until={b.b} y={330} size={122} r={-2}>DỰNG LÊN!</Big>
      <Tag shot={c} at={30.13} until={30.98} world={[-183, 0, 13]} size={52} bg={SALT} fg={PAPER} dir="down" far={250} dx={10}>NƯỚC MẶN</Tag>
      <Tag shot={c} at={31.2} until={c.b} world={[-258, 0, -72]} size={60} bg={FRESH} fg={PAPER} dir="up" far={90} dx={0}>NƯỚC NGỌT</Tag>
      <Tag shot={c} at={31.79} until={c.b} world={[-372, 3.4, -110]} size={48} bg={GOLD} dir="up" far={180} dx={40}>RUỘNG ĐỒNG</Tag>
      <Pill x={W / 2} y={300} at={B.c3_lu} until={d.b} size={50} bg={MUD} fg={PAPER}>Mùa lũ</Pill>
      <Big at={B.c3_nam} until={d.b} y={426} size={120} r={-2}>CỬA NẰM XUỐNG</Big>
      <Big at={B.c3_thoat} until={end} y={340} size={118} r={-2}>THOÁT RA BIỂN</Big>
      {t >= B.c3_thoat ? [-32, 14, 58].map((x, i) => { const [p, q] = flow(x, -70, 105); return <Arrow key={x} at={B.c3_thoat - 0.1 + i * 0.07} until={end} x0={p.x} y0={p.y} x1={q.x} y1={q.y} bend={0} color={PAPER} th={16} />; }) : null}
    </>
  );
};

// ---------------------------------------------------------------- three jobs at once
const ICONS = [
  { at: B.c4_sua, text: "SỬA", bg: GOLD, fg: INK, d: <g transform="rotate(45 50 50)"><path d="M 40 34 L 40 92 Q 50 100 60 92 L 60 34 Q 74 26 72 8 L 60 18 L 50 14 L 40 18 L 28 8 Q 26 26 40 34 Z" fill="#c9d3da" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g> },
  { at: B.c4_man, text: "NGĂN MẶN", bg: SALT, fg: PAPER, d: <g><rect x={43} y={16} width={14} height={72} fill="#c9d3da" stroke={INK} strokeWidth={6} />{[40, 58, 76].map((y) => <path key={y} d={`M 96 ${y} q -8 -9 -16 0 t -16 0`} fill="none" stroke={SALT} strokeWidth={8} strokeLinecap="round" />)}{[58, 76].map((y) => <path key={y} d={`M 4 ${y} q 8 -9 16 0 t 16 0`} fill="none" stroke="#25a58c" strokeWidth={8} strokeLinecap="round" />)}</g> },
  { at: B.c4_lu, text: "THOÁT LŨ", bg: MUD, fg: PAPER, d: <g>{[24, 50].map((y) => <path key={y} d={`M 6 ${y} q 9 -11 18 0 t 18 0 t 18 0 L 78 ${y} M 68 ${y - 12} L 84 ${y} L 68 ${y + 12}`} fill="none" stroke={MUD} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />)}<rect x={14} y={74} width={72} height={13} fill="#c9d3da" stroke={INK} strokeWidth={6} /></g> },
] as const;

export const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c"), d = shotOf("c4d"), n = T_NEW.filter((q) => t >= q).length, m = T_FIX.filter((q) => t >= q).length;
  return (
    <>
      <Pill x={W / 2} y={300} at={37.33} until={a.b} size={48} bg={INK} fg={PAPER}>Gần 20 năm ngâm nước mặn</Pill>
      <Stamp x={W / 2} y={440} at={B.c4_gi} until={a.b} size={128} color="#a9501f" r={-5}>GỈ!</Stamp>
      <Big at={39.01} until={b.b} y={330} size={122} r={-2}>CUỐI NĂM 2025</Big>
      <Stamp x={W / 2} y={486} at={40.86} until={b.b} size={92} color={RED} r={-3}>ĐẠI TU</Stamp>
      <Pill x={W / 2} y={300} at={41.38} until={c.b} size={48} bg={INK} fg={PAPER}>Kinh phí</Pill>
      <Big at={B.c4_349 - 0.1} until={c.b} y={420} size={106} r={-2}>GẦN 349 TỶ ĐỒNG</Big>
      {t >= B.c4_6 && t < d.b ? <Put x={286} y={380} s={0.5 + 0.5 * pop(t, B.c4_6, 11, 230)} style={{ background: NEW, border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `8px 10px 0 ${INK}`, width: 440, textAlign: "center", padding: "16px 0 12px" }}><div style={display(150, PAPER)}>{Math.max(1, n)}</div><div style={{ ...body(42, PAPER), marginTop: 6 }}>cửa thay mới</div></Put> : null}
      {t >= B.c4_9 && t < d.b ? <Put x={794} y={380} s={0.5 + 0.5 * pop(t, B.c4_9, 11, 230)} style={{ background: GREEN, border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `8px 10px 0 ${INK}`, width: 440, textAlign: "center", padding: "16px 0 12px" }}><div style={display(150, PAPER)}>{Math.max(1, m)}</div><div style={{ ...body(42, PAPER), marginTop: 6 }}>cửa sửa lại</div></Put> : null}
      <Big at={B.c4_nghi - 0.2} until={end} y={322} size={92} r={-2}>KHÔNG ĐƯỢC NGHỈ</Big>
      {ICONS.map((q, i) => t < q.at || t >= end ? null : (
        <Put key={q.text} x={W / 2 + (i - 1) * 322} y={520} o={win(t, q.at, end, 0.06, 0.14)} s={0.4 + 0.6 * pop(t, q.at, 11, 230)} style={{ width: 300, background: PAPER, border: `6px solid ${INK}`, borderRadius: 22, boxShadow: `7px 8px 0 ${INK}`, overflow: "hidden", textAlign: "center" }}>
          <svg width={150} height={150} viewBox="0 0 100 100" style={{ display: "block", margin: "14px auto 10px", overflow: "visible" }}>{q.d}</svg>
          <div style={{ ...display(46, q.fg), background: q.bg, borderTop: `6px solid ${INK}`, padding: "12px 0 5px", whiteSpace: "nowrap" }}>{q.text}</div>
        </Put>
      ))}
    </>
  );
};

/** a line that points from the wheels down to the door */
const Below: React.FC = () => {
  const t = useT(), s = shotOf("c5b"), at = 55.0;
  if (t < at || t >= s.b) return null;
  const x = bikeX(t), p = pj(s, t, [x, 5.4, 6]), q = pj(s, t, [x, 1.4, 7]), k = ramp(t, at, 0.3);
  return <Svg o={clamp01((t - at) / 0.1)}><line x1={p.x} y1={p.y} x2={p.x + (q.x - p.x) * k} y2={p.y + (q.y - p.y) * k} stroke={PAPER} strokeWidth={14} strokeDasharray="4 26" strokeLinecap="round" /></Svg>;
};

export const Chapter5: React.FC = () => {
  const t = useT(), { end } = CH.c5, a = shotOf("c5a"), b = shotOf("c5b"), stay = end + 1.2;
  if (t < CH.c5.start - 0.1 || t >= end + 0.5) return null; // the closing line stays up to the last frame
  return (
    <>
      <Pill x={W / 2} y={300} at={B.c5_2027 - 0.3} until={a.b} size={52} bg={INK} fg={PAPER}>Dự kiến xong</Pill>
      <Big at={B.c5_2027} until={a.b} y={430} size={122} r={-2}>CUỐI NĂM 2027</Big>
      <Pill x={W / 2} y={300} at={53.59} until={54.5} size={54} bg={INK} fg={PAPER}>Qua đập Thảo Long</Pill>
      <Big at={B.c5_banhxe} until={b.b} y={330} size={88} r={-2}>NGAY DƯỚI BÁNH XE</Big>
      <Below />
      <Big at={b.b + 0.02} until={stay} y={330} size={118} r={-2}>15 CÁNH CỬA</Big>
      <Big at={B.c5_canh} until={stay} y={486} size={118} r={-2}>CANH NƯỚC</Big>
    </>
  );
};

export const Chapters: React.FC = () => <><Chapter1 /><Chapter2 /><Chapter3 /><Chapter4 /><Chapter5 /></>;

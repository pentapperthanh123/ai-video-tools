// EP01 · chương 2: lớp bản vẽ (blueprint) phủ lên cảnh 3D, kích thước bám theo máy quay, phép đếm trụ/mố/nhịp và 12 vày.
import React from "react";
import { TT, TT_ANCHOR, archY, ttMid, ttX } from "../../three/sets/truongTien";
import { clamp01, ShotSpec, V3 } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_ABUT, T_PIER, T_SPAN, T_VAY } from "./counts";
import { TZ_IN } from "./set";
import { EX12, shotOf } from "./shots";
import { BLUE, body, box, CH, CORAL, display, drift, GOLD, H, Ink, LINE, PAPER, Pill, Pin, pj, pop, Put, ramp, Sheet, Slots, Svg, useT, W, win } from "./ui";

const RED = "#ef4b3a", VIO = "#8a55e6";

// ---------------------------------------------------------------- blueprint lens
type Lens = { l: number; r: number; top: number; edge: "x" | "y" | null };
const lensAt = (t: number): Lens | null => {
  const a0 = CH.c2.start - 0.12, a1 = B.c2_gac - 0.1, b0 = B.c2_moi_nhip - 0.06, b1 = B.c2_ngo - 0.05;
  if (t >= a0 && t < a1 + 0.5) return { l: ramp(t, a1, 0.5), r: ramp(t, a0, 0.65), top: 0, edge: t < a0 + 0.65 || t > a1 ? "x" : null };
  if (t >= b0 && t < b1 + 0.5) return { l: ramp(t, b1, 0.5), r: 1, top: 1 - ramp(t, b0, 0.5), edge: t < b0 + 0.5 ? "y" : t > b1 ? "x" : null };
  return null;
};
/** Lives outside <Sheet>: the sheet is scaled, which isolates it, and a blend inside it could not reach the 3D picture. */
export const BlueprintLens: React.FC<{ readonly u: number }> = ({ u }) => {
  const t = useT(), l = lensAt(t);
  if (!l || l.r - l.l < 0.002) return null;
  const x = l.l * W, w = (l.r - l.l) * W, y = l.top * H, h = H - y, gx = -((t * 14) % 60);
  const edgeX = l.l > 0.001 ? x : x + w, rect = { position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u } as const;
  return (
    <>
      <div style={{ ...rect, backdropFilter: "grayscale(1) invert(1) contrast(1.6) brightness(0.8)" }} />
      <div style={{ ...rect, background: BLUE, mixBlendMode: "color" }} />
      <Sheet u={u}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: "linear-gradient(180deg, rgba(12,44,104,0.5), rgba(16,60,132,0.16) 38%, rgba(10,38,92,0.42))" }}>
        <svg width={W} height={H} style={{ position: "absolute", left: -x, top: -y }}>
          {Array.from({ length: 21 }, (_, i) => <line key={`v${i}`} x1={i * 60 + gx} y1={0} x2={i * 60 + gx} y2={H} stroke={LINE} strokeWidth={(i + Math.floor((t * 14) / 60)) % 5 === 0 ? 2.4 : 1} opacity={0.2} />)}
          {Array.from({ length: 33 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 60} x2={W} y2={i * 60} stroke={LINE} strokeWidth={i % 5 === 0 ? 2.4 : 1} opacity={0.2} />)}
        </svg>
      </div>
      {l.edge === "x" ? <div style={{ position: "absolute", left: edgeX - 7, top: 0, width: 14, height: H, background: "#9fe3ff", boxShadow: "0 0 34px 12px rgba(140,220,255,0.85)" }} /> : null}
      {l.edge === "y" ? <div style={{ position: "absolute", left: 0, top: y - 7, width: W, height: 14, background: "#9fe3ff", boxShadow: "0 0 34px 12px rgba(140,220,255,0.85)" }} /> : null}
      </Sheet>
    </>
  );
};

// ---------------------------------------------------------------- dimension line between two world points
const Dim: React.FC<{ shot: ShotSpec; a: V3; b: V3; from?: readonly [V3, V3]; k: number; o: number; color?: string; width?: number }> = ({ shot, a, b, from, k, o, color = LINE, width = 6 }) => {
  const t = useT();
  if (o <= 0 || k <= 0.001) return null;
  const A = pj(shot, t, a), E = pj(shot, t, b), Bx = A.x + (E.x - A.x) * k, By = A.y + (E.y - A.y) * k;
  const len = Math.hypot(E.x - A.x, E.y - A.y) || 1, ux = (E.x - A.x) / len, uy = (E.y - A.y) / len, q = 26;
  const head = (x: number, y: number, s: number) => `M ${x} ${y} L ${x + s * (ux * q) - uy * q * 0.42} ${y + s * (uy * q) + ux * q * 0.42} L ${x + s * (ux * q) + uy * q * 0.42} ${y + s * (uy * q) - ux * q * 0.42} Z`;
  const tick = (x: number, y: number) => <line x1={x - uy * 24} y1={y + ux * 24} x2={x + uy * 24} y2={y - ux * 24} stroke={color} strokeWidth={width} />;
  return (
    <Svg o={o}>
      {from ? from.map((p, i) => { const s = pj(shot, t, p), e = i ? E : A; return i && k < 0.98 ? null : <line key={i} x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke={color} strokeWidth={3} strokeDasharray="10 9" opacity={0.85} />; }) : null}
      <line x1={A.x} y1={A.y} x2={Bx} y2={By} stroke={INK} strokeWidth={width + 6} strokeLinecap="round" opacity={0.55} />
      <line x1={A.x} y1={A.y} x2={Bx} y2={By} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={head(A.x, A.y, 1)} fill={color} />{tick(A.x, A.y)}
      <path d={head(Bx, By, -1)} fill={color} />{k > 0.98 ? tick(E.x, E.y) : null}
    </Svg>
  );
};

const Figure: React.FC<{ x: number; y: number; at: number; until: number; size: number; r?: number; children: React.ReactNode; sub?: string }> = ({ x, y, at, until, size, r = 0, children, sub }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} o={win(t, at, until)} s={0.6 + 0.4 * pop(t, at)} r={r + drift(t, 0.5, 2.7)} style={{ textAlign: "center", background: "#0f3b86", border: `6px solid ${LINE}`, borderRadius: 18, padding: "10px 30px 6px", boxShadow: `9px 10px 0 ${INK}` }}>
      <div style={{ ...display(size, PAPER) }}>{children}</div>
      {sub ? <div style={{ ...body(30, "#bfe4ff"), marginTop: -4, paddingBottom: 8 }}>{sub}</div> : null}
    </Put>
  );
};

// ---------------------------------------------------------------- 2a khung tên + 402,6 m
const TitleBlock: React.FC = () => {
  const t = useT(), a = CH.c2.start + 0.25, b = B.c2_hop_dong + 0.05;
  if (t < a || t >= b) return null;
  const cells = [["VẬT LIỆU", "thép", B.c2_thep], ["DÁNG", "vành lược", B.c2_luoc], ["BẮC QUA", "sông Hương", B.c2_song]] as const;
  return (
    <Put x={W / 2} y={262} ay={0} w={W - 80} o={win(t, a, b)} s={0.96 + 0.04 * pop(t, a)} style={{ border: `5px solid ${LINE}`, background: "rgba(13,50,118,0.82)", color: PAPER, boxShadow: `9px 10px 0 ${INK}` }}>
      <div style={{ ...display(56, PAPER), textAlign: "center", borderBottom: `4px solid ${LINE}`, padding: "12px 0 2px" }}>CẦU TRƯỜNG TIỀN</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr 1.25fr" }}>
        {cells.map(([k, v, at], i) => {
          const p = pop(t, at - 0.03, 12, 220);
          return (
            <div key={k} style={{ borderLeft: i ? `4px solid ${LINE}` : undefined, padding: "10px 18px 12px", minHeight: 104, boxSizing: "border-box", background: p > 0 ? `rgba(246,196,69,${0.34 * Math.max(0, 1 - (t - at) / 0.7)})` : undefined }}>
              <div style={{ ...body(24, "#a9d6ff"), letterSpacing: 2 }}>{k}</div>
              <div style={{ ...display(47, GOLD), opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 26}px)` }}>{v}</div>
            </div>
          );
        })}
      </div>
    </Put>
  );
};
const metres = (v: number) => v.toFixed(1).replace(".", ",");

const Length: React.FC = () => {
  const t = useT(), shot = shotOf("c2a"), at = B.c2_dai - 0.18;
  const roll = clamp01((t - B.c2_dai) / (B.c2_dai_xong - B.c2_dai - 0.25)), v = 402.6 * (1 - Math.pow(1 - roll, 2.2));
  const o = win(t, at, shot.b + 0.02);
  return (
    <>
      <Dim shot={shot} a={[ttX(0), 0.4, -20]} b={[ttX(6), 0.4, -20]} from={[[ttX(0), TT.DECK, -5], [ttX(6), TT.DECK, -5]]} k={ramp(t, at, 1.25)} o={o} color={GOLD} width={8} />
      <Figure x={318} y={1090} at={B.c2_dai} until={shot.b + 0.02} size={138}><span style={{ color: roll >= 1 ? GOLD : PAPER }}>{metres(v)} m</span></Figure>
    </>
  );
};

// ---------------------------------------------------------------- 2b trục năm 1897 → 1900
const Years: React.FC = () => {
  const t = useT(), a = B.c2_hop_dong, b = B.c2_gac;
  if (t < a || t >= b) return null;
  const x0 = 190, x1 = 850, y = 372, k = ramp(t, B.c2_1897 + 0.2, B.c2_1900 - B.c2_1897), o = win(t, a, b);
  const node = (x: number, at: number, year: string, label: string) => {
    const s = pop(t, at, 12, 210);
    return (
      <>
        <Put x={x} y={y - 78} s={s}><Ink size={104} color={GOLD}>{year}</Ink></Put>
        <Put x={x} y={y} s={0.4 + 0.6 * s} style={{ width: 44, height: 44, borderRadius: 99, background: GOLD, border: `7px solid ${INK}`, boxShadow: `0 0 0 5px ${LINE}` }} />
        <Put x={x} y={y + 62} s={s} style={{ ...body(36, PAPER), background: "#0f3b86", border: `4px solid ${LINE}`, borderRadius: 12, padding: "3px 18px" }}>{label}</Put>
      </>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Svg>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={LINE} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" opacity={0.8} />
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * k} y2={y} stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
        {[1, 2].map((i) => <line key={i} x1={x0 + ((x1 - x0) * i) / 3} y1={y - 16} x2={x0 + ((x1 - x0) * i) / 3} y2={y + 16} stroke={LINE} strokeWidth={6} strokeLinecap="round" />)}
      </Svg>
      {node(x0, B.c2_1897, "1897", "ký hợp đồng")}
      {node(x1, B.c2_1900, "1900", "khánh thành")}
      <Pill x={W / 2} y={524} at={B.c2_vua - 0.05} until={b} size={42} bg={GOLD} fg={INK} r={-2}>đời vua Thành Thái</Pill>
    </div>
  );
};

// ---------------------------------------------------------------- 2c 5 trụ + 2 mố = 6 nhịp
const Equation: React.FC = () => {
  const t = useT(), a = B.c2_tru - 0.1, b = B.c2_moi_nhip + 0.02;
  if (t < a || t >= b) return null;
  const chip = (at: number, bg: string, n: string, word: string, live: number) => {
    const s = pop(t, at, 11, 220);
    return (
      <div style={{ transform: `scale(${0.4 + 0.6 * s})`, opacity: Math.min(1, s * 2), background: bg, border: `6px solid ${INK}`, borderRadius: 18, padding: "12px 20px 2px", boxShadow: `7px 8px 0 ${INK}`, display: "flex", gap: 13, alignItems: "baseline" }}>
        <span style={display(94, INK)}>{live > 0 ? live : n}</span><span style={display(56, INK)}>{word}</span>
      </div>
    );
  };
  const op = (at: number, c: string) => <div style={{ opacity: Math.min(1, pop(t, at) * 2), transform: `scale(${0.4 + 0.6 * pop(t, at)})` }}><Ink size={84}>{c}</Ink></div>;
  const n = (xs: readonly number[]) => Math.max(1, xs.filter((x) => t >= x).length);
  return (
    <Put x={W / 2} y={352} o={win(t, a, b, 0.05)} r={-1 + drift(t, 0.4, 2.8)} style={{ display: "flex", alignItems: "center", gap: 15 }}>
      {chip(B.c2_tru - 0.05, GOLD, "5", "TRỤ", n(T_PIER))}
      {op(B.c2_mo - 0.08, "+")}
      {chip(B.c2_mo, CORAL, "2", "MỐ", n(T_ABUT))}
      {op(B.c2_sau_nhip - 0.12, "=")}
      {chip(B.c2_sau_nhip - 0.05, PAPER, "6", "NHỊP", n(T_SPAN))}
    </Put>
  );
};
const CountLabels: React.FC = () => {
  const shot = shotOf("c2c"), end = B.c2_moi_nhip, far = (i: number) => Math.max(32, 52 - i * 4);
  return (
    <>
      {T_PIER.map((x, i) => <Pin key={`p${i}`} shot={shot} at={x} until={end} world={[ttX(i + 1), 1.2, 8.6]} size={far(i + 1)} bg={GOLD} lift={34} down>{i + 1}</Pin>)}
      <Pin shot={shot} at={T_ABUT[0]} until={end} world={[ttX(0) - 4, 6, 7]} size={42} bg={CORAL} lift={74} dx={-120}>MỐ BỜ NAM</Pin>
      <Pin shot={shot} at={T_ABUT[1]} until={end} world={[ttX(6) + 2, 7, 6]} size={38} bg={CORAL} lift={188} ax={0.97}>MỐ BỜ BẮC</Pin>
      {T_SPAN.map((x, i) => <Pin key={`s${i}`} shot={shot} at={x} until={end} world={TT_ANCHOR.spanTop(i + 1)} size={far(i)} bg={PAPER} lift={24}>{i + 1}</Pin>)}
    </>
  );
};

// ---------------------------------------------------------------- 2d, 2e kích thước 67 m và 6 m
const SpanWidth: React.FC = () => {
  const t = useT(), shot = shotOf("c2d"), at = B.c2_moi_nhip + 0.25, o = win(t, at, shot.b + 0.02);
  return (
    <>
      <Dim shot={shot} a={[ttX(2), 22, 4]} b={[ttX(3), 22, 4]} from={[[ttX(2), TT.DECK, 4], [ttX(3), TT.DECK, 4]]} k={ramp(t, at, 0.7)} o={o} color={GOLD} width={8} />
      <Figure x={W / 2} y={505} at={B.c2_67 - 0.05} until={shot.b + 0.02} size={138} sub="một nhịp"><span style={{ color: "#a9d6ff", fontSize: 92 }}>≈</span> 67 m</Figure>
    </>
  );
};
const DeckWidth: React.FC = () => {
  const t = useT(), shot = shotOf("c2e"), at = B.c2_mat_cau + 0.2, o = win(t, at, shot.b + 0.02), x = -28;
  return (
    <>
      <Dim shot={shot} a={[x, TT.DECK + 1.2, -TZ_IN + 0.4]} b={[x, TT.DECK + 1.2, TZ_IN - 0.4]} k={ramp(t, at, 0.55)} o={o} color={GOLD} width={9} />
      <Figure x={W / 2} y={452} at={B.c2_6m - 0.05} until={shot.b + 0.02} size={138} sub="mặt cầu hồi đó">6 m</Figure>
    </>
  );
};

// ---------------------------------------------------------------- 2f hai vòng thép
const TwoRows: React.FC = () => {
  const t = useT(), shot = shotOf("c2f"), ex = 13 * ramp(t, B.c2_nhip_nao - 0.05, 0.9);
  const top = (i: number, side: 1 | -1): V3 => [ttMid(i), archY(0.5) + 0.6, side * (TZ_IN + ex)];
  return (
    <>
      <Pin shot={shot} at={B.c2_hai_vong} until={shot.b} world={top(2, 1)} size={52} bg={RED} fg={PAPER} lift={70} dx={40}>VÒNG 1</Pin>
      <Pin shot={shot} at={B.c2_hai_vong + 0.28} until={shot.b} world={top(3, -1)} size={52} bg={VIO} fg={PAPER} lift={52} dx={-40}>VÒNG 2</Pin>
      <Put x={W / 2} y={318} o={win(t, B.c2_nhip_nao, B.c2_vay)} s={0.7 + 0.3 * pop(t, B.c2_nhip_nao)} r={-1.5 + drift(t, 0.5, 2.6)} style={{ ...box(PAPER), padding: "14px 34px 4px" }}>
        <span style={display(66)}>1 nhịp = <span style={{ color: RED }}>2</span> vòng thép</span>
      </Put>
    </>
  );
};

// ---------------------------------------------------------------- 2g vày, vài ← vì
const Words: React.FC = () => {
  const t = useT(), a = B.c2_vay - 0.05, b = B.c2_nhan;
  if (t < a || t >= b) return null;
  const tile = (x: number, y: number, at: number, word: string, bg: string, size: number, r: number) => (
    <Put x={x} y={y} s={pop(t, at, 11, 220)} r={r + drift(t, 0.8, 2.4, x)} style={{ ...box(bg), padding: "22px 40px 4px" }}><span style={display(size)}>{word}</span></Put>
  );
  const k = ramp(t, B.c2_vi + 0.12, 0.45);
  const arrow = (x: number, dir: number) => {
    const x0 = W / 2 + dir * 118, y0 = 372, xe = x - dir * 6, ye = 492, mx = x0 + dir * 96, my = 392;
    const q = (v: number) => { const u = 1 - v; return [u * u * x0 + 2 * u * v * mx + v * v * xe, u * u * y0 + 2 * u * v * my + v * v * ye] as const; };
    const [px, py] = q(k);
    return <g key={dir}><path d={`M ${x0} ${y0} Q ${mx} ${my} ${xe} ${ye}`} pathLength={1} strokeDasharray={`${k} 2`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d={`M ${x0} ${y0} Q ${mx} ${my} ${xe} ${ye}`} pathLength={1} strokeDasharray={`${k} 2`} fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />{k > 0.05 ? <circle cx={px} cy={py} r={13} fill={GOLD} stroke={INK} strokeWidth={5} /> : null}</g>;
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: win(t, a, b) }}>
      <Svg o={k > 0 ? 1 : 0}>{arrow(250, -1)}{arrow(830, 1)}</Svg>
      {tile(292, 580, B.c2_vay - 0.03, "VÀY", GOLD, 158, -4)}
      <Put x={W / 2} y={592} s={pop(t, B.c2_vai - 0.08)}><Ink size={96}>=</Ink></Put>
      {tile(788, 580, B.c2_vai - 0.03, "VÀI", PAPER, 158, 4)}
      {tile(W / 2, 344, B.c2_vi - 0.03, "VÌ", "#a9d6ff", 128, -2)}
      <Pill x={W / 2} y={722} at={B.c2_vi + 0.55} until={b} size={36} bg={INK}>như bánh chì → bánh giầy</Pill>
    </div>
  );
};

// ---------------------------------------------------------------- 2h đếm 12 vày
const Twelve: React.FC = () => {
  const t = useT(), shot = shotOf("c2h"), end = CH.c2.end, hero = B.c2_12 - 0.04;
  if (t < shot.a || t >= end) return null;
  const ex = EX12, un = 1.2 * ramp(t, B.c2_nhan - 0.1, 0.55);
  const cap = (n: number): V3 => {
    const side = n % 2 ? 1 : -1, h = 5.2; // middle of the unfolded arch
    return [ttMid(Math.ceil(n / 2)), TT.DECK + 0.4 + h * Math.cos(un), side * (TZ_IN + ex + h * Math.sin(un))];
  };
  const shown = T_VAY.filter((x) => t >= x).length, big = pop(t, hero, 10, 230, 0.8);
  return (
    <>
      {T_VAY.map((x, i) => {
        const p = pj(shot, t, cap(i + 1)), s = pop(t, x, 11, 240), size = Math.max(34, 78 - Math.floor(i / 2) * 9);
        return t < x || t >= hero + 0.1 ? null : <Put key={i} x={p.x} y={p.y} s={s} style={{ ...display(size, PAPER), background: i % 2 ? VIO : RED, border: `5px solid ${INK}`, borderRadius: 99, minWidth: size * 1.25, height: size * 1.25, textAlign: "center", lineHeight: `${size * 1.42}px`, boxSizing: "border-box", boxShadow: `4px 5px 0 ${INK}` }}>{i + 1}</Put>;
      })}
      <Put x={W / 2} y={330} o={win(t, B.c2_nhan, hero + 0.05)} s={0.7 + 0.3 * pop(t, B.c2_nhan)} r={-1.5} style={{ ...box(PAPER), padding: "14px 34px 4px" }}>
        <span style={display(70)}>6 nhịp × <span style={{ color: RED }}>2</span> bên</span>
      </Put>
      {t >= hero ? (
        <>
          <Put x={W / 2} y={470} s={big * (1 + drift(t, 0.012, 1.1))} r={-3}><Ink size={150} color={PAPER}>6 × 2 =</Ink></Put>
          <Put x={W / 2} y={672} s={pop(t, hero + 0.1, 10, 220, 0.8) * (1 + drift(t, 0.015, 1.1))} r={-3}><Ink size={232} color={GOLD}>12 VÀY</Ink></Put>
          <Put x={W / 2} y={930} s={0.7 + 0.3 * pop(t, hero + 0.18)} o={win(t, hero + 0.18, end + 1)} r={1.2} style={{ ...box(PAPER, INK, "22px 30px 20px") }}>
            <Slots filled={(n) => ({ k: n > shown ? 0 : pop(t, hero + 0.2 + ((n - 1) % 6) * 0.045), color: n <= 6 ? RED : VIO })} hint={() => 0} />
          </Put>
        </>
      ) : null}
    </>
  );
};

export const Chapter2: React.FC = () => {
  const t = useT();
  if (t < CH.c2.start - 0.2 || t >= CH.c2.end + 0.1) return null;
  return (
    <>
      <TitleBlock />
      <Length />
      <Years />
      <CountLabels />
      <Equation />
      <SpanWidth />
      <DeckWidth />
      <TwoRows />
      <Words />
      <Twelve />
    </>
  );
};

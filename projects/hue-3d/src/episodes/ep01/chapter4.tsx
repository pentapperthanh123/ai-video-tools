// EP01 · chương 4: tờ lịch lật tới 11/9/1904, bão cuốn bốn vài cầu, mặt cầu đúc lại bằng bê tông cốt thép, rồi câu hát
// có ba tiếng bắt vần được nối bằng một vệt sáng chạy đúng theo giọng đọc.
import React, { useLayoutEffect, useRef, useState } from "react";
import { TT, TT_ANCHOR, ttMid } from "../../three/sets/truongTien";
import { clamp01, lerp, V3 } from "../../three/spec";
import { FONT_DISPLAY, INK } from "../../tokens";
import VO from "@projects/hue-3d/episodes/ep01/out/vo_timing.json";
import { BEATS as B } from "./beats";
import { OldCard } from "./chapter3";
import { Gloom, Gusts, h1, Lightning, Rain } from "./fx";
import { FALL_DUR, FALL_ORDER, T_FALL, T_RHYME, T_TEAR } from "./counts";
import { pourFront, shotOf } from "./shots";
import { Vignettes } from "./vignettes";
import { box, CH, display, drift, GOLD, Ink, OLD, PAPER, Pill, Pin, pop, Put, ramp, RED, sayAt, Stamp, Svg, useT, W, win } from "./ui";

const DECK = TT.DECK + 0.3;

// ---------------------------------------------------------------- 4a tờ lịch 1900 → 11/9/1904
const LEAVES = ["1900", "1901", "1902", "1903", "1904"] as const;

const Leaf: React.FC<{ top: string; big: string; foot?: string; mark?: number; size: number }> = ({ top, big, foot, mark = 0, size }) => (
  <div style={{ position: "absolute", inset: 0, background: PAPER, border: `7px solid ${INK}`, borderRadius: 24, overflow: "hidden", textAlign: "center" }}>
    <div style={{ background: "#c8372d", height: 132, borderBottom: `7px solid ${INK}`, ...display(78, PAPER), lineHeight: "150px" }}>{top}</div>
    <div style={{ ...display(size, foot ? "#c8372d" : INK), lineHeight: 1, marginTop: foot ? 26 : 118 }}>{big}</div>
    {foot ? <div style={{ ...display(56, INK), marginTop: -34 }}><span style={{ background: `linear-gradient(90deg, ${GOLD} ${mark * 100}%, transparent ${mark * 100}%)`, borderRadius: 10, padding: "6px 14px 0" }}>{foot}</span></div> : null}
  </div>
);

const Calendar: React.FC = () => {
  const t = useT(), a = CH.c4.start - 0.02, b = B.c4_cuon - 0.05;
  if (t < a || t >= b) return null;
  const w = 520, h = 560, storm = ramp(t, a, B.c4_bao - a), off = clamp01((t - (B.c4_cuon - 0.55)) / 0.45), torn = T_TEAR.filter((x) => t >= x).length;
  const page = (i: number) => (i < LEAVES.length
    ? <Leaf top="NĂM" big={LEAVES[i]} size={214} />
    : <Leaf top="THÁNG 9" big="11" foot="1904 · GIÁP THÌN" mark={ramp(t, sayAt("ep01-c4-bao-1904", "11/9/1904") + 0.85, 0.4)} size={300} />);
  const land = t >= T_TEAR[4] ? 1 + 0.1 * Math.exp(-(t - T_TEAR[4]) / 0.1) : 1;
  return (
    <Put x={W / 2 - 1100 * off * off} y={640 - 620 * off * off} s={(0.6 + 0.4 * pop(t, a, 14, 150)) * land} r={drift(t, 0.6 + 2.6 * storm, 0.62 - 0.2 * storm) - 70 * off * off} style={{ width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, transform: "translate(15px, 17px)", background: INK, borderRadius: 24 }} />
      <div style={{ position: "absolute", inset: 0, transform: "translate(7px, 8px)", background: OLD, border: `6px solid ${INK}`, borderRadius: 24, boxSizing: "border-box" }} />
      {page(torn)}
      {T_TEAR.map((x, i) => {
        const d = t - x;
        if (d < 0 || d > 0.95) return null;
        const k = d / 0.95, lift = Math.min(1, d / 0.16);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", opacity: clamp01((1 - k) * 4),
            transform: `translate(${-1180 * k * k - 60 * k}px, ${-520 * k + 260 * k * k * h1(i, 2)}px) rotate(${-(60 + 70 * h1(i, 3)) * k * k - 6 * lift}deg) perspective(1200px) rotateX(${38 * lift * (1 - k)}deg) scale(${1 - 0.25 * k})` }}>{page(i)}</div>
        );
      })}
      {[0.24, 0.76].map((u) => <div key={u} style={{ position: "absolute", left: w * u - 17, top: -30, width: 34, height: 74, border: `9px solid ${INK}`, borderRadius: 20, background: "#c3ccd4", boxSizing: "border-box" }} />)}
    </Put>
  );
};

// ---------------------------------------------------------------- 4b bão
/** the typhoon verse: rain and gusts grow with the leaves, the sky clears when the repair starts */
const Storm: React.FC = () => {
  const t = useT(), k = ramp(t, CH.c4.start + 0.25, B.c4_bao - CH.c4.start - 0.1) * (1 - ramp(t, B.c4_sua - 0.08, 0.2));
  return (
    <>
      <Gloom k={0.35 * Math.min(1, k * 3) + 0.65 * k} />
      <Lightning at={B.c4_cuon - 0.25} x={820} to={[640, 880]} seed={4} />
      <Lightning at={T_FALL[1] + 0.12} x={250} to={[420, 760]} seed={9} />
      <Lightning at={T_FALL[3] + 0.1} x={930} to={[800, 700]} seed={14} />
      <Rain k={k} />
      <Gusts from={B.c4_bao - 0.3} to={B.c4_xuong + 0.3} />
    </>
  );
};

const Falling: React.FC = () => {
  const t = useT(), shot = shotOf("c4b"), n = T_FALL.filter((x) => t >= x).length;
  return (
    <>
      {FALL_ORDER.map((s, i) => {
        const k = clamp01((t - T_FALL[i]) / FALL_DUR), top = TT_ANCHOR.spanTop(s), f = k * k;
        const at: V3 = [ttMid(s), lerp(top[1], 6, f), lerp(top[2], 14, f)];
        return <Pin key={s} shot={shot} at={T_FALL[i]} until={shot.b} world={at} size={62} bg={RED} fg={PAPER} lift={40}>{i + 1}</Pin>;
      })}
      <Stamp x={W / 2} y={336} at={B.c4_cuon - 0.25} until={shot.b} size={112} color="#c8372d" r={-4}>BÃO NĂM THÌN</Stamp>
      {n > 0 && t < shot.b ? (
        <Put x={W / 2} y={524} s={(0.6 + 0.4 * pop(t, T_FALL[0])) * (1 + 0.14 * Math.exp(-(t - T_FALL[n - 1]) / 0.09))} r={2 + drift(t, 0.8, 1.4)} o={win(t, T_FALL[0], shot.b)}>
          <Ink size={120} color={GOLD}>{n} VÀI CẦU</Ink>
        </Put>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- 4c sửa cầu 1904 → 1906
const Repair: React.FC = () => {
  const t = useT(), a = B.c4_sua + 0.02, b = B.c4_van_go;
  if (t < a || t >= b) return null;
  const v = 4 + ramp(t, a + 0.12, 0.32) + ramp(t, B.c4_1906 - 0.02, 0.42), cell = 236;
  return (
    <>
      <Put x={W / 2} y={452} o={win(t, a, b)} s={0.6 + 0.4 * pop(t, a)} r={-2 + drift(t, 0.6, 2.2)} style={{ ...box(PAPER, INK, "0 44px"), display: "flex", height: cell, overflow: "hidden" }}>
        <div style={{ ...display(236), lineHeight: `${cell + 34}px` }}>190</div>
        <div style={{ height: cell * 3, transform: `translateY(${-(v - 4) * cell}px)` }}>
          {["4", "5", "6"].map((d) => <div key={d} style={{ ...display(236, d === "6" ? "#2f8a4f" : INK), height: cell, lineHeight: `${cell + 34}px` }}>{d}</div>)}
        </div>
      </Put>
      <Pill x={W / 2} y={318} at={a + 0.08} until={b} size={46} bg={GOLD} fg={INK} r={-3}>SỬA CẦU</Pill>
    </>
  );
};

// ---------------------------------------------------------------- 4d ván gỗ → cốt thép → bê tông
const Deck: React.FC = () => {
  const t = useT(), shot = shotOf("c4d"), front = pourFront(t), be = sayAt("ep01-c4-duc-lai", "bê tông");
  if (t < shot.a || t >= shot.b) return null;
  const tag = (at: number, z: number, x: number, word: string, bg: string, fg: string, lift: number, dx: number) =>
    <Pin shot={shot} at={at} until={shot.b} world={[x, DECK + 0.25, z]} size={54} bg={bg} fg={fg} lift={lift} dx={dx}>{word}</Pin>;
  return (
    <>
      <Put x={W / 2} y={330} s={0.6 + 0.4 * pop(t, B.c4_duc - 0.05)} o={win(t, B.c4_duc - 0.05, shot.b)} r={-1.5 + drift(t, 0.5, 2.4)} style={{ ...box(PAPER, INK, "14px 34px 4px") }}><span style={display(68)}>Mặt cầu <span style={{ color: "#c8372d" }}>đúc lại</span></span></Put>
      {tag(sayAt("ep01-c4-duc-lai", "ván"), 1.5, Math.max(front + 5.5, -104), "VÁN GỖ", "#c08a5a", INK, 150, 90)}
      {tag(be - 0.04, 0.4, front - 5.6, "BÊ TÔNG", "#d9d5ca", INK, 232, 130)}
      {tag(B.c4_cot_thep - 0.04, -1.2, front - 1.8, "CỐT THÉP", "#c0562b", PAPER, 226, -150)}
    </>
  );
};

// ---------------------------------------------------------------- 4e lát cắt mặt cầu mới
const Section: React.FC = () => {
  const t = useT(), a = B.c4_moi_la, b = B.c4_ke + 0.02;
  if (t < a || t >= b) return null;
  const k = ramp(t, a, 0.5), neu = pop(t, sayAt("ep01-c4-duc-lai", "mới tinh"), 11, 220), x0 = 70, w = 760, y0 = 70, h = 190;
  return (
    <Put x={W / 2} y={445} o={win(t, a, b)} s={(0.65 + 0.35 * pop(t, a)) * 0.88} r={-1 + drift(t, 0.5, 2.6)} style={{ ...box(PAPER, INK, "18px 24px 14px"), width: 920 }}>
      <div style={{ ...display(54), textAlign: "center" }}>MẶT CẦU CẮT NGANG</div>
      <svg width={896} height={352} viewBox="0 0 896 352" style={{ display: "block" }}>
        <defs><clipPath id="ep01-slab"><rect x={x0} y={y0} width={w * k} height={h} rx={10} /></clipPath></defs>
        <rect x={x0} y={y0} width={w} height={h} rx={10} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="14 12" opacity={0.5} />
        <g clipPath="url(#ep01-slab)">
          <rect x={x0} y={y0} width={w} height={h} fill="#cfcabf" />
          {Array.from({ length: 74 }, (_, i) => <circle key={i} cx={x0 + h1(i, 50) * w} cy={y0 + h1(i, 51) * h} r={3 + 6 * h1(i, 52)} fill={i % 3 ? "#aaa499" : "#efece4"} />)}
          {[52, 140].map((dy) => <line key={dy} x1={x0 - 6} y1={y0 + dy} x2={x0 + w + 6} y2={y0 + dy} stroke="#c0562b" strokeWidth={17} />)}
          {[52, 140].map((dy) => <line key={`l${dy}`} x1={x0 - 6} y1={y0 + dy - 4} x2={x0 + w + 6} y2={y0 + dy - 4} stroke="#ef8a55" strokeWidth={4} />)}
          {Array.from({ length: 9 }, (_, i) => [32, 160].map((dy) => <circle key={`${i}${dy}`} cx={x0 + 46 + i * 84} cy={y0 + dy} r={14} fill="#c0562b" stroke={INK} strokeWidth={5} />))}
        </g>
        <rect x={x0} y={y0} width={w * k} height={h} rx={10} fill="none" stroke={INK} strokeWidth={9} />
        {([[230, "bê tông", "#6f6a60", 0.12, 0, 105], [650, "cốt thép", "#c0562b", 0.3, 0, 140]] as const).map(([x, word, c, d, , dy]) => {
          const p = pop(t, a + d);
          return <g key={word} opacity={Math.min(1, p * 2)}><line x1={x} y1={y0 + dy} x2={x} y2={296} stroke={INK} strokeWidth={6} /><circle cx={x} cy={y0 + dy} r={10} fill={GOLD} stroke={INK} strokeWidth={5} /><text x={x} y={338} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={50} fill={c}>{word}</text></g>;
        })}
      </svg>
      <div style={{ position: "absolute", right: 24, bottom: -118, transform: `rotate(${-7 + drift(t, 0.8, 1.9)}deg) scale(${1.6 - 0.6 * neu})`, opacity: Math.min(1, neu * 2), ...display(82, RED), background: PAPER, border: `8px solid ${RED}`, outline: `5px solid ${INK}`, borderRadius: 16, padding: "10px 24px 0", boxShadow: `7px 8px 0 ${INK}` }}>MỚI TINH!</div>
    </Put>
  );
};

// ---------------------------------------------------------------- 4f–4g câu hát
const POEM = VO.words.filter((w) => w.scene === "ep01-c4-ca-dao");
const LINES = [7, 6, 6, 8].reduce<(typeof POEM)[]>((out, n) => { const k = out.flat().length; return [...out, POEM.slice(k, k + n)]; }, []);
if (LINES.flat().length !== POEM.length) throw new Error("ep01: the verse of chapter 4 no longer has 27 words (vo.json changed?)");
/** rhyming words: [line, word, the word itself, text after it] */
const RHYMES = [[1, 5, "xi-moong", ","], [2, 5, "con", ","], [3, 5, "tròn", ""]] as const;

type Spot = { x: number; y: number; w: number; h: number };
/** centre of `e` inside `root`; every line of the verse is transformed, so it is an offset parent of its own */
const spotIn = (e: HTMLElement, root: HTMLElement): Spot => {
  let x = e.offsetWidth / 2, y = e.offsetHeight / 2;
  for (let n: HTMLElement | null = e; n && n !== root; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w: e.offsetWidth, h: e.offsetHeight };
};
type P2 = readonly [number, number];
/** glowing thread from a to b; without control points it falls in a soft S */
const Thread: React.FC<{ a: P2; b: P2; k: number; via?: readonly [P2, P2]; id: string }> = ({ a, b, k, via, id }) => {
  if (k <= 0) return null;
  const [c1, c2] = via ?? [[a[0], a[1] + (b[1] - a[1]) * 0.62], [b[0], a[1] + (b[1] - a[1]) * 0.38]], u = 1 - k;
  const at = [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * k * c1[i] + 3 * u * k * k * c2[i] + k * k * k * b[i]);
  const d = `M${a[0]} ${a[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;
  return (
    <g fill="none" strokeLinecap="round" key={id}>
      <path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke="#ff8a1f" strokeWidth={26} opacity={0.35} style={{ filter: "blur(9px)" }} />
      <path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke={INK} strokeWidth={18} />
      <path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke={GOLD} strokeWidth={10} />
      {k < 1 ? <><circle cx={at[0]} cy={at[1]} r={24} fill="#fff3b8" opacity={0.65} style={{ filter: "blur(7px)" }} /><circle cx={at[0]} cy={at[1]} r={12} fill="#ffffff" stroke={INK} strokeWidth={4} /></> : null}
    </g>
  );
};

const Poem: React.FC = () => {
  const t = useT(), a = B.c4_ke + 0.12, b = B.c4_xi_mang - 0.02;
  const refs = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)], sheet = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<readonly Spot[]>([]);
  // the thread follows the real position of the three syllables, whatever the font or the wording
  useLayoutEffect(() => {
    const root = sheet.current;
    if (!root) return;
    const now = refs.map((r) => r.current).filter((e): e is HTMLSpanElement => !!e).map((e) => spotIn(e, root));
    if (now.length === 3 && now.some((s, i) => !spots[i] || Math.abs(s.x - spots[i].x) + Math.abs(s.y - spots[i].y) > 0.5)) setSpots(now);
  });
  if (t < a || t >= b) return null;
  const [p1, p2, p3] = spots;
  const open = ramp(t, a, 0.75), go = [ramp(t, T_RHYME[0] + 0.22, T_RHYME[1] - T_RHYME[0] - 0.2), ramp(t, T_RHYME[1] + 0.22, T_RHYME[2] - T_RHYME[1] - 0.2)];
  return (
    <Put x={W / 2} y={310} ay={0} o={win(t, a, b, 0.1, 0.12)} r={drift(t, 0.5, 3.6)}>
      <div style={{ clipPath: `inset(-60px -40px ${(1 - open) * 100}% -40px)` }}>
        <OldCard w={1004} label="CÂU HÁT SAU TRẬN BÃO" tone="#c8372d" pad="58px 20px 26px">
          <div ref={sheet} style={{ position: "relative", fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 54, color: "#3b2413", textAlign: "center", lineHeight: "111px", whiteSpace: "nowrap" }}>
            {LINES.map((ln, i) => (
              <div key={i} style={{ marginTop: i === 3 ? 20 : 0, opacity: ramp(t, a + 0.35 + i * 0.3, 0.35), transform: `translateX(${(1 - ramp(t, a + 0.35 + i * 0.3, 0.45)) * (i % 2 ? 70 : -70)}px)` }}>
                {ln.map((w, j) => {
                  const q = RHYMES.findIndex((r) => r[0] === i && r[1] === j), lit = 0.42 + 0.58 * ramp(t, w.s - 0.05, 0.14);
                  const gap = j < ln.length - 1 ? " " : "";
                  if (q < 0) return <React.Fragment key={j}><span style={{ opacity: lit }}>{w.w}</span>{gap}</React.Fragment>;
                  const [, , word, post] = RHYMES[q], at = T_RHYME[q], p = pop(t, at - 0.03, 9, 240), hot = t >= at - 0.03 ? Math.exp(-(t - at) / 0.5) : 0;
                  const room = -9 + 17 * Math.min(1, p), last = !!post || j === ln.length - 1; // the neighbours step aside when the chip lights
                  return (
                    <React.Fragment key={j}>
                      <span ref={refs[q]} style={{ display: "inline-block", lineHeight: "64px", padding: "5px 6px 0", margin: `0 ${last ? -11 : room}px 0 ${room}px`, borderRadius: 14, position: "relative", zIndex: 1, transformOrigin: last ? "25% 50%" : "50% 50%", transform: `scale(${1 + 0.04 * p + 0.12 * hot + 0.02 * Math.sin(t * 5 + q) * p})`,
                        background: p > 0 ? GOLD : "transparent", border: `5px solid ${p > 0 ? INK : "transparent"}`, boxShadow: p > 0 ? `0 0 ${16 + 40 * hot}px ${4 + 12 * hot}px rgba(255,190,60,${0.55 + 0.4 * hot})` : undefined, opacity: p > 0 ? 1 : lit }}>{word}</span>
                      <span style={{ opacity: lit * (1 - Math.min(1, p)) }}>{post}</span>{gap}
                    </React.Fragment>
                  );
                })}
              </div>
            ))}
          </div>
          {spots.length === 3 ? (
            <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              {/* both loops use the empty right end of the third line, so no word of the verse is crossed */}
              <Thread id="p0" a={[p1.x + p1.w / 2 + 10, p1.y + 4]} b={[p2.x + p2.w / 2 + 16, p2.y - 14]} via={[[p1.x + p1.w / 2 + 70, p1.y + 14], [p2.x + p2.w / 2 + 130, p2.y - 14]]} k={go[0]} />
              <Thread id="p1" a={[p2.x + p2.w / 2 + 14, p2.y + 16]} b={[p3.x + p3.w / 2 - 6, p3.y - p3.h / 2 - 4]} via={[[p2.x + p2.w / 2 + 124, p2.y + 16], [p2.x + p2.w / 2 + 84, p3.y - p3.h / 2 - 10]]} k={go[1]} />
            </svg>
          ) : null}
        </OldCard>
      </div>
      {/* the wooden rod the sheet unrolls from */}
      <div style={{ position: "absolute", left: -18, right: -18, top: `${open * 100}%`, height: 34, marginTop: -17, borderRadius: 20, border: `6px solid ${INK}`, background: "linear-gradient(180deg, #c98d55, #8a5a33)", boxSizing: "border-box", boxShadow: `6px 9px 0 rgba(36,23,38,0.55)` }} />
    </Put>
  );
};

// ---------------------------------------------------------------- 4h xi măng → xi-moong
const Sack: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.12} viewBox="0 0 100 112">
    <path d="M14 14 Q50 4 86 14 Q80 26 88 46 Q94 78 86 104 Q50 112 14 104 Q6 78 12 46 Q20 26 14 14 Z" fill="#d8c9a6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M17 26 Q50 18 83 26" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="6 5" />
    <rect x={20} y={44} width={60} height={34} rx={5} fill="#8f98a0" stroke={INK} strokeWidth={4} />
    <path d="M28 70 L42 54 L52 64 L62 52 L72 70 Z" fill="#e9eef2" />
  </svg>
);
const Morph: React.FC = () => {
  const t = useT(), a = B.c4_xi_mang - 0.04, b = CH.c4.end + 1; // last picture of the episode: it stays until the video fades out
  if (t < a || t >= b) return null;
  const go = sayAt("ep01-c4-van", "đọc chệch"), big = B.c4_xi_moong - 0.03, k = ramp(t, go - 0.02, big - go + 0.02);
  const rhyme = (x: number, at: number, head: string, tail: string, r: number) => (
    <Put x={x} y={940} s={pop(t, at - 0.03, 13, 210)} r={r + drift(t, 0.8, 1.9, x)} style={{ ...box(PAPER, INK, "16px 36px 0"), ...display(138) }}>{head}<span style={{ color: "#d98a00" }}>{tail}</span></Put>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: win(t, a, b, 0.06, 0.03) }}>
      <Put x={W / 2} y={360} s={0.6 + 0.4 * pop(t, a)} r={-1.5 + drift(t, 0.5, 2.7)} style={{ ...box("#d9d5ca", INK, "10px 40px 6px 26px"), display: "flex", alignItems: "center", gap: 24 }}>
        <Sack size={112} /><span style={display(112)}>xi măng</span>
      </Put>
      <Svg o={k > 0 ? 1 : 0}>
        <Thread id="m" a={[W / 2, 446]} b={[W / 2, 546]} k={k} />
      </Svg>
      <Pill x={W / 2 + 210} y={496} at={go} until={b} size={42} bg={INK} r={3}>đọc chệch</Pill>
      <Put x={W / 2} y={650} s={pop(t, big, 9, 220, 0.8) * (1 + drift(t, 0.012, 1.2))} r={-2}>
        <div style={{ display: "flex" }}><Ink size={186}>XI-M</Ink><Ink size={186} color={GOLD}>OONG</Ink></div>
      </Put>
      <Svg>
        <Thread id="c" a={[650, 752]} b={[286, 848]} k={ramp(t, B.c4_chu_con - 0.42, 0.42)} />
        <Thread id="t" a={[790, 752]} b={[704, 848]} k={ramp(t, B.c4_chu_tron - 0.42, 0.42)} />
      </Svg>
      {rhyme(258, B.c4_chu_con, "C", "ON", -3)}
      {rhyme(690, B.c4_chu_tron, "TR", "ÒN", 3)}
    </div>
  );
};

export const Chapter4: React.FC = () => {
  const t = useT();
  if (t < CH.c4.start - 0.1) return null;
  return (
    <>
      <Storm />
      <Calendar />
      <Falling />
      <Repair />
      <Deck />
      <Section />
      <Poem />
      <Vignettes y={1066} />
      <Morph />
    </>
  );
};

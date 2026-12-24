// EP01 · chương 4: bốn khung tranh nhỏ dưới tờ thơ, mỗi câu một tranh, để đoạn đọc thơ không đứng hình.
import React from "react";
import { FONT_DISPLAY, INK } from "../../tokens";
import { clamp01 } from "../../three/spec";
import { BEATS as B } from "./beats";
import { h1 } from "./fx";
import { CORAL, drift, GOLD, PAPER, pop, Put, ramp, RED, TEAL, useT, W } from "./ui";

const PW = 780, PH = 286;
const ink = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const Gloss: React.FC<{ x: number; y: number; k: number; word: string; means: string }> = ({ x, y, k, word, means }) => (
  <g transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * k})`} opacity={Math.min(1, k * 2)} fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={42}>
    <text textAnchor="middle" fill={INK} stroke={PAPER} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round"><tspan fill={RED}>{word}</tspan> = {means}</text>
  </g>
);

/** câu 1: chợ dời từ góc thành ra bãi đất trống */
const Market: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const go = ramp(t, a + 0.1, 1.15), x = 178 + 250 * go;
  const stall = (dx: number, c: string, i: number) => {
    const hop = 26 * Math.abs(Math.sin(Math.PI * (go * 3 + i * 0.22))) * (go > 0.001 && go < 0.999 ? 1 : 0);
    return (
      <g key={i} transform={`translate(${x + dx} ${222 - hop}) rotate(${hop * 0.22 * (i % 2 ? 1 : -1)})`} {...ink}>
        <path d="M-36 0 V-66 M36 0 V-66" fill="none" /><rect x={-42} y={-34} width={84} height={34} fill="#a86a3c" />
        {[0, 1, 2].map((k) => <circle key={k} cx={-24 + 24 * k} cy={-40} r={11} fill={[RED, GOLD, "#5fae57"][(k + i) % 3]} strokeWidth={4} />)}
        <path d="M-52 -66 L-38 -104 H38 L52 -66 Z" fill={c} />{[-1, 0, 1].map((k) => <path key={k} d={`M${k * 26 - 9} -66 L${k * 19 - 7} -104 H${k * 19 + 7} L${k * 26 + 9} -66 Z`} fill={PAPER} stroke="none" />)}
        <path d="M-52 -66 L-38 -104 H38 L52 -66 Z" fill="none" />
      </g>
    );
  };
  return (
    <>
      <rect width={PW} height={PH} fill="#ffdca6" /><path d={`M0 214 H${PW} V${PH} H0 Z`} fill="#cfa565" /><path d="M430 214 Q600 196 780 212 V240 Q600 226 430 240 Z" fill="#8fbf5a" />
      <path d="M-10 214 V96 H18 V76 H46 V96 H74 V76 H102 V96 H130 V214 Z" fill="#9b7a63" {...ink} /><path d="M36 214 V160 Q60 128 84 160 V214 Z" fill="#4a3440" {...ink} />
      {[500, 566, 640, 706, 748].map((gx, i) => <path key={gx} d={`M${gx} 226 l-9 -20 M${gx} 226 l1 -25 M${gx} 226 l11 -18`} fill="none" stroke="#3f7a3a" strokeWidth={5} strokeLinecap="round" transform={`rotate(${drift(t, 5, 1.3, i)} ${gx} 226)`} />)}
      {stall(0, RED, 0)}{stall(108, TEAL, 1)}{stall(216, "#e79a2b", 2)}
      <Gloss x={556} y={64} k={pop(t, a + 0.95)} word="giại" means="bãi đất trống" />
    </>
  );
};

/** câu 2: bao xi măng đổ xuống, mặt cầu đổi từ ván sang bê tông */
const Cement: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = ramp(t, a + 0.25, 1.15), x0 = 60, x1 = 720, front = x0 + (x1 - x0) * k, tilt = ramp(t, a, 0.25), sx = Math.min(front, 640);
  const arch = (x: number) => <g key={x} fill="none"><path d={`M${x} 196 Q${x + 110} 46 ${x + 220} 196`} stroke={INK} strokeWidth={17} /><path d={`M${x} 196 Q${x + 110} 46 ${x + 220} 196`} stroke="#aeb6bf" strokeWidth={8} />{[0.2, 0.35, 0.5, 0.65, 0.8].map((v) => <path key={v} d={`M${x + 220 * v} 196 V${196 - 300 * v * (1 - v)}`} stroke={INK} strokeWidth={5} />)}</g>;
  return (
    <>
      <rect width={PW} height={PH} fill="#bfe3f5" /><path d={`M0 246 H${PW} V${PH} H0 Z`} fill="#2aa7b8" />
      {[60, 280, 500, 720].map((x) => <rect key={x} x={x - 13} y={206} width={26} height={60} fill="#b9b0a2" {...ink} />)}
      {[60, 280, 500].map(arch)}
      <rect x={x0} y={188} width={x1 - x0} height={25} fill="#8b6a4c" {...ink} />
      {Array.from({ length: 32 }, (_, i) => <path key={i} d={`M${x0 + 21 * (i + 1)} 190 V211`} stroke="#5b4433" strokeWidth={3} />)}
      <rect x={x0} y={180} width={Math.max(1, front - x0)} height={33} rx={4} fill="#d9d5ca" {...ink} />
      <g transform={`translate(${sx} ${74 + drift(t, 3, 0.5)}) rotate(${-10 + 112 * tilt})`} {...ink}><path d="M-34 -40 Q0 -48 34 -40 Q28 0 36 38 Q0 48 -36 38 Q-28 0 -34 -40 Z" fill="#d8c9a6" /><rect x={-22} y={-14} width={44} height={26} rx={4} fill="#8f98a0" strokeWidth={4} /></g>
      {tilt > 0.6 && k < 0.99 ? <g>{Array.from({ length: 20 }, (_, i) => { const u = (h1(i, 81) + t * 2.4) % 1; return <circle key={i} cx={sx + 42 + 16 * (h1(i, 82) - 0.5) - 10 * u} cy={84 + 98 * u} r={6 + 5 * h1(i, 83)} fill="#c9c4b8" stroke={INK} strokeWidth={2.5} />; })}</g> : null}
    </>
  );
};

/** câu 3: lời gọi "ơi người": một chiếc đò và một nón lá trong chiều */
const Boat: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const x = 210 + 250 * clamp01((t - a) / 1.75), r = drift(t, 3.2, 1.5), call = clamp01((t - a - 0.1) / 1.4);
  return (
    <>
      <rect width={PW} height={PH} fill="#6d4f9c" /><rect width={PW} height={120} fill="#8a62ad" /><circle cx={600} cy={92} r={46} fill="#ffe7ad" {...ink} />
      <path d="M0 168 Q130 120 270 160 T560 152 T780 164 V190 H0 Z" fill="#4b3a78" />
      <rect y={184} width={PW} height={PH - 184} fill="#2f3f86" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${(i * 97 + 40 + 24 * Math.sin(t * 1.7 + i)) % PW} ${204 + (i % 4) * 20} h${34 + 20 * (i % 3)}`} stroke={i % 3 ? "#7f9be0" : "#ffe7ad"} strokeWidth={5} strokeLinecap="round" />)}
      {[0, 1, 2].map((i) => { const k = clamp01(call * 1.6 - i * 0.28); return k > 0 ? <path key={i} d={`M${x + 62 + 34 * i} ${112 - 13 * i} Q${x + 80 + 40 * i} ${132} ${x + 62 + 34 * i} ${152 + 13 * i}`} fill="none" stroke="#ffe7ad" strokeWidth={7} strokeLinecap="round" opacity={k * (0.6 + 0.4 * Math.sin(t * 9 - i))} /> : null; })}
      <g transform={`translate(${x} ${214 + drift(t, 4, 1.1)}) rotate(${r})`} {...ink}>
        <path d="M-122 -14 Q-60 16 0 16 Q70 16 128 -20 Q104 34 0 36 Q-92 34 -122 -14 Z" fill="#8a4f2f" /><path d="M-92 -8 Q-86 -56 -52 -58 Q-20 -56 -16 6" fill="#c98d55" />
        <path d="M6 10 Q4 -34 30 -38 Q56 -34 54 8 Z" fill="#7b4fd0" /><circle cx={30} cy={-50} r={15} fill="#f3c9a0" /><path d="M-10 -52 L30 -94 L70 -52 Q30 -42 -10 -52 Z" fill="#f4e3bf" /><path d="M74 -44 L104 40" fill="none" strokeWidth={8} />
      </g>
    </>
  );
};

/** câu 4: "vuông tròn": hình tròn lăn về đúng lỗ tròn của hình vuông, khớp lại đúng tiếng "tròn" */
const SquareCircle: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = ramp(t, a + 0.05, B.c4_tron - a - 0.05), hit = t >= B.c4_tron ? Math.exp(-(t - B.c4_tron) / 0.22) : 0, cx = PW / 2 - 6, cy = 176, gone = 270 * (1 - k), s = 0.9 + 0.13 * hit + drift(t, 0.012, 1.1);
  return (
    <>
      <rect width={PW} height={PH} fill="#ffcf9e" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${cx} ${cy} L${cx + 620 * Math.cos((i / 14) * 2 * Math.PI + t * 0.3)} ${cy + 620 * Math.sin((i / 14) * 2 * Math.PI + t * 0.3)} L${cx + 620 * Math.cos(((i + 0.5) / 14) * 2 * Math.PI + t * 0.3)} ${cy + 620 * Math.sin(((i + 0.5) / 14) * 2 * Math.PI + t * 0.3)} Z`} fill="#ffe3bd" />)}
      <g transform={`translate(${cx} ${cy}) scale(${s})`} {...ink} strokeWidth={8}>
        <g transform={`translate(${-gone} 0) rotate(${-90 * (1 - k)})`}><rect x={-92} y={-92} width={184} height={184} rx={10} fill={TEAL} /><circle r={74} fill="#0c5f63" /></g>
        <g transform={`translate(${gone} 0) rotate(${200 * (1 - k)})`}><circle r={70} fill={CORAL} /><path d="M0 42 C-58 4 -46 -38 -20 -38 C-7 -38 0 -27 0 -20 C0 -27 7 -38 20 -38 C46 -38 58 4 0 42 Z" fill={PAPER} strokeWidth={6} /></g>
      </g>
      {hit > 0.03 ? Array.from({ length: 10 }, (_, i) => { const q = (i / 10) * 2 * Math.PI, d = 124 + 60 * (1 - hit); return <path key={i} d={`M${cx + d * Math.cos(q)} ${cy + d * Math.sin(q)} l${26 * Math.cos(q)} ${26 * Math.sin(q)}`} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={hit} />; }) : null}
      <Gloss x={PW / 2} y={48} k={pop(t, B.c4_l4 + 0.42)} word="gá nghĩa" means="kết nghĩa" />
    </>
  );
};

const PANELS = [
  { a: B.c4_l1, b: B.c4_l2, scene: Market }, { a: B.c4_l2, b: B.c4_l3, scene: Cement }, { a: B.c4_l3, b: B.c4_l4, scene: Boat }, { a: B.c4_l4, b: B.c4_xi_mang, scene: SquareCircle },
] as const;

export const Vignettes: React.FC<{ readonly y: number }> = ({ y }) => {
  const t = useT(), i = PANELS.findIndex((p) => t >= p.a - 0.06 && t < p.b - 0.06);
  if (i < 0) return null;
  const { a, b, scene: Scene } = PANELS[i], k = pop(t, a - 0.06, 15, 190), out = i === PANELS.length - 1 ? 1 - ramp(t, b - 0.24, 0.18) : 1;
  return (
    <Put x={W / 2 - 34} y={y} s={(0.82 + 0.18 * k) * (0.6 + 0.4 * out)} o={out} r={(i % 2 ? 1.2 : -1.2) + drift(t, 0.4, 2.3)} style={{ width: PW, height: PH, borderRadius: 24, border: `7px solid ${INK}`, outline: `9px solid ${PAPER}`, boxShadow: `0 0 0 14px ${INK}, 12px 18px 0 14px rgba(36,23,38,0.55)`, overflow: "hidden", background: PAPER }}>
      <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ display: "block", transform: `translateX(${(1 - k) * 60}px)` }}><Scene t={t} a={a} /></svg>
    </Put>
  );
};

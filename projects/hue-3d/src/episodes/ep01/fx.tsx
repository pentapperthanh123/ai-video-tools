// EP01: weather and chapter transitions of the HTML layer. All of it lies between the 3D stage and the fixed chrome,
// so the top bar, the captions and the framed mascot never move with it.
import React from "react";
import { INK } from "../../tokens";
import { clamp01, camEase } from "../../three/spec";
import { BROWN, GOLD, H, OLD, Svg, useT, W } from "./ui";

/** repeatable 0..1 value from an index: frames render out of order on several threads, so nothing may be random */
export const h1 = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

/** slanted rain, two depths, one path each */
export const Rain: React.FC<{ readonly k: number }> = ({ k }) => {
  const t = useT();
  if (k <= 0.01) return null;
  const slant = 0.42;
  const layer = (n: number, seed: number, len: number, speed: number) => Array.from({ length: n }, (_, i) => {
    const y = ((h1(i, seed + 1) * (H + len) + t * speed * (0.86 + 0.28 * h1(i, seed + 2))) % (H + len)) - len, x = h1(i, seed) * (W + slant * H) - slant * y;
    return `M${x.toFixed(1)} ${y.toFixed(1)}l${(-slant * len).toFixed(1)} ${len}`;
  }).join("");
  return (
    <Svg o={k}>
      <path d={layer(120, 3, 74, 2100)} stroke="#cfe0ea" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.42} />
      <path d={layer(52, 11, 168, 3300)} stroke="#f2f8fb" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.5} />
    </Svg>
  );
};

/** cartoon gusts: long strokes ending in a curl, blowing the way the rain falls */
export const Gusts: React.FC<{ readonly from: number; readonly to: number }> = ({ from, to }) => {
  const t = useT();
  if (t < from || t > to + 0.8) return null;
  return (
    <Svg>
      {Array.from({ length: 11 }, (_, i) => {
        const at = from + (i * (to - from)) / 11, k = (t - at) / 0.8;
        if (k <= 0 || k >= 1) return null;
        const x = W + 260 - (W + 900) * k, y = 300 + h1(i, 5) * 900, s = 0.8 + h1(i, 6) * 0.7;
        return <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M560 6 C 400 -16 250 28 96 0 C 20 -14 -8 -70 40 -88 C 82 -100 96 -46 58 -44" fill="none" stroke="#f2f8fb" strokeWidth={11} strokeLinecap="round" opacity={0.75 * Math.sin(Math.PI * k)} />;
      })}
    </Svg>
  );
};

/** forked bolt with a flash of the whole stage */
export const Lightning: React.FC<{ readonly at: number; readonly x: number; readonly to: readonly [number, number]; readonly seed: number }> = ({ at, x, to, seed }) => {
  const t = useT(), d = t - at;
  if (d < 0 || d > 0.42) return null;
  const n = 9, pts = Array.from({ length: n + 1 }, (_, i) => [x + ((to[0] - x) * i) / n + (i && i < n ? (h1(i, seed) - 0.5) * 150 : 0), (to[1] * i) / n] as const);
  const fork = [pts[4], [pts[4][0] + 90, pts[5][1] + 10], [pts[4][0] + 70, pts[6][1]], [pts[4][0] + 170, pts[7][1] + 30]] as const;
  const path = (p: readonly (readonly number[])[]) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("");
  const f = Math.floor(d * 30), on = f < 3 ? 1 : f < 5 ? 0.25 : f < 8 ? 0.9 : clamp01(1 - (d - 0.27) / 0.15);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#eaf4ff", opacity: 0.55 * (f < 2 ? 1 : f < 4 ? 0.2 : f < 6 ? 0.6 : 0) }} />
      <Svg o={on}>
        <g style={{ filter: "drop-shadow(0 0 22px rgba(190,225,255,0.95))" }} fill="none" strokeLinejoin="miter" strokeLinecap="round">
          <path d={path(pts)} stroke="#ffffff" strokeWidth={13} /><path d={path(fork)} stroke="#ffffff" strokeWidth={7} />
        </g>
      </Svg>
    </>
  );
};

/** darker sky and edges while it storms */
export const Gloom: React.FC<{ readonly k: number }> = ({ k }) =>
  k <= 0.01 ? null : <div style={{ position: "absolute", inset: 0, opacity: k, background: "linear-gradient(180deg, rgba(18,26,38,0.72), rgba(18,26,38,0.12) 42%, rgba(12,20,30,0.38))" }} />;

const span = (t: number, at: number, d: number) => (t - (at - d / 2)) / d;

/** chapter 2 → 3: an old page is turned over the drawing */
const PageTurn: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT(), k = span(t, at, 0.8);
  if (k <= 0 || k >= 1) return null;
  const bw = W * 1.34, e = camEase(k), x = W + 60 - (W + 60 + bw + 120) * e, bend = 120 * Math.sin(Math.PI * e);
  const edge = `M ${x} -20 Q ${x - bend} ${H / 2} ${x} ${H + 20}`;
  return (
    <Svg>
      <defs>
        <linearGradient id="ep01-page" x1={x - 90} x2={x + bw} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffaf0" /><stop offset="0.07" stopColor="#e8d0a0" /><stop offset="0.17" stopColor="#fbeecd" /><stop offset="0.8" stopColor={OLD} /><stop offset="1" stopColor="#d9bd86" />
        </linearGradient>
      </defs>
      <path d={`${edge} L ${x + bw} ${H + 20} Q ${x + bw - bend} ${H / 2} ${x + bw} -20 Z`} fill="rgba(30,16,20,0.4)" transform="translate(-34 26)" />
      <path d={`${edge} L ${x + bw} ${H + 20} Q ${x + bw - bend} ${H / 2} ${x + bw} -20 Z`} fill="url(#ep01-page)" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 17 }, (_, i) => {
        const y = 170 + i * 98, q = bend * (1 - Math.pow((y - H / 2) / (H / 2), 2)) * 0.5, w = bw * (i % 4 === 3 ? 0.46 : 0.74 + 0.08 * h1(i, 9));
        return <path key={i} d={`M ${x + 190 - q} ${y} H ${x + 190 - q + w}`} stroke={BROWN} strokeWidth={9} strokeLinecap="round" opacity={0.3} />;
      })}
    </Svg>
  );
};

/** chapter 3 → 4: a bank of storm clouds rolls over the sunset */
const CloudWipe: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT(), k = span(t, at, 1.0);
  if (k <= 0 || k >= 1) return null;
  const bw = W * 1.5, x = W + 280 - (W + bw + 560) * camEase(k);
  const bank = (seed: number, grow: number, fill: string, dx: number) => (
    <g fill={fill}>
      <rect x={x + dx} y={-40} width={bw - 2 * dx} height={H + 80} />
      {Array.from({ length: 26 }, (_, i) => {
        const side = i % 2, y = (Math.floor(i / 2) / 12) * H, r = (150 + 95 * h1(i, seed)) * grow;
        return <circle key={i} cx={side ? x + bw - dx : x + dx} cy={y + 40 * (h1(i, seed + 1) - 0.5)} r={r} />;
      })}
    </g>
  );
  // rows of paper-cut cumulus inside the bank: still a sky, not a grey card, on the few frames it covers everything
  const rows = Array.from({ length: 9 }, (_, j) => {
    const y = -60 + j * 236, n = 11, shift = 90 * h1(j, 71) - (k - 0.5) * 160 * (j % 2 ? 1 : -1);
    const tone = ["#8794a2", "#73818f", "#5f6d7b", "#4d5a67"][j % 4];
    return (
      <g key={j}>
        {[[INK, 9, 0.55], [tone, 0, 1]].map(([fill, grow, o], q) => (
          <g key={q} fill={fill as string} opacity={o as number}>
            {Array.from({ length: n }, (_, i) => <circle key={i} cx={x + 130 + shift + ((bw - 260) * i) / (n - 1)} cy={y + 60 * h1(i + j * 13, 72)} r={(84 + 88 * h1(i + j * 13, 73)) + (grow as number)} />)}
            <rect x={x + 130} y={y + 30} width={bw - 260} height={330} />
          </g>
        ))}
      </g>
    );
  });
  return <Svg>{bank(21, 1.06, INK, 0)}{bank(21, 1, "#39434f", 0)}{rows}</Svg>;
};

/** chapter 4 → 5: the picture closes to a point and opens again at night */
const Iris: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT(), a = 0.3, b = 0.42, cx = W / 2, cy = 760, R = 1300;
  if (t < at - a || t >= at + b) return null;
  const r = Math.max(1, R * (t < at ? 1 - camEase((t - at + a) / a) : camEase((t - at) / b)));
  return (
    <Svg>
      <path fillRule="evenodd" fill={INK} d={`M-10 -10H${W + 10}V${H + 10}H-10Z M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`} />
      <circle cx={cx} cy={cy} r={r + 7} fill="none" stroke={GOLD} strokeWidth={14} />
    </Svg>
  );
};

export const Transitions: React.FC<{ readonly page: number; readonly cloud: number; readonly iris: number }> = ({ page, cloud, iris }) => <><PageTurn at={page} /><CloudWipe at={cloud} /><Iris at={iris} /></>;

// Full-screen transitions between chapters. They lie between the 3D stage and the fixed chrome and are pure functions of
// the body time, so threaded renders agree on every frame. Each one hides the picture completely at t = at (the cut).
import React from "react";
import { camEase, clamp01 } from "../three/spec";
import { INK } from "../tokens";
import { HAN_BOX, HanId, hanPath } from "./han";
import { BROWN, h1, H, OLD, Svg, useT, W } from "./kit";

const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** a coin flies at us, fills the frame, and we fall through its square hole */
export const CoinWipe: React.FC<{ readonly at: number; readonly legend: readonly [HanId, HanId, HanId, HanId]; readonly cy?: number }> = ({ at, legend, cy = 860 }) => {
  const t = useT(), a = 0.42, b = 0.46;
  if (t < at - a || t >= at + b) return null;
  const cx = W / 2, grow = Math.pow(span(t, at - a, at), 2.1), fall = Math.pow(span(t, at, at + b), 1.9);
  const R = 30 + 1500 * grow + 2600 * fall, hole = R * 0.2 + 1900 * fall, turn = (1 - grow) * -150 + fall * 16;
  const q = `M${-hole} ${-hole}h${2 * hole}v${2 * hole}h${-2 * hole}Z`, ring = (r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const size = R * 0.44, d = (hole + R * 0.9) / 2;
  return (
    <Svg>
      <g transform={`translate(${cx} ${cy}) rotate(${turn})`}>
        <path fillRule="evenodd" d={ring(R) + q} fill="#b98440" stroke={INK} strokeWidth={14} />
        <path fillRule="evenodd" d={ring(R * 0.985) + ring(R * 0.89)} fill="#e0b060" />
        <path fillRule="evenodd" d={`M${-hole - R * 0.07} ${-hole - R * 0.07}h${2 * (hole + R * 0.07)}v${2 * (hole + R * 0.07)}h${-2 * (hole + R * 0.07)}Z${q}`} fill="#e0b060" stroke={INK} strokeWidth={9} />
        {([[0, -d], [0, d], [d, 0], [-d, 0]] as const).map(([x, y], i) => (
          <path key={i} d={hanPath(legend[i])} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / HAN_BOX})`} fill="#f7d892" stroke="#7a4d1e" strokeWidth={3} />
        ))}
      </g>
    </Svg>
  );
};

/** an old page is turned over the picture */
export const PageWipe: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT(), k = (t - (at - 0.4)) / 0.8;
  if (k <= 0 || k >= 1) return null;
  const bw = W * 1.34, e = camEase(k), x = W + 60 - (W + 60 + bw + 120) * e, bend = 120 * Math.sin(Math.PI * e);
  const edge = `M ${x} -20 Q ${x - bend} ${H / 2} ${x} ${H + 20}`, rest = `L ${x + bw} ${H + 20} Q ${x + bw - bend} ${H / 2} ${x + bw} -20 Z`;
  return (
    <Svg>
      <defs>
        <linearGradient id="sheet-page" x1={x - 90} x2={x + bw} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffaf0" /><stop offset="0.07" stopColor="#e8d0a0" /><stop offset="0.17" stopColor="#fbeecd" /><stop offset="0.8" stopColor={OLD} /><stop offset="1" stopColor="#d9bd86" />
        </linearGradient>
      </defs>
      <path d={`${edge} ${rest}`} fill="rgba(30,16,20,0.4)" transform="translate(-34 26)" />
      <path d={`${edge} ${rest}`} fill="url(#sheet-page)" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 9 }, (_, c) => { // columns of brush writing, right to left
        const cx = x + 210 + c * 134;
        return Array.from({ length: 11 }, (_, i) => {
          const y = 200 + i * 142, q = bend * (1 - Math.pow((y - H / 2) / (H / 2), 2)) * 0.5, w = 44 + 20 * h1(i, c), v = 60 + 26 * h1(i, c + 20);
          const m = cx - q + w / 2, l = cx - q, form = Math.floor(5 * h1(i * 3 + 1, c + 40));
          const d = [
            `M${l} ${y}h${w}M${m} ${y - 16}v${v}M${m} ${y + v * 0.4}l${-w * 0.5} ${v * 0.4}M${m} ${y + v * 0.4}l${w * 0.5} ${v * 0.4}`,
            `M${l} ${y - 10}v${v}M${l} ${y - 10}h${w}v${v}M${l} ${y + v * 0.4}h${w}M${l} ${y + v - 12}h${w}`,
            `M${l - 4} ${y}h${w + 8}M${l + 6} ${y + v * 0.34}h${w - 12}M${l - 8} ${y + v * 0.72}h${w + 16}M${m} ${y - 14}v${v}`,
            `M${m} ${y - 16}l${-w * 0.6} ${v * 0.5}M${m} ${y - 16}l${w * 0.6} ${v * 0.5}M${l + 6} ${y + v * 0.44}h${w - 12}M${m} ${y + v * 0.44}v${v * 0.5}`,
            `M${l} ${y - 8}l12 14M${l - 4} ${y + 22}l14 12M${l - 2} ${y + v - 8}l18 -24M${l + 24} ${y - 4}h${w - 16}M${l + 40} ${y - 14}v${v}M${l + 24} ${y + v * 0.5}h${w - 18}`,
          ][form];
          return <path key={`${c}-${i}`} d={d} stroke={BROWN} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.26} />;
        });
      })}
    </Svg>
  );
};

/** a wide ink brush paints the frame black in six strokes, then the ink runs off */
export const BrushWipe: React.FC<{ readonly at: number }> = ({ at }) => {
  const t = useT(), n = 7, from = at - 0.42, to = at + 0.46;
  if (t < from || t >= to) return null;
  const band = H / n + 60, paths: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? -1 : 1, on = camEase(span(t, from + 0.028 * i, from + 0.028 * i + 0.24)), off = camEase(span(t, at + 0.02 + 0.028 * i, at + 0.02 + 0.028 * i + 0.26));
    if (on <= 0 || off >= 1) continue;
    const L = W + 700, y0 = i * (H / n) - 30;
    for (let k = 0; k < 9; k++) { // bristles end at different lengths
      const r = h1(i * 9 + k, 3), a = -350 + L * off + (off > 0 ? 130 * r - 60 : 0), b = -350 + L * on + 150 * r - 70, y = y0 + (k * band) / 9;
      const xa = dir > 0 ? a : W - a, xb = dir > 0 ? b : W - b;
      paths.push(<path key={`${i}-${k}`} d={`M${xa} ${y + band / 18}Q${(xa + xb) / 2} ${y + band / 18 - 14 * dir} ${xb} ${y + band / 18}`} stroke={k % 4 === 1 ? "#33222f" : INK} strokeWidth={band / 9 + 9} strokeLinecap="round" fill="none" />);
    }
    // wet sheen that keeps running along the stroke, so the covered frames are never still
    const ya = y0 + band * 0.42, run = (t - from) * 2600 * dir + 700 * h1(i, 9), lo = dir > 0 ? L * off - 350 : W + 350 - L * on, hi = dir > 0 ? L * on - 350 : W + 350 - L * off;
    for (let k = 0; k < 3; k++) {
      const x = ((((run + k * 520) % (W + 500)) + W + 500) % (W + 500)) - 250, a = Math.max(lo, x), b = Math.min(hi, x + 210);
      if (b > a) paths.push(<path key={`s${i}-${k}`} d={`M${a} ${ya + 26 * (k - 1)}H${b}`} stroke="#6b4d63" strokeWidth={9} strokeLinecap="round" fill="none" />);
    }
  }
  return <Svg>{paths}</Svg>;
};

/** three paint rollers run down the frame and leave a silver coat, which then slides away with its drips */
export const RollerWipe: React.FC<{ readonly at: number; readonly coat?: string }> = ({ at, coat = "#d3dbe2" }) => {
  const t = useT(), from = at - 0.46, to = at + 0.46, cols = 3;
  if (t < from || t >= to) return null;
  const cw = W / cols, slide = Math.pow(span(t, at + 0.02, to), 1.7) * (H + 320);
  return (
    <Svg>
      {Array.from({ length: cols }, (_, i) => {
        const k = camEase(span(t, from + 0.05 * i, from + 0.05 * i + 0.34)), y = -200 + (H + 420) * k, x = i * cw;
        if (k <= 0) return null;
        const drips = Array.from({ length: 5 }, (_, d) => ({ x: x + 30 + d * (cw / 5), l: 50 + 170 * h1(i * 5 + d, 7), w: 22 + 14 * h1(i * 5 + d, 8) }));
        const top = -20 + slide;
        return (
          <g key={i}>
            <rect x={x - 3} y={top} width={cw + 6} height={Math.max(0, y - top)} fill={i % 2 ? "#dde4ea" : coat} />
            {Array.from({ length: 4 }, (_, s) => <path key={s} d={`M${x + 32 + s * 88} ${top}V${Math.max(top, y)}`} stroke="#ffffff" strokeWidth={12} strokeDasharray="300 90" strokeDashoffset={-(t - from) * 1500 - 170 * h1(i, s + 3)} opacity={0.6} fill="none" />)}
            {slide > 4 ? drips.map((d, j) => <path key={j} d={`M${d.x} ${top + 6}v${-d.l * Math.min(1, slide / 300)}`} stroke={i % 2 ? "#dde4ea" : coat} strokeWidth={d.w} strokeLinecap="round" />) : null}
            {k < 1 ? (
              <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
                <path d={`M${x + cw - 6} ${y}h22v90H${x + cw / 2}v90`} fill="none" strokeWidth={16} />
                <rect x={x + 8} y={y - 62} width={cw - 16} height={124} rx={34} fill="#eef3f7" />
                <rect x={x + cw / 2 - 24} y={y + 170} width={48} height={170} rx={20} fill="#e0533f" />
              </g>
            ) : null}
          </g>
        );
      })}
    </Svg>
  );
};

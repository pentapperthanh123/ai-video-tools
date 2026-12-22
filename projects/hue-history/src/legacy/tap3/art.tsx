import React from "react";
import { C, FONT_BODY, STROKE } from "../../shared";

/**
 * Episode-03-only drawings: every export is a <g> in its own local coords, placed with x/y/s
 * inside an <svg> (e.g. <PanelSvg>). All are illustrated_reconstruction (schematic, not survey drawings).
 */
type P = { readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number };
const T = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;
const SW = STROKE.mid;
const CONCRETE = C.paperShade;
const CONCRETE_DARK = "#BFB39C";

const Txt: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly fill?: string;
  readonly anchor?: "start" | "middle" | "end";
  readonly weight?: number;
  readonly children: React.ReactNode;
}> = ({ x, y, size = 20, fill = C.ink, anchor = "middle", weight = 900, children }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT_BODY} fontWeight={weight} fontSize={size} fill={fill}>
    {children}
  </text>
);

/** Horizontal dimension line with end ticks + label chip. */
export const DimH: React.FC<{ readonly x1: number; readonly x2: number; readonly y: number; readonly label: string; readonly size?: number; readonly color?: string }> = ({
  x1,
  x2,
  y,
  label,
  size = 20,
  color = C.terracotta,
}) => {
  const w = label.length * size * 0.56 + 18;
  const mx = (x1 + x2) / 2;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth="3.5" />
      <path d={`M${x1} ${y - 12} L${x1} ${y + 12} M${x2} ${y - 12} L${x2} ${y + 12}`} stroke={color} strokeWidth="3.5" />
      <path d={`M${x1 + 2} ${y} l12 -7 l0 14 Z M${x2 - 2} ${y} l-12 -7 l0 14 Z`} fill={color} />
      <rect x={mx - w / 2} y={y - size * 0.75} width={w} height={size * 1.45} rx="6" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
      <Txt x={mx} y={y + size * 0.36} size={size} fill={C.ink}>
        {label}
      </Txt>
    </g>
  );
};

/** Vertical dimension line + label chip to the right. */
export const DimV: React.FC<{ readonly x: number; readonly y1: number; readonly y2: number; readonly label: string; readonly size?: number; readonly color?: string; readonly dashed?: boolean }> = ({
  x,
  y1,
  y2,
  label,
  size = 22,
  color = C.terracotta,
  dashed,
}) => {
  const w = label.length * size * 0.58 + 18;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth="3.5" strokeDasharray={dashed ? "8 6" : undefined} />
      <path d={`M${x - 12} ${y1} L${x + 12} ${y1} M${x - 12} ${y2} L${x + 12} ${y2}`} stroke={color} strokeWidth="3.5" />
      <path d={`M${x} ${y1 + 2} l-7 12 l14 0 Z M${x} ${y2 - 2} l-7 -12 l14 0 Z`} fill={color} />
      <rect x={x + 10} y={my - size * 0.75} width={w} height={size * 1.45} rx="6" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
      <Txt x={x + 10 + w / 2} y={my + size * 0.36} size={size}>
        {label}
      </Txt>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* ⑤ PHÚ XUÂN — concrete girder bridge (1970) + "MỚI" sticker          */
/* ------------------------------------------------------------------ */

/** Sticker vàng "MỚI" (starburst). ~150x150, centred at (0,0). */
export const MoiSticker: React.FC<P & { readonly text?: string; readonly size?: number }> = ({ text = "MỚI", size = 46, ...p }) => {
  const pts = Array.from({ length: 24 }).map((_, i) => {
    const r = i % 2 ? 58 : 72;
    const a = (i / 24) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  });
  return (
    <g transform={T(p)}>
      <polygon points={pts.join(" ")} transform="translate(5 6)" fill={C.ink} />
      <polygon points={pts.join(" ")} fill={C.gold} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      <circle r="48" fill="none" stroke={C.paperCard} strokeWidth="3" strokeDasharray="6 5" />
      <Txt x={0} y={size * 0.36} size={size} fill={C.ink}>
        {text}
      </Txt>
    </g>
  );
};

/** Concrete girder bridge, flat deck, lamp posts. ~900x210 (deck top y=70). */
export const PhuXuanBridge: React.FC<P & { readonly w?: number; readonly spans?: number; readonly lamps?: boolean }> = ({ w = 900, spans = 8, lamps = true, ...p }) => {
  const L = w / spans;
  return (
    <g transform={T(p)}>
      {/* piers */}
      {Array.from({ length: spans + 1 }).map((_, i) => {
        const px = i * L;
        return (
          <g key={i}>
            <path d={`M${px - 16} 104 L${px + 16} 104 L${px + 22} 210 L${px - 22} 210 Z`} fill={CONCRETE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M${px + 4} 108 L${px + 8} 206`} stroke={C.ink} strokeWidth="2" opacity="0.35" />
            <rect x={px - 26} y="96" width="52" height="12" fill={CONCRETE_DARK} stroke={C.ink} strokeWidth="3" />
          </g>
        );
      })}
      {/* girders (slightly haunched) */}
      {Array.from({ length: spans }).map((_, i) => {
        const x0 = i * L;
        return <path key={i} d={`M${x0} 70 L${x0 + L} 70 L${x0 + L} 104 Q${x0 + L / 2} 92 ${x0} 104 Z`} fill={C.silverLight} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />;
      })}
      <rect x={-6} y="70" width={w + 12} height="12" fill={CONCRETE} stroke={C.ink} strokeWidth="3.5" />
      {/* railing */}
      <line x1={-6} y1="48" x2={w + 6} y2="48" stroke={C.ink} strokeWidth="5" />
      {Array.from({ length: Math.round(w / 24) + 1 }).map((_, i) => (
        <line key={i} x1={i * 24} y1="48" x2={i * 24} y2="70" stroke={C.ink} strokeWidth="3" />
      ))}
      {lamps
        ? Array.from({ length: spans }).map((_, i) => (
            <g key={`l${i}`} transform={`translate(${i * L + L / 2} 48)`}>
              <line x1="0" y1="0" x2="0" y2="-44" stroke={C.indigo} strokeWidth="5" />
              <path d="M0 -44 Q10 -50 20 -44" fill="none" stroke={C.indigo} strokeWidth="4" />
              <rect x="16" y="-46" width="12" height="7" rx="2" fill={C.goldSoft} stroke={C.ink} strokeWidth="2" />
            </g>
          ))
        : null}
      {/* halftone shading under deck */}
      <rect x={0} y="82" width={w} height="10" fill={C.ink} opacity="0.12" />
    </g>
  );
};

/** Pontoon bridge (cầu phao) on boats. ~560x110. */
export const PontoonBridge: React.FC<P & { readonly w?: number }> = ({ w = 560, ...p }) => {
  const n = Math.round(w / 70);
  return (
    <g transform={T(p)}>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} transform={`translate(${i * 70 + 6} ${i % 2 ? 4 : 0})`}>
          <path d="M0 50 C6 80 52 80 60 50 Z" fill="#6B4A36" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
          <path d="M8 56 C20 64 40 64 52 56" fill="none" stroke={C.ink} strokeWidth="2" opacity="0.5" />
        </g>
      ))}
      <rect x="0" y="36" width={w} height="16" rx="3" fill="#B58A55" stroke={C.ink} strokeWidth="4" />
      {Array.from({ length: Math.round(w / 20) }).map((_, i) => (
        <line key={i} x1={i * 20 + 10} y1="38" x2={i * 20 + 10} y2="50" stroke={C.ink} strokeWidth="2" opacity="0.5" />
      ))}
      {/* hand ropes */}
      <path d={`M0 20 ${Array.from({ length: n }).map((_, i) => `Q${i * 70 + 35} 30 ${(i + 1) * 70} 20`).join(" ")}`} fill="none" stroke={C.ink} strokeWidth="3" />
      {Array.from({ length: n + 1 }).map((_, i) => (
        <line key={`p${i}`} x1={i * 70} y1="14" x2={i * 70} y2="38" stroke={C.ink} strokeWidth="4" />
      ))}
      {/* bobbing ripples */}
      {Array.from({ length: n }).map((_, i) => (
        <path key={`r${i}`} d={`M${i * 70 - 4} 86 q12 -6 24 0 t24 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* ② NGUYỄN HOÀNG — golden arch, V piers, 64 lọng                      */
/* ------------------------------------------------------------------ */

/** Royal parasol (lọng). ~30x46, anchor = bottom of the pole. */
export const Long: React.FC<P & { readonly color?: string }> = ({ color = C.gold, ...p }) => (
  <g transform={T(p)}>
    <line x1="0" y1="0" x2="0" y2="-34" stroke={C.ink} strokeWidth="3" />
    <path d="M-16 -30 Q0 -50 16 -30 Z" fill={color} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M-16 -30 L-16 -25 M-8 -30 L-8 -25 M0 -30 L0 -25 M8 -30 L8 -25 M16 -30 L16 -25" stroke={C.terracotta} strokeWidth="2.5" />
    <circle cx="0" cy="-44" r="2.5" fill={C.ink} />
  </g>
);

/** Elevation ~900x330. Deck top y=226, water at y=330. */
export const NguyenHoangBridge: React.FC<P & { readonly crane?: boolean }> = ({ crane = true, ...p }) => {
  const piers = [180, 360, 540, 720];
  return (
    <g transform={T(p)}>
      {/* abutments */}
      <path d="M-10 226 L30 226 L40 330 L-10 330 Z" fill={CONCRETE} stroke={C.ink} strokeWidth={SW} />
      <path d="M910 226 L870 226 L860 330 L910 330 Z" fill={CONCRETE} stroke={C.ink} strokeWidth={SW} />
      {/* V piers */}
      {piers.map((px) => (
        <g key={px}>
          <path
            d={`M${px - 64} 248 Q${px - 24} 268 ${px - 10} 330 L${px + 10} 330 Q${px + 24} 268 ${px + 64} 248 L${px + 40} 248 Q${px + 6} 266 ${px} 292 Q${px - 6} 266 ${px - 40} 248 Z`}
            fill={C.paperCard}
            stroke={C.ink}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
        </g>
      ))}
      {/* crane silhouette (Hạc chầu) over one V pier */}
      {crane ? (
        <g transform="translate(180 250)" opacity="0.95">
          <path d="M-60 -2 C-90 -30 -120 -36 -140 -30 C-112 -22 -92 -8 -76 6" fill="none" stroke={C.terracotta} strokeWidth="3.5" strokeDasharray="7 5" strokeLinecap="round" />
          <path d="M60 -2 C90 -30 120 -36 140 -30 C112 -22 92 -8 76 6" fill="none" stroke={C.terracotta} strokeWidth="3.5" strokeDasharray="7 5" strokeLinecap="round" />
        </g>
      ) : null}
      {/* golden arch (central) */}
      <path d="M250 226 C300 40 600 40 650 226" fill="none" stroke={C.ink} strokeWidth="26" />
      <path d="M250 226 C300 40 600 40 650 226" fill="none" stroke={C.gold} strokeWidth="17" />
      <path d="M262 226 C310 62 590 62 638 226" fill="none" stroke={C.ink} strokeWidth="3" opacity="0.5" />
      {/* hangers */}
      {Array.from({ length: 13 }).map((_, i) => {
        const t = (i + 1) / 14;
        const x = 250 + 400 * t;
        // cubic bezier y at t
        const yb = Math.pow(1 - t, 3) * 226 + 3 * Math.pow(1 - t, 2) * t * 40 + 3 * (1 - t) * t * t * 40 + Math.pow(t, 3) * 226;
        return <line key={i} x1={x} y1={yb + 8} x2={x} y2="226" stroke={C.goldSoft} strokeWidth="3" />;
      })}
      {/* deck */}
      <rect x="-10" y="226" width="920" height="22" fill={C.silverLight} stroke={C.ink} strokeWidth={SW} />
      <rect x="-10" y="242" width="920" height="6" fill={C.ink} opacity="0.15" />
      {/* rail + lọng */}
      <line x1="-10" y1="212" x2="910" y2="212" stroke={C.ink} strokeWidth="4" />
      {Array.from({ length: 47 }).map((_, i) => (
        <line key={`r${i}`} x1={i * 20 - 10} y1="212" x2={i * 20 - 10} y2="226" stroke={C.ink} strokeWidth="2" />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <Long key={`l${i}`} x={28 + i * 56} y={212} s={0.95} />
      ))}
    </g>
  );
};

/** Cross-section 43 m: đi bộ · môtô · 3 ôtô | 3 ôtô · môtô · đi bộ. ~660x190. */
export const NHSection: React.FC<P> = (p) => {
  const lanes: ReadonlyArray<[string, number, string]> = [
    ["walk", 46, C.goldSoft],
    ["moto", 54, C.riverLight],
    ["car", 64, C.silverLight],
    ["car", 64, C.silverLight],
    ["car", 64, C.silverLight],
    ["mid", 24, C.leaf],
    ["car", 64, C.silverLight],
    ["car", 64, C.silverLight],
    ["car", 64, C.silverLight],
    ["moto", 54, C.riverLight],
    ["walk", 46, C.goldSoft],
  ];
  let acc = 20;
  const xs = lanes.map(([, w]) => {
    const x = acc;
    acc += w;
    return x;
  });
  const total = acc - 20;
  return (
    <g transform={T(p)}>
      <DimH x1={20} x2={20 + total} y={18} label="43 m" size={24} />
      {/* deck slab */}
      <path d={`M10 96 L${30 + total} 96 L${10 + total} 124 L30 124 Z`} fill={CONCRETE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      {lanes.map(([k, w, col], i) => (
        <g key={i}>
          <rect x={xs[i]} y="60" width={w} height="36" fill={col} stroke={C.ink} strokeWidth="2.5" />
          {k === "car" ? (
            <g transform={`translate(${xs[i] + w / 2} 78)`}>
              <rect x="-20" y="-11" width="40" height="20" rx="6" fill={i < 5 ? C.terracottaSoft : C.indigoSoft} stroke={C.ink} strokeWidth="2.5" />
              <rect x="-11" y="-16" width="22" height="8" rx="3" fill={C.riverLight} stroke={C.ink} strokeWidth="2" />
            </g>
          ) : null}
          {k === "moto" ? (
            <g transform={`translate(${xs[i] + w / 2} 82)`}>
              <circle cx="-9" cy="4" r="6" fill={C.ink} />
              <circle cx="9" cy="4" r="6" fill={C.ink} />
              <path d="M-9 4 L0 -8 L9 4" fill="none" stroke={C.ink} strokeWidth="3" />
              <circle cx="0" cy="-14" r="5" fill={C.gold} stroke={C.ink} strokeWidth="2" />
            </g>
          ) : null}
          {k === "walk" ? (
            <g transform={`translate(${xs[i] + w / 2} 92)`}>
              <circle cx="0" cy="-24" r="5" fill={C.skin} stroke={C.ink} strokeWidth="2" />
              <path d="M0 -18 L0 -6 M0 -6 L-6 4 M0 -6 L6 4 M-7 -14 L7 -12" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      ))}
      {/* lane braces */}
      <g fontFamily={FONT_BODY}>
        <Txt x={xs[0] + 23} y={150} size={17}>đi bộ</Txt>
        <Txt x={xs[1] + 27} y={174} size={17}>môtô</Txt>
        <Txt x={xs[2] + 96} y={150} size={18}>3 làn ôtô</Txt>
        <Txt x={xs[6] + 96} y={150} size={18}>3 làn ôtô</Txt>
        <Txt x={xs[9] + 27} y={174} size={17}>môtô</Txt>
        <Txt x={xs[10] + 23} y={150} size={17}>đi bộ</Txt>
        <path d={`M${xs[2] + 4} 130 L${xs[2] + 4} 134 L${xs[5] - 4} 134 L${xs[5] - 4} 130 M${xs[6] + 4} 130 L${xs[6] + 4} 134 L${xs[9] - 4} 134 L${xs[9] - 4} 130`} fill="none" stroke={C.ink} strokeWidth="2.5" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* ③ DÃ VIÊN (road, 6 vọng lâu) + ④ BẠCH HỔ (railway truss 1908)        */
/* ------------------------------------------------------------------ */

/** Small roofed viewing pavilion (vọng lâu). ~56x56, anchor = bottom centre. */
const VongLau: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="-20" y="-28" width="40" height="28" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
    <line x1="-12" y1="-28" x2="-12" y2="0" stroke={C.ink} strokeWidth="3" />
    <line x1="12" y1="-28" x2="12" y2="0" stroke={C.ink} strokeWidth="3" />
    <path d="M-30 -26 Q-24 -32 -20 -40 L20 -40 Q24 -32 30 -26 Q0 -22 -30 -26 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    <path d="M-24 -40 Q0 -58 24 -40 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="0" cy="-54" r="3.5" fill={C.gold} stroke={C.ink} strokeWidth="1.5" />
  </g>
);

/** Road bridge with 6 pavilions. Width w, deck top y=70, piers to y=150. */
export const DaVienRoadBridge: React.FC<P & { readonly w?: number }> = ({ w = 960, ...p }) => {
  const spans = 5;
  const L = w / spans;
  const pav = [0.12, 0.27, 0.42, 0.58, 0.73, 0.88];
  return (
    <g transform={T(p)}>
      {Array.from({ length: spans + 1 }).map((_, i) => (
        <path key={i} d={`M${i * L - 14} 96 L${i * L + 14} 96 L${i * L + 18} 150 L${i * L - 18} 150 Z`} fill={CONCRETE} stroke={C.ink} strokeWidth="4" />
      ))}
      {Array.from({ length: spans }).map((_, i) => (
        <path key={`g${i}`} d={`M${i * L} 70 L${(i + 1) * L} 70 L${(i + 1) * L} 98 Q${i * L + L / 2} 88 ${i * L} 98 Z`} fill={C.silverLight} stroke={C.ink} strokeWidth="4" />
      ))}
      <line x1="0" y1="56" x2={w} y2="56" stroke={C.ink} strokeWidth="4" />
      {Array.from({ length: Math.round(w / 22) }).map((_, i) => (
        <line key={`r${i}`} x1={i * 22} y1="56" x2={i * 22} y2="70" stroke={C.ink} strokeWidth="2" />
      ))}
      {pav.map((t, i) => (
        <VongLau key={i} x={t * w} y={70} s={1.05} />
      ))}
    </g>
  );
};

/** Steel camel-back truss span. width L, height H, bottom chord at y=0 (draws upward). */
const Truss: React.FC<{ readonly x: number; readonly L: number; readonly H: number }> = ({ x, L, H }) => {
  const n = 6;
  const step = L / n;
  const top = (i: number) => {
    const t = i / n;
    return -H * (0.55 + 0.45 * Math.sin(Math.PI * t));
  };
  const pts = Array.from({ length: n + 1 }).map((_, i) => [x + i * step, i === 0 || i === n ? -H * 0.15 : top(i)] as const);
  return (
    <g>
      <path d={`M${x} 0 ${pts.map(([px, py]) => `L${px} ${py}`).join(" ")} L${x + L} 0 Z`} fill="none" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" />
      <path d={`M${x} 0 ${pts.map(([px, py]) => `L${px} ${py}`).join(" ")} L${x + L} 0 Z`} fill="none" stroke={C.silverDark} strokeWidth="5" strokeLinejoin="round" />
      {pts.slice(1, -1).map(([px, py], i) => (
        <g key={i}>
          <line x1={px} y1={py} x2={px} y2="0" stroke={C.ink} strokeWidth="3" />
          <line x1={px} y1={py} x2={i < n / 2 - 1 ? px - step : px + step} y2="0" stroke={C.ink} strokeWidth="2.5" />
        </g>
      ))}
    </g>
  );
};

/** Railway truss segment with n spans over width w; bottom chord y=100, piers to y=160. Optional train + 2-wheel side lane. */
export const BachHoRailSegment: React.FC<P & { readonly w: number; readonly n: number; readonly train?: boolean; readonly bikes?: boolean }> = ({ w, n, train, bikes, ...p }) => {
  const L = w / n;
  return (
    <g transform={T(p)}>
      {Array.from({ length: n + 1 }).map((_, i) => (
        <rect key={i} x={i * L - 14} y="104" width="28" height="56" fill="#A79C88" stroke={C.ink} strokeWidth="4" />
      ))}
      {/* side lane for 2-wheelers (cantilever) */}
      <rect x="0" y="104" width={w} height="10" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" />
      {/* deck + rails */}
      <rect x="0" y="94" width={w} height="10" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
      {train ? (
        <g transform={`translate(${w * 0.18} 92)`}>
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(${k * 58} 0)`}>
              <rect x="0" y="-30" width="52" height="26" rx="4" fill={k === 0 ? C.terracotta : C.indigo} stroke={C.ink} strokeWidth="3" />
              <rect x="8" y="-24" width="12" height="9" fill={C.riverLight} stroke={C.ink} strokeWidth="1.5" />
              <rect x="30" y="-24" width="12" height="9" fill={C.riverLight} stroke={C.ink} strokeWidth="1.5" />
              <circle cx="12" cy="-2" r="4" fill={C.ink} />
              <circle cx="40" cy="-2" r="4" fill={C.ink} />
            </g>
          ))}
          <path d="M-6 -30 q-10 -12 -2 -20 q8 -8 0 -16" fill="none" stroke={C.silver} strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : null}
      <g transform="translate(0 94)">
        {Array.from({ length: n }).map((_, i) => (
          <Truss key={i} x={i * L + 4} L={L - 8} H={78} />
        ))}
      </g>
      {bikes ? (
        <g transform={`translate(${w * 0.7} 104)`}>
          <circle cx="-7" cy="-2" r="4" fill={C.ink} />
          <circle cx="7" cy="-2" r="4" fill={C.ink} />
          <circle cx="0" cy="-14" r="4" fill={C.gold} stroke={C.ink} strokeWidth="1.5" />
        </g>
      ) : null}
    </g>
  );
};

/** Wooden plank bridge over a creek (Kẻ Vạn) ~280x130, with a name plank. */
export const KeVanWoodBridge: React.FC<P & { readonly label?: string; readonly broken?: boolean }> = ({ label = "BẠCH HỔ", broken, ...p }) => (
  <g transform={T(p)}>
    <path d="M0 96 Q140 84 280 96 L280 130 L0 130 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="4" />
    <path d="M30 112 q14 -6 28 0 t28 0 M160 116 q14 -6 28 0 t28 0" fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
    {[50, 110, 170, 230].map((x) => (
      <rect key={x} x={x - 5} y="60" width="10" height="56" fill="#6B4A36" stroke={C.ink} strokeWidth="3" />
    ))}
    {broken ? (
      <>
        <path d="M10 56 L130 56 L136 66 L10 66 Z" fill="#B58A55" stroke={C.ink} strokeWidth="4" />
        <path d="M150 70 L272 58 L272 68 L156 82 Z" fill="#B58A55" stroke={C.ink} strokeWidth="4" />
        <path d="M134 52 l8 -10 M146 50 l10 -6 M140 70 l6 10" stroke={C.terracotta} strokeWidth="4" strokeLinecap="round" />
      </>
    ) : (
      <path d="M10 56 L272 56 L272 66 L10 66 Z" fill="#B58A55" stroke={C.ink} strokeWidth="4" />
    )}
    <path d="M10 40 L272 40" stroke="#6B4A36" strokeWidth="5" />
    {[10, 70, 140, 210, 272].map((x) => (
      <line key={x} x1={x} y1="40" x2={x} y2="56" stroke="#6B4A36" strokeWidth="4" />
    ))}
    {label ? (
      <g transform="translate(140 18)">
        <rect x="-62" y="-18" width="124" height="34" rx="4" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
        <Txt x={0} y={8} size={20}>
          {label}
        </Txt>
      </g>
    ) : null}
  </g>
);

/** Stone stele "Lợi Tế kiều" ~96x170 (text written vertically as 3 words). */
export const LoiTeStele: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="-6" y="150" width="108" height="20" rx="3" fill="#8E8A80" stroke={C.ink} strokeWidth="4" />
    <path d="M6 150 L6 24 Q48 -6 90 24 L90 150 Z" fill="#B7B1A5" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M16 146 L16 30 Q48 6 80 30 L80 146" fill="none" stroke={C.ink} strokeWidth="2" opacity="0.4" />
    <Txt x={48} y={60} size={20} fill={C.indigo}>LỢI</Txt>
    <Txt x={48} y={92} size={20} fill={C.indigo}>TẾ</Txt>
    <Txt x={48} y={124} size={20} fill={C.indigo}>KIỀU</Txt>
    <path d="M70 40 l6 10 M22 132 l8 4" stroke={C.ink} strokeWidth="2" opacity="0.5" />
  </g>
);

/** Name board with wings (biển tên có cánh) ~240x90, centred at (0,0). */
export const FlyingNameBoard: React.FC<P & { readonly text: string; readonly color?: string; readonly size?: number }> = ({ text, color = C.indigo, size = 26, ...p }) => {
  const w = text.length * size * 0.66 + 30;
  return (
    <g transform={T(p)}>
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${(d * w) / 2} -6) scale(${d} 1)`}>
          <path d="M0 0 C20 -30 50 -40 74 -36 C60 -28 56 -22 66 -16 C52 -12 48 -6 56 0 C40 4 18 6 0 8 Z" fill={C.paperCard} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M8 2 C24 -10 40 -18 58 -24" fill="none" stroke={C.ink} strokeWidth="2" opacity="0.5" />
        </g>
      ))}
      <rect x={-w / 2 + 5} y={-size + 5} width={w} height={size * 1.7} rx="6" fill={C.ink} />
      <rect x={-w / 2} y={-size} width={w} height={size * 1.7} rx="6" fill={color} stroke={C.ink} strokeWidth="4" />
      <rect x={-w / 2 + 6} y={-size + 6} width={w - 12} height={size * 1.7 - 12} rx="4" fill="none" stroke={C.goldSoft} strokeWidth="2" />
      <Txt x={0} y={size * 0.36} size={size} fill={C.paper}>
        {text}
      </Txt>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* ⑦ CHỢ DINH — 9 spans + mural strip                                  */
/* ------------------------------------------------------------------ */

export const ChoDinhBridge: React.FC<P & { readonly w?: number }> = ({ w = 880, ...p }) => {
  const n = 9;
  const L = w / n;
  return (
    <g transform={T(p)}>
      {Array.from({ length: n + 1 }).map((_, i) => (
        <path key={i} d={`M${i * L - 12} 62 L${i * L + 12} 62 L${i * L + 16} 130 L${i * L - 16} 130 Z`} fill={CONCRETE} stroke={C.ink} strokeWidth="4" />
      ))}
      {Array.from({ length: n }).map((_, i) => (
        <path key={`s${i}`} d={`M${i * L} 40 L${(i + 1) * L} 40 L${(i + 1) * L} 64 Q${i * L + L / 2} 54 ${i * L} 64 Z`} fill={C.silverLight} stroke={C.ink} strokeWidth="4" />
      ))}
      <line x1="0" y1="26" x2={w} y2="26" stroke={C.ink} strokeWidth="4" />
      {Array.from({ length: Math.round(w / 20) + 1 }).map((_, i) => (
        <line key={`r${i}`} x1={i * 20} y1="26" x2={i * 20} y2="40" stroke={C.ink} strokeWidth="2" />
      ))}
      {Array.from({ length: n }).map((_, i) => (
        <g key={`n${i}`} transform={`translate(${i * L + L / 2} 52)`}>
          <circle r="10" fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
          <Txt x={0} y={6} size={14}>
            {i + 1}
          </Txt>
        </g>
      ))}
    </g>
  );
};

/** Mural strip with 3 framed paintings: Thiên Mụ tower · Thanh Toàn tile bridge · Thuận An sea. ~840x140 */
export const MuralStrip: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width="840" height="140" fill="#E8DCC4" stroke={C.ink} strokeWidth={SW} />
    {Array.from({ length: 14 }).map((_, i) => (
      <line key={i} x1={i * 60} y1="0" x2={i * 60} y2="140" stroke={C.ink} strokeWidth="1.5" opacity="0.15" />
    ))}
    {/* 1. Thiên Mụ */}
    <g transform="translate(24 16)">
      <rect width="250" height="108" rx="6" fill="#DCE8EA" stroke={C.ink} strokeWidth="4" />
      <path d="M0 80 Q125 70 250 84 L250 108 L0 108 Z" fill={C.river} stroke={C.ink} strokeWidth="3" />
      <g transform="translate(125 84)">
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={-18 + i * 2} y={-12 - i * 10} width={36 - i * 4} height="10" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="2" />
        ))}
      </g>
      <circle cx="210" cy="26" r="12" fill={C.goldSoft} stroke={C.ink} strokeWidth="2" />
    </g>
    {/* 2. Thanh Toàn tile-roof bridge */}
    <g transform="translate(296 16)">
      <rect width="250" height="108" rx="6" fill="#EAE3C8" stroke={C.ink} strokeWidth="4" />
      <path d="M0 84 Q125 76 250 86 L250 108 L0 108 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="3" />
      <rect x="40" y="62" width="170" height="14" fill="#8A6A45" stroke={C.ink} strokeWidth="3" />
      {[56, 92, 128, 164, 196].map((x) => (
        <line key={x} x1={x} y1="40" x2={x} y2="62" stroke={C.ink} strokeWidth="3" />
      ))}
      <path d="M30 44 Q125 14 220 44 L210 34 Q125 6 40 34 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M58 76 L58 92 M192 76 L192 92" stroke={C.ink} strokeWidth="3" />
    </g>
    {/* 3. Thuận An sea */}
    <g transform="translate(568 16)">
      <rect width="250" height="108" rx="6" fill="#F2D3A6" stroke={C.ink} strokeWidth="4" />
      <circle cx="125" cy="62" r="22" fill={C.goldSoft} stroke={C.ink} strokeWidth="2.5" />
      <rect x="0" y="62" width="250" height="46" fill={C.river} stroke={C.ink} strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${10 + i * 20} ${76 + i * 10} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
      ))}
      <path d="M0 100 Q60 90 130 100 Q190 108 250 98 L250 108 L0 108 Z" fill="#EFD9A8" stroke={C.ink} strokeWidth="2.5" />
    </g>
  </g>
);

/* ------------------------------------------------------------------ */
/* ⑧ THẢO LONG — 2-level bridge/dam, 15 gates + ship lock               */
/* ------------------------------------------------------------------ */

/** Elevation ~880x330: road deck on top (y 40–70), 15 gate bays (y 96–270), ship lock at right, salty water in front. */
export const ThaoLongElevation: React.FC<P> = (p) => {
  const x0 = 10;
  const bay = 46;
  const n = 15;
  const x1 = x0 + n * bay; // 700
  return (
    <g transform={T(p)}>
      {/* fresh water seen behind (upstream, higher) */}
      <rect x="0" y="100" width="880" height="60" fill={C.river} />
      <rect x="0" y="100" width="880" height="60" fill={C.riverLight} opacity="0.4" />
      {/* piers & gates */}
      {Array.from({ length: n }).map((_, i) => {
        const bx = x0 + i * bay;
        return (
          <g key={i}>
            <rect x={bx + 6} y="118" width={bay - 12} height="150" fill={C.indigoSoft} stroke={C.ink} strokeWidth="3" />
            {[0, 1, 2, 3].map((k) => (
              <line key={k} x1={bx + 6} y1={146 + k * 30} x2={bx + bay - 6} y2={146 + k * 30} stroke={C.ink} strokeWidth="1.8" opacity="0.6" />
            ))}
            {/* hydraulic cylinder */}
            <rect x={bx + bay / 2 - 4} y="84" width="8" height="34" fill={C.silver} stroke={C.ink} strokeWidth="2" />
            <path d={`M${bx + bay / 2} 124 l-6 8 l12 0 Z`} fill={C.gold} stroke={C.ink} strokeWidth="1.5" />
          </g>
        );
      })}
      {Array.from({ length: n + 1 }).map((_, i) => (
        <rect key={`p${i}`} x={x0 + i * bay - 6} y="70" width="12" height="230" fill={CONCRETE} stroke={C.ink} strokeWidth="3" />
      ))}
      {/* ship lock */}
      <g>
        <rect x={x1 + 14} y="70" width="14" height="230" fill={CONCRETE} stroke={C.ink} strokeWidth="3" />
        <rect x={x1 + 28} y="150" width="136" height="150" fill={C.river} stroke={C.ink} strokeWidth="3" />
        <path d={`M${x1 + 28} 150 L${x1 + 96} 190 L${x1 + 164} 150`} fill="none" stroke={C.ink} strokeWidth="6" />
        <path d={`M${x1 + 60} 214 C${x1 + 70} 236 ${x1 + 122} 236 ${x1 + 132} 214 Z`} fill="#6B4A36" stroke={C.ink} strokeWidth="3" />
        <path d={`M${x1 + 80} 214 C${x1 + 82} 196 ${x1 + 108} 196 ${x1 + 112} 214 Z`} fill="#B58A55" stroke={C.ink} strokeWidth="2.5" />
        <rect x={x1 + 164} y="70" width="14" height="230" fill={CONCRETE} stroke={C.ink} strokeWidth="3" />
      </g>
      {/* road deck */}
      <rect x="0" y="40" width="880" height="34" fill={C.silverLight} stroke={C.ink} strokeWidth={SW} />
      <line x1="0" y1="57" x2="880" y2="57" stroke={C.paperCard} strokeWidth="3" strokeDasharray="20 14" />
      <line x1="0" y1="24" x2="880" y2="24" stroke={C.ink} strokeWidth="4" />
      {Array.from({ length: 45 }).map((_, i) => (
        <line key={`r${i}`} x1={i * 20} y1="24" x2={i * 20} y2="40" stroke={C.ink} strokeWidth="2" />
      ))}
      {/* car */}
      <g transform="translate(180 40)">
        <rect x="0" y="-26" width="70" height="22" rx="6" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="3" />
        <path d="M14 -26 L22 -40 L50 -40 L58 -26" fill={C.riverLight} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="16" cy="-4" r="7" fill={C.ink} />
        <circle cx="54" cy="-4" r="7" fill={C.ink} />
      </g>
      {/* salty water in front (sea side) */}
      <rect x="0" y="268" width="880" height="62" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
      <rect x="0" y="268" width="880" height="62" fill={C.terracottaSoft} opacity="0.55" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={`w${i}`} d={`M${i * 100 + 10} ${292 + (i % 2) * 14} q14 -8 28 0 t28 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
      ))}
    </g>
  );
};

/** Longitudinal cut: fresh (teal, river side) | gate | salty (orange-grey, sea side). ~420x170 */
export const SaltFreshCut: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width="420" height="170" rx="10" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
    <path d="M10 60 L200 60 L200 160 L10 160 Z" fill={C.river} />
    <path d="M10 60 L200 60 L200 160 L10 160 Z" fill={C.riverLight} opacity="0.35" />
    <path d="M220 92 L410 92 L410 160 L220 160 Z" fill={C.silverDark} />
    <path d="M220 92 L410 92 L410 160 L220 160 Z" fill={C.terracottaSoft} opacity="0.55" />
    <path d="M10 60 q20 -8 40 0 t40 0 t40 0 t40 0 t30 0" fill="none" stroke={C.paperCard} strokeWidth="3" />
    <path d="M226 92 q20 10 40 0 t40 0 t40 0 t40 0 t20 0" fill="none" stroke={C.paperCard} strokeWidth="3" />
    {/* gate */}
    <rect x="198" y="22" width="24" height="140" fill={C.indigoSoft} stroke={C.ink} strokeWidth="4" />
    <rect x="204" y="6" width="12" height="20" fill={C.silver} stroke={C.ink} strokeWidth="2.5" />
    {/* push arrow from sea */}
    <path d="M330 112 L240 112" stroke={C.terracotta} strokeWidth="6" strokeLinecap="round" />
    <path d="M236 112 l16 -10 l0 20 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="2" />
    <Txt x={105} y={124} size={34} fill={C.paperCard}>NGỌT</Txt>
    <Txt x={330} y={156} size={30} fill={C.paperCard}>MẶN</Txt>
    <Txt x={100} y={44} size={24} fill={C.indigo}>phía sông</Txt>
    <Txt x={318} y={70} size={24} fill={C.indigo}>phía biển</Txt>
  </g>
);

/** Wrench (cờ-lê). ~110x40 */
export const Wrench: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="22" y="12" width="74" height="16" rx="7" fill={C.silver} stroke={C.ink} strokeWidth="3.5" />
    <path d="M24 2 C4 0 -2 22 10 32 C18 40 34 38 36 28 L26 22 L28 12 L36 10 C36 4 30 2 24 2 Z" fill={C.silver} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <circle cx="90" cy="20" r="4" fill={C.ink} />
  </g>
);

/* ------------------------------------------------------------------ */
/* THUẬN AN (2 A pylons) + CỒN HẾN (dashed future design)               */
/* ------------------------------------------------------------------ */

const APylon: React.FC<{ readonly x: number; readonly top: number; readonly deck: number; readonly base: number; readonly dashed?: boolean; readonly color?: string }> = ({ x, top, deck, base, dashed, color = C.silverLight }) => {
  const da = dashed ? "10 7" : undefined;
  const spread = (base - top) * 0.22;
  return (
    <g>
      <path d={`M${x - spread} ${base} L${x - 5} ${top} L${x + 5} ${top} L${x + spread} ${base}`} fill="none" stroke={C.ink} strokeWidth="16" strokeLinejoin="round" strokeDasharray={da} />
      <path d={`M${x - spread} ${base} L${x - 5} ${top} L${x + 5} ${top} L${x + spread} ${base}`} fill="none" stroke={color} strokeWidth="9" strokeLinejoin="round" strokeDasharray={da} />
      <line x1={x - spread * ((deck - 40 - top) / (base - top))} y1={deck - 40} x2={x + spread * ((deck - 40 - top) / (base - top))} y2={deck - 40} stroke={C.ink} strokeWidth="9" />
    </g>
  );
};

/** Sea-crossing cable-stayed bridge with TWO A-shaped pylons. ~900x320; deck y=230, sea y≥262. */
export const ThuanAnBridge: React.FC<P & { readonly piers?: number }> = ({ piers = 18, ...p }) => {
  const pyl = [320, 580];
  return (
    <g transform={T(p)}>
      {/* small piers (many, hinting 50 trụ across the whole bridge) */}
      {Array.from({ length: piers }).map((_, i) => {
        const x = 20 + (i * 860) / (piers - 1);
        if (Math.abs(x - pyl[0]) < 30 || Math.abs(x - pyl[1]) < 30) return null;
        return <rect key={i} x={x - 6} y="240" width="12" height="62" fill={CONCRETE} stroke={C.ink} strokeWidth="3" />;
      })}
      {/* cables */}
      {pyl.map((px) =>
        Array.from({ length: 6 }).map((_, k) => (
          <g key={`${px}-${k}`}>
            <line x1={px} y1={40 + k * 16} x2={px - 40 - k * 20} y2="230" stroke={C.ink} strokeWidth="2.2" />
            <line x1={px} y1={40 + k * 16} x2={px + 40 + k * 20} y2="230" stroke={C.ink} strokeWidth="2.2" />
          </g>
        )),
      )}
      <rect x="0" y="228" width="900" height="16" fill={C.silverLight} stroke={C.ink} strokeWidth={SW} />
      <line x1="0" y1="220" x2="900" y2="220" stroke={C.ink} strokeWidth="3" />
      {pyl.map((px) => (
        <APylon key={px} x={px} top={20} deck={230} base={300} color={C.paperCard} />
      ))}
    </g>
  );
};

/** Ghost ferry (đò) fading out. ~160x70 */
export const GhostFerry: React.FC<P> = (p) => (
  <g transform={T(p)} opacity="0.6">
    <path d="M0 30 C30 60 130 60 160 26 L140 46 C100 64 40 64 16 46 Z" fill="#6B4A36" stroke={C.ink} strokeWidth="3.5" strokeDasharray="8 5" />
    <path d="M40 34 C44 0 110 0 116 34 Z" fill="#B58A55" stroke={C.ink} strokeWidth="3.5" strokeDasharray="8 5" />
  </g>
);

/** Cồn Hến future bridge — DASHED schematic only (not the official drawing). ~820x380; deck y=290. */
export const ConHenFuture: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {/* islet */}
    <ellipse cx="410" cy="352" rx="150" ry="22" fill="#B6C49A" stroke={C.ink} strokeWidth="4" />
    {[350, 400, 450].map((x) => (
      <g key={x} transform={`translate(${x} 336)`}>
        <circle r="12" fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
      </g>
    ))}
    {/* dashed cables */}
    {Array.from({ length: 5 }).map((_, k) => (
      <g key={k}>
        <line x1="410" y1={60 + k * 22} x2={360 - k * 46} y2="290" stroke={C.gold} strokeWidth="3" strokeDasharray="8 6" />
        <line x1="410" y1={60 + k * 22} x2={460 + k * 46} y2="290" stroke={C.gold} strokeWidth="3" strokeDasharray="8 6" />
      </g>
    ))}
    {/* dashed pylon (single mast schematic) */}
    <path d="M396 330 L404 30 L416 30 L424 330" fill="none" stroke={C.indigo} strokeWidth="8" strokeDasharray="12 8" strokeLinejoin="round" />
    {/* dashed deck */}
    <rect x="10" y="282" width="800" height="18" rx="4" fill={C.goldSoft} fillOpacity="0.35" stroke={C.indigo} strokeWidth="5" strokeDasharray="14 9" />
    {[100, 220, 600, 720].map((x) => (
      <line key={x} x1={x} y1="300" x2={x} y2="360" stroke={C.indigo} strokeWidth="5" strokeDasharray="10 7" />
    ))}
    {/* pylon height dimension */}
    <DimV x={480} y1={30} y2={330} label="76,2 m" size={26} />
  </g>
);

/** Crescent moon icon (for the "Bến sông Trăng" title tag only). ~50x50 */
export const Moon: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M30 2 C10 6 0 26 8 42 C16 54 38 54 48 42 C30 44 18 30 22 16 C24 10 26 6 30 2 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
  </g>
);

/* ------------------------------------------------------------------ */
/* Hook props: taxi, road sign, 8 unlit dots                            */
/* ------------------------------------------------------------------ */

export const Taxi: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M10 60 L10 36 Q12 28 24 26 L50 6 L130 6 L160 26 Q176 28 178 40 L178 60 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M58 12 L86 12 L86 28 L40 28 Z M94 12 L126 12 L148 28 L94 28 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    <rect x="74" y="-6" width="40" height="13" rx="3" fill={C.indigo} stroke={C.ink} strokeWidth="2.5" />
    <rect x="10" y="40" width="168" height="8" fill={C.indigo} opacity="0.5" />
    <circle cx="46" cy="62" r="15" fill={C.ink} />
    <circle cx="46" cy="62" r="6" fill={C.silver} />
    <circle cx="144" cy="62" r="15" fill={C.ink} />
    <circle cx="144" cy="62" r="6" fill={C.silver} />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={-14 - i * 6} y1={24 + i * 14} x2={-50 - i * 6} y2={24 + i * 14} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
    ))}
  </g>
);

/** Green direction sign on a post. ~260x260 (post bottom at y=260). */
export const RoadSign: React.FC<P & { readonly text: string }> = ({ text, ...p }) => (
  <g transform={T(p)}>
    <rect x="118" y="80" width="16" height="180" fill={C.silverDark} stroke={C.ink} strokeWidth="4" />
    <path d="M0 0 L220 0 L262 46 L220 92 L0 92 Z" fill={C.stampGreen} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M10 10 L214 10 L250 46 L214 82 L10 82 Z" fill="none" stroke={C.paperCard} strokeWidth="3" />
    <Txt x={118} y={58} size={36} fill={C.paperCard}>
      {text}
    </Txt>
  </g>
);

/** River ribbon with 8 numbered (unlit or lit) dots. ~860x170 */
export const RiverStrip8: React.FC<P & { readonly lit?: readonly number[] }> = ({ lit = [], ...p }) => {
  const d = "M0 60 C120 10 200 140 330 90 C440 50 520 140 640 110 C740 86 800 150 860 140";
  const pts: ReadonlyArray<[number, number]> = [
    [60, 48],
    [170, 78],
    [262, 108],
    [330, 92],
    [430, 70],
    [530, 112],
    [650, 108],
    [790, 130],
  ];
  return (
    <g transform={T(p)}>
      <path d={d} fill="none" stroke={C.ink} strokeWidth="44" strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.river} strokeWidth="34" strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.riverLight} strokeWidth="5" strokeDasharray="10 18" strokeLinecap="round" />
      {pts.map(([x, y], i) => {
        const on = lit.includes(i + 1);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="22" fill={on ? C.gold : C.paperCard} stroke={C.ink} strokeWidth="4" strokeDasharray={on ? undefined : "6 4"} />
            <Txt x={0} y={8} size={22} fill={on ? C.ink : C.silverDark}>
              {i + 1}
            </Txt>
          </g>
        );
      })}
    </g>
  );
};

/** Label chip in MAP coordinates (bigger than the map's own labels). */
export const MapChip: React.FC<{ readonly x: number; readonly y: number; readonly text: string; readonly size?: number; readonly fill?: string; readonly anchor?: "start" | "end" | "middle" }> = ({
  x,
  y,
  text,
  size = 22,
  fill = C.paperCard,
  anchor = "start",
}) => {
  const w = text.length * size * 0.56 + 16;
  const lx = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
  return (
    <g>
      <rect x={lx + 3} y={y - size + 1} width={w} height={size * 1.4} rx="6" fill={C.ink} />
      <rect x={lx} y={y - size - 2} width={w} height={size * 1.4} rx="6" fill={fill} stroke={C.ink} strokeWidth="2.5" />
      <Txt x={lx + w / 2} y={y + size * 0.1} size={size}>
        {text}
      </Txt>
    </g>
  );
};

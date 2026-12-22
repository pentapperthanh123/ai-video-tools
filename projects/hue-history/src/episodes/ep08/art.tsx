import React from "react";
import { C, FONT_BODY, STROKE } from "../../shared";
import { Long, NguyenHoangBridge, ThuanAnBridge } from "../../legacy/tap3/art";

/**
 * Tập 08 (micro) — "Cầu Nguyễn Hoàng 2025 & cầu vượt cửa biển Thuận An 2026".
 * LOCKED: Nguyễn Hoàng thông xe 26/3/2025 · dài khoảng 380 m · rộng 43 m · 6 làn xe · 64 lọng vàng dọc cầu.
 *         Thuận An: dài khoảng 2,36 km · 4 làn xe · thông xe kỹ thuật 30/4/2026.
 * NOT LOCKED (never drawn/labelled as fact): "Hạc chầu Thiên Mụ" (legacy crane overlay is switched off),
 * số trụ, tháp chữ A, vốn đầu tư, làn xe máy/đi bộ. All drawings = illustrated_reconstruction (schematic).
 */

type P = { readonly x: number; readonly y: number; readonly s?: number };

/* ------------------------------------------------------------------ */
/* Nguyễn Hoàng elevation (legacy drawing, crane overlay OFF)           */
/* local: x −10…910, arch apex y≈86, lọng tops y≈165, deck 226…248,     */
/* water y=330. 16 lọng drawn at x = 28 + i·56 (schematic, not a count) */
/* ------------------------------------------------------------------ */
export const NH_LONG_X = Array.from({ length: 16 }).map((_, i) => 28 + i * 56);

export const NHBridge: React.FC<P> = ({ x, y, s = 1 }) => <NguyenHoangBridge x={x} y={y} s={s} crane={false} />;

/** Gold glow behind one lọng of <NHBridge> (local index i). Panel coords from placement. */
export const LongGlow: React.FC<P & { readonly i: number }> = ({ x, y, s = 1, i }) => (
  <circle cx={x + NH_LONG_X[i] * s} cy={y + 186 * s} r={26 * s} fill={C.goldSoft} opacity="0.85" stroke={C.gold} strokeWidth={3} />
);

/* ------------------------------------------------------------------ */
/* Thuận An elevation (legacy). local: x 0…900, pylon tops y=20,         */
/* deck 228…244, piers to y≈302, sea from y≈262                          */
/* ------------------------------------------------------------------ */
export const TABridge: React.FC<P> = ({ x, y, s = 1 }) => <ThuanAnBridge x={x} y={y} s={s} piers={18} />;

/** Sand spit / beach wedge on one side of the river mouth (panel coords). */
export const SandSpit: React.FC<{ readonly side: "left" | "right"; readonly top: number; readonly w: number; readonly bottom?: number }> = ({ side, top, w, bottom = 1280 }) => {
  const x0 = side === "left" ? 0 : 984;
  const d = side === "left" ? 1 : -1;
  const path = `M${x0} ${top - 6} C${x0 + d * w * 0.5} ${top - 10} ${x0 + d * w * 0.9} ${top} ${x0 + d * w} ${top + 18} C${x0 + d * (w + 30)} ${top + 120} ${x0 + d * (w + 70)} ${bottom - 200} ${x0 + d * (w + 110)} ${bottom} L${x0} ${bottom} Z`;
  return (
    <g>
      <path d={path} fill="#E4D3A8" stroke={C.ink} strokeWidth={STROKE.main} strokeLinejoin="round" />
      {Array.from({ length: 9 }).map((_, k) => (
        <circle key={k} cx={x0 + d * (16 + ((k * 47) % (w - 10)))} cy={top + 40 + ((k * 61) % 220)} r={2.6} fill={C.ink} opacity="0.3" />
      ))}
      {/* casuarina tufts on the spit */}
      {[0.25, 0.55].map((t) => (
        <g key={t} transform={`translate(${x0 + d * w * t} ${top - 4})`}>
          <line x1="0" y1="0" x2="0" y2="-46" stroke="#6B4A36" strokeWidth="5" />
          <path d="M-22 -30 C-14 -60 14 -60 22 -30 C10 -38 -10 -38 -22 -30 Z" fill={C.leafDark} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M-16 -46 C-8 -70 8 -70 16 -46 C6 -52 -6 -52 -16 -46 Z" fill={C.leaf} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
        </g>
      ))}
    </g>
  );
};

/** Open-sea band + whitecaps beyond the bridge (panel coords). */
export const OpenSea: React.FC<{ readonly top: number; readonly h?: number }> = ({ top, h = 46 }) => (
  <g>
    <rect x="0" y={top} width="984" height={h} fill={C.riverDark} opacity="0.55" />
    <line x1="0" y1={top} x2="984" y2={top} stroke={C.ink} strokeWidth="3" />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M${40 + i * 124} ${top + 18 + (i % 2) * 14} q12 -8 24 0 t24 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    ))}
  </g>
);

/** Small fishing boat (thuyền thúng-free generic boat). ~120x60, anchor = waterline centre. */
export const FishingBoat: React.FC<P & { readonly flip?: boolean }> = ({ x, y, s = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-60 -14 L60 -14 L44 8 L-48 8 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="-60" y="-18" width="120" height="7" fill={C.indigo} stroke={C.ink} strokeWidth="2.5" />
    <rect x="-18" y="-46" width="40" height="28" fill={C.paperCard} stroke={C.ink} strokeWidth="3.5" />
    <line x1="34" y1="-18" x2="34" y2="-70" stroke={C.ink} strokeWidth="4" />
    <path d="M34 -70 L64 -40 L34 -40 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    <path d="M-70 12 q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
  </g>
);

/* ------------------------------------------------------------------ */
/* Cross-section (mặt cắt ngang) with N lanes                           */
/* ------------------------------------------------------------------ */

/** Rear view of a car (cross-section). Anchor = bottom centre on the deck. ~86x58 */
const CarRear: React.FC<{ readonly x: number; readonly y: number; readonly body: string; readonly s?: number }> = ({ x, y, body, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-38" y="-10" width="14" height="10" rx="3" fill={C.ink} />
    <rect x="24" y="-10" width="14" height="10" rx="3" fill={C.ink} />
    <path d="M-42 -10 L-42 -30 Q-40 -38 -30 -40 L-22 -56 L22 -56 L30 -40 Q40 -38 42 -30 L42 -10 Z" fill={body} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M-17 -51 L17 -51 L23 -40 L-23 -40 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="-36" y="-30" width="12" height="7" rx="2" fill={C.goldSoft} stroke={C.ink} strokeWidth="2" />
    <rect x="24" y="-30" width="12" height="7" rx="2" fill={C.goldSoft} stroke={C.ink} strokeWidth="2" />
    <rect x="-12" y="-24" width="24" height="8" rx="2" fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
  </g>
);

export type LaneGeo = { readonly x0: number; readonly x1: number; readonly deck: number; readonly lanes: number; readonly side: number; readonly median: number };

/** Lane centre x (1-based lane n) for a LaneSection geometry. */
export const laneCx = (g: LaneGeo, n: number) => {
  const inner = g.x1 - g.x0 - 2 * g.side - g.median;
  const lw = inner / g.lanes;
  const half = g.lanes / 2;
  const idx = n - 1;
  const base = g.x0 + g.side + idx * lw + lw / 2;
  return idx >= half ? base + g.median : base;
};

/**
 * Schematic cross-section: deck slab, N lanes (cars seen from behind), outer strips (unlabelled),
 * optional lọng on the outer strips and a V-shaped pier under the slab. Panel coordinates.
 */
export const LaneSection: React.FC<{ readonly g: LaneGeo; readonly long?: boolean; readonly pierTo?: number; readonly carScale?: number }> = ({ g, long = false, pierTo, carScale = 1 }) => {
  const { x0, x1, deck, lanes, side, median } = g;
  const inner = x1 - x0 - 2 * side - median;
  const lw = inner / lanes;
  const mx = (x0 + x1) / 2;
  const slab = 40;
  const cols = [C.terracottaSoft, C.gold, C.silver, C.indigoSoft, C.riverLight, C.terracotta];
  return (
    <g>
      {/* V pier under the slab */}
      {pierTo ? (
        <path
          d={`M${mx - 190} ${deck + slab} Q${mx - 60} ${deck + slab + 40} ${mx - 26} ${pierTo} L${mx + 26} ${pierTo} Q${mx + 60} ${deck + slab + 40} ${mx + 190} ${deck + slab} L${mx + 120} ${deck + slab} Q${mx + 20} ${deck + slab + 30} ${mx} ${deck + slab + 110} Q${mx - 20} ${deck + slab + 30} ${mx - 120} ${deck + slab} Z`}
          fill={C.paperCard}
          stroke={C.ink}
          strokeWidth={STROKE.mid}
          strokeLinejoin="round"
        />
      ) : null}
      {/* slab */}
      <path d={`M${x0} ${deck} L${x1} ${deck} L${x1 - 26} ${deck + slab} L${x0 + 26} ${deck + slab} Z`} fill={C.paperShade} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <rect x={x0} y={deck - 12} width={x1 - x0} height={12} fill={C.silverLight} stroke={C.ink} strokeWidth="3" />
      {/* outer strips */}
      <rect x={x0} y={deck - 20} width={side} height={20} fill={C.paperShade} stroke={C.ink} strokeWidth="3" />
      <rect x={x1 - side} y={deck - 20} width={side} height={20} fill={C.paperShade} stroke={C.ink} strokeWidth="3" />
      {/* railings */}
      <line x1={x0 + 4} y1={deck - 20} x2={x0 + 4} y2={deck - 62} stroke={C.ink} strokeWidth="4" />
      <line x1={x1 - 4} y1={deck - 20} x2={x1 - 4} y2={deck - 62} stroke={C.ink} strokeWidth="4" />
      <line x1={x0} y1={deck - 50} x2={x0 + side * 0.4} y2={deck - 50} stroke={C.ink} strokeWidth="3" />
      <line x1={x1} y1={deck - 50} x2={x1 - side * 0.4} y2={deck - 50} stroke={C.ink} strokeWidth="3" />
      {/* median */}
      {median > 0 ? <rect x={x0 + side + (lanes / 2) * lw} y={deck - 22} width={median} height={22} fill={C.leaf} stroke={C.ink} strokeWidth="3" /> : null}
      {/* lane markings */}
      {Array.from({ length: lanes - 1 }).map((_, i) => {
        const n = i + 1;
        if (median > 0 && n === lanes / 2) return null;
        const lx = x0 + side + n * lw + (n > lanes / 2 ? median : 0);
        return <line key={i} x1={lx} y1={deck - 12} x2={lx} y2={deck - 2} stroke={C.paperCard} strokeWidth="5" />;
      })}
      {/* cars */}
      {Array.from({ length: lanes }).map((_, i) => (
        <CarRear key={i} x={laneCx(g, i + 1)} y={deck - 12} body={cols[i % cols.length]} s={carScale * Math.min(1, lw / 96)} />
      ))}
      {/* lọng on the outer strips */}
      {long ? (
        <>
          <Long x={x0 + side * 0.62} y={deck - 20} s={1.9} />
          <Long x={x1 - side * 0.62} y={deck - 20} s={1.9} />
        </>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Small HTML/SVG props                                                 */
/* ------------------------------------------------------------------ */

/** Name board (HTML) for a bridge name or a "???" placeholder. */
export const NameBoard: React.FC<{ readonly children: React.ReactNode; readonly color?: string; readonly size?: number }> = ({ children, color = C.indigo, size = 40 }) => (
  <div style={{ display: "inline-block", background: color, border: `${STROKE.mid}px solid ${C.ink}`, borderRadius: 10, boxShadow: `6px 6px 0 ${C.ink}`, padding: 6 }}>
    <div style={{ border: `2px solid ${C.goldSoft}`, borderRadius: 6, padding: "4px 20px 8px", fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 1.1, color: C.paper, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
      {children}
    </div>
  </div>
);

/** Big number slab (HTML). */
export const BigNum: React.FC<{ readonly children: React.ReactNode; readonly bg?: string; readonly color?: string; readonly size?: number; readonly shadow?: string }> = ({
  children,
  bg = C.paperCard,
  color = C.indigo,
  size = 72,
  shadow = C.ink,
}) => (
  <div style={{ display: "inline-block", background: bg, color, border: `5px solid ${C.ink}`, borderRadius: 16, boxShadow: `8px 8px 0 ${shadow}`, padding: "2px 26px 8px", fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Inset comic frame (rounded panel with ink border + hard shadow) holding its own svg scene. */
export const InsetFrame: React.FC<{ readonly w: number; readonly h: number; readonly viewBox: string; readonly children: React.ReactNode }> = ({ w, h, viewBox, children }) => (
  <div style={{ width: w, height: h, border: `5px solid ${C.ink}`, borderRadius: 18, boxShadow: `8px 8px 0 ${C.indigo}`, overflow: "hidden", background: C.paperCard, boxSizing: "border-box" }}>
    <svg width={w - 10} height={h - 10} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      {children}
    </svg>
  </div>
);

/** Thuận An bridge at sea in a 900x420 mini scene (for insets). */
export const SeaMini: React.FC<{ readonly dusk?: boolean }> = ({ dusk = false }) => (
  <g>
    <defs>
      <linearGradient id={dusk ? "e08-sea-sky-d" : "e08-sea-sky"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dusk ? "#C9B6C9" : "#DCE8EA"} />
        <stop offset="1" stopColor={dusk ? "#F2D3A6" : "#F3EEE2"} />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="900" height="420" fill={`url(#${dusk ? "e08-sea-sky-d" : "e08-sea-sky"})`} />
    <rect x="0" y="262" width="900" height="160" fill={C.river} />
    <rect x="0" y="262" width="900" height="34" fill={C.riverDark} opacity="0.5" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M${30 + i * 100} ${330 + (i % 3) * 26} q12 -8 24 0 t24 0`} fill="none" stroke={C.paperCard} strokeWidth="4" strokeLinecap="round" opacity="0.85" />
    ))}
    <path d="M0 256 C60 250 120 254 150 268 C160 300 170 360 180 420 L0 420 Z" fill="#E4D3A8" stroke={C.ink} strokeWidth="5" strokeLinejoin="round" />
    <path d="M900 256 C840 250 780 254 750 268 C740 300 730 360 720 420 L900 420 Z" fill="#E4D3A8" stroke={C.ink} strokeWidth="5" strokeLinejoin="round" />
    <ThuanAnBridge x={0} y={10} s={1} piers={18} />
  </g>
);

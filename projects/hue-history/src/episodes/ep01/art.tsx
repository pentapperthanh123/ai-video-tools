import React from "react";
import {
  C,
  FONT_BODY,
  OBL_BRIDGE as SHARED_OBL,
  ObliqueArchGlow,
  ObliqueArchRow,
  ObliqueArchTruss,
  STROKE,
  oblBackApex,
  oblFrontApex,
  sideBridgeGeo,
  useReveal,
} from "../../shared";

/**
 * Tập 01 (micro) — "6 vài 12 nhịp".
 * LOCKED: 6 nhịp (khoảng giữa 2 trụ) × 2 vày (vòm thép trước + sau) = 12 vày. Đếm nhịp từ bờ nam (trái) → bờ bắc (phải).
 */

/* ------------------------------------------------------------------ */
/* Side-view bridge placement derived from shared/RiverBridgeScene     */
/* ------------------------------------------------------------------ */
export const HERO_TOP_Y = 430;
export const HERO_GEO = sideBridgeGeo(HERO_TOP_Y, true);
export const spanCx = (n: number) => HERO_GEO.spanC(n);
export const pierX = (i: number) => HERO_GEO.pier(i);
export const SIDE_DECK = HERO_GEO.deck;
export const SIDE_ARCH_TOP = HERO_GEO.archTop;
export const SIDE_WATER = HERO_GEO.water;

export const OBL = SHARED_OBL;
export { ObliqueArchGlow as ArchGlow, ObliqueArchRow as ArchRow, ObliqueArchTruss as ArchTruss, oblBackApex, oblFrontApex };

/** Numbered disc (svg units). */
export const NumBadge: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly n: number | string;
  readonly r?: number;
  readonly fill?: string;
  readonly color?: string;
}> = ({ x, y, n, r = 30, fill = C.gold, color = C.ink }) => (
  <g>
    <circle cx={x + 4} cy={y + 4} r={r} fill={C.ink} />
    <circle cx={x} cy={y} r={r} fill={fill} stroke={C.ink} strokeWidth={STROKE.mid} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={r * 1.22} fill={color}>
      {n}
    </text>
  </g>
);

/** Exact inline-block highlighter stroke hugging the marked glyphs cleanly without left/right clipping (Law 6). */
export const Marker: React.FC<{ readonly at?: number; readonly color?: string; readonly children: React.ReactNode }> = ({
  at,
  color = "#F6D56E",
  children,
}) => {
  const p = Math.min(1, Math.max(0, useReveal(at, "wipe", 0.45)));
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span
        style={{
          position: "absolute",
          left: 0,
          bottom: 2,
          height: "54%",
          width: `${p * 100}%`,
          backgroundColor: color,
          borderRadius: 4,
          zIndex: 0,
          pointerEvents: "none",
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Small arc arrow between two points (counting hops). */
export const HopArrow: React.FC<{ readonly x1: number; readonly x2: number; readonly y: number; readonly lift?: number; readonly color?: string }> = ({
  x1,
  x2,
  y,
  lift = 34,
  color = C.terracotta,
}) => {
  const mx = (x1 + x2) / 2;
  return (
    <g>
      <path d={`M${x1} ${y} Q${mx} ${y - lift} ${x2} ${y}`} fill="none" stroke={C.paperCard} strokeWidth="9" strokeLinecap="round" />
      <path d={`M${x1} ${y} Q${mx} ${y - lift} ${x2} ${y}`} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x2} ${y} l-16 -10 l2 16 Z`} fill={color} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
};

/** Cement bag + concrete deck slab + masonry trowel visual for "đúc lại xi-moong" (Law 4). */
export const CementOverlayDiagram: React.FC<{ readonly x: number; readonly y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* title badge above diagram */}
    <text x="128" y="16" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="15" fill={C.indigo}>
      MẶT CẦU BÊ TÔNG
    </text>
    {/* cross-section card of concrete bridge deck surface */}
    <rect x="0" y="26" width="256" height="86" rx="10" fill={C.paperCard} stroke={C.ink} strokeWidth={STROKE.mid} />
    {/* cement layer slab */}
    <path d="M12 72 L244 72 L244 100 L12 100 Z" fill="#C4BEB2" stroke={C.ink} strokeWidth="3" />
    <path d="M12 60 L244 60 L244 72 L12 72 Z" fill="#DCD6CA" stroke={C.ink} strokeWidth="3" />
    {/* cement speckles */}
    {[26, 52, 82, 114, 142, 172, 198, 224].map((sx, idx) => (
      <circle key={idx} cx={sx} cy={82 + (idx % 2) * 8} r="2.2" fill={C.ink} opacity="0.4" />
    ))}
    {/* masonry trowel spread */}
    <path d="M142 60 L182 42 L198 48 L158 60 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    <path d="M188 45 L210 32" stroke="#6B4A36" strokeWidth="7" strokeLinecap="round" />
    {/* cement bag */}
    <g transform="translate(14 14)">
      <rect x="0" y="16" width="84" height="44" rx="6" fill={C.goldSoft} stroke={C.ink} strokeWidth="3.5" />
      <rect x="6" y="26" width="72" height="24" rx="4" fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
      <text x="42" y="42" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="13" fill={C.indigo}>
        XI-MĂNG
      </text>
    </g>
  </g>
);

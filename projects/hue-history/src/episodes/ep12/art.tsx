import React from "react";
import { C, FONT_BODY, FONT_COMIC, STROKE, useReveal } from "../../shared";

/**
 * Tập 12 (micro) — "“Lời nguyền chia tay” chùa Thiên Mụ có thật không?"
 * LOCKED: "lời nguyền chia tay" chỉ là tin đồn dân gian (theo NNC Hồ Vĩnh) · chùa từng tổ chức lễ hằng thuận
 * (lễ cưới theo nghi thức Phật giáo) · kết bằng 108 tiếng chuông của quả chuông đúc năm 1815
 * (KHÔNG phải Đại Hồng Chung 1710 — không gắn nhãn tên chuông).
 *
 * Pure drawings re-used from the legacy library (labels checked: CurseRibbon takes its label as a prop;
 * Couple, CrackedHeart, BlessingCard, GiaLongBellTower, PhuocDuyenTower, TempleYard, PineTree, DharmaWheel carry no text).
 */
export {
  BlessingCard,
  Couple,
  CrackedHeart,
  CurseRibbon,
  DharmaWheel,
  GiaLongBellTower,
  PhuocDuyenTower,
  PineTree,
  TempleYard,
} from "../../legacy/tap4/art";

type P = { readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number };
const T = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;

/* ------------------------------------------------------------------ */
/* Small drawings                                                      */
/* ------------------------------------------------------------------ */

/** Whole red heart. Centre (x, y); ~120 x 100 at s = 1. */
export const Heart: React.FC<P & { readonly fill?: string }> = ({ fill = C.phuong, ...p }) => (
  <g transform={T(p)}>
    <path d="M4 34 C-36 4 -64 -22 -44 -46 C-28 -64 -6 -56 4 -38 C14 -56 36 -64 52 -46 C72 -22 44 4 4 34 Z" fill={C.ink} transform="translate(5 5)" />
    <path d="M0 30 C-40 0 -64 -26 -46 -48 C-30 -66 -8 -58 0 -40 C8 -58 30 -66 46 -48 C64 -26 40 0 0 30 Z" fill={fill} stroke={C.ink} strokeWidth={STROKE.main} strokeLinejoin="round" />
    <path d="M-34 -38 C-40 -30 -40 -20 -34 -14" fill="none" stroke={C.paperCard} strokeWidth="6" strokeLinecap="round" />
  </g>
);

/** Hill with grass and a few shrubs (đồi Hà Khê silhouette, generic). Spans x0..x1, base at y, top at `top`. */
export const Hill: React.FC<{ readonly x0: number; readonly x1: number; readonly y: number; readonly top: number; readonly peak?: number }> = ({ x0, x1, y, top, peak = 0.55 }) => {
  const px = x0 + (x1 - x0) * peak;
  return (
    <g>
      <path
        d={`M${x0} ${y} C${x0 + (px - x0) * 0.4} ${y - (y - top) * 0.55} ${px - (px - x0) * 0.35} ${top} ${px} ${top} C${px + (x1 - px) * 0.35} ${top} ${x1 - (x1 - px) * 0.3} ${y - (y - top) * 0.6} ${x1} ${y} Z`}
        fill={C.leaf}
        stroke={C.ink}
        strokeWidth={STROKE.main}
        strokeLinejoin="round"
      />
      <path d={`M${x0 + 30} ${y - 12} C${px - 40} ${top + 50} ${px + 60} ${top + 40} ${x1 - 30} ${y - 16}`} fill="none" stroke={C.leafDark} strokeWidth="3" opacity="0.6" />
      {[0.12, 0.26, 0.74, 0.88].map((t, i) => {
        const cx = x0 + (x1 - x0) * t;
        return <circle key={t} cx={cx} cy={y - 18 - (i % 2) * 14} r={16} fill={C.leafDark} stroke={C.ink} strokeWidth="2.5" />;
      })}
    </g>
  );
};

/** Faceless gossiper (bust + cupped hand by the mouth). Base centre (x, y); ~110 x 190 at s = 1. */
export const Gossiper: React.FC<P & { readonly shirt?: string; readonly hair?: string; readonly long?: boolean; readonly flip?: boolean }> = ({
  shirt = C.river,
  hair = C.indigo,
  long = false,
  flip = false,
  ...p
}) => (
  <g transform={`${T(p)} scale(${flip ? -1 : 1} 1)`}>
    <ellipse cx="0" cy="3" rx="56" ry="7" fill={C.ink} opacity="0.16" />
    {/* shoulders */}
    <path d="M-52 0 C-52 -54 -34 -84 0 -86 C34 -84 52 -54 52 0 Z" fill={shirt} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    <path d="M-12 -84 L0 -64 L12 -84" fill="none" stroke={C.ink} strokeWidth="3" />
    {/* head */}
    <circle cx="0" cy="-122" r="34" fill={C.skin} stroke={C.ink} strokeWidth={STROKE.mid} />
    <path
      d={long ? "M-36 -126 C-38 -170 38 -170 36 -126 C38 -100 32 -84 26 -78 L22 -118 C10 -140 -16 -140 -28 -118 L-30 -80 C-36 -90 -38 -104 -36 -126 Z" : "M-35 -124 C-38 -166 38 -166 35 -124 C24 -140 -24 -140 -35 -124 Z"}
      fill={hair}
      stroke={C.ink}
      strokeWidth="3"
    />
    {/* cupped hand at the mouth */}
    <path d="M30 -60 C44 -78 46 -98 38 -112" fill="none" stroke={C.ink} strokeWidth="13" strokeLinecap="round" />
    <path d="M30 -60 C44 -78 46 -98 38 -112" fill="none" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="38" cy="-118" rx="11" ry="14" fill={C.skin} stroke={C.ink} strokeWidth="3" />
    {/* whisper lines */}
    <path d="M58 -132 l16 -6 M60 -118 l18 0 M58 -104 l16 6" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
  </g>
);

/** Big red "X" strike (crossed out). Centre (x, y), half-size r. */
export const StrikeX: React.FC<P & { readonly r?: number; readonly color?: string }> = ({ r = 60, color = C.terracotta, ...p }) => (
  <g transform={T(p)} strokeLinecap="round">
    <path d={`M${-r} ${-r * 0.7} L${r} ${r * 0.7} M${r} ${-r * 0.7} L${-r} ${r * 0.7}`} stroke={C.ink} strokeWidth="22" />
    <path d={`M${-r} ${-r * 0.7} L${r} ${r * 0.7} M${r} ${-r * 0.7} L${-r} ${r * 0.7}`} stroke={color} strokeWidth="13" />
  </g>
);

/** Concentric bell rings (thin + dashed) for "tiếng chuông". Centre (x, y). */
export const BellRings: React.FC<P & { readonly rings?: number; readonly r0?: number; readonly gap?: number; readonly color?: string }> = ({
  rings = 4,
  r0 = 60,
  gap = 44,
  color = C.gold,
  ...p
}) => (
  <g transform={T(p)}>
    {Array.from({ length: rings }).map((_, i) => (
      <g key={i}>
        <circle r={r0 + i * gap} fill="none" stroke={C.ink} strokeWidth={9 - i * 1.2} opacity={0.35 - i * 0.05} />
        <circle r={r0 + i * gap} fill="none" stroke={color} strokeWidth={6 - i * 1} opacity={1 - i * 0.17} strokeDasharray={i % 2 ? "20 12" : undefined} />
      </g>
    ))}
  </g>
);

/* ------------------------------------------------------------------ */
/* Frame-driven pieces (fully shown in stills)                         */
/* ------------------------------------------------------------------ */

/**
 * Visible only between two beats in the video (fade in at `from`, fade out at `to`).
 * In stills (no reveal provider) it renders NOTHING, so the still shows the final state.
 */
export const Window: React.FC<{ readonly from?: number; readonly to: number; readonly svg?: boolean; readonly children: React.ReactNode }> = ({ from, to, svg = false, children }) => {
  const pin = useReveal(from, "fade");
  const pout = useReveal(to, "fade");
  const o = Math.max(0, Math.min(1, pin) * (1 - Math.min(1, pout)));
  if (o <= 0) {
    return null;
  }
  return svg ? <g opacity={o}>{children}</g> : <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>{children}</div>;
};

/** 108-stroke sound wave: one bar per bell stroke, drawn left → right from `at` over `dur` seconds (svg units). */
export const SoundWave108: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly at?: number; readonly dur?: number }> = ({
  x,
  y,
  w,
  h,
  at,
  dur = 2.6,
}) => {
  const p = useReveal(at, "wipe", dur);
  const n = 108;
  const shown = Math.round(Math.min(1, p) * n);
  const step = w / n;
  const mid = y + h / 2;
  return (
    <g>
      <line x1={x} y1={mid} x2={x + w} y2={mid} stroke={C.indigoSoft} strokeWidth="2" opacity="0.5" />
      {Array.from({ length: shown }).map((_, i) => {
        // each stroke: a strike peak that decays a little, with a gentle swell every 18 strokes
        const amp = 0.42 + 0.28 * Math.abs(Math.sin((i + 1) * 0.9)) + 0.3 * Math.pow(Math.sin(((i % 18) / 18) * Math.PI), 2);
        const bh = Math.max(8, amp * h);
        const major = (i + 1) % 18 === 0 || i === 0;
        return <rect key={i} x={x + i * step + step * 0.18} y={mid - bh / 2} width={step * 0.64} height={bh} rx={step * 0.3} fill={major ? C.terracotta : C.gold} stroke={C.ink} strokeWidth="1" />;
      })}
    </g>
  );
};

/** Count-up 0 → 108 synced to the same window as SoundWave108 (HTML). */
export const Counter108: React.FC<{ readonly at?: number; readonly dur?: number; readonly size?: number; readonly color?: string }> = ({ at, dur = 2.6, size = 150, color = C.gold }) => {
  const p = useReveal(at, "wipe", dur);
  const n = Math.round(Math.min(1, p) * 108);
  return (
    <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 0.95, color, letterSpacing: 2, fontVariantNumeric: "tabular-nums", textShadow: `5px 5px 0 ${C.ink}` }}>
      {String(n).padStart(3, "0")}
    </div>
  );
};

/** Little comic chip (used in the teaser card). */
export const Chip: React.FC<{ readonly children: React.ReactNode; readonly color?: string; readonly size?: number }> = ({ children, color = C.paperCard, size = 30 }) => (
  <div
    style={{
      display: "inline-block",
      background: color,
      border: `4px solid ${C.ink}`,
      borderRadius: 14,
      boxShadow: `5px 5px 0 ${C.ink}`,
      padding: "2px 16px 6px",
      fontFamily: FONT_COMIC,
      fontWeight: 800,
      fontSize: size,
      color: C.ink,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

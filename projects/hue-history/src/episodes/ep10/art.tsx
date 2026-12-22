import React from "react";
import { C, FONT_BODY, STROKE, useReveal } from "../../shared";

/**
 * Tập 10 (micro) — "Tháp Phước Duyên 7 tầng & ngôi đình biến mất năm 1904".
 * LOCKED: tháp Phước Duyên (chùa Thiên Mụ) xây 1844, tên đầu tiên Từ Nhân; 7 tầng, bát giác, cao 21 m,
 * bên trong có cầu thang xoắn ốc. Đình Hương Nguyện (Pháp luân trên nóc) sập trong trận bão năm 1904.
 * Legacy drawings are pure SVG (no labels). Always pass lock={false} and buddha={false} to PhuocDuyenTower:
 * the padlock ("đóng cửa bảo tồn") and the gold Buddha on the top tier are NOT locked facts.
 */
export { DharmaWheel, HuongNguyenGhost, OctagonPlan, PhuocDuyenTower, TOWER_HEIGHT, TempleYard, WindSwirl } from "../../legacy/tap4/art";

/* ------------------------------------------------------------------ */
/* Tower geometry (mirrors legacy PhuocDuyenTower, local units)        */
/* ------------------------------------------------------------------ */
const TIER_H = [92, 87, 82, 77, 72, 67, 62] as const;
const TIER_W = [230, 214, 198, 182, 166, 150, 134] as const;
const BASE_H = 26;
const tierBottom = (i: number) => -BASE_H - TIER_H.slice(0, i).reduce((a, h) => a + h, 0);
/** Local y (negative = up) of the middle of tier i (0..6) body. */
export const tierMid = (i: number) => (tierBottom(i) + tierBottom(i) - TIER_H[i] + 16) / 2;
/** Local half width of tier i body. */
export const tierHalf = (i: number) => TIER_W[i] / 2;
/** Local y of the finial tip. */
export const TOWER_TOP = tierBottom(7) - 86;

/** Pavilion wheel centre (local, relative to the pavilion base centre) — same as legacy HuongNguyenGhost. */
export const WHEEL_Y = -286;

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

/** Numbered disc (svg units). */
export const NumBadge: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly n: number | string;
  readonly r?: number;
  readonly fill?: string;
  readonly color?: string;
}> = ({ x, y, n, r = 22, fill = C.gold, color = C.ink }) => (
  <g>
    <circle cx={x + 3} cy={y + 3} r={r} fill={C.ink} />
    <circle cx={x} cy={y} r={r} fill={fill} stroke={C.ink} strokeWidth={STROKE.mid} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={r * 1.22} fill={color}>
      {n}
    </text>
  </g>
);

/** Soft glow disc behind a detail (svg). */
export const Glow: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly color?: string }> = ({ x, y, r, color = C.goldSoft }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={color} opacity="0.35" />
    <circle cx={x} cy={y} r={r * 0.72} fill={color} opacity="0.45" />
    <circle cx={x} cy={y} r={r} fill="none" stroke={C.gold} strokeWidth="4" strokeDasharray="10 7" />
  </g>
);

/** Fades its children OUT when `at` is reached (svg). In a still (no timing) the children are hidden. */
export const FadeOutG: React.FC<{ readonly at: number; readonly children: React.ReactNode }> = ({ at, children }) => {
  const p = useReveal(at, "fade");
  if (p >= 1) {
    return null;
  }
  return <g opacity={1 - p}>{children}</g>;
};

/** Distant ridge + tree line behind the temple yard (L1). No tower silhouette (the hero tower is drawn big). */
export const FarRidge: React.FC<{ readonly y: number; readonly variant?: "day" | "dusk" | "storm" }> = ({ y, variant = "day" }) => {
  const far = variant === "dusk" ? "#B7A3B5" : variant === "storm" ? "#858A95" : "#9FA9B8";
  const near = variant === "dusk" ? "#9C8AA0" : variant === "storm" ? "#6E7480" : "#8C9A82";
  return (
    <g opacity="0.75">
      <path
        d={`M0 ${y - 70} C90 ${y - 120} 170 ${y - 96} 250 ${y - 118} C340 ${y - 150} 420 ${y - 96} 500 ${y - 108} C600 ${y - 124} 690 ${y - 80} 780 ${y - 102} C860 ${y - 120} 930 ${y - 92} 984 ${y - 104} L984 ${y} L0 ${y} Z`}
        fill={far}
        stroke={C.ink}
        strokeWidth="2"
        strokeOpacity="0.35"
      />
      {Array.from({ length: 19 }).map((_, i) => {
        const tx = 8 + i * 54 + (i % 3) * 8;
        const r = 16 + (i % 4) * 5;
        return <circle key={i} cx={tx} cy={y - r * 0.5} r={r} fill={near} stroke={C.ink} strokeWidth="1.6" strokeOpacity="0.4" />;
      })}
    </g>
  );
};

/** Vertical dimension line (svg) from yBottom up to yTop at x, with a label chip on its right. */
export const HeightDim: React.FC<{ readonly x: number; readonly yBottom: number; readonly yTop: number; readonly label: string; readonly labelX?: number }> = ({
  x,
  yBottom,
  yTop,
  label,
  labelX,
}) => {
  const my = (yBottom + yTop) / 2;
  const lx = labelX ?? x + 18;
  const w = label.length * 30 + 34;
  return (
    <g fontFamily={FONT_BODY} fontWeight={900}>
      <line x1={x} y1={yBottom} x2={x} y2={yTop} stroke={C.paperCard} strokeWidth="10" />
      <line x1={x} y1={yBottom} x2={x} y2={yTop} stroke={C.terracotta} strokeWidth="5" />
      <line x1={x - 16} y1={yBottom} x2={x + 16} y2={yBottom} stroke={C.terracotta} strokeWidth="5" />
      <line x1={x - 16} y1={yTop} x2={x + 16} y2={yTop} stroke={C.terracotta} strokeWidth="5" />
      <path d={`M${x} ${yTop} l-10 20 l20 0 Z M${x} ${yBottom} l-10 -20 l20 0 Z`} fill={C.terracotta} stroke={C.ink} strokeWidth="2" />
      <rect x={lx + 5} y={my - 33} width={w} height={66} rx="12" fill={C.ink} />
      <rect x={lx} y={my - 38} width={w} height={66} rx="12" fill={C.gold} stroke={C.ink} strokeWidth={STROKE.mid} />
      <text x={lx + w / 2} y={my + 9} textAnchor="middle" fontSize="48" fill={C.ink}>
        {label}
      </text>
    </g>
  );
};

/** Dark storm sky + slanted rain over the area above `horizon` (svg, full panel width). */
export const StormSky: React.FC<{ readonly horizon: number }> = ({ horizon }) => (
  <g>
    <rect x="0" y="0" width="984" height={horizon} fill={C.indigo} opacity="0.42" />
    <g opacity="0.55">
      {Array.from({ length: 30 }).map((_, i) => (
        <line key={i} x1={i * 38 + 40} y1={0} x2={i * 38 - 110} y2={horizon} stroke={C.silverLight} strokeWidth="3" strokeDasharray="26 20" />
      ))}
    </g>
  </g>
);

/**
 * Đình Hương Nguyện, solid illustrated reconstruction (same footprint as the legacy dashed ghost, so the two
 * can cross-fade). Base centre (x, y); ~344 x 320 local units incl. the Pháp luân on the ridge.
 */
export const HuongNguyenPavilion: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => {
  const POST = "#8A3A2C";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="6" cy="2" rx="176" ry="10" fill={C.ink} opacity="0.18" />
      {/* platform */}
      <path d="M-160 0 L160 0 L148 -24 L-148 -24 Z" fill="#B7B1A4" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      {[-110, -55, 0, 55, 110].map((xx) => (
        <line key={xx} x1={xx} y1="-24" x2={xx * 1.06} y2="0" stroke={C.ink} strokeWidth="2" opacity="0.4" />
      ))}
      {/* open hall: back wall + posts */}
      <rect x="-132" y="-120" width="264" height="96" fill={C.paperShade} stroke={C.ink} strokeWidth={STROKE.mid} />
      <rect x="-132" y="-120" width="264" height="22" fill={C.indigoSoft} opacity="0.35" />
      {[-132, -96, -40, 40, 96, 132].map((xx) => (
        <rect key={xx} x={xx - 7} y="-120" width="14" height="96" fill={POST} stroke={C.ink} strokeWidth="3" />
      ))}
      {/* lower roof */}
      <path d="M-172 -112 C-150 -124 -140 -150 -120 -160 L120 -160 C140 -150 150 -124 172 -112 Z" fill={C.indigo} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      {[-90, -45, 0, 45, 90].map((xx) => (
        <line key={xx} x1={xx * 1.25} y1="-116" x2={xx} y2="-156" stroke={C.ink} strokeWidth="1.6" opacity="0.55" />
      ))}
      <path d="M-172 -112 c-10 -4 -14 -14 -8 -24 M172 -112 c10 -4 14 -14 8 -24" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      {/* upper storey */}
      <rect x="-104" y="-190" width="208" height="32" fill={C.paperShade} stroke={C.ink} strokeWidth="4" />
      {[-70, -24, 24, 70].map((xx) => (
        <rect key={xx} x={xx - 12} y="-184" width="24" height="20" fill={C.indigoSoft} stroke={C.ink} strokeWidth="2" opacity="0.8" />
      ))}
      {/* upper roof */}
      <path d="M-136 -186 C-110 -196 -96 -222 -70 -232 L70 -232 C96 -222 110 -196 136 -186 Z" fill={C.indigo} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d="M-136 -186 c-10 -4 -14 -14 -8 -24 M136 -186 c10 -4 14 -14 8 -24" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <line x1="-70" y1="-232" x2="70" y2="-232" stroke={C.gold} strokeWidth="4" />
      {/* wheel stand + solid Pháp luân */}
      <rect x="-5" y="-252" width="10" height="22" fill={C.gold} stroke={C.ink} strokeWidth="2.5" />
      <g transform={`translate(0 ${WHEEL_Y})`}>
        <circle r="28" fill={C.paperCard} stroke={C.gold} strokeWidth="5" />
        <circle r="7" fill={C.gold} stroke={C.ink} strokeWidth="2" />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (Math.PI / 4) * i;
          return (
            <g key={i}>
              <line x1={7 * Math.cos(a)} y1={7 * Math.sin(a)} x2={27 * Math.cos(a)} y2={27 * Math.sin(a)} stroke={C.gold} strokeWidth="3.5" />
              <circle cx={34 * Math.cos(a)} cy={34 * Math.sin(a)} r="4" fill={C.gold} stroke={C.ink} strokeWidth="1.5" />
            </g>
          );
        })}
        <circle r="28" fill="none" stroke={C.ink} strokeWidth="1.5" opacity="0.6" />
      </g>
    </g>
  );
};

/** Name board (HTML), like a hoành phi: dark wood with gold double frame. */
export const NameBoard: React.FC<{ readonly text: string; readonly color?: string; readonly size?: number; readonly ink?: string }> = ({ text, color = C.indigo, size = 44, ink = C.goldSoft }) => (
  <div
    style={{
      display: "inline-block",
      background: color,
      border: `${STROKE.mid}px solid ${C.ink}`,
      borderRadius: 10,
      boxShadow: `7px 7px 0 ${C.ink}`,
      padding: 7,
    }}
  >
    <div style={{ border: `2.5px solid ${ink}`, borderRadius: 6, padding: "4px 24px 8px", fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color: ink, letterSpacing: 2, whiteSpace: "nowrap" }}>
      {text}
    </div>
  </div>
);

/** Dashed "ghost" label (HTML): what remains is only a name. */
export const GhostLabel: React.FC<{ readonly children: React.ReactNode; readonly size?: number }> = ({ children, size = 34 }) => (
  <div
    style={{
      display: "inline-block",
      background: "rgba(255,251,243,0.55)",
      border: `4px dashed ${C.indigo}`,
      borderRadius: 12,
      padding: "6px 22px 9px",
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: size,
      color: C.indigo,
      letterSpacing: 1,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

/** Big number chip (HTML). */
export const NumChip: React.FC<{ readonly k?: string; readonly children: React.ReactNode; readonly bg?: string; readonly color?: string; readonly size?: number; readonly shadow?: string }> = ({
  k,
  children,
  bg = C.paperCard,
  color = C.indigo,
  size = 70,
  shadow = C.terracotta,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 14,
      background: bg,
      color,
      border: `5px solid ${C.ink}`,
      borderRadius: 16,
      boxShadow: `8px 8px 0 ${shadow}`,
      padding: "2px 26px 8px",
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: size,
      whiteSpace: "nowrap",
    }}
  >
    {k ? <span style={{ fontSize: size * 0.42, color: C.indigoSoft, letterSpacing: 1 }}>{k}</span> : null}
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Austin A95 Westminster, LIGHT BLUE, plate DBA 599 (also used by ep11) */
/* ------------------------------------------------------------------ */
/** FACT LOCK: the car is light blue (xanh nhạt). Paint tones of the car only. */
export const AUSTIN_LIGHT_BLUE = "#9DC0DE";
const AUSTIN_LIGHT_BLUE_DARK = "#7C9FC0";

/**
 * Copy of legacy AustinA95 (tap4/art.tsx) repainted light blue (the legacy AUSTIN_BLUE is a mid blue).
 * 3/4 front view facing left; top-left origin; ~390 x 230 local units. Plate "DBA 599" at local (34..132, 172..202).
 */
export const AustinA95Light: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="200" cy="204" rx="196" ry="16" fill={C.ink} opacity="0.22" />
    <ellipse cx="42" cy="190" rx="15" ry="22" fill={C.ink} />
    {/* side panel */}
    <path d="M140 96 L352 102 C372 104 384 120 382 146 L376 178 L150 190 Z" fill={AUSTIN_LIGHT_BLUE} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    {/* cabin */}
    <path d="M100 96 L128 46 C140 38 270 38 300 46 L340 102 Z" fill={AUSTIN_LIGHT_BLUE} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    <path d="M118 92 L136 54 L184 52 L180 92 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M192 52 L250 52 L250 94 L188 94 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M258 52 L294 54 L326 98 L258 96 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M124 86 L140 58 M200 60 L214 60 M266 60 L280 60" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" opacity="0.9" />
    {/* front face */}
    <path d="M12 116 C10 102 24 94 44 92 L140 96 L150 190 L24 192 C12 190 6 178 8 160 Z" fill={AUSTIN_LIGHT_BLUE_DARK} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    <path d="M30 100 L132 102" stroke={C.paperCard} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    <path d="M80 98 l6 -10 l6 10 Z" fill={C.silver} stroke={C.ink} strokeWidth="2" />
    {/* grille */}
    <rect x="44" y="116" width="74" height="42" rx="10" fill={C.silver} stroke={C.ink} strokeWidth="4" />
    {[124, 132, 140, 148].map((yy) => (
      <line key={yy} x1="48" y1={yy} x2="114" y2={yy} stroke={C.ink} strokeWidth="2.2" />
    ))}
    <line x1="81" y1="116" x2="81" y2="158" stroke={C.ink} strokeWidth="2" opacity="0.6" />
    {/* headlights */}
    {[
      [24, 130, 13],
      [134, 128, 12],
    ].map(([cx, cy, r]) => (
      <g key={cx}>
        <circle cx={cx} cy={cy} r={r + 4} fill={C.silver} stroke={C.ink} strokeWidth="3.5" />
        <circle cx={cx} cy={cy} r={r - 2} fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
        <circle cx={cx - 3} cy={cy - 3} r="3" fill="#FFFFFF" />
      </g>
    ))}
    {/* chrome strip, door line, handles */}
    <path d="M150 142 L376 136" stroke={C.silverLight} strokeWidth="5" strokeLinecap="round" />
    <path d="M150 142 L376 136" stroke={C.ink} strokeWidth="1.5" opacity="0.5" />
    <line x1="252" y1="98" x2="252" y2="184" stroke={C.ink} strokeWidth="2.5" />
    <line x1="232" y1="118" x2="244" y2="118" stroke={C.silver} strokeWidth="4" strokeLinecap="round" />
    <line x1="306" y1="116" x2="318" y2="116" stroke={C.silver} strokeWidth="4" strokeLinecap="round" />
    {/* wheels */}
    {[
      [186, 188, 27, 31],
      [334, 180, 24, 28],
    ].map(([cx, cy, rx, ry]) => (
      <g key={cx}>
        <ellipse cx={cx} cy={cy - 4} rx={rx + 6} ry={ry + 2} fill={AUSTIN_LIGHT_BLUE_DARK} stroke={C.ink} strokeWidth="3" />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.ink} />
        <ellipse cx={cx} cy={cy} rx={rx * 0.5} ry={ry * 0.5} fill={C.silver} stroke={C.ink} strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r="4" fill={C.ink} />
      </g>
    ))}
    {/* bumper + plate */}
    <path d="M4 168 L152 166 L160 178 L8 182 C2 180 2 172 4 168 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="34" y="172" width="98" height="30" rx="4" fill="#FFFFFF" stroke={C.ink} strokeWidth="3.5" />
    <text x="83" y="195" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="21" letterSpacing="0.5" fill={C.ink}>
      DBA 599
    </text>
  </g>
);

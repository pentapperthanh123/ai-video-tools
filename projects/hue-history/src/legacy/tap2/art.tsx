import React from "react";
import { C, FONT_BODY, FONT_COMIC, STROKE } from "../../shared";

/**
 * Episode-02-only drawings. Every component is a <g> in its own local coordinates,
 * placed with x/y/s (like shared/Icons.tsx) inside any <svg> / <PanelSvg>.
 * Text drawn here is short SVG text (never AI-generated).
 */
type P = { readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number };
const T = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;
const SW = STROKE.mid;

/**
 * Geometry of <TruongTienBridge width={w}/> placed with <At x y>, in PANEL coordinates.
 * Span n (1..6, south bank LEFT), pier Ti (1..5) between spans i and i+1.
 */
export const bridgeGeo = (x: number, y: number, width: number) => {
  const k = width / 1200;
  return {
    k,
    spanL: (n: number) => x + (60 + (n - 1) * 180) * k,
    spanR: (n: number) => x + (60 + n * 180) * k,
    spanC: (n: number) => x + (60 + (n - 0.5) * 180) * k,
    pier: (i: number) => x + (60 + i * 180) * k,
    archTop: y + 148 * k,
    deck: y + 200 * k,
    water: y + 262 * k,
    bottom: y + 322 * k,
  };
};

/* ------------------------------------------------------------------ */
/* NAME BOARDS                                                         */
/* ------------------------------------------------------------------ */

/** Steel-frame portal at the bridge end carrying the board (e.g. "TRÀNG TIỀN"). ~440x230 */
export const SteelFrameSign: React.FC<P & { readonly text: string; readonly crossed?: boolean; readonly size?: number }> = ({
  text,
  crossed = false,
  size = 46,
  ...p
}) => (
  <g transform={T(p)}>
    {/* posts */}
    {[18, 392].map((px) => (
      <g key={px}>
        <rect x={px} y="20" width="30" height="210" fill={C.silver} stroke={C.ink} strokeWidth={SW} />
        <line x1={px + 15} y1="26" x2={px + 15} y2="224" stroke={C.silverDark} strokeWidth="3" />
        {[60, 110, 160, 205].map((ry) => (
          <circle key={ry} cx={px + 15} cy={ry} r="2.6" fill={C.ink} opacity="0.6" />
        ))}
      </g>
    ))}
    {/* lattice top beam */}
    <rect x="6" y="6" width="428" height="62" fill={C.silverLight} stroke={C.ink} strokeWidth={SW} />
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M${10 + i * 42} 64 L${31 + i * 42} 10 L${52 + i * 42} 64`} fill="none" stroke={C.silverDark} strokeWidth="5" strokeLinejoin="round" />
    ))}
    <rect x="6" y="6" width="428" height="62" fill="none" stroke={C.ink} strokeWidth={SW} />
    {/* board */}
    <rect x="44" y="80" width="352" height="82" rx="8" fill={C.indigo} stroke={C.ink} strokeWidth={SW} />
    <rect x="52" y="88" width="336" height="66" rx="5" fill="none" stroke={C.silverLight} strokeWidth="2.5" />
    {crossed ? (
      <g>
        <line x1="40" y1="160" x2="400" y2="84" stroke={C.ink} strokeWidth="10" strokeLinecap="round" opacity="0.9" />
        <line x1="40" y1="160" x2="400" y2="84" stroke={C.terracotta} strokeWidth="5" strokeLinecap="round" />
      </g>
    ) : null}
    <text x="220" y={121 + size * 0.36} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={size} letterSpacing="2" fill={C.paperCard}>
      {text}
    </text>
    {/* hanging brackets */}
    <line x1="110" y1="68" x2="110" y2="80" stroke={C.ink} strokeWidth="6" />
    <line x1="330" y1="68" x2="330" y2="80" stroke={C.ink} strokeWidth="6" />
  </g>
);

/** Concrete name block at the bridge approach (e.g. "TRƯỜNG TIỀN"). ~400x180 */
export const ConcreteSign: React.FC<P & { readonly text: string; readonly size?: number; readonly check?: boolean }> = ({ text, size = 44, check = false, ...p }) => (
  <g transform={T(p)}>
    {/* plinth */}
    <path d="M20 150 L380 150 L396 180 L4 180 Z" fill="#A9A08F" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="20" y="20" width="360" height="132" rx="6" fill="#CFC6B4" stroke={C.ink} strokeWidth={SW} />
    <rect x="20" y="20" width="360" height="22" fill="#DDD5C5" stroke={C.ink} strokeWidth="3" />
    {/* concrete speckles */}
    {Array.from({ length: 34 }).map((_, i) => (
      <circle key={i} cx={30 + ((i * 53) % 340)} cy={52 + ((i * 29) % 92)} r={1.4 + (i % 3) * 0.6} fill={C.ink} opacity="0.18" />
    ))}
    {/* recessed panel with engraved letters */}
    <rect x="40" y="54" width="320" height="82" rx="4" fill="#B8AE9A" stroke={C.ink} strokeWidth="3.5" />
    <text x="200" y={95 + size * 0.36} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={size} letterSpacing="1.5" fill={C.indigo}>
      {text}
    </text>
    {check ? (
      <g transform="translate(350 6)">
        <circle r="30" cx="20" cy="20" fill={C.stampGreen} stroke={C.ink} strokeWidth="4" />
        <path d="M6 20 L16 32 L36 8" fill="none" stroke={C.paperCard} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
  </g>
);

/* ------------------------------------------------------------------ */
/* 1904 · 1946 · 1968                                                  */
/* ------------------------------------------------------------------ */

/** One loose arch truss ("vài") tumbling, for maps. ~90x40 */
export const LooseTruss: React.FC<P & { readonly color?: string }> = ({ color = C.silver, ...p }) => (
  <g transform={T(p)}>
    <path d="M4 36 C20 4 70 4 86 36 Z" fill="none" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" />
    <path d="M4 36 C20 4 70 4 86 36 Z" fill="none" stroke={color} strokeWidth="4.5" strokeLinejoin="round" />
    {[18, 30, 45, 60, 72].map((xx) => (
      <line key={xx} x1={xx} y1="36" x2={xx} y2={xx === 45 ? 13 : xx < 45 ? 36 - (xx - 4) * 0.7 : 36 - (86 - xx) * 0.7} stroke={C.ink} strokeWidth="2.5" />
    ))}
  </g>
);

/** Wind swirl strokes (storm). ~220x120 */
export const WindSwirl: React.FC<P & { readonly color?: string }> = ({ color = C.indigo, ...p }) => (
  <g transform={T(p)} fill="none" strokeLinecap="round">
    <path d="M0 30 C60 10 120 10 150 34 C170 52 150 76 128 66 C112 58 120 40 138 44" stroke={C.paperCard} strokeWidth="13" />
    <path d="M0 30 C60 10 120 10 150 34 C170 52 150 76 128 66 C112 58 120 40 138 44" stroke={color} strokeWidth="7" />
    <path d="M20 80 C80 66 160 70 210 90" stroke={C.paperCard} strokeWidth="11" />
    <path d="M20 80 C80 66 160 70 210 90" stroke={color} strokeWidth="6" />
    <path d="M40 112 C90 102 140 104 180 116" stroke={color} strokeWidth="5" opacity="0.8" />
  </g>
);

/** Old Japanese naval sea mine (thủy lôi) with horns + chain. ~120x140 */
export const SeaMine: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M60 104 L60 138" stroke={C.ink} strokeWidth="5" strokeDasharray="7 4" />
    {[[60, 6], [18, 28], [102, 28], [8, 64], [112, 64]].map(([hx, hy], i) => (
      <g key={i}>
        <line x1="60" y1="60" x2={hx} y2={hy} stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="7" fill={C.gold} stroke={C.ink} strokeWidth="3.5" />
      </g>
    ))}
    <circle cx="60" cy="62" r="44" fill="#4A4D52" stroke={C.ink} strokeWidth={SW} />
    <path d="M24 48 C34 30 52 24 68 24" fill="none" stroke={C.silverLight} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
    <line x1="18" y1="72" x2="102" y2="72" stroke={C.ink} strokeWidth="3" opacity="0.6" />
  </g>
);

/** Aerial bomb (generic). ~150x56 */
export const Bomb: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M10 28 C10 8 30 4 60 4 L104 4 C128 4 140 16 144 28 C140 40 128 52 104 52 L60 52 C30 52 10 48 10 28 Z" fill="#59605A" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M10 28 L-14 6 L-14 50 Z" fill="#6E756E" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="58" y="4" width="10" height="48" fill={C.gold} stroke={C.ink} strokeWidth="3" />
    <path d="M30 16 C50 10 90 10 120 14" fill="none" stroke={C.silverLight} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
  </g>
);

/** Flare burst (pháo sáng). ~140x140 */
export const FlareBurst: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <circle cx="70" cy="70" r="58" fill="#FFF6D8" opacity="0.55" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={70 + Math.cos(a) * 22} y1={70 + Math.sin(a) * 22} x2={70 + Math.cos(a) * 60} y2={70 + Math.sin(a) * 60} stroke={C.goldSoft} strokeWidth="5" strokeLinecap="round" />;
    })}
    <circle cx="70" cy="70" r="20" fill="#FFFFFF" stroke={C.ink} strokeWidth="3.5" />
  </g>
);

/** Wooden pontoon bridge (cầu phao) on floats. Local width w, ~70 high. */
export const PontoonBridge: React.FC<P & { readonly w?: number }> = ({ w = 420, ...p }) => (
  <g transform={T(p)}>
    {Array.from({ length: Math.floor(w / 70) }).map((_, i) => (
      <ellipse key={i} cx={36 + i * 70} cy="46" rx="30" ry="14" fill="#5E6A6E" stroke={C.ink} strokeWidth="4" />
    ))}
    <rect x="0" y="20" width={w} height="18" fill="#B58A55" stroke={C.ink} strokeWidth={SW} />
    {Array.from({ length: Math.floor(w / 22) }).map((_, i) => (
      <line key={i} x1={11 + i * 22} y1="20" x2={11 + i * 22} y2="38" stroke={C.ink} strokeWidth="2" opacity="0.6" />
    ))}
    <line x1="0" y1="6" x2={w} y2="6" stroke={C.ink} strokeWidth="3.5" />
    {Array.from({ length: Math.floor(w / 60) + 1 }).map((_, i) => (
      <line key={i} x1={i * 60 + 4} y1="6" x2={i * 60 + 4} y2="20" stroke={C.ink} strokeWidth="3.5" />
    ))}
  </g>
);

/** Music staff with drifting notes. Local width w, ~80 high. */
export const MusicStaff: React.FC<P & { readonly w?: number }> = ({ w = 300, ...p }) => (
  <g transform={T(p)}>
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M0 ${10 + i * 11} C${w * 0.3} ${2 + i * 11} ${w * 0.6} ${18 + i * 11} ${w} ${8 + i * 11}`} fill="none" stroke={C.paperCard} strokeWidth="2.5" />
    ))}
    {[[40, 38], [100, 24], [170, 46], [240, 30]].map(([nx, ny], i) => (
      <g key={i}>
        <ellipse cx={nx} cy={ny} rx="9" ry="7" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" transform={`rotate(-20 ${nx} ${ny})`} />
        <line x1={nx + 8} y1={ny - 2} x2={nx + 8} y2={ny - 34} stroke={C.paperCard} strokeWidth="3.5" />
      </g>
    ))}
  </g>
);

/* ------------------------------------------------------------------ */
/* 1991–1995                                                           */
/* ------------------------------------------------------------------ */

/** Cargo ship at port carrying a steel truss span, with dock crane. ~420x230 */
export const CargoShip: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {/* dock + crane */}
    <rect x="330" y="150" width="90" height="70" fill="#BBAE98" stroke={C.ink} strokeWidth={SW} />
    <path d="M360 150 L360 20 L376 20 L376 150" fill={C.gold} stroke={C.ink} strokeWidth="4" />
    {[40, 70, 100, 130].map((yy) => (
      <line key={yy} x1="360" y1={yy} x2="376" y2={yy - 18} stroke={C.ink} strokeWidth="2.5" />
    ))}
    <path d="M368 24 L200 30 L200 40 L368 40 Z" fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <line x1="230" y1="40" x2="230" y2="74" stroke={C.ink} strokeWidth="3" />
    {/* hull */}
    <path d="M0 150 L300 150 L280 200 L24 200 Z" fill={C.terracotta} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="0" y="150" width="300" height="12" fill={C.indigo} stroke={C.ink} strokeWidth="3" />
    {/* deck house */}
    <rect x="20" y="96" width="70" height="54" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
    <rect x="34" y="70" width="40" height="26" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
    <rect x="46" y="48" width="16" height="22" fill={C.indigo} stroke={C.ink} strokeWidth="3.5" />
    {[30, 52, 70].map((wx) => (
      <circle key={wx} cx={wx + 4} cy="116" r="6" fill={C.riverLight} stroke={C.ink} strokeWidth="2.5" />
    ))}
    {/* steel truss cargo (new span 4) */}
    <path d="M110 148 C130 92 250 92 280 148 Z" fill="none" stroke={C.ink} strokeWidth="11" strokeLinejoin="round" />
    <path d="M110 148 C130 92 250 92 280 148 Z" fill="none" stroke={C.lamXam} strokeWidth="6" strokeLinejoin="round" />
    {[130, 150, 170, 195, 220, 240, 260].map((xx, i) => (
      <line key={xx} x1={xx} y1="148" x2={xx + (i < 3 ? 10 : -10)} y2={i === 3 ? 106 : 118} stroke={C.ink} strokeWidth="3" />
    ))}
    <line x1="230" y1="74" x2="195" y2="104" stroke={C.ink} strokeWidth="2.5" strokeDasharray="5 4" />
    {/* water */}
    <path d="M-10 206 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke={C.paperCard} strokeWidth="4" strokeLinecap="round" />
  </g>
);

/** Small flatbed truck carrying a truss. ~200x100 */
export const TrussTruck: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="0" y="50" width="140" height="22" fill={C.indigo} stroke={C.ink} strokeWidth="4" />
    <path d="M140 72 L140 30 L176 30 L196 52 L196 72 Z" fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="150" y="36" width="22" height="16" fill={C.riverLight} stroke={C.ink} strokeWidth="3" />
    <path d="M8 50 C24 14 110 14 132 50" fill="none" stroke={C.ink} strokeWidth="9" />
    <path d="M8 50 C24 14 110 14 132 50" fill="none" stroke={C.lamXam} strokeWidth="4.5" />
    {[30, 56, 84, 110].map((xx) => (
      <line key={xx} x1={xx} y1="50" x2={xx} y2="28" stroke={C.ink} strokeWidth="2.5" />
    ))}
    {[30, 110, 170].map((wx) => (
      <circle key={wx} cx={wx} cy="78" r="13" fill={C.ink} stroke={C.ink} strokeWidth="3">
        <title>wheel</title>
      </circle>
    ))}
    {[30, 110, 170].map((wx) => (
      <circle key={`h${wx}`} cx={wx} cy="78" r="5" fill={C.silver} />
    ))}
  </g>
);

/** Zoomed steel joint full of rivets (đinh rivê). Circle radius r centred at (r, r). */
export const RivetZoom: React.FC<P & { readonly r?: number; readonly gid: string }> = ({ r = 130, gid, ...p }) => {
  const dots: React.ReactNode[] = [];
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 11; col++) {
      const cx = r * 0.18 + col * r * 0.165;
      const cy = r * 0.18 + row * r * 0.165;
      if (Math.hypot(cx - r, cy - r) > r * 0.86) continue;
      const onPlate = row % 4 !== 3;
      if (!onPlate) continue;
      dots.push(
        <g key={`${row}-${col}`}>
          <circle cx={cx} cy={cy} r={r * 0.045} fill={C.silverDark} stroke={C.ink} strokeWidth="2" />
          <circle cx={cx - r * 0.012} cy={cy - r * 0.014} r={r * 0.014} fill={C.paperCard} opacity="0.8" />
        </g>,
      );
    }
  }
  return (
    <g transform={T(p)}>
      <defs>
        <clipPath id={`${gid}-rz`}>
          <circle cx={r} cy={r} r={r - 4} />
        </clipPath>
      </defs>
      <circle cx={r} cy={r} r={r} fill={C.lamXam} stroke={C.ink} strokeWidth={STROKE.heavy} />
      <g clipPath={`url(#${gid}-rz)`}>
        {[0.3, 0.97, 1.63].map((t) => (
          <rect key={t} x="0" y={r * t} width={r * 2} height={r * 0.12} fill="#4B5A6B" stroke={C.ink} strokeWidth="2.5" />
        ))}
        <line x1={r * 0.5} y1="0" x2={r * 0.5} y2={r * 2} stroke={C.ink} strokeWidth="3" opacity="0.5" />
        <line x1={r * 1.5} y1="0" x2={r * 1.5} y2={r * 2} stroke={C.ink} strokeWidth="3" opacity="0.5" />
        {dots}
      </g>
      {/* magnifier handle */}
      <line x1={r * 1.7} y1={r * 1.7} x2={r * 2.15} y2={r * 2.15} stroke={C.ink} strokeWidth="22" strokeLinecap="round" />
      <line x1={r * 1.7} y1={r * 1.7} x2={r * 2.15} y2={r * 2.15} stroke="#8A5A3C" strokeWidth="13" strokeLinecap="round" />
    </g>
  );
};

/** Cost bar chart: small bar (3 tỉ) vs bar 18× taller (54 tỉ). unit = px for 3 tỉ. ~260 x (18*unit + 70). */
export const CostBarChart: React.FC<P & { readonly unit?: number }> = ({ unit = 24, ...p }) => {
  const base = 18 * unit + 20;
  return (
    <g transform={T(p)}>
      <line x1="0" y1={base} x2="260" y2={base} stroke={C.ink} strokeWidth={SW} strokeLinecap="round" />
      {/* 3 tỉ */}
      <rect x="20" y={base - unit} width="80" height={unit} fill={C.silver} stroke={C.ink} strokeWidth="4" />
      {/* 54 tỉ */}
      <rect x="140" y={base - 18 * unit} width="96" height={18 * unit} fill={C.gold} stroke={C.ink} strokeWidth={SW} />
      <rect x="140" y={base - 18 * unit} width="96" height={18 * unit} fill="none" stroke={C.ink} strokeWidth="0" />
      {Array.from({ length: 17 }).map((_, i) => (
        <line key={i} x1="140" y1={base - (i + 1) * unit} x2="236" y2={base - (i + 1) * unit} stroke={C.ink} strokeWidth="1.6" opacity="0.35" />
      ))}
      <rect x="140" y={base - 18 * unit} width="20" height={18 * unit} fill={C.goldSoft} opacity="0.7" />
      {/* coins popping */}
      {[[250, base - 18 * unit - 18], [226, base - 18 * unit - 40], [262, base - 18 * unit - 56]].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx="14" ry="6" fill={C.gold} stroke={C.ink} strokeWidth="3" />
      ))}
    </g>
  );
};

/** No-motor-vehicle traffic sign. ~110x150 */
export const NoCarSign: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="50" y="96" width="10" height="54" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
    <circle cx="55" cy="52" r="50" fill="#FFFFFF" stroke={C.ink} strokeWidth="4" />
    <circle cx="55" cy="52" r="44" fill="#FFFFFF" stroke={C.terracotta} strokeWidth="10" />
    <path d="M28 62 L32 48 C34 42 38 40 44 40 L66 40 C72 40 76 42 78 48 L82 62 Z" fill={C.ink} />
    <circle cx="38" cy="64" r="6" fill={C.ink} />
    <circle cx="72" cy="64" r="6" fill={C.ink} />
    <line x1="24" y1="22" x2="86" y2="84" stroke={C.terracotta} strokeWidth="9" />
  </g>
);

/** Memorial flower (white chrysanthemum) + candle. ~110x110 */
export const MemorialFlower: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {Array.from({ length: 10 }).map((_, i) => (
      <ellipse key={i} cx="40" cy="22" rx="8" ry="20" fill="#FFFFFF" stroke={C.ink} strokeWidth="2.5" transform={`rotate(${i * 36} 40 42)`} />
    ))}
    <circle cx="40" cy="42" r="9" fill={C.goldSoft} stroke={C.ink} strokeWidth="2.5" />
    <rect x="84" y="50" width="18" height="48" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
    <path d="M93 48 C86 38 92 30 93 24 C96 32 100 38 93 48 Z" fill={C.gold} stroke={C.ink} strokeWidth="2" />
  </g>
);

/** Cement mixer truck pouring a flat deck ("đúc lại xi-mon", 1906). ~230x120 */
export const CementMixer: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M0 96 L150 96 L150 70 L0 70 Z" fill={C.indigo} stroke={C.ink} strokeWidth="4" />
    <g transform="rotate(-10 80 46)">
      <ellipse cx="80" cy="46" rx="62" ry="30" fill={C.silver} stroke={C.ink} strokeWidth={SW} />
      {[40, 64, 88, 112].map((xx) => (
        <path key={xx} d={`M${xx} 20 C${xx + 10} 40 ${xx + 10} 52 ${xx} 72`} fill="none" stroke={C.ink} strokeWidth="2.5" opacity="0.6" />
      ))}
    </g>
    <path d="M150 96 L150 56 L194 56 L214 78 L214 96 Z" fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="160" y="62" width="24" height="16" fill={C.riverLight} stroke={C.ink} strokeWidth="3" />
    <path d="M14 66 L-24 92 L-16 98 L20 74 Z" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
    <path d="M-22 96 C-26 104 -20 112 -34 118" fill="none" stroke="#9A958A" strokeWidth="9" strokeLinecap="round" />
    {[26, 120, 190].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy="102" r="13" fill={C.ink} />
        <circle cx={wx} cy="102" r="5" fill={C.silver} />
      </g>
    ))}
  </g>
);

/* ------------------------------------------------------------------ */
/* 1995: four oddities                                                 */
/* ------------------------------------------------------------------ */

/** Round checklist badge ①..④ (checked = red tick). ~56x56 */
export const CheckBadge: React.FC<P & { readonly n: number; readonly color?: string }> = ({ n, color = C.terracotta, ...p }) => (
  <g transform={T(p)}>
    <circle cx="28" cy="28" r="26" fill={color} stroke={C.ink} strokeWidth="4.5" />
    <text x="28" y="39" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="32" fill={C.paperCard}>
      {n}
    </text>
  </g>
);

/** Open scissors. ~130x90 */
export const Scissors: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M60 44 L128 8 L132 16 L68 52 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M60 46 L128 84 L124 92 L56 54 Z" fill={C.silver} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="28" cy="24" r="18" fill="none" stroke={C.ink} strokeWidth="11" />
    <circle cx="28" cy="24" r="18" fill="none" stroke={C.terracotta} strokeWidth="6" />
    <circle cx="28" cy="70" r="18" fill="none" stroke={C.ink} strokeWidth="11" />
    <circle cx="28" cy="70" r="18" fill="none" stroke={C.terracotta} strokeWidth="6" />
    <circle cx="60" cy="48" r="5" fill={C.ink} />
  </g>
);

/** Generic street vendor with shoulder pole (gánh hàng) — faceless silhouette. ~170x190 */
export const PorterFigure: React.FC<P & { readonly sad?: boolean }> = ({ sad = true, ...p }) => (
  <g transform={T(p)}>
    {/* pole + baskets */}
    <path d={`M6 ${sad ? 82 : 70} L164 ${sad ? 82 : 70}`} stroke="#8A5A3C" strokeWidth="7" strokeLinecap="round" />
    {[20, 150].map((bx) => (
      <g key={bx}>
        <line x1={bx - 14} y1="82" x2={bx - 18} y2="130" stroke={C.ink} strokeWidth="2.5" />
        <line x1={bx + 14} y1="82" x2={bx + 18} y2="130" stroke={C.ink} strokeWidth="2.5" />
        <path d={`M${bx - 24} 130 L${bx + 24} 130 L${bx + 18} 160 L${bx - 18} 160 Z`} fill="#B58A55" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx={bx} cy="128" rx="20" ry="7" fill={C.leaf} stroke={C.ink} strokeWidth="3" />
      </g>
    ))}
    {/* body */}
    <path d="M66 186 L72 128 L98 128 L104 186" fill={C.ink} />
    <path d="M62 132 C58 96 70 76 85 76 C100 76 112 96 108 132 Z" fill="#7C6A8A" stroke={C.ink} strokeWidth="4" />
    <circle cx="85" cy={sad ? 64 : 58} r="15" fill="#E8C9A0" stroke={C.ink} strokeWidth="3.5" />
    <path d={`M56 ${sad ? 60 : 52} L85 ${sad ? 34 : 26} L114 ${sad ? 60 : 52} Z`} fill={C.goldSoft} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    {sad ? (
      <g stroke={C.indigo} strokeWidth="3" strokeLinecap="round">
        <path d="M120 40 q6 -10 12 0" fill="none" />
        <path d="M128 26 q6 -10 12 0" fill="none" />
      </g>
    ) : null}
  </g>
);

/** Small truck squeezed between two clamps (lane narrowing). ~200x110 */
export const SqueezedTruck: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="30" y="30" width="110" height="56" rx="6" fill={C.gold} stroke={C.ink} strokeWidth="4" />
    <path d="M140 86 L140 46 L168 46 L182 66 L182 86 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="148" y="52" width="18" height="14" fill={C.riverLight} stroke={C.ink} strokeWidth="2.5" />
    {[56, 120, 164].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy="92" r="11" fill={C.ink} />
        <circle cx={wx} cy="92" r="4" fill={C.silver} />
      </g>
    ))}
    {/* clamps */}
    <rect x="0" y="20" width="22" height="80" fill={C.lamXam} stroke={C.ink} strokeWidth="4" />
    <rect x="186" y="20" width="22" height="80" fill={C.lamXam} stroke={C.ink} strokeWidth="4" />
    <path d="M24 60 L36 52 M24 60 L36 68 M184 60 L172 52 M184 60 L172 68" stroke={C.terracotta} strokeWidth="4" strokeLinecap="round" />
    {/* sweat drops */}
    <path d="M100 18 q-6 10 0 14 q6 -4 0 -14 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="2" />
  </g>
);

/** Hà Nội hint: lake + small tower silhouette (Hồ Gươm), with a "?". ~170x120 */
export const HanoiLakeHint: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <ellipse cx="80" cy="92" rx="78" ry="22" fill={C.riverLight} stroke={C.ink} strokeWidth="4" />
    <rect x="58" y="44" width="44" height="40" fill={C.paperShade} stroke={C.ink} strokeWidth="3.5" />
    <rect x="66" y="24" width="28" height="22" fill={C.paperShade} stroke={C.ink} strokeWidth="3.5" />
    <path d="M60 24 L80 8 L100 24 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    <path d="M68 84 L68 66 Q80 54 92 66 L92 84" fill="none" stroke={C.ink} strokeWidth="3" />
    <text x="150" y="50" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="54" fill={C.terracotta} stroke={C.ink} strokeWidth="2.5" paintOrder="stroke">
      ?
    </text>
  </g>
);

/** Old mint furnace (trường đúc tiền, 1776) with molten pour + square-hole coins. ~300x230 */
export const MintFurnace: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {/* chimney */}
    <rect x="60" y="0" width="40" height="70" fill="#9E5A44" stroke={C.ink} strokeWidth="4" />
    <path d="M70 0 C60 -16 80 -24 74 -40 M90 0 C100 -14 84 -26 96 -42" fill="none" stroke={C.silverDark} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
    {/* brick furnace */}
    <path d="M10 210 L10 90 C10 60 150 60 150 90 L150 210 Z" fill="#B5674F" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    {[100, 125, 150, 175].map((yy, r) => (
      <g key={yy}>
        <line x1="12" y1={yy} x2="148" y2={yy} stroke={C.ink} strokeWidth="2" opacity="0.45" />
        {[0, 1, 2, 3].map((k) => (
          <line key={k} x1={24 + k * 36 + (r % 2) * 18} y1={yy} x2={24 + k * 36 + (r % 2) * 18} y2={yy + 25} stroke={C.ink} strokeWidth="2" opacity="0.45" />
        ))}
      </g>
    ))}
    {/* fire mouth */}
    <path d="M44 210 L44 170 C44 150 116 150 116 170 L116 210 Z" fill={C.ink} />
    <path d="M56 210 C50 190 64 180 66 166 C74 182 80 174 82 160 C92 178 102 182 104 210 Z" fill={C.gold} stroke={C.ink} strokeWidth="3" />
    <path d="M70 210 C68 198 76 192 80 184 C86 194 92 198 90 210 Z" fill="#FFF1C2" />
    {/* ladle pouring */}
    <path d="M150 120 L200 104" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
    <path d="M196 96 C200 120 236 122 240 98 Z" fill={C.silverDark} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M236 104 C246 120 244 140 246 156" fill="none" stroke={C.gold} strokeWidth="7" strokeLinecap="round" />
    {/* coin mould + coins */}
    <rect x="200" y="158" width="96" height="22" rx="4" fill="#6B4A36" stroke={C.ink} strokeWidth="4" />
    {[[218, 202], [250, 196], [282, 206], [234, 222], [268, 224]].map(([cx, cy], i) => (
      <g key={i}>
        <circle cx={cx} cy={cy} r="14" fill={C.gold} stroke={C.ink} strokeWidth="3.5" />
        <rect x={cx - 4.5} y={cy - 4.5} width="9" height="9" fill="#6B4A36" stroke={C.ink} strokeWidth="2" />
      </g>
    ))}
  </g>
);

/* ------------------------------------------------------------------ */
/* 2002 · 2017 · 2026                                                  */
/* ------------------------------------------------------------------ */

/** Half-hexagon balcony seen from above, with the two dimensions. ~330x170 */
export const HalfHexBalcony: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {/* deck edge (bridge side) */}
    <rect x="0" y="0" width="330" height="22" fill={C.silver} stroke={C.ink} strokeWidth="4" />
    <path d="M30 22 L300 22 L250 92 L80 92 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M30 22 L300 22 L250 92 L80 92 Z" fill="none" stroke={C.silverDark} strokeWidth="3" strokeDasharray="4 6" transform="translate(0 -6) scale(1 1)" opacity="0.5" />
    {/* 7 m */}
    <line x1="30" y1="122" x2="300" y2="122" stroke={C.terracotta} strokeWidth="3.5" />
    <line x1="30" y1="110" x2="30" y2="134" stroke={C.terracotta} strokeWidth="3.5" />
    <line x1="300" y1="110" x2="300" y2="134" stroke={C.terracotta} strokeWidth="3.5" />
    <rect x="133" y="108" width="64" height="30" rx="7" fill={C.paperCard} stroke={C.terracotta} strokeWidth="2.5" />
    <text x="165" y="131" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="22" fill={C.terracotta}>
      7 m
    </text>
    {/* 1,25 m */}
    <line x1="318" y1="22" x2="318" y2="92" stroke={C.indigo} strokeWidth="3.5" />
    <line x1="306" y1="92" x2="330" y2="92" stroke={C.indigo} strokeWidth="3.5" />
    <text x="262" y="66" textAnchor="end" fontFamily={FONT_BODY} fontWeight={900} fontSize="22" fill={C.indigo}>
      1,25 m
    </text>
  </g>
);

/** Night-works clock: arc from 21h to 5h. ~170x170 */
export const NightClock: React.FC<P & { readonly gid: string }> = ({ gid, ...p }) => {
  const cx = 85;
  const cy = 85;
  const r = 70;
  const ang = (h: number) => ((h % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const a0 = ang(21);
  const a1 = ang(5);
  return (
    <g transform={T(p)}>
      <defs>
        <clipPath id={`${gid}-clk`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r + 8} fill={C.indigo} stroke={C.ink} strokeWidth={SW} />
      <circle cx={cx} cy={cy} r={r} fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
      <path
        d={`M${cx} ${cy} L${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r} A${r} ${r} 0 1 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r} Z`}
        fill={C.goldSoft}
        opacity="0.85"
        clipPath={`url(#${gid}-clk)`}
      />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={cx + Math.cos(a) * (r - 4)} y1={cy + Math.sin(a) * (r - 4)} x2={cx + Math.cos(a) * (r - 14)} y2={cy + Math.sin(a) * (r - 14)} stroke={C.ink} strokeWidth="3" />;
      })}
      <line x1={cx} y1={cy} x2={cx + Math.cos(a0) * (r - 18)} y2={cy + Math.sin(a0) * (r - 18)} stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx + Math.cos(a1) * (r - 10)} y2={cy + Math.sin(a1) * (r - 10)} stroke={C.terracotta} strokeWidth="5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill={C.ink} />
      {/* moon */}
      <path d={`M${cx + r + 2} ${cy - r + 6} a22 22 0 1 0 22 30 a17 17 0 1 1 -22 -30 Z`} fill={C.goldSoft} stroke={C.ink} strokeWidth="3" />
    </g>
  );
};

/** Sandblast / spray nozzle with spark cone. ~200x110 */
export const SprayNozzle: React.FC<P & { readonly color?: string }> = ({ color = C.silverLight, ...p }) => (
  <g transform={T(p)}>
    <path d="M0 70 L60 52 L66 66 L6 86 Z" fill={C.ink} />
    <rect x="58" y="44" width="40" height="26" rx="4" fill={C.gold} stroke={C.ink} strokeWidth="4" transform="rotate(-16 78 57)" />
    <path d="M100 48 L200 0 L200 104 Z" fill={color} opacity="0.55" />
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={120 + (i * 37) % 80} cy={30 + (i * 23) % 60} r={2 + (i % 3)} fill={C.paperCard} stroke={C.ink} strokeWidth="1.2" />
    ))}
  </g>
);

/** Row of colour-changing LED bulbs (2002). ~220x60 */
export const LedRow: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M0 14 C60 30 160 30 220 14" fill="none" stroke={C.ink} strokeWidth="3" />
    {[C.indigoSoft, C.gold, C.river, C.terracottaSoft, C.goldSoft, C.riverLight].map((col, i) => (
      <g key={i}>
        <circle cx={18 + i * 37} cy={30 + (i === 0 || i === 5 ? -6 : 0)} r="13" fill={col} stroke={C.ink} strokeWidth="3" />
        <circle cx={14 + i * 37} cy={26 + (i === 0 || i === 5 ? -6 : 0)} r="3.5" fill="#FFFFFF" opacity="0.8" />
      </g>
    ))}
  </g>
);

/** "Illustrated reconstruction" of the 1904 storm photo: sepia river, bridge with trusses down. Fills w x h. */
export const StormPhotoReconstruction: React.FC<{ readonly w: number; readonly h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice">
    <rect width="300" height="220" fill="#D9C9A8" />
    <rect y="0" width="300" height="110" fill="#C9B894" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <line key={i} x1={i * 44} y1="0" x2={i * 44 - 60} y2="110" stroke="#8C7B60" strokeWidth="3" opacity="0.5" />
    ))}
    <path d="M0 96 C40 80 80 92 120 84 C170 74 220 90 300 80 L300 110 L0 110 Z" fill="#A8977A" />
    <rect y="110" width="300" height="110" fill="#9E9378" />
    {[0, 1, 2, 3, 4].map((r) => (
      <path key={r} d={`M${-10 + r * 13} ${130 + r * 18} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0`} fill="none" stroke="#C9BFA5" strokeWidth="2.5" />
    ))}
    {/* remaining spans (south) */}
    {[10, 70].map((sx) => (
      <g key={sx}>
        <path d={`M${sx} 112 C${sx + 10} 90 ${sx + 50} 90 ${sx + 60} 112`} fill="none" stroke="#3F3A30" strokeWidth="4" />
        <line x1={sx} y1="112" x2={sx + 60} y2="112" stroke="#3F3A30" strokeWidth="4" />
        <rect x={sx + 56} y="112" width="8" height="26" fill="#6E6656" stroke="#3F3A30" strokeWidth="2" />
      </g>
    ))}
    <path d="M130 112 C140 90 180 90 190 112" fill="none" stroke="#3F3A30" strokeWidth="4" />
    <line x1="130" y1="112" x2="190" y2="112" stroke="#3F3A30" strokeWidth="4" />
    <rect x="186" y="112" width="8" height="26" fill="#6E6656" stroke="#3F3A30" strokeWidth="2" />
    {/* fallen trusses (north side) */}
    <g transform="rotate(18 220 130)">
      <path d="M196 130 C206 108 246 108 256 130" fill="none" stroke="#3F3A30" strokeWidth="4" />
      <line x1="196" y1="130" x2="256" y2="130" stroke="#3F3A30" strokeWidth="4" />
    </g>
    <g transform="rotate(-12 280 150)">
      <path d="M252 150 C262 128 296 128 306 150" fill="none" stroke="#3F3A30" strokeWidth="4" />
    </g>
    <rect x="246" y="112" width="8" height="26" fill="#6E6656" stroke="#3F3A30" strokeWidth="2" />
    {/* splash */}
    {[[220, 150], [276, 160]].map(([sx, sy], i) => (
      <path key={i} d={`M${sx - 16} ${sy} q8 -16 16 0 q8 -18 16 0`} fill="none" stroke="#EDE3CC" strokeWidth="3" />
    ))}
  </svg>
);

/** Sticky note text block (comic font). Use inside HTML (not svg). */
export const NoteText: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string }> = ({ children, size = 24, color = C.ink }) => (
  <div style={{ fontFamily: FONT_COMIC, fontWeight: 800, fontSize: size, lineHeight: 1.12, color }}>{children}</div>
);

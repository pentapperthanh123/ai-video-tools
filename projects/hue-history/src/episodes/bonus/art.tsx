import React from "react";
import { C, FONT_BODY, STROKE } from "../../shared";

/** Episode-01-only drawings (local coords, place with x/y/s inside an <svg>). */
type P = { readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number };
const T = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;

/** Company facade: old sign "ÉTABLISSEMENTS EIFFEL" crossed, new sign "SCLP", top-hat figure leaving (generic silhouette). ~440x360 */
export const EiffelOfficeFacade: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="20" y="70" width="400" height="290" fill="#D9C7A6" stroke={C.ink} strokeWidth={STROKE.main} />
    <path d="M0 74 L440 74 L420 40 L20 40 Z" fill={C.indigo} stroke={C.ink} strokeWidth={STROKE.main} strokeLinejoin="round" />
    {[60, 160, 280, 360].map((wx) => (
      <g key={wx}>
        <rect x={wx} y="190" width="50" height="70" fill={C.riverLight} stroke={C.ink} strokeWidth="4" />
        <line x1={wx + 25} y1="190" x2={wx + 25} y2="260" stroke={C.ink} strokeWidth="3" />
      </g>
    ))}
    {/* door */}
    <rect x="196" y="250" width="70" height="110" fill="#6B4A36" stroke={C.ink} strokeWidth="4" />
    {/* old sign crossed */}
    <rect x="44" y="88" width="352" height="40" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
    <text x="220" y="116" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="21" fill={C.ink}>
      ÉTABLISSEMENTS EIFFEL
    </text>
    <line x1="50" y1="124" x2="390" y2="92" stroke={C.terracotta} strokeWidth="7" strokeLinecap="round" />
    {/* new sign flipping in */}
    <g transform="rotate(-4 220 150)">
      <rect x="120" y="134" width="200" height="44" fill={C.gold} stroke={C.ink} strokeWidth="4.5" />
      <text x="220" y="166" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="30" fill={C.ink}>
        SCLP
      </text>
    </g>
    {/* top-hat silhouette walking out */}
    <g transform="translate(280 252)">
      <rect x="10" y="-8" width="30" height="32" fill={C.ink} />
      <rect x="2" y="22" width="46" height="6" fill={C.ink} />
      <circle cx="25" cy="44" r="16" fill="#E8C9A0" stroke={C.ink} strokeWidth="3.5" />
      <path d="M4 108 C4 74 46 74 46 108 Z" fill={C.ink} />
      <path d="M12 106 L4 146 M38 106 L52 144" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M46 84 L70 100" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
      <rect x="66" y="94" width="26" height="20" rx="3" fill="#6B4A36" stroke={C.ink} strokeWidth="3" />
    </g>
    {/* motion lines */}
    {[0, 1, 2].map((i) => (
      <line key={i} x1={372} y1={300 + i * 16} x2={402} y2={300 + i * 16} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
    ))}
  </g>
);

/** Water tower sketch (Yên Phụ water works reference) + canal sketch. ~180x200 */
export const WaterTower: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M30 70 L40 200 M150 70 L140 200 M60 70 L66 200 M120 70 L114 200" stroke={C.ink} strokeWidth="5" />
    <path d="M36 130 L144 130 M38 170 L142 170" stroke={C.ink} strokeWidth="4" />
    <path d="M40 130 L140 170 M140 130 L40 170" stroke={C.ink} strokeWidth="3" opacity="0.7" />
    <rect x="16" y="22" width="148" height="56" rx="8" fill={C.terracottaSoft} stroke={C.ink} strokeWidth={STROKE.main} />
    <path d="M10 26 L90 0 L170 26 Z" fill={C.indigo} stroke={C.ink} strokeWidth="4.5" strokeLinejoin="round" />
    {[40, 72, 104, 136].map((bx) => (
      <rect key={bx} x={bx} y="38" width="12" height="24" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
    ))}
  </g>
);

/** Plug icon (Schneider Electric reference — generic plug, no logo). ~120x120 */
export const PlugIcon: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <circle cx="60" cy="60" r="56" fill="#3DA35D" stroke={C.ink} strokeWidth={STROKE.main} />
    <rect x="34" y="40" width="52" height="44" rx="10" fill={C.paperCard} stroke={C.ink} strokeWidth="4.5" />
    <rect x="44" y="18" width="9" height="24" rx="3" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
    <rect x="67" y="18" width="9" height="24" rx="3" fill={C.silverDark} stroke={C.ink} strokeWidth="3" />
    <path d="M60 84 L60 108" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
    <path d="M54 52 L64 52 L56 66 L68 66 L52 80 L58 66 L48 66 Z" fill={C.gold} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
  </g>
);

/** Panama canal mini sketch (lock gates). ~200x90 */
export const CanalSketch: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="0" y="30" width="200" height="40" fill={C.riverLight} stroke={C.ink} strokeWidth="4" />
    <path d="M0 30 L200 30 M0 70 L200 70" stroke={C.ink} strokeWidth="4" />
    <path d="M70 30 L84 50 L70 70 M130 30 L116 50 L130 70" fill="none" stroke={C.ink} strokeWidth="5" />
    <path d="M150 50 L170 42 L190 50 L170 58 Z" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
  </g>
);

/** Clémenceau name plate (1919). ~200x60 */
export const NamePlate: React.FC<P & { readonly text: string; readonly color?: string; readonly size?: number; readonly w?: number }> = ({ text, color = C.indigo, size = 22, w = 200, ...p }) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width={w} height="44" rx="6" fill={color} stroke={C.ink} strokeWidth="4" />
    <rect x="6" y="6" width={w - 12} height="32" rx="4" fill="none" stroke={C.goldSoft} strokeWidth="2" />
    <text x={w / 2} y="30" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={size} fill={C.paper}>
      {text}
    </text>
  </g>
);

/** White funeral flower (1923). ~70x70 */
export const WhiteFlower: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {Array.from({ length: 6 }).map((_, i) => (
      <ellipse key={i} cx="35" cy="16" rx="11" ry="18" fill="#FFFFFF" stroke={C.ink} strokeWidth="3" transform={`rotate(${i * 60} 35 35)`} />
    ))}
    <circle cx="35" cy="35" r="9" fill={C.gold} stroke={C.ink} strokeWidth="3" />
  </g>
);

/** Big "=" with swipe streaks (being wiped away). ~150x90 */
export const SwipedEquals: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="10" y="12" width="110" height="20" rx="5" fill={C.indigo} stroke={C.ink} strokeWidth="4" />
    <rect x="10" y="52" width="110" height="20" rx="5" fill={C.indigo} stroke={C.ink} strokeWidth="4" />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1={100 + i * 6} y1={4 + i * 22} x2={150 + i * 10} y2={-6 + i * 22} stroke={C.ink} strokeWidth="4" strokeLinecap="round" opacity={0.8 - i * 0.12} />
    ))}
  </g>
);

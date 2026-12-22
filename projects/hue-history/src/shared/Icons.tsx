import React from "react";
import { C, FONT_BODY, STROKE } from "./tokens";

/**
 * Reusable comic icons — all are <g> elements in their own local coordinates, placed with x/y/s.
 * Use inside any <svg> (e.g. <PanelSvg>). Text inside icons is short and rendered as SVG text (never AI).
 */
type P = { readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number };
const T = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;
const SW = STROKE.mid;

/** Storm cloud with lightning + wind swirls (bão Giáp Thìn 1904). ~200x170 */
export const StormIcon: React.FC<P & { readonly label?: string }> = ({ label, ...p }) => (
  <g transform={T(p)}>
    <path d="M30 90 C0 90 0 50 30 50 C30 20 70 10 86 34 C96 8 144 8 150 40 C180 36 196 66 176 90 Z" fill="#5A5F6E" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M40 76 C70 84 130 84 168 76" fill="none" stroke={C.ink} strokeWidth="2.5" opacity="0.5" />
    <path d="M96 92 L76 132 L98 132 L84 170 L130 116 L106 116 L120 92 Z" fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${10 + i * 8} ${110 + i * 18} q20 -10 40 0 t40 0`} fill="none" stroke={C.indigo} strokeWidth="5" strokeLinecap="round" />
    ))}
    {label ? (
      <text x="100" y="64" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="26" fill={C.paper}>
        {label}
      </text>
    ) : null}
  </g>
);

/** Explosion / smoke burst. ~200x180 */
export const ExplosionIcon: React.FC<P & { readonly label?: string }> = ({ label, ...p }) => (
  <g transform={T(p)}>
    <path d="M100 0 L120 50 L170 20 L150 72 L200 84 L152 108 L182 156 L124 132 L110 180 L88 134 L34 162 L60 112 L4 96 L56 74 L30 24 L82 52 Z" fill={C.gold} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M100 34 L112 66 L144 50 L132 84 L164 92 L132 106 L150 136 L114 122 L104 150 L90 122 L60 138 L76 106 L42 96 L74 82 L58 52 L88 68 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    {label ? (
      <text x="100" y="104" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="30" fill={C.ink}>
        {label}
      </text>
    ) : null}
  </g>
);

/** Money bag with value text. ~120x130 */
export const CoinBag: React.FC<P & { readonly label: string }> = ({ label, ...p }) => (
  <g transform={T(p)}>
    <path d="M40 30 C20 50 0 80 10 110 C18 128 102 128 110 110 C120 80 100 50 80 30 Z" fill="#C9A66B" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M38 30 L82 30 L92 10 L28 10 Z" fill="#B48E53" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M34 30 C50 38 70 38 86 30" fill="none" stroke={C.terracotta} strokeWidth="5" />
    <text x="60" y="92" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="22" fill={C.ink}>
      {label}
    </text>
    <ellipse cx="128" cy="118" rx="16" ry="7" fill={C.gold} stroke={C.ink} strokeWidth="3" />
    <ellipse cx="140" cy="108" rx="16" ry="7" fill={C.gold} stroke={C.ink} strokeWidth="3" />
  </g>
);

/** Paint brush with wet stroke. ~220x80 */
export const PaintBrush: React.FC<P & { readonly paint?: string }> = ({ paint = C.silver, ...p }) => (
  <g transform={T(p)}>
    <rect x="0" y="30" width="120" height="20" rx="8" fill="#8A5A3C" stroke={C.ink} strokeWidth="4" />
    <rect x="118" y="24" width="32" height="32" fill={C.silverDark} stroke={C.ink} strokeWidth="4" />
    <path d="M150 22 L200 14 C214 20 214 60 200 66 L150 58 Z" fill={paint} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    {[26, 38, 50].map((y) => (
      <line key={y} x1="158" y1={y} x2="204" y2={y - 2 + (y - 38) * 0.2} stroke={C.ink} strokeWidth="1.5" opacity="0.5" />
    ))}
  </g>
);

/** Craftsman / blacksmith (thợ rèn) with hammer and nón — generic, faceless figure. ~120x200 */
export const Craftsman: React.FC<P & { readonly tool?: "hammer" | "wrench" | "none"; readonly shirt?: string }> = ({ tool = "hammer", shirt = "#6E7F8F", ...p }) => (
  <g transform={T(p)}>
    <path d="M38 196 L44 140 L76 140 L82 196" fill={C.paperShade} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M30 140 C28 100 40 80 60 80 C80 80 92 100 90 140 Z" fill={shirt} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="60" cy="62" r="20" fill="#E8C9A0" stroke={C.ink} strokeWidth="4" />
    <path d="M22 54 L60 26 L98 54 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    {tool === "hammer" ? (
      <g>
        <path d="M86 100 L112 70" stroke={C.ink} strokeWidth="12" strokeLinecap="round" />
        <path d="M86 100 L112 70" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
        <line x1="112" y1="70" x2="128" y2="36" stroke="#8A5A3C" strokeWidth="6" strokeLinecap="round" />
        <rect x="114" y="22" width="30" height="16" rx="3" fill={C.silverDark} stroke={C.ink} strokeWidth="3.5" transform="rotate(25 129 30)" />
      </g>
    ) : null}
    {tool === "wrench" ? (
      <g>
        <path d="M86 104 L110 84" stroke={C.ink} strokeWidth="12" strokeLinecap="round" />
        <path d="M110 84 L136 60" stroke={C.silverDark} strokeWidth="8" strokeLinecap="round" />
        <circle cx="138" cy="58" r="9" fill="none" stroke={C.ink} strokeWidth="4" />
      </g>
    ) : null}
  </g>
);

/** Smartphone frame; children drawn inside local screen box (x 12..108, y 24..196). ~120x220 */
export const Phone: React.FC<P & { readonly children?: React.ReactNode }> = ({ children, ...p }) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width="120" height="220" rx="18" fill={C.indigo} stroke={C.ink} strokeWidth={SW} />
    <rect x="10" y="22" width="100" height="176" rx="6" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
    <rect x="44" y="8" width="32" height="6" rx="3" fill={C.ink} />
    {children}
  </g>
);

/** Rolled scroll (chỉ dụ / bản vẽ dài). Local width w, height h. */
export const Scroll: React.FC<P & { readonly w: number; readonly h: number; readonly paper?: string; readonly children?: React.ReactNode }> = ({ w, h, paper = "#EFE2C4", children, ...p }) => (
  <g transform={T(p)}>
    <rect x="14" y="10" width={w - 28} height={h - 20} fill={paper} stroke={C.ink} strokeWidth={SW} />
    <rect x="0" y="0" width="24" height={h} rx="12" fill="#B48E53" stroke={C.ink} strokeWidth={SW} />
    <rect x={w - 24} y="0" width="24" height={h} rx="12" fill="#B48E53" stroke={C.ink} strokeWidth={SW} />
    {children}
  </g>
);

/** Blueprint sheet with a simple bridge drawing. ~260x170 */
export const Blueprint: React.FC<P & { readonly w?: number; readonly h?: number; readonly title?: string }> = ({ w = 260, h = 170, title, ...p }) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width={w} height={h} fill="#3E6C8C" stroke={C.ink} strokeWidth={SW} />
    {Array.from({ length: Math.floor(w / 20) }).map((_, i) => (
      <line key={`x${i}`} x1={i * 20} y1="0" x2={i * 20} y2={h} stroke="#8FB6CF" strokeWidth="1" opacity="0.5" />
    ))}
    {Array.from({ length: Math.floor(h / 20) }).map((_, i) => (
      <line key={`y${i}`} x1="0" y1={i * 20} x2={w} y2={i * 20} stroke="#8FB6CF" strokeWidth="1" opacity="0.5" />
    ))}
    {[0, 1, 2].map((i) => {
      const sx = 20 + i * ((w - 40) / 3);
      const sw = (w - 40) / 3;
      return <path key={i} d={`M${sx} ${h * 0.7} Q${sx + sw / 2} ${h * 0.25} ${sx + sw} ${h * 0.7}`} fill="none" stroke="#E7F2F8" strokeWidth="3.5" />;
    })}
    <line x1="20" y1={h * 0.7} x2={w - 20} y2={h * 0.7} stroke="#E7F2F8" strokeWidth="3.5" />
    {title ? (
      <text x="12" y="24" fontFamily={FONT_BODY} fontWeight={800} fontSize="17" fill="#E7F2F8">
        {title}
      </text>
    ) : null}
  </g>
);

/** Grey archive folder with a number. ~150x110 */
export const ArchiveFolder: React.FC<P & { readonly n?: string; readonly color?: string }> = ({ n, color = "#B9B4A8", ...p }) => (
  <g transform={T(p)}>
    <path d="M0 14 L48 14 L58 0 L150 0 L150 110 L0 110 Z" fill={color} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="10" y="26" width="130" height="76" fill="#CFCABF" stroke={C.ink} strokeWidth="3" />
    {n ? (
      <text x="75" y="80" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="40" fill={C.indigo}>
        {n}
      </text>
    ) : null}
  </g>
);

/** Open book (sách từ điển). ~200x130 */
export const OpenBook: React.FC<P & { readonly title?: string }> = ({ title, ...p }) => (
  <g transform={T(p)}>
    <path d="M100 20 C70 4 30 4 0 14 L0 126 C30 116 70 116 100 130 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M100 20 C130 4 170 4 200 14 L200 126 C170 116 130 116 100 130 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    {[40, 56, 72, 88].map((y) => (
      <g key={y}>
        <line x1="16" y1={y} x2="86" y2={y + 4} stroke={C.ink} strokeWidth="2.5" opacity="0.4" />
        <line x1="114" y1={y + 4} x2="184" y2={y} stroke={C.ink} strokeWidth="2.5" opacity="0.4" />
      </g>
    ))}
    {title ? (
      <text x="50" y="30" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="15" fill={C.terracotta}>
        {title}
      </text>
    ) : null}
  </g>
);

/** Balance scale for "≠" corrections (e.g. cân vs kg). ~240x180 */
export const BalanceScale: React.FC<P & { readonly left?: string; readonly right?: string; readonly tilt?: number }> = ({ left, right, tilt = -8, ...p }) => (
  <g transform={T(p)}>
    <rect x="100" y="160" width="40" height="14" fill={C.indigo} stroke={C.ink} strokeWidth="4" />
    <rect x="114" y="40" width="12" height="122" fill={C.gold} stroke={C.ink} strokeWidth="4" />
    <g transform={`rotate(${tilt} 120 40)`}>
      <rect x="10" y="34" width="220" height="12" rx="5" fill={C.gold} stroke={C.ink} strokeWidth="4" />
      <path d="M20 46 L4 100 L76 100 L60 46" fill="none" stroke={C.ink} strokeWidth="2.5" />
      <path d="M220 46 L236 100 L164 100 L180 46" fill="none" stroke={C.ink} strokeWidth="2.5" />
      <path d="M0 100 L80 100 Q40 124 0 100 Z" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
      <path d="M160 100 L240 100 Q200 124 160 100 Z" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
      {left ? (
        <text x="40" y="92" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="20" fill={C.ink}>
          {left}
        </text>
      ) : null}
      {right ? (
        <text x="200" y="92" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="20" fill={C.ink}>
          {right}
        </text>
      ) : null}
    </g>
  </g>
);

/** Newspaper clipping with masthead text. Local size w x h. */
export const NewsClipping: React.FC<P & { readonly w: number; readonly h: number; readonly masthead: string }> = ({ w, h, masthead, ...p }) => (
  <g transform={T(p)}>
    <path d={`M0 0 L${w} 6 L${w - 4} ${h} L6 ${h - 6} Z`} fill="#F1EBDD" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <text x="16" y="38" fontFamily={FONT_BODY} fontWeight={900} fontSize="26" fill={C.ink}>
      {masthead}
    </text>
    <line x1="14" y1="50" x2={w - 14} y2="52" stroke={C.ink} strokeWidth="3" />
    {Array.from({ length: Math.floor((h - 70) / 18) }).map((_, i) => (
      <line key={i} x1="16" y1={70 + i * 18} x2={w - 18 - (i % 3) * 20} y2={70 + i * 18} stroke={C.ink} strokeWidth="3" opacity="0.28" />
    ))}
  </g>
);

/** Generic browser window (no logos). Local size w x h. */
export const BrowserCard: React.FC<P & { readonly w: number; readonly h: number; readonly url: string }> = ({ w, h, url, ...p }) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width={w} height={h} rx="12" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} />
    <path d={`M0 12 Q0 0 12 0 L${w - 12} 0 Q${w} 0 ${w} 12 L${w} 40 L0 40 Z`} fill={C.silverLight} stroke={C.ink} strokeWidth={SW} />
    {[20, 40, 60].map((cx, i) => (
      <circle key={cx} cx={cx} cy="20" r="7" fill={[C.terracottaSoft, C.goldSoft, C.leaf][i]} stroke={C.ink} strokeWidth="2.5" />
    ))}
    <rect x="80" y="10" width={w - 96} height="20" rx="10" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
    <text x="92" y="25" fontFamily={FONT_BODY} fontWeight={700} fontSize="14" fill={C.indigoSoft}>
      {url}
    </text>
    {Array.from({ length: Math.floor((h - 70) / 18) }).map((_, i) => (
      <line key={i} x1="18" y1={64 + i * 18} x2={w - 24 - (i % 4) * 22} y2={64 + i * 18} stroke={C.ink} strokeWidth="3" opacity="0.25" />
    ))}
  </g>
);

/** Highlighter mark behind a quote (draw before text). */
export const Highlight: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h?: number }> = ({ x, y, w, h = 30 }) => (
  <path d={`M${x} ${y + 4} L${x + w} ${y} L${x + w + 4} ${y + h} L${x - 2} ${y + h + 3} Z`} fill="#F6D56E" opacity="0.9" />
);

/** Sound wave rings (chuông). */
export const SoundRings: React.FC<P & { readonly rings?: number; readonly color?: string }> = ({ rings = 4, color = C.gold, ...p }) => (
  <g transform={T(p)}>
    {Array.from({ length: rings }).map((_, i) => (
      <circle key={i} cx="0" cy="0" r={40 + i * 34} fill="none" stroke={color} strokeWidth={8 - i * 1.4} opacity={1 - i * 0.18} strokeDasharray={i % 2 ? "18 10" : undefined} />
    ))}
  </g>
);

/** Padlock (lối thang đóng bảo tồn…). ~70x80 */
export const Padlock: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M16 36 L16 22 C16 2 54 2 54 22 L54 36" fill="none" stroke={C.ink} strokeWidth="9" />
    <path d="M16 36 L16 22 C16 2 54 2 54 22 L54 36" fill="none" stroke={C.silverDark} strokeWidth="4" />
    <rect x="4" y="34" width="62" height="44" rx="8" fill={C.gold} stroke={C.ink} strokeWidth={SW} />
    <circle cx="35" cy="52" r="6" fill={C.ink} />
    <rect x="32" y="54" width="6" height="14" fill={C.ink} />
  </g>
);

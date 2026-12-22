import React from "react";
import { C, FONT_BODY, STROKE, TruongTienBridge, sideBridgeGeo, useReveal, type TruongTienBridgeProps } from "../../shared";

/**
 * Tập 04 (micro) — "Vì sao 3 lần sập đều rơi vào nửa bờ bắc?"
 * LOCKED: cả 3 lần sập đều rơi vào 4 nhịp phía bờ bắc (tả ngạn) · 11/9/1904 bão Giáp Thìn cuốn trôi "4 vài"
 * (KHÔNG quy đổi ra số nhịp) · 1946 bom mìn · Tết Mậu Thân 1968, 23 giờ: trụ số 3 bị phá, nhịp số 4 sập.
 * Quy ước vẽ của series: nhịp 1..6 từ bờ nam (trái) sang bờ bắc (phải) → 4 nhịp bờ bắc = nhịp 3–6;
 * trụ Ti nằm giữa nhịp i và i+1 (trụ 3 giữa nhịp 3 và 4).
 */
export type Geo = ReturnType<typeof sideBridgeGeo>;

export const geo = (bridgeTopY: number): Geo => sideBridgeGeo(bridgeTopY, true);

/** Main placement used across ep04 (full-width across 984px panel, horizon water = 794). */
export const MAIN: Geo = geo(540);
/** The 4 north-bank spans (series convention: spans 3–6, right side). */
export const NORTH_SPANS = [3, 4, 5, 6] as const;

/** Translucent wash + dashed outline over spans 3–6 (svg, panel coords). */
export const NorthZone: React.FC<{ readonly g: Geo; readonly opacity?: number; readonly outline?: boolean }> = ({ g, opacity = 0.28, outline = true }) => {
  const x0 = g.spanL(3) + 2;
  const x1 = g.spanR(6) - 2;
  const y0 = g.archTop - 22;
  const y1 = g.water + 44;
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="14" fill={C.terracottaSoft} opacity={opacity} />
      {outline ? <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="14" fill="none" stroke={C.terracotta} strokeWidth="5" strokeDasharray="16 10" /> : null}
    </g>
  );
};

/** Square bracket over spans 3–6 with a label chip at its centre (svg). */
export const ZoneBracket: React.FC<{ readonly g: Geo; readonly label: string; readonly lift?: number; readonly size?: number; readonly fill?: string }> = ({
  g,
  label,
  lift = 42,
  size = 28,
  fill = C.terracotta,
}) => {
  const x0 = g.spanL(3) + 6;
  const x1 = Math.min(g.spanR(6) - 6, 950);
  const y = g.archTop - lift;
  const cx = (x0 + Math.min(x1, 880)) / 2;
  const w = label.length * size * 0.64 + 34;
  return (
    <g>
      <path d={`M${x0} ${y + 20} L${x0} ${y} L${x1} ${y} L${x1} ${y + 20}`} fill="none" stroke={C.paperCard} strokeWidth="11" strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${x0} ${y + 20} L${x0} ${y} L${x1} ${y} L${x1} ${y + 20}`} fill="none" stroke={fill} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <rect x={cx - w / 2 + 5} y={y - size * 0.95 + 5} width={w} height={size * 1.55} rx="10" fill={C.ink} />
      <rect x={cx - w / 2} y={y - size * 0.95} width={w} height={size * 1.55} rx="10" fill={fill} stroke={C.ink} strokeWidth={STROKE.mid} />
      <text x={cx} y={y + size * 0.28} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={size} fill={C.paper} letterSpacing="0.5">
        {label}
      </text>
    </g>
  );
};

/** Heavy rain band over the north zone (1904 storm). */
export const RainVeil: React.FC<{ readonly g: Geo }> = ({ g }) => {
  const x0 = g.spanL(3) - 10;
  const x1 = g.spanR(6) + 18;
  const y0 = g.archTop - 130;
  const y1 = g.water + 10;
  return (
    <g>
      <path
        d={`M${x0 + 40} ${y0} C${x0 + 140} ${y0 - 36} ${x1 - 120} ${y0 - 26} ${x1} ${y0 + 10} L${x1} ${y1} L${x0} ${y1} C${x0 - 20} ${y1 - 80} ${x0 - 10} ${y0 + 60} ${x0 + 40} ${y0} Z`}
        fill={C.indigo}
        opacity="0.28"
      />
      {Array.from({ length: 28 }).map((_, i) => {
        const x = x0 + 20 + i * ((x1 - x0) / 28);
        const top = y0 + ((i * 37) % 46);
        return <line key={i} x1={x} y1={top} x2={x - 32} y2={top + 130 + ((i * 53) % 85)} stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" opacity="0.75" />;
      })}
    </g>
  );
};

/** Smoke + dust clouds over the north zone (1946 blast). */
export const SmokeVeil: React.FC<{ readonly g: Geo }> = ({ g }) => {
  const puffs: ReadonlyArray<[number, number, number]> = [
    [g.spanC(3), g.deck - 46, 52],
    [g.spanC(4) - 18, g.deck - 80, 66],
    [g.spanC(4) + 46, g.deck - 26, 56],
    [g.spanC(5), g.deck - 68, 64],
    [g.spanC(5) + 54, g.deck - 18, 52],
    [g.spanC(6) - 10, g.deck - 56, 58],
    [g.spanC(6) + 34, g.deck - 104, 42],
  ];
  return (
    <g>
      {puffs.map(([x, y, r], i) => (
        <circle key={`s${i}`} cx={x + 5} cy={y + 5} r={r} fill={C.ink} opacity="0.12" />
      ))}
      {puffs.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? C.silver : C.silverLight} stroke={C.ink} strokeWidth="3" opacity="0.88" />
      ))}
    </g>
  );
};

/** Crack + small burst on pier i (1968: "trụ số 3 bị phá"). */
export const PierBlast: React.FC<{ readonly g: Geo; readonly i: number }> = ({ g, i }) => {
  const x = g.pier(i);
  const y = g.deck + 40;
  const pts = Array.from({ length: 16 })
    .map((_, k) => {
      const a = (k / 16) * Math.PI * 2;
      const r = k % 2 ? 24 : 46;
      return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`;
    })
    .join(" ");
  return (
    <g>
      <polygon points={pts} fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" opacity="0.95" />
      <path d={`M${x - 6} ${g.deck + 14} l12 16 l-14 14 l16 16 l-10 14 l12 18`} fill="none" stroke={C.terracotta} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      {[
        [x - 42, y + 28, 9],
        [x + 40, y + 22, 7],
        [x - 28, y + 54, 6],
        [x + 28, y + 56, 8],
      ].map(([cx, cy, r], k) => (
        <rect key={k} x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="#C9BBA6" stroke={C.ink} strokeWidth="2.5" transform={`rotate(${k * 27} ${cx} ${cy})`} />
      ))}
    </g>
  );
};

/** Numbered disc (svg units). */
export const NumBadge: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly n: number | string;
  readonly r?: number;
  readonly fill?: string;
  readonly color?: string;
}> = ({ x, y, n, r = 26, fill = C.paperCard, color = C.indigo }) => (
  <g>
    <circle cx={x + 3} cy={y + 3} r={r} fill={C.ink} />
    <circle cx={x} cy={y} r={r} fill={fill} stroke={C.ink} strokeWidth={STROKE.mid} />
    <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={r * 1.2} fill={color}>
      {n}
    </text>
  </g>
);

/** Clock face at 11 o'clock + "23 GIỜ" chip (svg). */
export const Clock23: React.FC<{ readonly x: number; readonly y: number; readonly r?: number }> = ({ x, y, r = 64 }) => {
  const ang = (h: number) => ((h % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const a = ang(23);
  return (
    <g>
      <circle cx={x + 6} cy={y + 6} r={r + 8} fill={C.ink} />
      <circle cx={x} cy={y} r={r + 8} fill={C.indigo} stroke={C.ink} strokeWidth={STROKE.mid} />
      <circle cx={x} cy={y} r={r} fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
      {Array.from({ length: 12 }).map((_, i) => {
        const t = (i / 12) * Math.PI * 2;
        const long = i % 3 === 0;
        return <line key={i} x1={x + Math.cos(t) * (r - 4)} y1={y + Math.sin(t) * (r - 4)} x2={x + Math.cos(t) * (r - (long ? 16 : 10))} y2={y + Math.sin(t) * (r - (long ? 16 : 10))} stroke={C.ink} strokeWidth={long ? 4 : 2.5} />;
      })}
      <line x1={x} y1={y} x2={x} y2={y - (r - 14)} stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.cos(a) * (r - 26)} y2={y + Math.sin(a) * (r - 26)} stroke={C.terracotta} strokeWidth="8" strokeLinecap="round" />
      <circle cx={x} cy={y} r="7" fill={C.ink} />
      <rect x={x - 62 + 4} y={y + r + 18 + 4} width="124" height="44" rx="10" fill={C.ink} />
      <rect x={x - 62} y={y + r + 18} width="124" height="44" rx="10" fill={C.terracotta} stroke={C.ink} strokeWidth={STROKE.mid} />
      <text x={x} y={y + r + 50} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="28" fill={C.paper}>
        23 GIỜ
      </text>
    </g>
  );
};

/** Big comic question mark (svg). */
export const BigQuestion: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly fill?: string }> = ({ x, y, s = 1, fill = C.gold }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform="translate(8 8)" fill={C.ink}>
      <path d="M-46 -40 C-46 -92 46 -100 50 -44 C54 -6 10 4 10 34 L10 44 L-18 44 L-18 30 C-18 -10 22 -14 20 -42 C18 -64 -16 -64 -18 -40 Z" />
      <circle cx="-4" cy="78" r="20" />
    </g>
    <path d="M-46 -40 C-46 -92 46 -100 50 -44 C54 -6 10 4 10 34 L10 44 L-18 44 L-18 30 C-18 -10 22 -14 20 -42 C18 -64 -16 -64 -18 -40 Z" fill={fill} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
    <circle cx="-4" cy="78" r="20" fill={fill} stroke={C.ink} strokeWidth="6" />
  </g>
);

/** Small red "X" impact mark (svg). */
export const HitMark: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r="30" fill={C.paperCard} stroke={C.ink} strokeWidth="4" />
    <path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke={C.terracotta} strokeWidth="9" strokeLinecap="round" />
  </g>
);

/** Small svg wrapper so a shared <g> icon can sit inside an HTML card. */
export const IconBox: React.FC<{ readonly w: number; readonly h: number; readonly vb: string; readonly children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} style={{ overflow: "visible", flexShrink: 0 }}>
    {children}
  </svg>
);

/** Crescent moon (svg). */
export const MoonIcon: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M30 2 C10 6 0 26 8 42 C16 54 38 54 48 42 C30 44 18 30 22 16 C24 10 26 6 30 2 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
  </g>
);

/** Intact bridge overlay that cross-fades out right as span 4 collapses in S05. */
export const IntactSpanFadeOut: React.FC<{ readonly at?: number; readonly y: number; readonly width: number; readonly id: string } & Pick<TruongTienBridgeProps, "balconies" | "lights">> = ({
  at,
  y,
  width,
  id,
  balconies,
  lights,
}) => {
  const p = Math.min(1, Math.max(0, useReveal(at, "fade")));
  if (p >= 0.999) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: y, opacity: 1 - p, pointerEvents: "none" }}>
      <TruongTienBridge width={width} id={`${id}-intact`} paint="silver" balconies={balconies} lights={lights} fullWidth showAbutments extendedBanks tall />
    </div>
  );
};

import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { fontsOf } from "./theme";

/** `y` left out on every point = a time line: all marks lie on one straight rail, at their true distance from each other. */
export type LinePoint = { readonly id: string; readonly x: number; readonly y?: number; readonly label?: string; readonly sub?: string; readonly at?: number; readonly color?: string; readonly below?: boolean };

const Mark: React.FC<{ readonly t: ThemeTokens; readonly p: LinePoint; readonly px: number; readonly py: number; readonly size: number }> = ({ t, p, px, py, size }) => {
  const k = useReveal(p.at, "pop"), f = fontsOf(t);
  if (k <= 0) return null;
  const r = size * 0.42, d = p.below ? 1 : -1;
  return (
    <g opacity={Math.min(1, k * 1.6)} transform={`translate(${px} ${py}) scale(${0.55 + 0.45 * k})`} textAnchor="middle">
      <circle r={r} fill={p.color ?? t.palette.secondary} stroke={t.palette.ink} strokeWidth={t.stroke.mid} />
      {p.label ? <text y={d * (r + size * 0.42) + (p.below ? size * 0.62 : 0)} fontFamily={f.display} fontWeight={800} fontSize={size} fill={t.palette.ink}>{p.label}</text> : null}
      {p.sub ? <text y={-d * (r + size * 0.4) + (p.below ? 0 : size * 0.5)} fontFamily={f.body} fontWeight={800} fontSize={size * 0.56} fill={t.palette.ink}>{p.sub}</text> : null}
    </g>
  );
};

/** Line (or time line) drawn from left to right from the word at `at` over `dur` seconds; every mark pops in on its own word. */
export const LineReveal: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly points: readonly LinePoint[];
  readonly w: number;
  readonly h: number;
  /** text size in px of the enclosing layout */
  readonly size: number;
  readonly at?: number;
  readonly dur?: number;
  readonly color?: string;
  /** a bracket over the stretch between two marks (their ids), e.g. to carry a counter */
  readonly span?: { readonly from: string; readonly to: string; readonly at?: number; readonly color?: string };
}> = ({ id, theme: t, points, w, h, size, at, dur = 0.7, color, span }) => {
  const k = useReveal(at, "wipe", dur), b = useReveal(span?.at, "wipe", 0.5);
  if (k <= 0) return null;
  const pad = size * 1.5, xs = points.map((p) => p.x), x0 = Math.min(...xs), x1 = Math.max(...xs), flat = points.every((p) => p.y === undefined);
  const ys = points.map((p) => p.y ?? 0), y1 = Math.max(...ys), y0 = Math.min(0, ...ys);
  const X = (x: number) => pad + ((x - x0) / Math.max(1e-9, x1 - x0)) * (w - 2 * pad), Y = (y: number) => (flat ? h / 2 : h - pad - ((y - y0) / Math.max(1e-9, y1 - y0)) * (h - 2 * pad));
  const c = color ?? t.palette.primary, d = points.map((p, i) => `${i ? "L" : "M"} ${X(p.x).toFixed(1)} ${Y(p.y ?? 0).toFixed(1)}`).join(" ");
  const A = points.find((p) => p.id === span?.from), B = points.find((p) => p.id === span?.to);
  return (
    <svg {...qaAttrs({ id, layer: "chart" })} width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      <path d={d} fill="none" stroke={t.palette.ink} strokeWidth={size * 0.38} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      <path d={d} fill="none" stroke={t.palette.surfaceShade} strokeWidth={size * 0.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      {A && B && b > 0 ? <line x1={X(A.x)} y1={Y(A.y ?? 0)} x2={X(A.x) + (X(B.x) - X(A.x)) * b} y2={Y(A.y ?? 0) + (Y(B.y ?? 0) - Y(A.y ?? 0)) * b} stroke={span?.color ?? c} strokeWidth={size * 0.3} strokeLinecap="round" /> : null}
      {points.map((p) => <Mark key={p.id} t={t} p={p} px={X(p.x)} py={Y(p.y ?? 0)} size={size} />)}
    </svg>
  );
};

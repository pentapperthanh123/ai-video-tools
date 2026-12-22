import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { fontsOf, useContainer } from "./geometry";

export type TimelineItem = { readonly id: string; readonly label: string; readonly sub?: string; readonly at?: number; readonly active?: boolean };

const Tick: React.FC<{ readonly t: ThemeTokens; readonly item: TimelineItem; readonly x: number; readonly y: number; readonly size: number }> = ({ t, item, x, y, size }) => {
  const p = useReveal(item.at, "pop");
  if (p <= 0) return null;
  const f = fontsOf(t);
  return (
    <div {...qaAttrs({ id: item.id, layer: "ui_pill" })} style={{ position: "absolute", left: x - size * 2.2, top: y - size * 0.5, width: size * 4.4, textAlign: "center", transform: `scale(${0.6 + 0.4 * Math.min(1, p)})`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ width: size, height: size, margin: "0 auto", borderRadius: "50%", background: item.active ? t.palette.secondary : t.palette.surface, border: `${t.stroke.mid}px solid ${t.palette.ink}` }} />
      <div style={{ fontFamily: f.display, fontWeight: 700, fontSize: size * 0.9, marginTop: size * 0.3, color: t.palette.ink }}>{item.label}</div>
      {item.sub ? <div style={{ fontFamily: f.body, fontSize: size * 0.55, color: t.palette.inkMuted, lineHeight: 1.2 }}>{item.sub}</div> : null}
    </div>
  );
};

/** Horizontal timeline: evenly spaced ticks on a rail at yRatio; each tick pops in at its `at` (VO seconds). */
export const TimelineStrip: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly items: readonly TimelineItem[];
  readonly yRatio: number;
  readonly x0Ratio?: number;
  readonly x1Ratio?: number;
  readonly tickRatio?: number;
}> = ({ id, theme: t, items, yRatio, x0Ratio = 0.08, x1Ratio = 0.92, tickRatio = 0.045 }) => {
  const { w, h } = useContainer();
  const y = Math.round(yRatio * h);
  const x0 = Math.round(x0Ratio * w);
  const x1 = Math.round(x1Ratio * w);
  const size = Math.round(tickRatio * Math.min(w, h));
  const step = items.length > 1 ? (x1 - x0) / (items.length - 1) : 0;
  return (
    <div {...qaAttrs({ id, layer: "timeline" })} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x0, top: y - t.stroke.main / 2, width: x1 - x0, height: t.stroke.main, background: t.palette.ink }} />
      {items.map((it, i) => (
        <Tick key={it.id} t={t} item={it} x={x0 + i * step} y={y} size={size} />
      ))}
    </div>
  );
};

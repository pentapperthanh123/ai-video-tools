import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { fontsOf } from "./theme";

/** Whole number with a unit that rolls from `from` to `value` in `dur` seconds and stands still from the word at `at` on. */
export const CounterStat: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly value: number;
  readonly from?: number;
  readonly unit?: string;
  /** put between groups of three digits, e.g. "." */
  readonly sep?: string;
  readonly label?: string;
  /** size of the figure in px of the enclosing layout */
  readonly size: number;
  readonly color?: string;
  readonly at?: number;
  readonly dur?: number;
}> = ({ id, theme: t, value, from = 0, unit, sep = "", label, size, color, at, dur = 0.8 }) => {
  const u = useReveal(at === undefined ? undefined : at - dur + 0.15, "wipe", dur), f = fontsOf(t);
  if (u <= 0) return null;
  const n = Math.round(from + (value - from) * (1 - Math.pow(1 - u, 3))), land = 1 + 0.08 * Math.sin(Math.PI * Math.max(0, (u - 0.8) / 0.2));
  return (
    <div {...qaAttrs({ id, layer: "ui_pill" })} style={{ textAlign: "center", color: t.palette.ink, opacity: Math.min(1, u * 6) }}>
      {label ? <div style={{ fontFamily: f.body, fontWeight: 800, fontSize: size * 0.24, lineHeight: 1.2 }}>{label}</div> : null}
      <div style={{ fontFamily: f.display, fontWeight: 800, fontSize: size, lineHeight: 1, color: color ?? t.palette.primary, fontVariantNumeric: "tabular-nums", transform: `scale(${land})`, whiteSpace: "nowrap" }}>
        {String(n).replace(/\B(?=(\d{3})+$)/g, sep)}{unit ? <span style={{ fontSize: size * 0.5, marginLeft: size * 0.12 }}>{unit}</span> : null}
      </div>
    </div>
  );
};

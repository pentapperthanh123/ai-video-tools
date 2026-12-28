import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { fontsOf } from "./theme";

export type BarRow = { readonly id: string; readonly label: string; readonly value: number; /** what is written at the end of the bar */ readonly text: string; readonly color?: string; readonly at?: number; readonly strong?: boolean };

const Row: React.FC<{ readonly t: ThemeTokens; readonly row: BarRow; readonly top: number; readonly size: number; readonly dur: number }> = ({ t, row, top, size, dur }) => {
  const u = useReveal(row.at, "wipe", dur), k = 1 - Math.pow(1 - u, 3), f = fontsOf(t);
  const share = (row.value / top) * k, inside = row.value / top > 0.5;
  return (
    <div {...qaAttrs({ id: row.id, layer: "chart" })} style={{ display: "flex", alignItems: "center", gap: size * 0.4, opacity: Math.min(1, u * 8), marginBottom: size * 0.28 }}>
      <div style={{ width: "33%", textAlign: "right", fontFamily: f.body, fontWeight: 800, fontSize: size * 0.82, lineHeight: 1.1, color: t.palette.ink, whiteSpace: "nowrap" }}>{row.label}</div>
      <div style={{ position: "relative", flex: 1, height: size * 1.5 }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${share * 100}%`, minWidth: t.stroke.main * 2.5, background: row.color ?? t.palette.secondary, border: `${t.stroke.mid}px solid ${t.palette.ink}`, borderRadius: t.radius.chip * 0.5, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, display: "flex", alignItems: "center", ...(inside ? { left: 0, width: `${share * 100}%`, justifyContent: "center" } : { left: `calc(${share * 100}% + ${size * 0.45}px)` }), fontFamily: f.display, fontWeight: 800, fontSize: size * (row.strong ? 1.25 : 1), color: inside ? "#FFFFFF" : row.strong ? t.palette.primary : t.palette.ink, textShadow: inside ? `0 2px 0 ${t.palette.ink}` : undefined, whiteSpace: "nowrap", opacity: k }}>{row.text}</div>
      </div>
    </div>
  );
};

/** Horizontal bars at one common scale from zero. Each grows on its own word (`row.at`); the text is always beside the bar. */
export const BarRace: React.FC<{ readonly id: string; readonly theme: ThemeTokens; readonly rows: readonly BarRow[]; /** text size in px of the enclosing layout */ readonly size: number; readonly max?: number; readonly dur?: number }> = ({ id, theme, rows, size, max, dur = 0.6 }) => {
  const top = max ?? Math.max(...rows.map((r) => r.value));
  return <div {...qaAttrs({ id, layer: "chart" })}>{rows.map((r) => <Row key={r.id} t={theme} row={r} top={top} size={size} dur={dur} />)}</div>;
};

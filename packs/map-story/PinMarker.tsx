import React from "react";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { fontsOf } from "./theme";
import type { LonLat } from "./geo";
import { useMap } from "./MapFrame";

/** Pin with a name plate; it drops in on the word at `at`. `side` is where the plate lies from the pin. */
export const PinMarker: React.FC<{
  readonly id: string;
  readonly place: LonLat;
  readonly label: string;
  readonly sub?: string;
  readonly at?: number;
  readonly color?: string;
  readonly side?: "left" | "right" | "below";
  /** size of the name, as a share of the short side */
  readonly sizeRatio?: number;
}> = ({ id, place, label, sub, at, color, side = "right", sizeRatio = 0.05 }) => {
  const { theme: t, w, h, unit, at: project } = useMap(), k = useReveal(at, "pop"), f = fontsOf(t);
  if (k <= 0) return null;
  const p = project(place), c = color ?? t.palette.primary, size = sizeRatio * Math.min(w, h), gap = unit * 4.4, drop = (1 - Math.min(1, k)) * -unit * 9;
  const plate: React.CSSProperties = side === "below"
    ? { left: p.x, top: p.y + unit * 2.2, transform: `translate(-50%, 0) scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 0" }
    : side === "left"
      ? { left: p.x - gap, top: p.y - unit * 3.4, transform: `translate(-100%, -50%) scale(${0.6 + 0.4 * k})`, transformOrigin: "100% 50%" }
      : { left: p.x + gap, top: p.y - unit * 3.4, transform: `translate(0, -50%) scale(${0.6 + 0.4 * k})`, transformOrigin: "0 50%" };
  return (
    <>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, k * 1.8) }}>
        <ellipse cx={p.x} cy={p.y} rx={unit * 1.7} ry={unit * 0.7} fill={t.palette.ink} opacity={0.35} />
        <g transform={`translate(${p.x} ${p.y + drop}) scale(${unit})`}>
          <path d="M 0 0 C -1.1 -2.5 -3.1 -3.7 -3.1 -6 A 3.1 3.1 0 1 1 3.1 -6 C 3.1 -3.7 1.1 -2.5 0 0 Z" fill={c} stroke={t.palette.ink} strokeWidth={0.6} strokeLinejoin="round" />
          <circle cx={0} cy={-6} r={1.2} fill={t.palette.surface} stroke={t.palette.ink} strokeWidth={0.5} />
        </g>
      </svg>
      <div {...qaAttrs({ id, layer: "ui_pill" })} style={{ position: "absolute", ...plate, opacity: Math.min(1, k * 1.6), background: t.palette.surface, color: t.palette.ink, border: `${t.stroke.mid}px solid ${t.palette.ink}`, borderRadius: t.radius.chip, padding: `${size * 0.14}px ${size * 0.4}px`, boxShadow: `${t.shadow.offsetX}px ${t.shadow.offsetY}px 0 ${t.shadow.color}`, textAlign: "center", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: f.display, fontWeight: 800, fontSize: size, lineHeight: 1.1 }}>{label}</div>
        {sub ? <div style={{ fontFamily: f.body, fontWeight: 700, fontSize: size * 0.62, lineHeight: 1.2, color: t.palette.inkMuted }}>{sub}</div> : null}
      </div>
    </>
  );
};

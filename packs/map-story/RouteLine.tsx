import React from "react";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { type LonLat, partOf, smoothLine, toPath } from "./geo";
import { useMap } from "./MapFrame";

/** Way across the map: it is drawn from the word at `at` over `dur` seconds. `head` rides at its tip (default: an arrow). */
export const RouteLine: React.FC<{
  readonly id: string;
  readonly points: readonly LonLat[];
  readonly at?: number;
  readonly dur?: number;
  readonly color?: string;
  readonly dashed?: boolean;
  /** what travels at the tip, drawn round (0, 0) in units of 1 % of the short side; `angle` = heading in degrees */
  readonly head?: (angle: number) => React.ReactNode;
}> = ({ id, points, at, dur = 1.2, color, dashed = true, head }) => {
  const { theme: t, w, h, unit, at: project } = useMap();
  const u = useReveal(at, "wipe", dur), k = u * u * (3 - 2 * u);
  if (k <= 0) return null;
  const { pts, head: tip, angle } = partOf(smoothLine(points.map(project)), k), d = toPath(pts), c = color ?? t.palette.primary, deg = (angle * 180) / Math.PI;
  return (
    <svg {...qaAttrs({ id, layer: "route" })} width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={d} fill="none" stroke={t.palette.ink} strokeWidth={unit * 2.1} strokeLinecap="round" strokeLinejoin="round" opacity={dashed ? 0.18 : 1} />
      <path d={d} fill="none" stroke={c} strokeWidth={unit * 1.25} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? `${unit * 2.4} ${unit * 2.2}` : undefined} />
      <g transform={`translate(${tip.x} ${tip.y}) scale(${unit})`}>
        {head ? head(deg) : <path d="M 2.6 0 L -1.8 2.1 L -0.9 0 L -1.8 -2.1 Z" transform={`rotate(${deg})`} fill={c} stroke={t.palette.ink} strokeWidth={0.5} strokeLinejoin="round" />}
      </g>
    </svg>
  );
};

import React, { useMemo } from "react";
import { getStroke } from "perfect-freehand";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useReveal } from "@core/layout/Reveal";
import { fontsOf, rx, ry, useContainer } from "./geometry";

const outlineToPath = (pts: number[][]): string => {
  if (!pts.length) return "";
  const d = pts.reduce((acc, [x0, y0], i, arr) => {
    const [x1, y1] = arr[(i + 1) % arr.length];
    acc.push(x0.toFixed(1), y0.toFixed(1), ((x0 + x1) / 2).toFixed(1), ((y0 + y1) / 2).toFixed(1));
    return acc;
  }, ["M", ...pts[0].map((v) => v.toFixed(1)), "Q"] as string[]);
  return `${d.join(" ")} Z`;
};

/** Seeded pseudo-random (no Math.random: identical on every render thread). */
const jitter = (seed: number, i: number) => {
  const x = Math.sin(seed * 9301 + i * 49297) * 233280;
  return x - Math.floor(x);
};

/**
 * Rubber-stamp label with a hand-inked double border (perfect-freehand). Slams in at `at` (VO seconds).
 * Text comes from the caller (projects own every word).
 */
export const DistressedStamp: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly text: string;
  readonly cx: number; // 0..1 of container
  readonly cy: number;
  readonly widthRatio?: number;
  readonly rotate?: number;
  readonly color?: string;
  readonly at?: number;
  readonly seed?: number;
}> = ({ id, theme: t, text, cx, cy, widthRatio = 0.34, rotate = -8, color, at, seed = 3 }) => {
  const { w: cw, h: ch } = useContainer();
  const p = useReveal(at, "slam");
  const w = rx(widthRatio, cw);
  const h = Math.round(w * 0.36);
  const ink = color ?? t.palette.secondary;
  const ring = useMemo(() => {
    const pts: number[][] = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = i / n;
      const side = Math.floor(a * 4);
      const f = a * 4 - side;
      const m = 6;
      const [x, y] = side === 0 ? [m + f * (w - 2 * m), m] : side === 1 ? [w - m, m + f * (h - 2 * m)] : side === 2 ? [w - m - f * (w - 2 * m), h - m] : [m, h - m - f * (h - 2 * m)];
      pts.push([x + (jitter(seed, i) - 0.5) * 3, y + (jitter(seed + 1, i) - 0.5) * 3, 0.4 + jitter(seed + 2, i) * 0.6]);
    }
    return outlineToPath(getStroke(pts, { size: t.stroke.mid * 1.6, thinning: 0.55, smoothing: 0.5, streamline: 0.3, simulatePressure: false }));
  }, [w, h, seed, t.stroke.mid]);
  if (p <= 0) return null;
  const s = 1 + (1 - Math.min(1, p)) * 1.6;
  return (
    <div
      {...qaAttrs({ id, layer: "ui_pill" })}
      style={{
        position: "absolute",
        left: rx(cx, cw) - w / 2,
        top: ry(cy, ch) - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rotate}deg) scale(${s})`,
        opacity: Math.min(1, p * 3),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <path d={ring} fill={ink} opacity={0.92} />
      </svg>
      <span style={{ position: "relative", color: ink, fontFamily: fontsOf(t).display, fontWeight: 800, fontSize: Math.round(h * 0.42), letterSpacing: 2, textTransform: "uppercase" }}>
        {text}
      </span>
    </div>
  );
};

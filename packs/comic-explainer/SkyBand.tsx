import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useContainer } from "./geometry";

export type CloudSpec = { readonly id: string; readonly cx: number; readonly cy: number; readonly wRatio: number };

/**
 * Sky gradient down to a horizon line + clouds (above the horizon band) + optional horizon slot that the
 * project fills with its own skyline. Landmark ids are DATA from the project (for excluded-landmark QA).
 */
export const SkyBand: React.FC<{
  readonly theme: ThemeTokens;
  readonly horizonYRatio: number;
  readonly clouds?: readonly CloudSpec[];
  readonly landmarks?: readonly string[];
  readonly excludedLandmarks?: readonly string[];
  readonly skyTop?: string;
  readonly skyBottom?: string;
  readonly horizon?: React.ReactNode;
}> = ({ theme: t, horizonYRatio, clouds = [], landmarks = [], excludedLandmarks = [], skyTop, skyBottom, horizon }) => {
  const { w, h } = useContainer();
  const hy = Math.round(horizonYRatio * h);
  const gid = `sky-${Math.round(horizonYRatio * 1000)}`;
  return (
    <>
      <svg {...qaAttrs({ id: "sky", layer: "sky_bg" })} width={w} height={hy} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={skyTop ?? t.palette.surfaceShade} />
            <stop offset="1" stopColor={skyBottom ?? t.palette.surface} />
          </linearGradient>
        </defs>
        <rect width={w} height={hy} fill={`url(#${gid})`} />
      </svg>
      {clouds.map((c) => {
        const cw = Math.round(c.wRatio * w);
        const ch = Math.round(cw * 0.42);
        const x = Math.round(c.cx * w - cw / 2);
        const y = Math.round(c.cy * h - ch / 2);
        return (
          <svg key={c.id} {...qaAttrs({ id: c.id, layer: "cloud", extra: { x, y, w: cw, h: ch } })} width={cw} height={ch} viewBox="0 0 100 42" style={{ position: "absolute", left: x, top: y }}>
            <path d="M10 36 Q2 36 4 28 Q6 20 16 22 Q18 10 32 12 Q40 2 54 8 Q66 2 72 14 Q86 12 88 24 Q98 26 94 34 Q92 38 84 37 Z" fill={t.palette.surface} stroke={t.palette.ink} strokeWidth={t.stroke.thin} strokeLinejoin="round" />
          </svg>
        );
      })}
      <div
        {...qaAttrs({ id: "horizon", layer: "horizon", extra: { "horizon-y": hy, landmarks: landmarks.join(","), "excluded-landmarks": excludedLandmarks.join(",") } })}
        style={{ position: "absolute", left: 0, top: hy - Math.round(0.06 * h), width: w, height: Math.round(0.06 * h) }}
      >
        {horizon}
      </div>
    </>
  );
};

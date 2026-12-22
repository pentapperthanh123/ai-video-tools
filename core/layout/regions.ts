import type { PlatformProfile, RelativeRect } from "../contracts/layout";

/** Layout regions of a platform profile in pixels (all inputs are 0..1 ratios of width/height). */
export type LayoutRegions = {
  readonly W: number;
  readonly H: number;
  readonly marginX: number;
  readonly titleTop: number;
  readonly titleH: number;
  readonly gap: number;
  readonly panelTop: number;
  readonly panelW: number;
  readonly panelH: number;
};

export type LayoutRegionRatios = PlatformProfile["layoutRegions"];

export const computeRegions = (r: LayoutRegionRatios, width: number, height: number): LayoutRegions => {
  const marginX = Math.round(r.marginXRatio * width);
  const titleTop = Math.round(r.headerTopRatio * height);
  const titleH = Math.round(r.headerHeightRatio * height);
  const gap = Math.round(r.gapRatio * height);
  return {
    W: width,
    H: height,
    marginX,
    titleTop,
    titleH,
    gap,
    panelTop: titleTop + titleH + gap,
    panelW: width - marginX * 2,
    panelH: Math.round(r.stageHeightRatio * height),
  };
};

/** Relative rect (0..1 of a container) → pixel box. */
export const rectToPx = (rect: RelativeRect, containerW: number, containerH: number) => ({
  left: rect.x * containerW,
  top: rect.y * containerH,
  width: rect.w * containerW,
  height: rect.h * containerH,
});

/** Safe zone [x0,y0,x1,y1] ratios → pixel box. */
export const zoneToPx = (z: readonly [number, number, number, number], width: number, height: number) => ({
  left: z[0] * width,
  top: z[1] * height,
  width: (z[2] - z[0]) * width,
  height: (z[3] - z[1]) * height,
});

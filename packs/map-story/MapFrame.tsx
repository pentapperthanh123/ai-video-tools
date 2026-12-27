import React, { createContext, useContext, useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { usePanelSize } from "@core/layout/Reveal";
import { type LonLat, makeProjector, type MapView, type Projector, smoothLine, toPath } from "./geo";

type MapCtx = { readonly theme: ThemeTokens; readonly w: number; readonly h: number; readonly unit: number; readonly at: Projector };
const Ctx = createContext<MapCtx | null>(null);
/** Projection and theme of the enclosing <MapFrame>. */
export const useMap = (): MapCtx => {
  const c = useContext(Ctx);
  if (!c) throw new Error("map-story: this component must be placed inside <MapFrame>");
  return c;
};

/**
 * Vector map that fills its container (panel or composition): sea, land, rivers, drifting waves. The project passes the
 * geometry as [longitude, latitude]; no tiles, no network, no map service. Pass an interpolated `view` to pan and zoom.
 */
export const MapFrame: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly view: MapView;
  /** closed outlines of land, drawn as a smooth curve through the points */
  readonly land: ReadonlyArray<readonly LonLat[]>;
  readonly rivers?: ReadonlyArray<readonly LonLat[]>;
  readonly sea?: string;
  readonly ground?: string;
  readonly children?: React.ReactNode;
}> = ({ id, theme, view, land, rivers = [], sea, ground, children }) => {
  const uid = useId().replace(/:/g, "");
  const panel = usePanelSize(), { width, height, fps } = useVideoConfig(), sec = useCurrentFrame() / fps;
  const w = panel?.w ?? width, h = panel?.h ?? height, unit = Math.min(w, h) / 100;
  const at = useMemo(() => makeProjector(view, w, h), [view, w, h]);
  const p = theme.palette, water = sea ?? p.waterLight ?? p.surfaceAlt, soil = ground ?? p.surface, blue = p.water ?? p.inkMuted;
  const outlines = land.map((l) => toPath(smoothLine(l.map(at), 6), true));
  const cell = unit * 13, slide = (sec * unit * 1.6) % cell;
  return (
    <Ctx.Provider value={{ theme, w, h, unit, at }}>
      <div {...qaAttrs({ id, layer: "stage" })} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", background: water }}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <pattern id={`${uid}wave`} width={cell} height={cell * 0.62} patternUnits="userSpaceOnUse" patternTransform={`translate(${slide} 0)`}>
              <path d={`M ${cell * 0.16} ${cell * 0.3} q ${cell * 0.12} ${-cell * 0.13} ${cell * 0.24} 0 q ${cell * 0.12} ${cell * 0.13} ${cell * 0.24} 0`} fill="none" stroke={blue} strokeWidth={unit * 0.42} strokeLinecap="round" opacity={0.42} />
            </pattern>
          </defs>
          <rect width={w} height={h} fill={`url(#${uid}wave)`} />
          {outlines.map((d, i) => <path key={`shoal${i}`} d={d} fill="none" stroke={p.surface} strokeWidth={unit * 5} strokeLinejoin="round" opacity={0.5} />)}
          {outlines.map((d, i) => <path key={`land${i}`} d={d} fill={soil} stroke={p.ink} strokeWidth={unit * 0.75} strokeLinejoin="round" />)}
          {rivers.map((l, i) => <path key={`river${i}`} d={toPath(smoothLine(l.map(at)))} fill="none" stroke={blue} strokeWidth={unit * 0.8} strokeLinecap="round" strokeLinejoin="round" />)}
        </svg>
        {children}
      </div>
    </Ctx.Provider>
  );
};

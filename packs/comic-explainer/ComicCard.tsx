import React, { useMemo } from "react";
import rough from "roughjs";
import type { RelativeRect } from "@core/contracts/layout";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { rx, ry, useContainer } from "./geometry";

/**
 * Card with a theme border. With `textures.roughBorders` the outline is drawn by Rough.js using a FIXED
 * seed (deterministic across frames/threads); otherwise a plain CSS border. Placement is relative.
 */
export const ComicCard: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly rect: RelativeRect;
  readonly parentId?: string;
  readonly seed?: number;
  readonly fill?: string;
  readonly padRatio?: number;
  readonly children: React.ReactNode;
}> = ({ id, theme: t, rect, parentId, seed = 11, fill, padRatio = 0.03, children }) => {
  const { w: cw, h: ch } = useContainer();
  const w = rx(rect.w, cw);
  const h = ry(rect.h, ch);
  const paths = useMemo(() => {
    if (!t.textures.roughBorders) return [];
    const gen = rough.generator({ options: { seed } });
    const d = gen.rectangle(t.stroke.main, t.stroke.main, w - t.stroke.main * 2, h - t.stroke.main * 2, {
      roughness: 1.1,
      bowing: 0.6,
      stroke: t.palette.ink,
      strokeWidth: t.stroke.main,
      seed,
    });
    return gen.toPaths(d);
  }, [t, w, h, seed]);
  const shadow = t.shadow.mode === "none" ? undefined : `${t.shadow.offsetX}px ${t.shadow.offsetY}px ${t.shadow.blur}px ${t.shadow.color}`;
  const pad = Math.round(padRatio * Math.min(cw, ch));
  return (
    <div
      {...qaAttrs({ id, layer: "ui_card", parentId })}
      style={{
        position: "absolute",
        left: rx(rect.x, cw),
        top: ry(rect.y, ch),
        width: w,
        height: h,
        boxSizing: "border-box",
        backgroundColor: fill ?? t.palette.surface,
        border: t.textures.roughBorders ? undefined : `${t.stroke.main}px solid ${t.palette.ink}`,
        borderRadius: t.radius.card,
        boxShadow: shadow,
        padding: pad,
        overflow: "hidden",
      }}
    >
      {paths.length ? (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {paths.map((p, i) => (
            <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill="none" />
          ))}
        </svg>
      ) : null}
      <div data-card-body="true" style={{ position: "relative", width: "100%", height: "100%" }}>
        {children}
      </div>
    </div>
  );
};

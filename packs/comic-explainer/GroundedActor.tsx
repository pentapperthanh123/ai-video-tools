import React from "react";
import type { AnchorMode } from "@core/contracts/layout";
import { qaAttrs } from "@core/layout/qa";
import { useContainer } from "./geometry";

/**
 * Places any character/prop so its FEET (bottom edge) sit on a surface line — gravity by construction.
 * anchorMode: "ground" (stands on groundYRatio), "bottom_bust" (cut by the container bottom),
 * "card_peek" (peeks from behind parentId). Emits the gravity_surface attributes core/qa checks.
 */
export const GroundedActor: React.FC<{
  readonly id: string;
  readonly cx: number; // 0..1 of container width (centre)
  readonly groundYRatio: number; // surface line, 0..1 of container height
  readonly heightRatio: number; // actor height, 0..1 of container height
  readonly aspect?: number; // width / height of the artwork
  readonly anchorMode?: AnchorMode;
  readonly parentId?: string;
  readonly surface?: string;
  readonly waterYRatio?: number; // if the scene has water, its top line (actors may not stand below it)
  readonly vesselId?: string;
  readonly children: React.ReactNode;
}> = ({ id, cx, groundYRatio, heightRatio, aspect = 0.75, anchorMode = "ground", parentId, surface = "ground", waterYRatio, vesselId, children }) => {
  const { w, h } = useContainer();
  const ah = Math.round(heightRatio * h);
  const aw = Math.round(ah * aspect);
  const foot = anchorMode === "bottom_bust" ? h : Math.round(groundYRatio * h);
  return (
    <div
      {...qaAttrs({
        id,
        layer: "actor",
        parentId,
        anchorMode,
        extra: {
          surface,
          "ground-y": Math.round(groundYRatio * h),
          "foot-y": foot,
          "river-y": waterYRatio !== undefined ? Math.round(waterYRatio * h) : undefined,
          "boat-id": vesselId,
        },
      })}
      style={{ position: "absolute", left: Math.round(cx * w - aw / 2), top: foot - ah, width: aw, height: ah }}
    >
      {children}
    </div>
  );
};

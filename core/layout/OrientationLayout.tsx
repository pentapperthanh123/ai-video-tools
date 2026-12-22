import React, { createContext, useContext } from "react";
import type { CameraIntent, LayerEnvelope, Orientation, RatioRect, SceneSpec } from "../contracts/extensions";

/**
 * Reflow between 9:16, 16:9 and 1:1 from data: SceneSpec.orientationVariants overrides rect/hidden/payload per
 * layer id and the camera intent; images use AssetRef.focalPoint for their crop. Pure helpers + a context so
 * layer components can ask for the current orientation.
 */
export const orientationOf = (width: number, height: number): Orientation => {
  const r = width / height;
  if (Math.abs(r - 1) < 0.03) return "square";
  return r > 1 ? "landscape" : "portrait";
};

export type OrientedScene = { readonly layers: readonly LayerEnvelope[]; readonly cameraIntent?: CameraIntent };

export const applyOrientation = (scene: SceneSpec, orientation: Orientation): OrientedScene => {
  const variant = scene.orientationVariants?.[orientation];
  if (!variant) return { layers: scene.layers, cameraIntent: scene.cameraIntent };
  const layers = scene.layers
    .filter((l) => !variant.layers?.[l.id]?.hidden)
    .map((l) => {
      const o = variant.layers?.[l.id];
      return o ? { ...l, rect: o.rect ?? l.rect, payload: { ...l.payload, ...(o.payload ?? {}) } } : l;
    });
  return { layers, cameraIntent: variant.camera ? { ...scene.cameraIntent, ...variant.camera } : scene.cameraIntent };
};

/** Ratio rect → px box inside a container. No rect = the whole container. */
export const rectToBox = (rect: RatioRect | undefined, width: number, height: number) => {
  const r = rect ?? { x: 0, y: 0, w: 1, h: 1 };
  return { left: r.x * width, top: r.y * height, width: r.w * width, height: r.h * height };
};

const OrientationContext = createContext<Orientation>("portrait");
export const useOrientation = (): Orientation => useContext(OrientationContext);

export const OrientationLayout: React.FC<{ readonly width: number; readonly height: number; readonly children: React.ReactNode }> = ({ width, height, children }) => (
  <OrientationContext.Provider value={orientationOf(width, height)}>{children}</OrientationContext.Provider>
);

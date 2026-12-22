import React from "react";
import type { CameraIntent } from "../contracts/extensions";
import { seeded } from "../engine/random";
import { progressAt } from "../engine/time";
import { qaMarkerAttrs } from "./QaMarker";

/**
 * Two planes per scene:
 *   stage  — full frame, overflow hidden; the camera (pan/zoom/shake) moves ONLY this plane;
 *   chrome — UI inside the safe zone (titles, captions, logos); never moved by the camera, so a push-in
 *            can not crop a title.
 */
export type SafeZoneRatios = { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number };

export type CameraTransform = { readonly scale: number; readonly txPct: number; readonly tyPct: number };

const SHOT_SCALE: Record<string, number> = { "extreme-wide": 1, wide: 1, medium: 1.06, close: 1.14, "extreme-close": 1.25 };

/** CameraIntent → transform at `frame` of a scene (frame-pure; shake is seeded, decaying over the scene). */
export const cameraTransform = (intent: CameraIntent | undefined, frame: number, durFrames: number, fps: number, seed: string | number): CameraTransform => {
  const base = SHOT_SCALE[intent?.shotSize ?? "wide"] ?? 1;
  const p = progressAt(frame, 0, durFrames);
  const amt = 0.08;
  switch (intent?.move) {
    case "push-in":
      return { scale: base * (1 + amt * p), txPct: 0, tyPct: 0 };
    case "pull-out":
      return { scale: base * (1 + amt * (1 - p)), txPct: 0, tyPct: 0 };
    case "pan-left":
      return { scale: base * 1.06, txPct: 3 - 6 * p, tyPct: 0 };
    case "pan-right":
      return { scale: base * 1.06, txPct: -3 + 6 * p, tyPct: 0 };
    case "tilt-up":
      return { scale: base * 1.06, txPct: 0, tyPct: -3 + 6 * p };
    case "tilt-down":
      return { scale: base * 1.06, txPct: 0, tyPct: 3 - 6 * p };
    case "shake": {
      const step = Math.floor(frame / Math.max(1, Math.round(fps / 15)));
      const decay = 1 - Math.min(1, frame / Math.max(1, durFrames));
      return { scale: base * 1.03, txPct: (seeded(seed, "sx", step) - 0.5) * 1.6 * decay, tyPct: (seeded(seed, "sy", step) - 0.5) * 1.6 * decay };
    }
    default:
      return { scale: base, txPct: 0, tyPct: 0 };
  }
};

export type SafeZoneFrameProps = {
  readonly width: number;
  readonly height: number;
  readonly safeZone: SafeZoneRatios;
  readonly camera?: CameraTransform;
  readonly background?: string;
  readonly stage?: React.ReactNode;
  readonly chrome?: React.ReactNode;
  readonly qaId?: string;
};

export const safeBox = (safe: SafeZoneRatios, width: number, height: number) => ({
  left: safe.left * width,
  top: safe.top * height,
  width: Math.max(0, (1 - safe.left - safe.right) * width),
  height: Math.max(0, (1 - safe.top - safe.bottom) * height),
});

export const SafeZoneFrame: React.FC<SafeZoneFrameProps> = ({ width, height, safeZone, camera, background, stage, chrome, qaId = "frame" }) => {
  const box = safeBox(safeZone, width, height);
  const c = camera ?? { scale: 1, txPct: 0, tyPct: 0 };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background }}>
      <div {...qaMarkerAttrs({ id: `${qaId}-stage`, layerType: "stage" })} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${c.txPct}%, ${c.tyPct}%) scale(${c.scale})`, transformOrigin: "50% 50%" }}>{stage}</div>
      </div>
      <div {...qaMarkerAttrs({ id: `${qaId}-chrome`, layerType: "chrome" })} style={{ position: "absolute", ...box, pointerEvents: "none" }}>
        {chrome}
      </div>
    </div>
  );
};

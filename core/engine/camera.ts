import { Easing, interpolate } from "remotion";
import type { CameraKey } from "./types";

/**
 * Camera transform at absolute time t (s): ease between keys, clamped so the frame never shows
 * outside the still. Keys are in composition pixel coordinates; size comes from useVideoConfig().
 */
export const cameraAt = (keys: readonly CameraKey[], t: number, width: number, height: number, easeSec = 0.8): string => {
  let cur = { zoom: 1, cx: width / 2, cy: height / 2 };
  for (const k of keys) {
    if (t < k.at) {
      break;
    }
    const p = interpolate(t, [k.at, k.at + easeSec], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });
    cur = { zoom: cur.zoom + (k.zoom - cur.zoom) * p, cx: cur.cx + (k.cx - cur.cx) * p, cy: cur.cy + (k.cy - cur.cy) * p };
  }
  const z = cur.zoom;
  const tx = Math.min(0, Math.max(width * (1 - z), width / 2 - cur.cx * z));
  const ty = Math.min(0, Math.max(height * (1 - z), height / 2 - cur.cy * z));
  return `translate(${tx}px, ${ty}px) scale(${z})`;
};

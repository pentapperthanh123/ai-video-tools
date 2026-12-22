import { Easing, interpolate } from "remotion";

/** ms → frames (rounded to the nearest frame). Durations derived from data are in ms; Remotion counts frames. */
export const msToFrames = (ms: number, fps: number): number => Math.round((ms * fps) / 1000);

export const framesToMs = (frames: number, fps: number): number => (frames * 1000) / fps;

/** Clamped 0..1 progress of `frame` through [startFrame, startFrame + durFrames], eased (default inOut cubic). */
export const progressAt = (frame: number, startFrame: number, durFrames: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)): number =>
  durFrames <= 0 ? (frame >= startFrame ? 1 : 0) : interpolate(frame, [startFrame, startFrame + durFrames], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

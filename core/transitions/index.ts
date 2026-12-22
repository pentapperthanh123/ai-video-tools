import { Easing, interpolate, spring } from "remotion";

/**
 * Frame-driven transition helpers (no CSS transitions — every value is a pure function of the frame).
 * Use inside components that read useCurrentFrame()/useVideoConfig().
 */
export const fadeIn = (frame: number, startFrame: number, durFrames: number): number =>
  interpolate(frame, [startFrame, startFrame + durFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const fadeOut = (frame: number, endFrame: number, durFrames: number): number =>
  interpolate(frame, [endFrame - durFrames, endFrame], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Slide offset as a ratio of the container (multiply by width/height yourself). */
export const slideRatio = (frame: number, startFrame: number, durFrames: number, fromRatio = 0.08): number =>
  interpolate(frame, [startFrame, startFrame + durFrames], [fromRatio, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const popScale = (frame: number, fps: number, startFrame: number, damping = 13, stiffness = 170): number =>
  frame < startFrame ? 0 : spring({ frame: frame - startFrame, fps, config: { damping, stiffness } });

/** Scene entry used by StudioComposition: slight zoom settle + very slow push-in. */
export const sceneEnterScale = (frame: number, fps: number, durFrames: number): number => {
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const push = interpolate(frame, [0, durFrames], [1, 1.02], { easing: Easing.inOut(Easing.quad), extrapolateRight: "clamp" });
  return interpolate(enter, [0, 1], [1.025, 1]) * push;
};

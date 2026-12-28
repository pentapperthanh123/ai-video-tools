import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export interface SlideCutProps {
  from: React.ReactNode;
  to: React.ReactNode;
  axis?: "x" | "y";
  startFrame?: number;
  durationFrames?: number;
}

/**
 * SlideCut: Chuyển cảnh đẩy trượt nhanh giữa Scene A và Scene B theo `useCurrentFrame()`.
 */
export const SlideCut: React.FC<SlideCutProps> = ({
  from,
  to,
  axis = "x",
  startFrame = 0,
  durationFrames = 22,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const outTransform = axis === "x" ? `translateX(${-p * 100}%)` : `translateY(${-p * 100}%)`;
  const inTransform = axis === "x" ? `translateX(${(1 - p) * 100}%)` : `translateY(${(1 - p) * 100}%)`;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: outTransform }}>{from}</AbsoluteFill>
      <AbsoluteFill style={{ transform: inTransform }}>{to}</AbsoluteFill>
    </AbsoluteFill>
  );
};

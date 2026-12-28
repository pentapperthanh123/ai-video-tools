import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export interface IrisRevealProps {
  from: React.ReactNode;
  to: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
  centerX?: string;
  centerY?: string;
}

/**
 * IrisReveal: Chuyển cảnh mở vòng tròn (iris) từ tâm tuỳ chọn theo `useCurrentFrame()`.
 */
export const IrisReveal: React.FC<IrisRevealProps> = ({
  from,
  to,
  startFrame = 0,
  durationFrames = 26,
  centerX = "50%",
  centerY = "50%",
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const radius = p * 125;

  return (
    <AbsoluteFill>
      <AbsoluteFill>{from}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${radius}% at ${centerX} ${centerY})` }}>
        {to}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

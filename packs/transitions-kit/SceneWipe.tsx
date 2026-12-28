import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export interface SceneWipeProps {
  from: React.ReactNode;
  to: React.ReactNode;
  direction?: "left" | "right" | "up" | "down";
  startFrame?: number;
  durationFrames?: number;
  accentColor?: string;
}

/**
 * SceneWipe: Chuyển cảnh quét có thanh nhấn ở đường cắt, chạy hoàn toàn theo `useCurrentFrame()`.
 */
export const SceneWipe: React.FC<SceneWipeProps> = ({
  from,
  to,
  direction = "left",
  startFrame = 0,
  durationFrames = 24,
  accentColor = "#C89B3C",
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const clipPath =
    direction === "left"
      ? `inset(0 ${(1 - p) * 100}% 0 0)`
      : direction === "right"
        ? `inset(0 0 0 ${(1 - p) * 100}%)`
        : direction === "up"
          ? `inset(${(1 - p) * 100}% 0 0 0)`
          : `inset(0 0 ${(1 - p) * 100}% 0)`;

  const showEdge = p > 0.01 && p < 0.99;
  const edgeStyle: React.CSSProperties =
    direction === "left" || direction === "right"
      ? {
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 14,
          left: direction === "left" ? `${p * 100}%` : `${(1 - p) * 100}%`,
          transform: "translateX(-50%)",
          backgroundColor: accentColor,
        }
      : {
          position: "absolute",
          left: 0,
          right: 0,
          height: 14,
          top: direction === "up" ? `${(1 - p) * 100}%` : `${p * 100}%`,
          transform: "translateY(-50%)",
          backgroundColor: accentColor,
        };

  return (
    <AbsoluteFill>
      <AbsoluteFill>{from}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath }}>{to}</AbsoluteFill>
      {showEdge ? <div style={edgeStyle} /> : null}
    </AbsoluteFill>
  );
};

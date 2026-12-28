import React, { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface StoryCameraRigProps {
  fromPosition: [number, number, number];
  toPosition: [number, number, number];
  fromTarget?: [number, number, number];
  toTarget?: [number, number, number];
  startFrame?: number;
  durationFrames?: number;
}

/**
 * StoryCameraRig: Camera lướt mượt từ góc A sang góc B theo `useCurrentFrame()` (cấm `useFrame()`).
 */
export const StoryCameraRig: React.FC<StoryCameraRigProps> = ({
  fromPosition,
  toPosition,
  fromTarget = [0, 1.3, 0],
  toTarget = [0, 1.3, 0],
  startFrame = 0,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  const end = startFrame + (durationFrames ?? durationInFrames);
  const k = interpolate(frame, [startFrame, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  useEffect(() => {
    camera.position.set(
      fromPosition[0] + (toPosition[0] - fromPosition[0]) * k,
      fromPosition[1] + (toPosition[1] - fromPosition[1]) * k,
      fromPosition[2] + (toPosition[2] - fromPosition[2]) * k,
    );
    camera.lookAt(
      fromTarget[0] + (toTarget[0] - fromTarget[0]) * k,
      fromTarget[1] + (toTarget[1] - fromTarget[1]) * k,
      fromTarget[2] + (toTarget[2] - fromTarget[2]) * k,
    );
    camera.updateProjectionMatrix();
  }, [camera, fromPosition, toPosition, fromTarget, toTarget, k]);

  return null;
};

import React, { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface OrbitCameraProps {
  /** Điểm camera luôn nhìn vào [x, y, z]. */
  target?: [number, number, number];
  /** Bán kính quỹ đạo quay. */
  radius?: number;
  /** Độ cao camera (trục Y). */
  height?: number;
  /** Góc bắt đầu (độ). */
  startAngleDeg?: number;
  /** Góc kết thúc (độ). */
  endAngleDeg?: number;
  /** Thời lượng chuyển động (frame). Mặc định theo durationInFrames của composition. */
  durationFrames?: number;
  /** Frame bắt đầu (mặc định 0). */
  startFrame?: number;
}

/**
 * OrbitCamera: Điều khiển camera quay quanh `target` theo `useCurrentFrame()`.
 * Không dùng `useFrame()` của R3F để đảm bảo render đa luồng ổn định.
 */
export const OrbitCamera: React.FC<OrbitCameraProps> = ({
  target = [0, 0.6, 0],
  radius = 6,
  height = 2.4,
  startAngleDeg = -35,
  endAngleDeg = 35,
  durationFrames,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  const end = startFrame + (durationFrames ?? durationInFrames);
  const angleDeg = interpolate(frame, [startFrame, end], [startAngleDeg, endAngleDeg], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rad = (angleDeg * Math.PI) / 180;

  useEffect(() => {
    camera.position.set(
      target[0] + Math.sin(rad) * radius,
      height,
      target[2] + Math.cos(rad) * radius,
    );
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateProjectionMatrix();
  }, [camera, height, rad, radius, target]);

  return null;
};

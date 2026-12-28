import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";

export interface TurntableStageProps {
  /** Nội dung 3D đặt trên bàn xoay. */
  children?: React.ReactNode;
  /** Chiều rộng canvas (mặc định theo composition). */
  width?: number;
  /** Chiều cao canvas (mặc định theo composition). */
  height?: number;
  /** Số vòng quay mỗi giây (mặc định 0.15 vòng/giây). */
  turnsPerSecond?: number;
  /** Màu nền sân khấu. */
  backgroundColor?: string;
  /** Màu mặt bàn xoay. */
  pedestalColor?: string;
  /** Bán kính mặt bàn xoay. */
  pedestalRadius?: number;
  /** Chiều cao bàn xoay. */
  pedestalHeight?: number;
  /** Hiện bàn xoay dưới vật thể. */
  showPedestal?: boolean;
  /** Vị trí camera mặc định. */
  cameraPosition?: [number, number, number];
  /** Góc nhìn camera (FOV). */
  fov?: number;
  /** Góc xoay ban đầu (radian). */
  initialAngle?: number;
  style?: React.CSSProperties;
}

/**
 * TurntableStage: Bàn xoay 3D dùng `<ThreeCanvas>` của `@remotion/three`.
 * Mọi chuyển động điều khiển hoàn toàn bằng `useCurrentFrame()`.
 */
export const TurntableStage: React.FC<TurntableStageProps> = ({
  children,
  width,
  height,
  turnsPerSecond = 0.15,
  backgroundColor,
  pedestalColor = "#E6E1D6",
  pedestalRadius = 2.2,
  pedestalHeight = 0.28,
  showPedestal = true,
  cameraPosition = [0, 2.4, 6.2],
  fov = 38,
  initialAngle = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const video = useVideoConfig();
  const w = width ?? video.width;
  const h = height ?? video.height;
  const angle = initialAngle + (frame / video.fps) * turnsPerSecond * Math.PI * 2;

  return (
    <div style={{ width: w, height: h, position: "relative", ...style }}>
      <ThreeCanvas
        width={w}
        height={h}
        camera={{ position: cameraPosition, fov, near: 0.1, far: 100 }}
        shadows="percentage"
      >
        {backgroundColor && <color attach="background" args={[backgroundColor]} />}
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[5, 8, 6]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-4, 3, -5]} intensity={0.5} />

        <group rotation={[0, angle, 0]}>
          {showPedestal && (
            <mesh position={[0, -pedestalHeight / 2, 0]} receiveShadow>
              <cylinderGeometry args={[pedestalRadius, pedestalRadius * 1.06, pedestalHeight, 48]} />
              <meshStandardMaterial color={pedestalColor} roughness={0.6} metalness={0.05} />
            </mesh>
          )}
          {children}
        </group>
      </ThreeCanvas>
    </div>
  );
};

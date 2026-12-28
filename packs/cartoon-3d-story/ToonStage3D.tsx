import React from "react";
import { useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";

export interface ToonStage3DProps {
  children?: React.ReactNode;
  width?: number;
  height?: number;
  /** Màu nền trời (mặc định xanh pastel tươi). */
  skyColor?: string;
  /** Màu mặt đất. */
  groundColor?: string;
  /** Màu dải nước/sông tuỳ chọn. */
  waterColor?: string;
  /** Hiện dải sông ngang phía trước. */
  showWater?: boolean;
  /** Vị trí camera mặc định. */
  cameraPosition?: [number, number, number];
  /** Góc nhìn camera. */
  fov?: number;
  style?: React.CSSProperties;
}

/**
 * ToonStage3D: Sân khấu thế giới 3D toon (trời sáng, đất, sông tuỳ chọn, ánh sáng 3 điểm)
 * bọc trong `<ThreeCanvas>`. Mọi chuyển động bên trong phải dùng `useCurrentFrame()`.
 */
export const ToonStage3D: React.FC<ToonStage3DProps> = ({
  children,
  width,
  height,
  skyColor = "#7EC8E3",
  groundColor = "#97B86A",
  waterColor = "#4D94B8",
  showWater = true,
  cameraPosition = [0, 3.2, 10.5],
  fov = 40,
  style,
}) => {
  const video = useVideoConfig();
  const w = width ?? video.width;
  const h = height ?? video.height;

  return (
    <div style={{ width: w, height: h, position: "relative", ...style }}>
      <ThreeCanvas
        width={w}
        height={h}
        camera={{ position: cameraPosition, fov, near: 0.1, far: 160 }}
        shadows="percentage"
      >
        <color attach="background" args={[skyColor]} />
        <fog attach="fog" args={[skyColor, 26, 68]} />

        <ambientLight intensity={0.72} />
        <hemisphereLight args={[skyColor, groundColor, 0.55]} />
        <directionalLight
          position={[8, 12, 9]}
          intensity={1.45}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-7, 5, -6]} intensity={0.45} color="#FFE9B5" />

        {/* Ground plane */}
        <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[80, 40]} />
          <meshToonMaterial color={groundColor} />
        </mesh>

        {/* Optional river band */}
        {showWater && (
          <mesh position={[0, 0.02, 5.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[80, 5.8]} />
            <meshToonMaterial color={waterColor} />
          </mesh>
        )}

        {/* Distant rolling hills for depth */}
        <mesh position={[-6.5, 1.3, -11]}>
          <sphereGeometry args={[4.2, 20, 16]} />
          <meshToonMaterial color="#7FA056" />
        </mesh>
        <mesh position={[6.8, 1.8, -13]}>
          <sphereGeometry args={[5.1, 20, 16]} />
          <meshToonMaterial color="#6F904A" />
        </mesh>

        {children}
      </ThreeCanvas>
    </div>
  );
};

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

export interface CartoonActorCardProps {
  /** Vị trí nhân vật trên sân khấu [x, y, z]. */
  position?: [number, number, number];
  /** Màu áo chính. */
  coatColor?: string;
  /** Màu nhấn (khăn/mũ/cà vạt). */
  accentColor?: string;
  /** Màu da mặt. */
  skinColor?: string;
  /** Màu viền mực. */
  inkColor?: string;
  /** Tỉ lệ phóng to nhân vật. */
  scale?: number;
  /** Biên độ nhún thở/bước đi theo frame. */
  bobAmplitude?: number;
  /** Độ lệch pha (giúp nhiều nhân vật không nhún đồng bộ cứng). */
  phaseOffset?: number;
}

function drawActorCanvas(
  coatColor: string,
  accentColor: string,
  skinColor: string,
  inkColor: string,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, 256, 384);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Legs
  ctx.fillStyle = "#2E3440";
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 10;
  ctx.fillRect(92, 275, 28, 86);
  ctx.strokeRect(92, 275, 28, 86);
  ctx.fillRect(136, 275, 28, 86);
  ctx.strokeRect(136, 275, 28, 86);

  // Body (rounded coat)
  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.roundRect(74, 152, 108, 134, 34);
  ctx.fill();
  ctx.stroke();

  // Accent scarf / badge
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(86, 156, 84, 28, 12);
  ctx.fill();
  ctx.stroke();

  // Bean head
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.ellipse(128, 98, 66, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair / hat cap
  ctx.fillStyle = inkColor;
  ctx.beginPath();
  ctx.arc(128, 86, 66, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = inkColor;
  ctx.beginPath();
  ctx.arc(106, 106, 8, 0, Math.PI * 2);
  ctx.arc(150, 106, 8, 0, Math.PI * 2);
  ctx.fill();

  // Cheek blush
  ctx.fillStyle = "rgba(229, 115, 115, 0.45)";
  ctx.beginPath();
  ctx.ellipse(88, 120, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(168, 120, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Friendly smile
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(128, 116, 18, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  return canvas;
}

/**
 * CartoonActorCard: Nhân vật 2D bean-head vẽ CanvasTexture có viền mực đặt trong thế giới 3D.
 * Chuyển động nhún nhẹ điều khiển hoàn toàn bằng `useCurrentFrame()`.
 */
export const CartoonActorCard: React.FC<CartoonActorCardProps> = ({
  position = [0, 0, 0],
  coatColor = "#9E3323",
  accentColor = "#E6C57A",
  skinColor = "#FFF1DC",
  inkColor = "#1E1E1E",
  scale = 1,
  bobAmplitude = 0.08,
  phaseOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const texture = useMemo(() => {
    const canvas = drawActorCanvas(coatColor, accentColor, skinColor, inkColor);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [coatColor, accentColor, skinColor, inkColor]);

  const t = frame / fps + phaseOffset;
  const bob = Math.abs(Math.sin(t * 3.2)) * bobAmplitude;
  const sway = Math.sin(t * 1.6) * 0.035;

  const h = 2.6 * scale;
  const w = h * (256 / 384);

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Contact shadow ellipse on the ground */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.58 * scale, 24]} />
        <meshBasicMaterial color={inkColor} transparent opacity={0.28} />
      </mesh>

      {/* Character card */}
      <mesh position={[0, h / 2 + bob, 0]} rotation={[0, 0, sway]} castShadow>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.05} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

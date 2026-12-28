import React from "react";
import { OrbitCamera, TurntableStage } from "@packs/three-showcase";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

/**
 * Procedural 3D monument sculpture so the demo renders reliably offline without external .glb files.
 * Demonstrates TurntableStage + OrbitCamera driven 100% by useCurrentFrame().
 */
const ShowcaseSculpture: React.FC = () => (
  <group position={[0, 0, 0]}>
    {/* Base plinth — lightened so edges separate cleanly from dark navy backdrop */}
    <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.1, 0.5, 2.1]} />
      <meshStandardMaterial color="#454B6E" roughness={0.45} metalness={0.2} />
    </mesh>

    {/* Mid column */}
    <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.72, 0.92, 1.3, 8]} />
      <meshStandardMaterial color="#B53C2A" roughness={0.35} metalness={0.15} />
    </mesh>

    {/* Floating golden torus ring — raised well above corner cubes so zero mesh clipping */}
    <mesh position={[0, 2.05, 0]} rotation={[Math.PI / 2.6, 0.35, 0]} castShadow>
      <torusGeometry args={[1.18, 0.12, 18, 48]} />
      <meshStandardMaterial color="#D9AD46" roughness={0.25} metalness={0.72} />
    </mesh>

    {/* Top crystal */}
    <mesh position={[0, 2.45, 0]} rotation={[0.3, Math.PI / 4, 0]} castShadow>
      <octahedronGeometry args={[0.58, 0]} />
      <meshStandardMaterial color="#6FC2D0" roughness={0.18} metalness={0.35} emissive="#1E4D57" emissiveIntensity={0.45} />
    </mesh>

    {/* Corner accent cubes */}
    {[
      [-0.85, 0.68, -0.85],
      [0.85, 0.68, -0.85],
      [-0.85, 0.68, 0.85],
      [0.85, 0.68, 0.85],
    ].map(([x, y, z], i) => (
      <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.36, 0.32]} />
        <meshStandardMaterial color="#E6C57A" roughness={0.35} metalness={0.4} />
      </mesh>
    ))}
  </group>
);

export const PackDemoThreeShowcase: React.FC = () => {
  return (
    <DemoCanvas background="#101827">
      <TurntableStage
        turnsPerSecond={0.22}
        backgroundColor="#101827"
        pedestalColor="#EAE3D2"
        pedestalRadius={2.3}
        pedestalHeight={0.3}
        fov={40}
      >
        <ambientLight intensity={0.45} />
        <OrbitCamera target={[0, 1.15, 0]} radius={10.8} height={4.4} startAngleDeg={-45} endAngleDeg={45} />
        <ShowcaseSculpture />
      </TurntableStage>

      <DemoHeader
        packId="three-showcase"
        subtitle="Bàn xoay 3D · OrbitCamera theo frame · hỗ trợ glTF/GLB"
        accent={NEO_BRUTALIST_PAPER.palette.accent}
        dark
      />
      <DemoFooter components={["TurntableStage", "OrbitCamera", "ModelLoader"]} dark />
    </DemoCanvas>
  );
};

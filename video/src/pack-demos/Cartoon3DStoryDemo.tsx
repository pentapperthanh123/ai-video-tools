import React from "react";
import { CartoonActorCard, StoryCameraRig, ToonStage3D } from "@packs/cartoon-3d-story";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

export const PackDemoCartoon3DStory: React.FC = () => {
  return (
    <DemoCanvas background="#7EC8E3">
      <ToonStage3D skyColor="#7EC8E3" groundColor="#95B869" waterColor="#4A95B8" showWater fov={42}>
        <StoryCameraRig
          fromPosition={[-3.4, 3.0, 10.6]}
          toPosition={[3.2, 2.7, 9.2]}
          fromTarget={[0, 1.35, 0]}
          toTarget={[0, 1.35, 0]}
        />

        {/* Stylized houses / props behind actors */}
        <mesh position={[-3.2, 1.25, -4.2]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 2.5, 2.0]} />
          <meshToonMaterial color="#F2DFC4" />
        </mesh>
        <mesh position={[-3.2, 2.95, -4.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.95, 1.25, 4]} />
          <meshToonMaterial color="#B54534" />
        </mesh>

        <mesh position={[3.3, 1.0, -4.8]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 2.0, 2.0]} />
          <meshToonMaterial color="#E6C57A" />
        </mesh>
        <mesh position={[3.3, 2.45, -4.8]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.1, 1.1, 4]} />
          <meshToonMaterial color="#3A5B6B" />
        </mesh>

        {/* Two 2D bean-head actors in the 3D world */}
        <CartoonActorCard
          position={[-1.1, 0, 0.2]}
          coatColor="#9E3323"
          accentColor="#E6C57A"
          scale={1.05}
          bobAmplitude={0.09}
          phaseOffset={0}
        />
        <CartoonActorCard
          position={[1.15, 0, 0.5]}
          coatColor="#2B2D42"
          accentColor="#C89B3C"
          scale={1.0}
          bobAmplitude={0.09}
          phaseOffset={1.2}
        />
      </ToonStage3D>

      <DemoHeader
        packId="cartoon-3d-story"
        subtitle="Nhân vật 2D viền mực trong thế giới 3D toon"
        accent={NEO_BRUTALIST_PAPER.palette.accent}
      />
      <DemoFooter components={["ToonStage3D", "CartoonActorCard", "StoryCameraRig"]} />
    </DemoCanvas>
  );
};

import type { PackManifest } from "@core/engine/PackRegistry";

/** cartoon-3d-story: 2D bean-head cartoon cards inside a colorful toon 3D world. Depends on core only. */
export const CARTOON_3D_STORY: PackManifest = {
  id: "cartoon-3d-story",
  version: "1.0.0",
  status: "active",
  description: "Kể chuyện hoạt hình: nhân vật 2D viền mực trong thế giới 3D toon + camera lướt mượt.",
  components: [
    { name: "ToonStage3D", layer: "stage", description: "Sân khấu 3D toon (trời, đất, sông, đồi)" },
    { name: "CartoonActorCard", layer: "actor", description: "Nhân vật 2D bean-head viền mực trong không gian 3D" },
    { name: "StoryCameraRig", layer: "camera", description: "Camera lướt mượt A→B theo frame" },
  ],
};

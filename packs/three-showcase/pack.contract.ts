import type { PackManifest } from "@core/engine/PackRegistry";

/**
 * STUB pack: contract only (no runtime components, no heavy dependencies installed).
 * Implement components in packs/three-showcase/ when a project needs them, then flip status to "active"
 * and pin any new dependency EXACTLY in video/package.json.
 */
export const THREE_SHOWCASE: PackManifest = {
  id: "three-showcase",
  version: "0.0.0",
  status: "stub",
  description: "Trình diễn 3D bằng @remotion/three + React Three Fiber (ThreeCanvas, useCurrentFrame).",
  components: [
    { name: "TurntableStage", layer: "stage", description: "Bàn xoay sản phẩm/mô hình" },
    { name: "OrbitCamera", layer: "camera", description: "Camera quay theo frame" },
    { name: "ModelLoader", layer: "asset", description: "Nạp glTF/GLB tĩnh" },
  ],
};

import type { PackManifest } from "@core/engine/PackRegistry";

/** three-showcase: 3D turntable stage, frame-driven orbit camera, and static glTF/GLB loader. Depends on core only. */
export const THREE_SHOWCASE: PackManifest = {
  id: "three-showcase",
  version: "1.0.0",
  status: "active",
  description: "Trình diễn 3D bằng @remotion/three + React Three Fiber (ThreeCanvas, useCurrentFrame).",
  components: [
    { name: "TurntableStage", layer: "stage", description: "Bàn xoay sản phẩm/mô hình" },
    { name: "OrbitCamera", layer: "camera", description: "Camera quay theo frame" },
    { name: "ModelLoader", layer: "asset", description: "Nạp glTF/GLB tĩnh" },
  ],
};

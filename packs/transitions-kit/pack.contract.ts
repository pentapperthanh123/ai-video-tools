import type { PackManifest } from "@core/engine/PackRegistry";

/** transitions-kit: deterministic wipe, iris, and whip-slide transitions driven by useCurrentFrame(). Depends on core only. */
export const TRANSITIONS_KIT: PackManifest = {
  id: "transitions-kit",
  version: "1.0.0",
  status: "active",
  description: "Bộ chuyển cảnh: wipe có thanh nhấn, iris mở vòng tròn, đẩy trượt nhanh theo frame.",
  components: [
    { name: "SceneWipe", layer: "stage", description: "Quét ngang/dọc có thanh nhấn tại mép cắt" },
    { name: "IrisReveal", layer: "stage", description: "Mở vòng tròn iris từ tâm tuỳ chọn" },
    { name: "SlideCut", layer: "stage", description: "Trượt đẩy nhanh giữa 2 cảnh" },
  ],
};

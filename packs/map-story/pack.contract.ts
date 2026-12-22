import type { PackManifest } from "@core/engine/PackRegistry";

/**
 * STUB pack: contract only (no runtime components, no heavy dependencies installed).
 * Implement components in packs/map-story/ when a project needs them, then flip status to "active"
 * and pin any new dependency EXACTLY in video/package.json.
 */
export const MAP_STORY: PackManifest = {
  id: "map-story",
  version: "0.0.0",
  status: "stub",
  description: "Bản đồ kể chuyện: đường đi, ghim địa điểm, zoom theo VO.",
  components: [
    { name: "RouteLine", layer: "route", description: "Đường đi vẽ dần theo frame" },
    { name: "PinMarker", layer: "ui_pill", description: "Ghim địa điểm + nhãn" },
    { name: "MapFrame", layer: "stage", description: "Khung bản đồ tile tĩnh/vector" },
  ],
};

import type { PackManifest } from "@core/engine/PackRegistry";

/** map-story: vector maps that follow the voice. Depends on core only; no tiles, no map service. */
export const MAP_STORY: PackManifest = {
  id: "map-story",
  version: "1.0.0",
  status: "active",
  description: "Bản đồ kể chuyện: đường đi, ghim địa điểm, zoom theo VO.",
  components: [
    { name: "MapFrame", layer: "stage", description: "Khung bản đồ vector: biển, đất liền, sông; tọa độ do project truyền vào" },
    { name: "RouteLine", layer: "route", description: "Đường đi vẽ dần theo frame, có vật đi ở đầu đường" },
    { name: "PinMarker", layer: "ui_pill", description: "Ghim địa điểm + nhãn" },
  ],
};

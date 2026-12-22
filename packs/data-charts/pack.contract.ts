import type { PackManifest } from "@core/engine/PackRegistry";

/**
 * STUB pack: contract only (no runtime components, no heavy dependencies installed).
 * Implement components in packs/data-charts/ when a project needs them, then flip status to "active"
 * and pin any new dependency EXACTLY in video/package.json.
 */
export const DATA_CHARTS: PackManifest = {
  id: "data-charts",
  version: "0.0.0",
  status: "stub",
  description: "Biểu đồ dữ liệu: cột, đường, số đếm, chạy theo VO.",
  components: [
    { name: "BarRace", layer: "chart", description: "Cột tăng dần" },
    { name: "LineReveal", layer: "chart", description: "Đường vẽ dần" },
    { name: "CounterStat", layer: "ui_pill", description: "Số đếm" },
  ],
};

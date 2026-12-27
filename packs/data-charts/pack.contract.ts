import type { PackManifest } from "@core/engine/PackRegistry";

/** data-charts: bars, lines, time lines and counters that follow the voice. Depends on core only. */
export const DATA_CHARTS: PackManifest = {
  id: "data-charts",
  version: "1.0.0",
  status: "active",
  description: "Biểu đồ dữ liệu: cột, đường, số đếm, chạy theo VO.",
  components: [
    { name: "BarRace", layer: "chart", description: "Thanh ngang cùng một tỉ lệ, dài dần theo tiếng đọc" },
    { name: "LineReveal", layer: "chart", description: "Đường hoặc trục thời gian vẽ dần, mốc hiện theo tiếng đọc" },
    { name: "CounterStat", layer: "ui_pill", description: "Số đếm chạy tới đúng tiếng đọc" },
  ],
};

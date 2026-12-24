// Tự sinh từ episodes/ep08/vo.json bằng episodes/ep08/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep08/beats.map.json). */
export const BEATS = {
  c1_long: 11.445, // Cầu Nguyễn Hoàng lọng vàng
  c1_bien: 13.585, // Cắt sang Thuận An
  c2_2025: 19.59, // Thông xe 26/3/2025
  c2_6lan: 23.52, // Sáng 6 làn · rộng 43 m
  c3_hac: 28.45, // Nhãn Hạc chầu Thiên Mụ
  c3_64: 31.035, // Sáng dọc 64 lọng vàng
  c4_236: 39.955, // Nhãn ≈ 2,36 km · 4 làn
  c4_2026: 46.344, // Thông xe kỹ thuật 30/4/2026
  c5_chot: 52.745, // Góc nhìn 2 cây cầu 2025–2026
} as const;

export const CHAPTERS = [
  { id: "c1", title: "2 cầu mới 2025–2026", start: 0.0, end: 15.175 },
  { id: "c2", title: "Cầu Nguyễn Hoàng", start: 15.175, end: 24.515 },
  { id: "c3", title: "64 cây lọng vàng", start: 24.515, end: 32.65 },
  { id: "c4", title: "Cửa biển Thuận An", start: 32.65, end: 47.13 },
  { id: "c5", title: "Huế hôm nay", start: 47.13, end: 54.555 },
] as const;

// Tự sinh từ episodes/ep07/vo.json bằng episodes/ep07/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep07/beats.map.json). */
export const BEATS = {
  c1_hai: 2.705, // Cầu Thảo Long góc chéo
  c1_cua: 12.515, // Hạ thấp soi dãy 15 cửa cống
  c2_571: 15.206, // Nhãn dài 571 m
  c2_15: 16.506, // Đếm 15 khoang · 31,5 m/cửa
  c2_315: 19.2, // Thước đo 31,5 m mỗi khoang
  c3_man: 24.815, // Sóng mặn tràn từ cửa biển (+z)
  c3_dong: 32.164, // 15 cửa van hạ xuống chắn sóng
  c4_349: 42.215, // Thẻ ≈ 349 tỷ đồng
  c4_6: 47.023, // Sáng 6 cửa thay mới (vàng)
  c4_9: 48.795, // Sáng 9 cửa đại tu (xanh)
  c5_2027: 58.125, // Mốc hoàn thành 31/12/2027
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Cầu kiêm hai nghề", start: 0.0, end: 14.105 },
  { id: "c2", title: "571 m & 15 khoang", start: 14.105, end: 22.84 },
  { id: "c3", title: "Ngăn mặn giữ ngọt", start: 22.84, end: 36.71 },
  { id: "c4", title: "Đại tu 349 tỷ đồng", start: 36.71, end: 52.85 },
  { id: "c5", title: "Mốc dự kiến 2027", start: 52.85, end: 59.735 },
] as const;

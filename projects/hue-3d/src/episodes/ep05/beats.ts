// Tự sinh từ episodes/ep05/vo.json bằng episodes/ep05/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep05/beats.map.json). */
export const BEATS = {
  c1_moi: 1.065, // Sticker vàng MỚI
  c1_phuxuan: 5.53, // Chỉ thẳng vào cầu Phú Xuân 3D
  c1_1970: 8.94, // Thẻ 1970 · hơn 50 tuổi
  c2_dai: 15.895, // Thước đo dài 374,65 m
  c2_rong: 18.375, // Số đo rộng 17 m
  c2_sosanh: 24.91, // Bảng so sánh 17 m vs 5,6 m Trường Tiền
  c3_phao: 35.23, // Cầu phao tạm 1968 nổi trên sông
  c3_no: 40.74, // Cầu bê tông thay thế cầu phao
  c4_so: 45.77, // So sánh cầu phao tạm vs Phú Xuân
  c4_tt: 48.97, // Nhắc anh cả Trường Tiền
  c5_chua: 51.905, // Chưa rõ ai đặt tên đầu tiên
  c5_quen: 55.83, // Gọi mãi thành quen
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Cầu hơn 50 tuổi", start: 0.0, end: 13.38 },
  { id: "c2", title: "Số đo hồ sơ", start: 13.38, end: 27.655 },
  { id: "c3", title: "Cầu phao 1968", start: 27.655, end: 43.655 },
  { id: "c4", title: "Mới so với ai?", start: 43.655, end: 50.05 },
  { id: "c5", title: "Gọi mãi thành quen", start: 50.05, end: 57.87 },
] as const;

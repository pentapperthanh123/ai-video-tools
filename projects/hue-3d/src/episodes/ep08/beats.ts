// Tự sinh từ episodes/ep08/vo.json bằng episodes/ep08/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep08/beats.map.json). */
export const BEATS = {
  c1_hai: 1.385, // HAI CÂY CẦU
  c1_long: 4.143, // Cầu lọng vàng
  c1_bien: 5.785, // Cầu qua cửa biển
  c2_nh: 7.469, // Tên CẦU NGUYỄN HOÀNG
  c2_ngay: 8.577, // Thông xe 26/3/2025
  c2_dai: 11.538, // Dài 380 m
  c2_rong: 12.972, // Rộng 43 m
  c2_lan: 14.525, // 6 làn ô tô
  c2_hac: 16.259, // Ý tưởng HẠC CHẦU THIÊN MỤ
  c2_canh: 17.302, // Đàn hạc bay
  c3_long: 21.557, // Cây đèn hình lọng
  c3_thap: 22.944, // Cây thấp 4,6 m
  c3_cao: 24.193, // Cây cao hơn 14 m
  c3_cung: 25.943, // Nối thành vòng cung
  c3_dem: 26.623, // Chuyển sang đêm
  c3_den: 28.094, // Cả hàng lọng sáng
  c4_ct: 29.805, // Vượt cửa biển Thuận An
  c4_ngay: 31.636, // Thông xe kỹ thuật 30/4/2026
  c4_dai: 34.383, // Dài 2,36 km
  c4_do: 36.096, // Trụ tháp chữ A sơn đỏ
  c4_tau: 36.968, // Tàu 5.000 tấn đi lọt
  c4_binhchon: 39.483, // Người dân bình chọn
  c4_564: 41.858, // 56,4%
  c4_cuathuan: 43.108, // CỬA THUẬN
  c4_chinhthuc: 46.696, // Tên chính thức
  c5_do: 49.985, // Con đò qua cửa biển
  c5_tram: 51.604, // HƠN 100 NĂM
  c5_phut: 53.482, // VÀI PHÚT CHẠY XE
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Hai cầu mới", start: 0.0, end: 6.42 },
  { id: "c2", title: "Cầu Nguyễn Hoàng", start: 6.42, end: 19.345 },
  { id: "c3", title: "Lọng vàng", start: 19.345, end: 28.78 },
  { id: "c4", title: "Cầu Cửa Thuận", start: 28.78, end: 47.555 },
  { id: "c5", title: "Trăm năm đi đò", start: 47.555, end: 55.09 },
] as const;

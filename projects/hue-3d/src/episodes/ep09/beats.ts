// Tự sinh từ episodes/ep09/vo.json bằng episodes/ep09/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep09/beats.map.json). */
export const BEATS = {
  c1_bay: 0.264, // Bảy năm
  c1_ten: 0.851, // Tên THIÊN MỤ
  c1_khong: 1.398, // Gạch tên
  c1_vua: 3.139, // Ông vua
  c1_con: 3.68, // Mong có con
  c2_1862: 5.586, // Mốc 1862
  c2_vua: 6.273, // Vua Tự Đức
  c2_tuoi: 6.929, // Ngoài ba mươi
  c2_con: 8.171, // Chưa có con nối dõi
  c2_thien: 9.025, // Chữ THIÊN
  c2_so: 9.869, // Sợ phạm tới Trời
  c2_doi: 11.464, // Đổi chữ
  c2_linhmu: 12.096, // LINH MỤ
  c2_linhthieng: 12.778, // = bà mụ linh thiêng
  c2_1869: 13.843, // Bảy năm trôi qua
  c2_moc69: 14.824, // Mốc 1869
  c2_lai: 16.131, // Tên cũ dùng lại
  c2_hoi: 17.824, // Còn chuyện con cái
  c2_khong: 19.101, // Không có con ruột
  c2_ba: 20.464, // Ba người cháu
  c2_nuoi: 21.278, // Con nuôi
  c2_vuahet: 23.458, // Cả ba đều làm vua
  c2_bangay: 25.158, // Ở ngôi ba ngày
  c3_ai: 26.863, // Bà mụ ấy là ai
  c3_hakhe: 28.403, // Đồi Hà Khê
  c3_balao: 29.262, // Bà lão hiện ra
  c3_aodo: 29.841, // Áo đỏ
  c3_quanluc: 30.335, // Quần lục
  c3_chanchua: 32.087, // Lời báo
  c3_1601: 34.732, // Mốc 1601
  c3_dung: 36.057, // Dựng chùa
  c3_thienmu: 36.585, // THIÊN MỤ
  c3_nghia: 37.908, // = bà mụ nhà trời
  c4_khong: 39.839, // KHÔNG KHỚP
  c4_sach: 40.625, // Tựa sách
  c4_1555: 43.074, // 1555
  c4_muc: 44.253, // Mục Thiên Mụ tự
  c4_tuc: 44.955, // = chùa Thiên Mụ
  c4_nui: 47.299, // Trên đỉnh núi
  c4_song: 48.474, // Dưới là dòng sông
  c4_chua: 50.593, // Chúa chưa vào
  c4_thuanhoa: 50.988, // Thuận Hóa
  c4_1558: 51.735, // Mốc 1558
  c4_thuyen: 52.912, // Đường biển
  c4_thanh: 53.512, // Thanh Hóa
  c4_46: 56.254, // 46 năm
  c4_roi: 57.472, // Đã có chùa
  c5_ai: 58.794, // Ai dựng
  c5_khong: 60.503, // Sách không nói
  c5_cham: 63.182, // Chùa của người Chăm
  c5_haiten: 65.54, // Hai tên
  c5_ban: 66.52, // Hỏi bạn
  c5_tm: 67.742, // THIÊN MỤ
  c5_lm: 68.313, // LINH MỤ
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Bảy năm kiêng tên", start: 0.0, end: 4.465 },
  { id: "c2", title: "Vua mong có con", start: 4.465, end: 25.905 },
  { id: "c3", title: "Bà lão áo đỏ", start: 25.905, end: 38.87 },
  { id: "c4", title: "Cuốn sách năm 1555", start: 38.87, end: 58.4 },
  { id: "c5", title: "Hai tên, một chùa", start: 58.4, end: 69.44 },
] as const;

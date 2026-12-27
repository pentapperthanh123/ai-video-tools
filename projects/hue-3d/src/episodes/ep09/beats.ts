// Tự sinh từ episodes/ep09/vo.json bằng episodes/ep09/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep09/beats.map.json). */
export const BEATS = {
  c1_1601: 0.263, // Số 1601
  c1_khong: 1.496, // Gạch bỏ 1601
  c1_sach: 6.162, // Cuốn sách cổ
  c1_nua: 7.519, // Sớm hơn gần nửa thế kỷ
  c2_ochau: 10.298, // Tựa sách Ô CHÂU CẬN LỤC
  c2_tacgia: 11.411, // Tác giả Dương Văn An
  c2_1555: 12.955, // Soạn năm 1555
  c2_chua: 18.925, // Nguyễn Hoàng chưa vào
  c2_1558: 21.512, // Mốc 1558
  c3_1601: 25.164, // 1601 CÓ GÌ?
  c3_dunglai: 27.237, // DỰNG LẠI
  c3_hakhe: 28.648, // Ghim đồi Hà Khê
  c3_balao: 31.212, // Bà lão hiện ra
  c3_aodo: 31.794, // Áo đỏ, quần lục
  c3_chanchua: 33.919, // Lời báo: chân chúa tới lập chùa
  c3_thienmu: 37.95, // THIÊN MỤ
  c3_nghia: 39.233, // = bà mụ nhà trời
  c4_1862: 43.53, // Mốc 1862
  c4_con: 45.107, // Mong có con nối dõi
  c4_thien: 45.966, // Chữ THIÊN
  c4_doi: 47.448, // Đổi chữ
  c4_linhmu: 48.315, // LINH MỤ
  c4_linhthieng: 49.321, // = bà mụ linh thiêng
  c4_1869: 50.36, // Kiêng 7 năm: 1862–1869
  c4_dunglai: 56.817, // Tên cũ dùng lại
  c5_quen: 59.637, // Quen miệng cả hai
  c5_tm: 62.427, // THIÊN MỤ
  c5_lm: 63.035, // LINH MỤ
  c5_dung: 64.118, // ĐỀU ĐÚNG
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Có trước năm 1601", start: 0.0, end: 9.225 },
  { id: "c2", title: "Sách năm 1555", start: 9.225, end: 23.52 },
  { id: "c3", title: "Bà lão áo đỏ", start: 23.52, end: 40.2 },
  { id: "c4", title: "1862: Linh Mụ", start: 40.2, end: 57.76 },
  { id: "c5", title: "Hai tên, một chùa", start: 57.76, end: 65.235 },
] as const;

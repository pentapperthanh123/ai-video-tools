// Tự sinh từ episodes/ep09/vo.json bằng episodes/ep09/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep09/beats.map.json). */
export const BEATS = {
  c1_1601: 0.263, // Số 1601
  c1_khong: 1.496, // Gạch bỏ 1601
  c1_sach: 3.413, // Cuốn sách cổ
  c1_nua: 4.933, // Sớm hơn gần nửa thế kỷ
  c2_ochau: 8.273, // Tựa sách Ô CHÂU CẬN LỤC
  c2_1555: 10.184, // Soạn năm 1555
  c2_chua: 13.751, // Nguyễn Hoàng chưa vào
  c2_1558: 16.161, // Mốc 1558
  c3_1601: 19.189, // 1601 CÓ GÌ?
  c3_dunglai: 21.082, // DỰNG LẠI
  c3_hakhe: 21.817, // Ghim đồi Hà Khê
  c3_balao: 24.319, // Bà lão hiện ra
  c3_aodo: 24.895, // Áo đỏ, quần lục
  c3_chanchua: 27.006, // Lời báo: chân chúa tới lập chùa
  c3_thienmu: 31.025, // THIÊN MỤ
  c3_nghia: 32.377, // = bà mụ nhà trời
  c4_1862: 34.491, // Mốc 1862
  c4_con: 36.002, // Mong có con nối dõi
  c4_thien: 37.062, // Chữ THIÊN
  c4_doi: 38.77, // Đổi chữ
  c4_linhmu: 39.507, // LINH MỤ
  c4_linhthieng: 40.608, // = bà mụ linh thiêng
  c4_1869: 42.124, // Kiêng 7 năm: 1862–1869
  c4_dunglai: 43.55, // Tên cũ dùng lại
  c5_quen: 45.528, // Quen miệng cả hai
  c5_tm: 47.698, // THIÊN MỤ
  c5_lm: 48.222, // LINH MỤ
  c5_dung: 48.726, // ĐỀU ĐÚNG
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Có trước năm 1601", start: 0.0, end: 7.245 },
  { id: "c2", title: "Sách năm 1555", start: 7.245, end: 17.545 },
  { id: "c3", title: "Bà lão áo đỏ", start: 17.545, end: 33.315 },
  { id: "c4", title: "1862: Linh Mụ", start: 33.315, end: 44.155 },
  { id: "c5", title: "Hai tên, một chùa", start: 44.155, end: 49.965 },
] as const;

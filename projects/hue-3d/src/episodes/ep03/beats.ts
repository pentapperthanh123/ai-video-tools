// Tự sinh từ episodes/ep03/vo.json bằng episodes/ep03/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep03/beats.map.json). */
export const BEATS = {
  c1_ngoai: 3.665, // Lia ra sát lối đi treo ngoài vòm
  c1_treo: 4.81, // Nhãn TREO NGOÀI SÔNG
  c1_xe: 6.505, // Cắt sang góc nhìn làn xe
  c1_long: 7.785, // Sáng lòng xe ở giữa cầu
  c1_hoi: 8.853, // Mộc câu hỏi VÌ SAO?
  c2_1900: 12.38, // Chuyển cầu về thiết kế 1900
  c2_sau: 14.58, // Thước đo 6 m toàn mặt cầu
  c2_long: 18.41, // Sáng lòng xe, cắt cận mặt cầu
  c2_45: 19.17, // Số đo lòng xe 4,5 m
  c2_hai: 20.364, // Hai lề đi bộ ép sát vách thép
  c2_le: 23.042, // Số đo mỗi lề 0,75 m
  c3_tu: 26.915, // Thẻ ĐẠI TU 1937–1939
  c3_1937: 28.195, // Năm 1937
  c3_29: 31.015, // Thẻ 29 tháng
  c3_eiffel: 32.475, // Nhãn hậu duệ Eiffel
  c3_doi: 35.105, // Lối đi bộ tách ra ngoài vòm
  c3_195: 36.825, // Số đo 1,95 m mỗi bên
  c3_56: 38.66, // Lòng xe nới 5,6 m
  c3_chot: 41.109, // Chữ NGƯỜI ĐI NGOÀI
  c3_xe: 41.917, // Chữ XE CHẠY TRONG, sáng lòng xe
  c4_muoi: 45.345, // Gắn và làm sáng 10 bao lơn
  c4_tru: 46.845, // Phép tính 5 trụ × 2 bên
  c4_ngam: 48.965, // Nhấn công năng 10 bao lơn
  c4_1995: 51.195, // Thẻ 1995
  c4_cat: 53.233, // Bao lơn ẩn đi
  c5_thang: 56.855, // Thẻ tháng 8/2017
  c5_hoi: 59.395, // Bao lơn gắn trở lại
  c5_luc: 60.275, // Chữ NỬA LỤC GIÁC
  c5_125: 61.275, // Số đo 1,25 m
  c5_baodai: 62.635, // Hoa văn thời Bảo Đại
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Đi ngoài vòm thép", start: 0.0, end: 11.525 },
  { id: "c2", title: "Bản vẽ 1900", start: 11.525, end: 25.325 },
  { id: "c3", title: "Đại tu 1937–1939", start: 25.325, end: 42.77 },
  { id: "c4", title: "10 bao lơn & 1995", start: 42.77, end: 56.32 },
  { id: "c5", title: "Phục hồi năm 2017", start: 56.32, end: 64.28 },
] as const;

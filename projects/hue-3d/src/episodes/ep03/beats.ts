// Tự sinh từ episodes/ep03/vo.json bằng episodes/ep03/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep03/beats.map.json). */
export const BEATS = {
  c1_ngoai: 3.665, // Lia ra sát lối đi treo ngoài vòm
  c1_xe: 7.785, // Quay góc nhìn làn xe bên trong
  c1_hoi: 8.853, // Mộc câu hỏi VÌ SAO TREO NGOÀI?
  c2_1900: 12.38, // Chuyển cầu về thiết kế 1900
  c2_sau: 14.58, // Thước đo 6 m toàn mặt cầu
  c2_long: 19.17, // Mặt cắt lòng xe 4,5 m
  c2_le: 23.042, // Hai lề 0,75 m trong vòm
  c3_1937: 28.195, // Thẻ 1937–1939 · 29 tháng
  c3_eiffel: 32.475, // Nhãn hậu duệ Eiffel
  c3_doi: 35.105, // Lối đi bộ tách ra ngoài vòm
  c3_195: 36.825, // Số đo 1,95 m mỗi bên
  c3_56: 38.66, // Lòng xe nới 5,6 m
  c3_chot: 41.109, // Mộc NGƯỜI NGOÀI · XE TRONG
  c4_muoi: 45.345, // Sáng 10 bao lơn trên 5 trụ
  c4_ngam: 48.965, // Nhấn công năng 10 bao lơn
  c4_1995: 51.195, // Thẻ 1995
  c4_cat: 53.233, // Bao lơn ẩn đi
  c5_2017: 57.955, // Bao lơn phục hồi từ 8/2017
  c5_luc: 60.275, // Cận nửa lục giác 1,25 m
  c5_baodai: 63.175, // Hoa văn thời Bảo Đại
  c5_nep: 64.134, // Nhắc lại: người đi ngoài, xe chạy trong
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Đi ngoài vòm thép", start: 0.0, end: 11.525 },
  { id: "c2", title: "Bản vẽ 1900", start: 11.525, end: 25.325 },
  { id: "c3", title: "Đại tu 1937–1939", start: 25.325, end: 42.77 },
  { id: "c4", title: "10 bao lơn & 1995", start: 42.77, end: 56.32 },
  { id: "c5", title: "Phục hồi năm 2017", start: 56.32, end: 67.96 },
] as const;

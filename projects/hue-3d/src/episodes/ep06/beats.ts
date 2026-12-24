// Tự sinh từ episodes/ep06/vo.json bằng episodes/ep06/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep06/beats.map.json). */
export const BEATS = {
  c1_bh: 4.125, // Cầu sắt Bạch Hổ 1908
  c1_dv: 7.055, // Nhãn tên gốc Dã Viên
  c1_hoi: 9.25, // Bản đồ 3 cầu đổi tên
  c2_bac: 15.98, // Đoạn bắc 302,1 m
  c2_nam: 18.6, // Đoạn nam 102,7 m
  c2_ten: 23.635, // Tên gốc Dã Viên → Bạch Hổ
  c3_loite: 31.28, // Cầu gỗ Lợi Tế trên sông Kẻ Vạn
  c3_1990: 33.035, // Cầu gỗ sập năm 1990
  c3_kl: 38.62, // Làm lại thành cầu Kim Long
  c4_2012: 44.365, // Thông xe 31/8/2012 · >77% phiếu
  c4_542: 49.53, // Số đo 542,5 m × 24,5 m
  c4_vong: 54.07, // Sáng 6 vọng lâu
  c5_chot: 56.853, // Sơ đồ 3 tên cầu hôm nay
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Cú tráo tên 3 cầu", start: 0.0, end: 10.785 },
  { id: "c2", title: "Cầu sắt 1908", start: 10.785, end: 25.945 },
  { id: "c3", title: "Sông Kẻ Vạn 1990", start: 25.945, end: 39.23 },
  { id: "c4", title: "Dã Viên 2012", start: 39.23, end: 56.63 },
  { id: "c5", title: "Nhớ gọn ba cái tên", start: 56.63, end: 65.995 },
] as const;

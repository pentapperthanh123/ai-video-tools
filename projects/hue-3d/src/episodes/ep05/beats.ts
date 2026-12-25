// Tự sinh từ episodes/ep05/vo.json bằng episodes/ep05/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep05/beats.map.json). */
export const BEATS = {
  c1_moi: 1.144, // Mộc CẦU MỚI
  c1_tuoi: 3.212, // Thẻ HƠN 50 TUỔI
  c1_phuxuan: 4.676, // Ghim tên cầu Phú Xuân
  c1_hoi: 5.68, // Mèo Mệ nhún vai hỏi
  c2_1968: 10.3, // Mốc Tết Mậu Thân 1968
  c2_gay: 11.342, // Cầu Trường Tiền gãy nhịp
  c2_dung: 15.207, // Cầu phao tạm hiện ra
  c2_phao: 17.535, // Chỉ vào phao dưới mặt cầu
  c2_len: 18.32, // Nước lên, cầu lên
  c2_xuong: 19.502, // Nước xuống, cầu xuống
  c3_1970: 22.086, // Mộc XÂY NĂM 1970
  c3_betong: 23.226, // Cầu bê tông mọc lên đúng chỗ cầu phao
  c3_dai: 25.498, // Thước dài 374,65 m
  c3_rong: 27.716, // Thước rộng 17 m
  c3_12: 29.604, // Lòng xe 12 m
  c3_gap: 30.502, // HƠN GẤP ĐÔI
  c3_56: 31.248, // Lòng xe Trường Tiền 5,6 m
  c4_khong: 35.032, // Gạch tên Phú Xuân
  c4_songhuong: 36.315, // Biển tên đầu tiên: CẦU SÔNG HƯƠNG
  c4_1975: 38.277, // Mốc sau 1975
  c4_px: 39.753, // Biển lật sang CẦU PHÚ XUÂN
  c4_moi: 41.926, // Tấm biển tay CẦU MỚI
  c4_sau: 43.266, // Cầu Trường Tiền có trước
  c5_dv: 46.319, // Dã Viên 2012
  c5_nh: 48.374, // Nguyễn Hoàng 2025
  c5_hon: 50.77, // Cả hai đều mới hơn
  c5_moi: 52.009, // Quay lại cầu Phú Xuân
  c5_rieng: 57.411, // Mộc CẦU MỚI = TÊN RIÊNG
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Cầu Mới 50 tuổi", start: 0.0, end: 8.11 },
  { id: "c2", title: "Cầu phao 1968", start: 8.11, end: 20.77 },
  { id: "c3", title: "Cầu bê tông 1970", start: 20.77, end: 33.08 },
  { id: "c4", title: "Ba cái tên", start: 33.08, end: 44.46 },
  { id: "c5", title: "Mới thành tên riêng", start: 44.46, end: 58.76 },
] as const;

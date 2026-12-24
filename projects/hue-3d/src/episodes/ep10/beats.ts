// Tự sinh từ episodes/ep10/vo.json bằng episodes/ep10/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep10/beats.map.json). */
export const BEATS = {
  c1_thap: 2.185, // Cận tháp Phước Duyên 7 tầng
  c1_dinh: 7.37, // Soi Pháp luân trên mái đình
  c2_tunhan: 17.21, // Thẻ tên gốc Từ Nhân (1844)
  c2_pd: 19.514, // Đổi sang tên Phước Duyên
  c3_7tang: 23.37, // Đếm sáng 7 tầng bát giác (21 m)
  c3_xoan: 27.855, // Nhãn cầu thang xoắn bên trong
  c4_hn: 32.465, // Đình Hương Nguyện & Pháp luân
  c4_sap: 36.375, // Bão 1904 đánh sập đình
  c5_chot: 44.605, // Tháp 7 tầng sừng sững hôm nay
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Tháp 7 tầng & ngôi đình", start: 0.0, end: 10.065 },
  { id: "c2", title: "Tên gốc Từ Nhân 1844", start: 10.065, end: 21.7 },
  { id: "c3", title: "Tháp bát giác 21 m", start: 21.7, end: 30.25 },
  { id: "c4", title: "Đình Hương Nguyện 1904", start: 30.25, end: 40.585 },
  { id: "c5", title: "Diện mạo ngày nay", start: 40.585, end: 49.595 },
] as const;

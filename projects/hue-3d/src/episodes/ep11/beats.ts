// Tự sinh từ episodes/ep11/vo.json bằng episodes/ep11/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep11/beats.map.json). */
export const BEATS = {
  c1_bay: 0.995, // Tháp 7 tầng
  c1_cut: 1.743, // Cắt lớp lộ cầu thang xoắn
  c1_sau: 3.11, // Dừng ở tầng 6
  c1_thang: 4.673, // Thang gỗ rời lên tầng 7
  c1_21m: 6.595, // Cao 21 m
  c1_hoi: 8.876, // Mèo Mệ hỏi
  c2_1844: 12.158, // Năm 1844
  c2_tunhan: 13.878, // Tên gốc Từ Nhân
  c2_vesau: 14.56, // Về sau đổi tên
  c2_phuocduyen: 15.571, // Đổi tên Phước Duyên
  c2_batgiac: 16.759, // Bình đồ 8 mặt
  c2_thunho: 18.03, // Thượng thu hạ thách
  c3_bia: 19.254, // Văn bia 1846
  c3_thatphat: 21.674, // 7 tầng sáng lần lượt
  c3_tang7: 24.689, // Zoom tầng 7
  c3_tuong: 26.5, // Pho tượng ở tầng cao nhất
  c3_vang: 27.342, // Tương truyền tượng vàng
  c4_giu: 31.849, // 3 lớp bảo vệ
  c4_chanhtong: 33.567, // Chìa 1: Chánh tổng
  c4_bole: 35.24, // Chìa 2: Bộ Lễ
  c4_bocong: 37.016, // Thang rời: Bộ Công
  c4_baben: 41.869, // Phải đủ cả ba bên
  c4_mocua: 44.391, // Cả 3 khớp mở cửa tầng 7
  c5_nguoc: 47.009, // Đóng vỏ tháp nhìn từ ngoài
  c5_okhoa: 51.279, // Chốt ổ khóa 3 tầng
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Dừng ở tầng 6?", start: 0.0, end: 9.865 },
  { id: "c2", title: "Từ Nhân → Phước Duyên", start: 9.865, end: 18.85 },
  { id: "c3", title: "Quá Khứ Thất Phật", start: 18.85, end: 28.015 },
  { id: "c4", title: "Ổ khóa 3 nơi", start: 28.015, end: 45.005 },
  { id: "c5", title: "Đứng ngoài nhìn lên", start: 45.005, end: 53.615 },
] as const;

// Tự sinh từ episodes/ep11/vo.json bằng episodes/ep11/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep11/beats.map.json). */
export const BEATS = {
  c1_bay: 0.995, // Tháp 7 tầng
  c1_cut: 1.743, // Cắt lớp lộ cầu thang xoắn
  c1_sau: 3.11, // Dừng ở tầng 6
  c1_thang: 4.618, // Thang gỗ rời lên tầng 7
  c1_21m: 6.528, // Cao 21 m
  c1_hoi: 8.847, // Mèo Mệ hỏi
  c2_1844: 12.215, // Năm 1844
  c2_tunhan: 13.897, // Tên gốc Từ Nhân
  c2_vesau: 14.585, // Về sau đổi tên
  c2_phuocduyen: 15.596, // Đổi tên Phước Duyên
  c2_batgiac: 16.784, // Bình đồ 8 mặt
  c2_thunho: 18.056, // Thượng thu hạ thách
  c3_bia: 19.279, // Văn bia 1846
  c3_thatphat: 21.699, // 7 tầng sáng lần lượt
  c3_tang7: 24.714, // Zoom tầng 7
  c3_tuong: 26.525, // Pho tượng ở tầng cao nhất
  c3_vang: 27.367, // Tương truyền tượng vàng
  c4_giu: 31.989, // 3 lớp bảo vệ
  c4_chanhtong: 33.577, // Chìa 1: Chánh tổng
  c4_bole: 35.25, // Chìa 2: Bộ Lễ
  c4_bocong: 37.026, // Thang rời: Bộ Công
  c4_baben: 41.918, // Phải đủ cả ba bên
  c4_mocua: 44.332, // Cả 3 khớp mở cửa tầng 7
  c5_nguoc: 47.127, // Đóng vỏ tháp nhìn từ ngoài
  c5_okhoa: 51.164, // Chốt ổ khóa 3 tầng
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Dừng ở tầng 6?", start: 0.0, end: 9.88 },
  { id: "c2", title: "Từ Nhân → Phước Duyên", start: 9.88, end: 18.875 },
  { id: "c3", title: "Quá Khứ Thất Phật", start: 18.875, end: 28.04 },
  { id: "c4", title: "Ổ khóa 3 nơi", start: 28.04, end: 44.95 },
  { id: "c5", title: "Đứng ngoài nhìn lên", start: 44.95, end: 53.5 },
] as const;

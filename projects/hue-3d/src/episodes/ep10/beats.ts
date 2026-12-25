// Tự sinh từ episodes/ep10/vo.json bằng episodes/ep10/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep10/beats.map.json). */
export const BEATS = {
  c1_truoc: 0.072, // Chỗ trống trước tháp
  c1_dinh: 1.365, // Bóng ngôi đình hiện ra
  c1_banhxe: 2.767, // Bánh xe trên nóc
  c1_quay: 3.815, // Bánh xe quay
  c1_dau: 5.361, // ĐÂU RỒI?
  c2_1844: 7.394, // Mốc 1844
  c2_dung: 8.906, // Tháp mọc lên
  c2_tunhan: 10.949, // Tên đầu: TỪ NHÂN
  c2_phuocduyen: 13.229, // Tên sau: PHƯỚC DUYÊN
  c3_21: 14.504, // Thước cao 21 m
  c3_mat: 15.233, // 8 mặt
  c3_tang: 15.678, // Đếm 7 tầng
  c3_phat: 18.234, // Mỗi tầng thờ Phật
  c3_thang: 19.417, // Cầu thang xoắn ốc
  c3_bacthang: 21.173, // Tầng 7 phải bắc thang
  c3_300: 23.803, // Tượng Phật 300 kg
  c4_dinh: 26.341, // Tên ĐÌNH HƯƠNG NGUYỆN
  c4_phapluan: 28.595, // Ghim bánh xe Pháp luân
  c4_gio: 30.384, // Bánh xe xoay theo gió
  c4_1904: 33.458, // Bão Giáp Thìn 1904
  c4_sap: 34.298, // Đình sập
  c4_tt: 36.659, // Trường Tiền cũng gãy
  c5_khong: 38.636, // KHÔNG MẤT HẲN
  c5_1907: 40.379, // Mốc 1907
  c5_suon: 42.384, // Bộ sườn gỗ của đình
  c5_vao: 43.459, // Dời vào phía trong
  c5_diatang: 45.086, // Điện thờ ĐỊA TẠNG
  c5_ditiep: 47.253, // Đi tiếp qua ngọn tháp
  c5_trongdo: 49.414, // Ngôi đình ở trong đó
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Ngôi đình mất tích", start: 0.0, end: 5.975 },
  { id: "c2", title: "Tháp Từ Nhân 1844", start: 5.975, end: 13.945 },
  { id: "c3", title: "Bảy tầng, 21 m", start: 13.945, end: 24.99 },
  { id: "c4", title: "Bão Giáp Thìn 1904", start: 24.99, end: 37.88 },
  { id: "c5", title: "Ngôi đình dời chỗ", start: 37.88, end: 50.965 },
] as const;

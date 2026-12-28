// Tự sinh từ episodes/ep10/vo.json bằng episodes/ep10/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep10/beats.map.json). */
export const BEATS = {
  c1_chup: 0.845, // chụp hình
  c1_dung: 2.753, // đang đứng
  c1_nen: 3.244, // nền của
  c1_dinh: 3.717, // ngôi đình
  c1_banhxe: 5.684, // bánh xe
  c1_quay: 6.815, // quay
  c1_dau: 8.652, // đâu rồi
  c2_1844: 9.657, // một nghìn tám trăm
  c2_tho: 11.83, // mừng thọ bà nội
  c2_kieu: 12.996, // mừng thọ kiểu
  c2_dung: 14.19, // dựng hẳn
  c2_bay: 15.165, // bảy tầng
  c2_21: 15.837, // hai mươi mốt
  c2_truoc: 16.891, // ngay trước
  c2_go: 18.807, // đình gỗ
  c2_bagian: 19.16, // ba gian
  c2_ten: 20.024, // hương nguyện
  c3_nghi: 21.847, // nghỉ chân
  c3_le: 22.68, // vào lễ
  c3_banhxe: 23.818, // bánh xe trên
  c3_phapluan: 24.952, // pháp luân
  c3_phat: 25.611, // biểu tượng
  c3_gio: 26.923, // gió thổi
  c3_xoay: 28.283, // xoay
  c3_60: 29.269, // sáu mươi
  c3_don: 31.1, // đón gió
  c4_ngay: 32.336, // mười một
  c4_1904: 33.097, // một nghìn chín trăm
  c4_bao: 34.185, // bão lớn
  c4_22: 36.344, // hai mươi hai
  c4_pha: 37.655, // phá hủy
  c4_thap: 38.358, // ngọn tháp
  c4_go: 40.34, // ngôi đình gỗ
  c4_sap: 41.231, // sập
  c5_het: 43.015, // hết
  c5_mong: 44.66, // mộng
  c5_thao: 45.794, // gỡ ra
  c5_rap: 46.329, // ráp lại
  c5_1907: 48.457, // một nghìn chín trăm
  c5_sua: 50.511, // sửa chùa
  c5_suon: 51.292, // phần khung gỗ
  c5_vao: 52.565, // vào phía sau
  c5_diatang: 54.087, // địa tạng
  c5_khong: 55.598, // không mất
  c5_doicho: 56.97, // dời ra
  c5_nen: 58.477, // cái nền
  c5_lantoi: 60.274, // lần tới
  c5_chan: 61.858, // xuống chân
  c5_quathap: 63.743, // qua tháp
  c5_dien: 64.328, // qua chính điện
  c5_sau: 65.489, // phía sau
  c5_bosuon: 66.373, // bộ khung gỗ
  c5_odo: 67.838, // ở đó
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Dưới chân bạn", start: 0.0, end: 9.23 },
  { id: "c2", title: "Mừng thọ bà nội", start: 9.23, end: 20.695 },
  { id: "c3", title: "Bánh xe trên nóc", start: 20.695, end: 31.795 },
  { id: "c4", title: "Bão 11/9/1904", start: 31.795, end: 42.06 },
  { id: "c5", title: "Gỡ ra, ráp lại", start: 42.06, end: 68.895 },
] as const;

// Tự sinh từ episodes/ep10/vo.json bằng episodes/ep10/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep10/beats.map.json). */
export const BEATS = {
  c1_chup: 0.8, // chụp hình
  c1_dung: 2.194, // đang đứng
  c1_nen: 2.775, // nền của
  c1_dinh: 3.294, // ngôi đình
  c1_banhxe: 5.381, // bánh xe
  c1_quay: 6.455, // quay
  c1_dau: 7.397, // đâu rồi
  c2_1844: 8.494, // một nghìn tám trăm
  c2_tho: 10.427, // mừng thọ bà nội
  c2_kieu: 11.533, // mừng thọ kiểu
  c2_dung: 12.794, // dựng hẳn
  c2_bay: 13.672, // bảy tầng
  c2_21: 14.385, // hai mươi mốt
  c2_truoc: 15.23, // ngay trước
  c2_go: 17.107, // đình gỗ
  c2_bagian: 17.458, // ba gian
  c2_ten: 18.256, // hương nguyện
  c3_nghi: 20.001, // nghỉ chân
  c3_le: 20.811, // vào lễ
  c3_banhxe: 21.87, // bánh xe trên
  c3_phapluan: 22.896, // pháp luân
  c3_phat: 23.46, // biểu tượng
  c3_gio: 24.81, // gió thổi
  c3_xoay: 26.31, // xoay
  c3_60: 27.317, // sáu mươi
  c3_don: 28.976, // đón gió
  c4_ngay: 30.177, // mười một
  c4_1904: 30.96, // một nghìn chín trăm
  c4_bao: 32.078, // bão lớn
  c4_22: 34.129, // hai mươi hai
  c4_pha: 35.325, // phá hủy
  c4_thap: 35.975, // ngọn tháp
  c4_go: 37.732, // ngôi đình gỗ
  c4_sap: 38.482, // sập
  c5_het: 40.057, // hết
  c5_mong: 41.726, // mộng
  c5_thao: 42.065, // tháo ra
  c5_rap: 42.993, // ráp lại
  c5_1907: 44.088, // một nghìn chín trăm
  c5_sua: 46.044, // sửa chùa
  c5_suon: 46.72, // bộ khung gỗ
  c5_vao: 47.621, // vào phía sau
  c5_diatang: 49.249, // địa tạng
  c5_khong: 50.686, // không mất
  c5_doicho: 51.678, // dời đi
  c5_nen: 52.86, // cái nền
  c5_lantoi: 53.665, // lần tới
  c5_chan: 55.082, // xuống chân
  c5_quathap: 56.867, // qua tháp
  c5_dien: 57.435, // qua chính điện
  c5_sau: 58.619, // phía sau
  c5_bosuon: 59.412, // bộ khung gỗ
  c5_odo: 60.705, // ở đó
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Dưới chân bạn", start: 0.0, end: 8.105 },
  { id: "c2", title: "Mừng thọ bà nội", start: 8.105, end: 18.88 },
  { id: "c3", title: "Bánh xe trên nóc", start: 18.88, end: 29.62 },
  { id: "c4", title: "Bão 11/9/1904", start: 29.62, end: 39.235 },
  { id: "c5", title: "Tháo ra, ráp lại", start: 39.235, end: 61.73 },
] as const;

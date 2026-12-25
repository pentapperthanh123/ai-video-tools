// Tự sinh từ episodes/ep07/vo.json bằng episodes/ep07/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep07/beats.map.json). */
export const BEATS = {
  c1_15: 0.868, // 15 CÁNH CỬA THÉP
  c1_30: 2.601, // Mỗi cánh rộng hơn 30 m
  c1_ram: 4.189, // Cửa nằm rạp dưới nước
  c1_ten: 6.539, // Tên ĐẬP THẢO LONG
  c1_gac: 8.278, // Cầu kiêm gác cửa
  c2_571: 11.584, // Thước 571 m
  c2_lan: 12.772, // Hai làn xe
  c2_gam: 13.839, // Máy quay hạ xuống gầm
  c2_khoang: 14.792, // Đếm 15 khoang
  c2_1999: 18.162, // Trận lũ lịch sử 1999
  c2_2008: 20.548, // Vận hành từ 2008
  c2_au: 24.314, // Ghim ÂU THUYỀN
  c3_man: 25.782, // Nước mặn lấn vào
  c3_xilanh: 28.169, // Ghim xi lanh thủy lực
  c3_dung: 29.383, // Cửa dựng lên
  c3_ngot: 31.013, // Phía trong: nước ngọt
  c3_lu: 33.069, // Đổi sang mùa lũ
  c3_nam: 34.129, // Cửa nằm xuống
  c3_thoat: 35.358, // Nước thoát ra biển
  c4_gi: 38.179, // Cửa gỉ
  c4_2025: 39.756, // Mốc cuối 2025
  c4_349: 41.952, // GẦN 349 TỶ ĐỒNG
  c4_6: 43.453, // 6 cửa thay mới
  c4_9: 44.359, // 9 cửa sửa lại
  c4_nghi: 46.176, // Đập không được nghỉ
  c4_sua: 46.981, // Vừa sửa
  c4_man: 47.561, // Vừa ngăn mặn
  c4_lu: 48.297, // Vừa thoát lũ
  c5_2027: 49.708, // DỰ KIẾN: CUỐI NĂM 2027
  c5_banhxe: 54.705, // Nhìn xuống dưới mặt cầu
  c5_canh: 56.42, // 15 cánh cửa canh nước
} as const;

export const CHAPTERS = [
  { id: "c1", title: "15 cánh cửa thép", start: 0.0, end: 9.54 },
  { id: "c2", title: "Trên cầu, dưới đập", start: 9.54, end: 24.985 },
  { id: "c3", title: "Chặn mặn, xả lũ", start: 24.985, end: 36.16 },
  { id: "c4", title: "Đại tu 349 tỷ", start: 36.16, end: 49.135 },
  { id: "c5", title: "Hẹn cuối năm 2027", start: 49.135, end: 58.535 },
] as const;

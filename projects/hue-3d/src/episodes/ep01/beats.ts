// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep01/beats.map.json). */
export const BEATS = {
  c1_verse: 0.072, // Câu ca dao hiện từng chữ theo giọng đọc
  c1_vai: 0.545, // Chữ SÁU VÀI
  c1_nhip: 1.366, // Chữ MƯỜI HAI NHỊP
  c1_dem: 3.465, // Máy quay lùi rộng, bắt đầu đếm vòm
  c1_sau_vom: 4.385, // Đủ 6 vòm sáng, số 1-6
  c1_rua: 5.531, // Mộc 12 Ở ĐÂU?
  c1_mo: 6.425, // Mèo Mệ nhún vai
  c2_cau_ni: 7.964, // Tấm bản vẽ quét ngang, cầu 3D hóa nét trắng
  c2_thep: 7.964, // Khung tên: vật liệu thép
  c2_luoc: 8.586, // Khung tên: dáng vành lược
  c2_song: 9.071, // Nhãn kích thước
  c2_dai: 9.77, // Trục kích thước 402,6 m chạy hết cầu
  c2_dai_xong: 10.955, // Chốt số 402,6 m
  c2_hop_dong: 12.1, // Trục năm mở ra
  c2_1897: 12.589, // Mốc 1897
  c2_1900: 13.966, // Mốc 1900
  c2_vua: 16.062, // Nhãn đời Thành Thái
  c2_gac: 18.439, // Sang cảnh đếm trụ
  c2_tru: 18.439, // Đếm 5 trụ giữa sông
  c2_mo: 19.49, // Đếm 2 mố ở hai bờ (màu khác)
  c2_sau_nhip: 21.11, // Bật 6 nhịp + thẻ 5 TRỤ + 2 MỐ = 6 NHỊP
  c2_moi_nhip: 21.968, // Cắt cận một nhịp
  c2_67: 22.74, // Kích thước chừng 67 m
  c2_mat_cau: 24.44, // Nhìn từ trên xuống mặt cầu
  c2_6m: 24.44, // Kích thước 6 m
  c2_ngo: 26.18, // Bay từ chính diện sang góc chéo bên hông
  c2_nhip_nao: 28.128, // Tách hai mặt vày: trước đỏ, sau tím
  c2_hai_vong: 28.751, // Nhãn VÒNG 1, VÒNG 2
  c2_vay: 30.392, // Mở khung chữ, chờ thẻ VÀI
  c2_vai: 30.862, // Thẻ VÀI
  c2_vi: 31.944, // Thẻ ← chữ VÌ
  c2_nhan: 33.064, // Đếm từng cặp vày 1-12
  c2_12: 34.431, // Điểm nhấn = 12 VÀI
  c3_nham: 36.835, // Mở sổ ca dao, hai thẻ úp
  c3_khong: 38.394, // Mộc KHÔNG ĐÂU!
  c3_ca_dao: 39.555, // Lật thẻ dị bản
  c3_cau1: 41.333, // Dị bản 1, dòng 1
  c3_12vai: 41.9, // Gạch chân 12 vài
  c3_6nhip: 42.855, // Gạch chân 6 nhịp
  c3_cau1b: 43.649, // Dị bản 1, dòng 2
  c3_cau2: 46.716, // Lật sang dị bản 2
  c3_cau2a: 47.855, // Dị bản 2, dòng 1
  c3_ghenh: 49.173, // Dị bản 2, dòng 2
  c3_ts: 52.513, // Thẻ nguồn TS. Trần Đức Anh Sơn
  c3_biet: 55.115, // Mèo Mệ gật gù
  c3_dao: 55.415, // Hai con số đổi chỗ
  c3_6vai: 55.775, // Đáp xuống SÁU VÀI
  c3_12nhip: 56.561, // Đáp xuống MƯỜI HAI NHỊP
  c3_tai: 58.015, // Sóng âm chạy dưới câu hát
  c3_van: 58.815, // Dấu BẢN PHỔ BIẾN
  c4_chuyen: 60.065, // Trời tối dần, gió nổi
  c4_ngay: 62.31, // Lịch 11/9/1904
  c4_bao: 61.06, // Chớp, BÃO NĂM THÌN
  c4_cuon: 65.72, // Bốn vài phía bờ bắc lần lượt đổ
  c4_bon_vai: 66.1, // Nhãn 4 VÀI CẦU
  c4_xuong: 67.04, // Nước tung, máy quay rung
  c4_sua: 68.965, // Trời quang, đồng hồ năm chạy 1904-1906
  c4_1906: 69.705, // Dừng ở 1906
  c4_van_go: 70.678, // Mặt cầu lót ván
  c4_duc: 71.625, // Bê tông quét dọc mặt cầu
  c4_cot_thep: 72.265, // Nhãn lưới thép
  c4_moi_la: 73.705, // Mặt cầu mới, nhìn dọc
  c4_ke: 75.415, // Tờ thơ mở ra
  c4_l1: 77.036, // Câu 1
  c4_l2: 78.622, // Câu 2
  c4_moong: 79.755, // Sáng chữ xi-moong
  c4_l3: 80.455, // Câu 3
  c4_con: 81.27, // Đường sáng nối tới chữ con
  c4_l4: 81.915, // Câu 4
  c4_tron: 82.83, // Đường sáng nối tới chữ tròn
  c4_xi_mang: 84.371, // Chữ xi măng
  c4_xi_moong: 85.672, // măng đổi thành moong
  c4_chu_con: 87.18, // Chữ con nảy sáng
  c4_chu_tron: 87.81, // Chữ tròn nảy sáng
} as const;

export const CHAPTERS = [
  { id: "c1", title: "12 ở đâu?", start: 0.0, end: 7.32 },
  { id: "c2", title: "Giải phẫu cây cầu", start: 7.32, end: 35.89 },
  { id: "c3", title: "Ai đảo chữ?", start: 35.89, end: 59.845 },
  { id: "c4", title: "Bão Thìn và xi-moong", start: 59.845, end: 89.67 },
] as const;

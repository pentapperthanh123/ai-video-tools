// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep01/beats.map.json). */
export const BEATS = {
  c1_verse: 0.05, // Câu ca dao hiện từng chữ theo giọng đọc
  c1_vai: 0.663, // Chữ SÁU VÀI
  c1_nhip: 1.374, // Chữ MƯỜI HAI NHỊP
  c1_dem: 2.125, // Máy quay lùi rộng, bắt đầu đếm vòm
  c1_sau_vom: 2.882, // Đủ 6 vòm sáng, số 1-6
  c1_rua: 3.939, // Mộc 12 Ở ĐÂU?
  c1_mo: 4.756, // Mèo Mệ nhún vai
  c2_cau_ni: 5.49, // Tấm bản vẽ quét ngang, cầu 3D hóa nét trắng
  c2_thep: 5.49, // Khung tên: vật liệu thép
  c2_luoc: 5.851, // Khung tên: dáng vành lược
  c2_song: 6.39, // Nhãn kích thước
  c2_dai: 6.596, // Trục kích thước 402,6 m chạy hết cầu
  c2_dai_xong: 7.938, // Chốt số 402,6 m
  c2_hop_dong: 8.031, // Trục năm mở ra
  c2_1897: 8.316, // Mốc 1897
  c2_1900: 9.452, // Mốc 1900
  c2_vua: 10.714, // Nhãn đời Thành Thái
  c2_gac: 11.395, // Sang cảnh đếm trụ
  c2_tru: 11.395, // Đếm 5 trụ giữa sông
  c2_mo: 12.396, // Đếm 2 mố ở hai bờ (màu khác)
  c2_sau_nhip: 13.366, // Bật 6 nhịp + thẻ 5 TRỤ + 2 MỐ = 6 NHỊP
  c2_moi_nhip: 14.101, // Cắt cận một nhịp
  c2_67: 14.64, // Kích thước chừng 67 m
  c2_mat_cau: 15.496, // Nhìn từ trên xuống mặt cầu
  c2_6m: 15.496, // Kích thước 6 m
  c2_ngo: 16.31, // Bay từ chính diện sang góc chéo bên hông
  c2_nhip_nao: 17.391, // Tách hai mặt vày: trước đỏ, sau tím
  c2_hai_vong: 18.068, // Nhãn VÒNG 1, VÒNG 2
  c2_vay: 19.353, // Thẻ VÀY
  c2_vai: 19.571, // Thẻ = VÀI
  c2_vi: 20.373, // Thẻ ← chữ VÌ
  c2_nhan: 20.991, // Đếm từng cặp vày 1-12
  c2_12: 22.448, // Điểm nhấn = 12 VÀY
  c3_nham: 23.525, // Mở sổ ca dao, hai thẻ úp
  c3_khong: 24.842, // Mộc KHÔNG ĐÂU!
  c3_ca_dao: 25.402, // Lật thẻ dị bản
  c3_cau1: 26.611, // Dị bản 1, dòng 1
  c3_12vai: 27.209, // Gạch chân 12 vài
  c3_6nhip: 28.071, // Gạch chân 6 nhịp
  c3_cau1b: 28.588, // Dị bản 1, dòng 2
  c3_cau2: 30.494, // Lật sang dị bản 2
  c3_cau2a: 31.311, // Dị bản 2, dòng 1
  c3_ghenh: 32.481, // Dị bản 2, dòng 2
  c3_ts: 33.76, // Thẻ nguồn TS. Trần Đức Anh Sơn
  c3_biet: 35.778, // Mèo Mệ gật gù
  c3_dao: 36.168, // Hai con số đổi chỗ
  c3_6vai: 36.512, // Đáp xuống SÁU VÀI
  c3_12nhip: 37.196, // Đáp xuống MƯỜI HAI NHỊP
  c3_tai: 37.881, // Sóng âm chạy dưới câu hát
  c3_van: 38.668, // Dấu BẢN PHỔ BIẾN
  c4_chuyen: 39.67, // Trời tối dần, gió nổi
  c4_ngay: 41.126, // Lịch 11/9/1904
  c4_bao: 40.346, // Chớp, BÃO NĂM THÌN
  c4_cuon: 43.212, // Bốn vài phía bờ bắc lần lượt đổ
  c4_bon_vai: 43.579, // Nhãn 4 VÀI CẦU
  c4_xuong: 44.164, // Nước tung, máy quay rung
  c4_sua: 44.995, // Trời quang, đồng hồ năm chạy 1904-1906
  c4_1906: 45.393, // Dừng ở 1906
  c4_van_go: 46.456, // Mặt cầu lót ván
  c4_duc: 47.223, // Bê tông quét dọc mặt cầu
  c4_cot_thep: 47.922, // Nhãn lưới thép
  c4_moi_la: 48.436, // Mặt cầu mới, nhìn dọc
  c4_ke: 49.721, // Tờ thơ mở ra
  c4_l1: 50.795, // Câu 1
  c4_l2: 52.312, // Câu 2
  c4_moong: 53.411, // Sáng chữ xi-moong
  c4_l3: 53.886, // Câu 3
  c4_con: 54.812, // Đường sáng nối tới chữ con
  c4_l4: 55.272, // Câu 4
  c4_tron: 56.213, // Đường sáng nối tới chữ tròn
  c4_xi_mang: 57.11, // Chữ xi măng
  c4_xi_moong: 57.969, // măng đổi thành moong
  c4_chu_con: 59.141, // Chữ con nảy sáng
  c4_chu_tron: 59.939, // Chữ tròn nảy sáng
  c5_chuyen: 60.825, // Lướt dọc mặt cầu đêm lên đèn
  c5_mot_cau: 61.521, // Ra tới đầu cầu
  c5_hai_bien: 62.494, // Hai tấm biển lộ ra
  c5_truong: 63.106, // Biển TRƯỜNG TIỀN
  c5_trang: 63.804, // Biển TRÀNG TIỀN
  c5_ten: 64.463, // Dấu hỏi giữa hai biển
  c5_tap2: 65.219, // Thẻ TẬP 02
} as const;

export const CHAPTERS = [
  { id: "c1", title: "12 ở đâu?", start: 0.0, end: 5.35 },
  { id: "c2", title: "Giải phẫu cây cầu", start: 5.35, end: 23.385 },
  { id: "c3", title: "Ai đảo chữ?", start: 23.385, end: 39.53 },
  { id: "c4", title: "Bão Thìn và xi-moong", start: 39.53, end: 60.685 },
  { id: "c5", title: "Hẹn Tập 2", start: 60.685, end: 66.555 },
] as const;

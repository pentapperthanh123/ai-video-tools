// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep01/beats.map.json). */
export const BEATS = {
  c1_verse: 0.12, // Câu ca dao hiện từng chữ theo giọng đọc
  c1_vai: 0.753, // Chữ SÁU VÀI
  c1_nhip: 1.569, // Chữ MƯỜI HAI NHỊP
  c1_dem: 2.638, // Máy quay lùi rộng, bắt đầu đếm vòm
  c1_sau_vom: 3.567, // Đủ 6 vòm sáng, số 1-6
  c1_rua: 4.546, // Mộc 12 Ở ĐÂU?
  c1_mo: 5.498, // Mèo Mệ nhún vai
  c2_cau_ni: 6.395, // Tấm bản vẽ quét ngang, cầu 3D hóa nét trắng
  c2_thep: 6.968, // Khung tên: vật liệu thép
  c2_luoc: 7.718, // Khung tên: dáng vành lược
  c2_song: 8.754, // Nhãn sông Hương
  c2_dai: 9.706, // Trục kích thước 402,6 m chạy hết cầu
  c2_dai_xong: 11.159, // Chốt số 402,6 m
  c2_hop_dong: 11.503, // Trục năm mở ra
  c2_1897: 12.479, // Mốc 1897
  c2_1900: 13.896, // Mốc 1900
  c2_vua: 15.824, // Nhãn đời vua Thành Thái
  c2_gac: 16.93, // Sang cảnh đếm trụ
  c2_tru: 17.449, // Đếm 5 trụ giữa sông
  c2_mo: 18.556, // Đếm 2 mố ở hai bờ (màu khác)
  c2_sau_nhip: 20.079, // Bật 6 nhịp + thẻ 5 TRỤ + 2 MỐ = 6 NHỊP
  c2_moi_nhip: 21.123, // Cắt cận một nhịp
  c2_67: 21.932, // Kích thước chừng 67 m
  c2_mat_cau: 23.004, // Nhìn từ trên xuống mặt cầu
  c2_6m: 23.825, // Kích thước 6 m
  c2_ngo: 24.905, // Bay từ chính diện sang góc chéo bên hông
  c2_nhip_nao: 26.696, // Tách hai mặt vày: trước đỏ, sau tím
  c2_hai_vong: 27.422, // Nhãn VÒNG 1, VÒNG 2
  c2_vay: 29.827, // Thẻ VÀY
  c2_vai: 30.541, // Thẻ = VÀI
  c2_vi: 31.303, // Thẻ ← chữ VÌ
  c2_nhan: 32.644, // Đếm từng cặp vày 1-12
  c2_12: 34.466, // Điểm nhấn = 12 VÀY
  c3_nham: 35.75, // Mở sổ ca dao, hai thẻ úp
  c3_khong: 37.759, // Mộc DẠ KHÔNG
  c3_ca_dao: 38.714, // Lật thẻ dị bản
  c3_cau1: 40.428, // Dị bản 1, dòng 1
  c3_12vai: 41.071, // Gạch chân 12 vài
  c3_6nhip: 42.011, // Gạch chân 6 nhịp
  c3_cau1b: 42.876, // Dị bản 1, dòng 2
  c3_cau2: 45.22, // Lật sang dị bản 2
  c3_cau2a: 46.173, // Dị bản 2, dòng 1
  c3_ghenh: 47.53, // Dị bản 2, dòng 2
  c3_ts: 49.12, // Thẻ nguồn TS. Trần Đức Anh Sơn
  c3_biet: 51.176, // Mèo Mệ gật gù
  c3_dao: 52.688, // Hai con số đổi chỗ
  c3_6vai: 53.045, // Đáp xuống SÁU VÀI
  c3_12nhip: 53.855, // Đáp xuống MƯỜI HAI NHỊP
  c3_tai: 54.879, // Sóng âm chạy dưới câu hát
  c3_van: 55.819, // Dấu BẢN PHỔ BIẾN
  c4_chuyen: 56.83, // Trời tối dần, gió nổi
  c4_ngay: 58.844, // Lịch 11/9/1904
  c4_bao: 61.237, // Chớp, BÃO NĂM THÌN
  c4_cuon: 62.023, // Bốn vài phía bờ bắc lần lượt đổ
  c4_bon_vai: 62.392, // Nhãn 4 VÀI CẦU
  c4_xuong: 63.011, // Nước tung, máy quay rung
  c4_sua: 64.165, // Trời quang, đồng hồ năm chạy 1904-1906
  c4_1906: 64.759, // Dừng ở 1906
  c4_van_go: 65.854, // Mặt cầu lót ván
  c4_duc: 66.818, // Bê tông quét dọc mặt cầu
  c4_cot_thep: 67.735, // Nhãn lưới thép
  c4_moi_la: 68.342, // Mặt cầu mới, nhìn dọc
  c4_ke: 70.205, // Tờ thơ mở ra
  c4_l1: 73.0, // Câu 1
  c4_l2: 74.677, // Câu 2
  c4_moong: 75.877, // Sáng chữ xi-moong
  c4_l3: 76.477, // Câu 3
  c4_con: 77.477, // Đường sáng nối tới chữ con
  c4_l4: 78.077, // Câu 4
  c4_tron: 79.115, // Đường sáng nối tới chữ tròn
  c4_xi_mang: 80.31, // Chữ xi măng
  c4_xi_moong: 81.208, // măng đổi thành moong
  c4_chu_con: 82.958, // Chữ con nảy sáng
  c4_chu_tron: 83.673, // Chữ tròn nảy sáng
  c5_chuyen: 84.545, // Lướt dọc mặt cầu đêm lên đèn
  c5_mot_cau: 86.09, // Ra tới đầu cầu
  c5_hai_bien: 87.792, // Hai tấm biển lộ ra
  c5_truong: 88.733, // Biển TRƯỜNG TIỀN
  c5_trang: 89.721, // Biển TRÀNG TIỀN
  c5_ten: 90.675, // Dấu hỏi giữa hai biển
  c5_tap2: 92.427, // Thẻ TẬP 02
} as const;

export const CHAPTERS = [
  { id: "c1", title: "12 ở đâu?", start: 0.0, end: 6.195 },
  { id: "c2", title: "Giải phẫu cây cầu", start: 6.195, end: 35.525 },
  { id: "c3", title: "Ai đảo chữ?", start: 35.525, end: 56.605 },
  { id: "c4", title: "Bão Thìn và xi-moong", start: 56.605, end: 84.32 },
  { id: "c5", title: "Hẹn Tập 2", start: 84.32, end: 94.585 },
] as const;

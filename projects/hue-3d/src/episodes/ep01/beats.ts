// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep01/beats.map.json). */
export const BEATS = {
  c1_verse: 0.072, // Câu ca dao hiện từng chữ theo giọng đọc
  c1_vai: 0.756, // Chữ SÁU VÀI
  c1_nhip: 1.366, // Chữ MƯỜI HAI NHỊP
  c1_dem: 5.696, // Máy quay lùi rộng, bắt đầu đếm vòm
  c1_sau_vom: 6.662, // Đủ 6 vòm sáng, số 1-6
  c1_rua: 7.686, // Mộc 12 Ở ĐÂU?
  c1_mo: 8.505, // Mèo Mệ nhún vai
  c2_cau_ni: 10.23, // Tấm bản vẽ quét ngang, cầu 3D hóa nét trắng
  c2_thep: 10.23, // Khung tên: vật liệu thép
  c2_luoc: 10.805, // Khung tên: dáng vành lược
  c2_song: 11.38, // Nhãn kích thước
  c2_dai: 11.735, // Trục kích thước 402,6 m chạy hết cầu
  c2_dai_xong: 13.041, // Chốt số 402,6 m
  c2_hop_dong: 14.211, // Trục năm mở ra
  c2_1897: 14.663, // Mốc 1897
  c2_1900: 15.959, // Mốc 1900
  c2_vua: 17.721, // Nhãn đời Thành Thái
  c2_gac: 20.019, // Sang cảnh đếm trụ
  c2_tru: 20.019, // Đếm 5 trụ giữa sông
  c2_mo: 21.303, // Đếm 2 mố ở hai bờ (màu khác)
  c2_sau_nhip: 22.598, // Bật 6 nhịp + thẻ 5 TRỤ + 2 MỐ = 6 NHỊP
  c2_moi_nhip: 23.548, // Cắt cận một nhịp
  c2_67: 24.344, // Kích thước chừng 67 m
  c2_mat_cau: 26.138, // Nhìn từ trên xuống mặt cầu
  c2_6m: 26.138, // Kích thước 6 m
  c2_ngo: 27.839, // Bay từ chính diện sang góc chéo bên hông
  c2_nhip_nao: 29.708, // Tách hai mặt vày: trước đỏ, sau tím
  c2_hai_vong: 30.482, // Nhãn VÒNG 1, VÒNG 2
  c2_vay: 32.706, // Thẻ VÀY
  c2_vai: 32.887, // Thẻ = VÀI
  c2_vi: 33.99, // Thẻ ← chữ VÌ
  c2_nhan: 35.227, // Đếm từng cặp vày 1-12
  c2_12: 36.532, // Điểm nhấn = 12 VÀY
  c3_nham: 38.953, // Mở sổ ca dao, hai thẻ úp
  c3_khong: 40.449, // Mộc KHÔNG ĐÂU!
  c3_ca_dao: 41.726, // Lật thẻ dị bản
  c3_cau1: 43.388, // Dị bản 1, dòng 1
  c3_12vai: 44.07, // Gạch chân 12 vài
  c3_6nhip: 44.91, // Gạch chân 6 nhịp
  c3_cau1b: 45.704, // Dị bản 1, dòng 2
  c3_cau2: 48.771, // Lật sang dị bản 2
  c3_cau2a: 49.91, // Dị bản 2, dòng 1
  c3_ghenh: 51.228, // Dị bản 2, dòng 2
  c3_ts: 54.568, // Thẻ nguồn TS. Trần Đức Anh Sơn
  c3_biet: 57.288, // Mèo Mệ gật gù
  c3_dao: 57.651, // Hai con số đổi chỗ
  c3_6vai: 58.058, // Đáp xuống SÁU VÀI
  c3_12nhip: 58.616, // Đáp xuống MƯỜI HAI NHỊP
  c3_tai: 60.026, // Sóng âm chạy dưới câu hát
  c3_van: 60.819, // Dấu BẢN PHỔ BIẾN
  c4_chuyen: 63.17, // Trời tối dần, gió nổi
  c4_ngay: 65.475, // Lịch 11/9/1904
  c4_bao: 64.27, // Chớp, BÃO NĂM THÌN
  c4_cuon: 69.053, // Bốn vài phía bờ bắc lần lượt đổ
  c4_bon_vai: 69.457, // Nhãn 4 VÀI CẦU
  c4_xuong: 70.219, // Nước tung, máy quay rung
  c4_sua: 72.286, // Trời quang, đồng hồ năm chạy 1904-1906
  c4_1906: 72.994, // Dừng ở 1906
  c4_van_go: 73.918, // Mặt cầu lót ván
  c4_duc: 74.875, // Bê tông quét dọc mặt cầu
  c4_cot_thep: 75.682, // Nhãn lưới thép
  c4_moi_la: 76.93, // Mặt cầu mới, nhìn dọc
  c4_ke: 78.705, // Tờ thơ mở ra
  c4_l1: 80.273, // Câu 1
  c4_l2: 81.808, // Câu 2
  c4_moong: 83.072, // Sáng chữ xi-moong
  c4_l3: 83.695, // Câu 3
  c4_con: 84.678, // Đường sáng nối tới chữ con
  c4_l4: 85.155, // Câu 4
  c4_tron: 86.163, // Đường sáng nối tới chữ tròn
  c4_xi_mang: 89.153, // Chữ xi măng
  c4_xi_moong: 90.412, // măng đổi thành moong
  c4_chu_con: 91.859, // Chữ con nảy sáng
  c4_chu_tron: 92.356, // Chữ tròn nảy sáng
  c5_chuyen: 93.616, // Lướt dọc mặt cầu đêm lên đèn
  c5_mot_cau: 95.198, // Ra tới đầu cầu
  c5_hai_bien: 96.294, // Hai tấm biển lộ ra
  c5_truong: 97.483, // Biển TRƯỜNG TIỀN
  c5_trang: 98.053, // Biển TRÀNG TIỀN
  c5_ten: 99.167, // Dấu hỏi giữa hai biển
  c5_tap2: 101.197, // Thẻ TẬP 02
} as const;

export const CHAPTERS = [
  { id: "c1", title: "12 ở đâu?", start: 0.0, end: 9.475 },
  { id: "c2", title: "Giải phẫu cây cầu", start: 9.475, end: 37.945 },
  { id: "c3", title: "Ai đảo chữ?", start: 37.945, end: 61.9 },
  { id: "c4", title: "Bão Thìn và xi-moong", start: 61.9, end: 93.1 },
  { id: "c5", title: "Hẹn Tập 2", start: 93.1, end: 102.73 },
] as const;

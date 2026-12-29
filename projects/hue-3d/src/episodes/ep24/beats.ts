// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep24. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_nha_nay_noi_nha_kia: 1.177, // chữ lớn: NHÀ NỐI NHÀ BÀY MÂM
  c1_nhung_nguoi_khong_quen: 5.214, // con dấu: GIỖ NGƯỜI KHÔNG QUEN
  c2_thang_bay_nam: 6.291, // chữ lớn: THÁNG 7/1885
  c2_kinh_do_that_thu: 11.006, // con dấu: KINH ĐÔ THẤT THỦ
  c2_co_nguon_ghi: 13.791, // nhãn: Có nguồn ghi khoảng 1.200 người
  c2_nhieu_ngan: 16.311, // nhãn: Có nơi viết nhiều ngàn
  c2_chua_co_con_so: 17.546, // con dấu: CHƯA CÓ CON SỐ CHẮC
  c3_hai_muoi_ba_thang_nam: 19.621, // chữ lớn: 23 THÁNG 5 ÂM LỊCH
  c3_toi_cuoi_thang: 21.831, // nhãn: Cúng tới cuối tháng
  c4_chao_loang: 25.321, // nhãn: Cháo loãng, cơm nắm, muối
  c4_nuoc_trong: 27.891, // nhãn: Nước trong, nước chè
  c4_cho_nguoi_chet_khat: 29.031, // con dấu: CHO NGƯỜI ĐÓI, NGƯỜI KHÁT
  c4_mot_dong_lua: 30.791, // chữ lớn: MỘT ĐỐNG LỬA
  c4_toi_suoi: 32.726, // nhãn: Cho người chết dưới nước
  c5_tam_tram_chin_muoi_bon: 34.021, // chữ lớn: 1894
  c5_dan_am_hon: 36.151, // nhãn: Lập đàn Âm Hồn
  c5_hon_mot_tram_bon_muoi: 38.091, // chữ lớn: HƠN 140 NĂM
  c5_them_cui: 43.586, // nhãn: Đống lửa vẫn có người thêm củi
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Giỗ người không quen", start: 0.0, end: 6.131 },
  { id: "c2", title: "Đêm kinh đô thất thủ", start: 6.131, end: 18.876 },
  { id: "c3", title: "23 tháng 5 âm lịch", start: 18.876, end: 23.731 },
  { id: "c4", title: "Mâm cúng", start: 23.731, end: 33.276 },
  { id: "c5", title: "Hơn 140 năm", start: 33.276, end: 44.676 },
] as const;

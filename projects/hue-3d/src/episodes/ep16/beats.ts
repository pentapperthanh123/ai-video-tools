// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep16. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_co_loi_don: 0.05, // chữ lớn: CÓ LỜI ĐỒN
  c1_khong_co_vua: 2.493, // con dấu: DƯỚI MỘ KHÔNG CÓ VUA?
  c1_mot_cho_khac: 5.184, // nhãn: Chôn ở một chỗ khác?
  c1_hai_tram_nguoi: 6.224, // chữ lớn: 200 NGƯỜI
  c1_khong_ai_lo: 8.354, // con dấu: CHỈ LÀ LỜI ĐỒN
  c2_chua_tung_duoc_chung_minh: 11.649, // con dấu: CHƯA CÓ BẰNG CHỨNG
  c2_chua_thay_su_lieu: 13.469, // nhãn: Chưa thấy sử liệu ghi số 200
  c3_tu_luc_vua_con_song: 18.989, // nhãn: Xây lúc vua còn sống
  c3_nghi_ngoi_o_day: 20.809, // chữ lớn: NƠI NGHỈ NGƠI
  c3_tam_tram_tam_muoi_ba: 23.329, // nhãn: Vua mất năm 1883
  c3_tam_tram_sau_muoi_sau: 27.284, // chữ lớn: 1866
  c3_loan_chay_voi: 31.999, // con dấu: LOẠN CHÀY VÔI
  c3_co_the_ky_uc: 32.784, // nhãn: Ký ức nuôi lời đồn?
  c3_la_minh_doan: 35.774, // con dấu: MÌNH ĐOÁN THÔI
  c4_mo_nghi_trang: 40.434, // nhãn: Mộ nghi trang?
  c4_mo_that_nam_o_dau: 42.644, // con dấu: KHÔNG AI CHỈ RA ĐƯỢC
  c5_con_so_hai_tram: 47.124, // chữ lớn: CON SỐ 200
  c5_khong_ai_biet_tu_dau: 48.849, // nhãn: Ai cũng kể, từ đâu ra?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Lời đồn", start: 0.0, end: 9.489 },
  { id: "c2", title: "Có bằng chứng không?", start: 9.489, end: 15.579 },
  { id: "c3", title: "Vì sao đồn dai?", start: 15.579, end: 37.479 },
  { id: "c4", title: "Mộ thật ở đâu?", start: 37.479, end: 43.779 },
  { id: "c5", title: "Con số 200", start: 43.779, end: 50.719 },
] as const;

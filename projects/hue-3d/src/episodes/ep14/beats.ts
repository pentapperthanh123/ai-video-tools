// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep14. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_lam_dan: 0.05, // chữ lớn: LÀM DÂN, HƠN LÀM VUA?
  c1_le_thoai_vi: 4.087, // nhãn: Lễ thoái vị của vua Bảo Đại
  c1_khong_he_doc: 6.61, // con dấu: HÔM ĐÓ KHÔNG ĐỌC
  c1_ba_muoi_thang_tam: 7.762, // chữ lớn: 30/8/1945
  c1_truoc_ngo_mon: 10.282, // nhãn: Trước Ngọ Môn
  c1_trao_an_va_kiem: 13.647, // nhãn: Trao ấn và kiếm
  c2_do_lai: 17.072, // nhãn: Tuổi Trẻ dò lại, 2025
  c2_khong_co_cau_nay: 19.852, // con dấu: KHÔNG CÓ CÂU NÀY
  c2_huy_can: 21.222, // chữ lớn: CÙ HUY CẬN
  c2_phai_doan: 22.197, // nhãn: Trong phái đoàn nhận ấn kiếm
  c2_khong_co_cau_ay: 24.977, // con dấu: CŨNG NÓI: KHÔNG CÓ
  c3_vay_no_o_dau_ra: 26.077, // chữ lớn: VẬY Ở ĐÂU RA?
  c3_chi_la_som_hon: 28.272, // nhãn: Có thật, chỉ là sớm hơn
  c3_muoi_bay_thang_tam: 29.447, // chữ lớn: 17/8
  c3_chieu_gui_quoc_dan: 30.602, // nhãn: Chiếu gửi quốc dân
  c3_chieu_gui_hoang_toc: 38.407, // nhãn: 25/8 · Chiếu gửi hoàng tộc
  c4_muoi_ba_ngay: 40.872, // chữ lớn: SỚM HƠN 13 NGÀY
  c4_ghep_vao_khung_canh: 43.847, // nhãn: Người đời sau ghép vào
  c5_cau_noi_la_that: 45.337, // chữ lớn: CÂU THẬT
  c5_duoc_ghep_vao_sau: 48.312, // con dấu: CẢNH GHÉP
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Câu nói nổi tiếng", start: 0.0, end: 14.587 },
  { id: "c2", title: "Dò lại bản chiếu", start: 14.587, end: 25.917 },
  { id: "c3", title: "Vậy ở đâu ra?", start: 25.917, end: 39.347 },
  { id: "c4", title: "Sớm hơn 13 ngày", start: 39.347, end: 45.177 },
  { id: "c5", title: "Câu thật, cảnh ghép", start: 45.177, end: 49.987 },
] as const;

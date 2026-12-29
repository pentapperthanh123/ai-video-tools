// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep13. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_tay_ngai_vua: 0.05, // chữ lớn: TAY NGAI
  c1_muoi_bon_manh: 1.943, // con dấu: VỠ 14 MẢNH
  c1_khong_phai_vi_chien_tranh: 2.771, // nhãn: Không phải vì chiến tranh
  c1_hai_muoi_bon_thang_nam: 5.629, // chữ lớn: 24/5/2025
  c1_leo_len_ngai: 9.204, // nhãn: Leo lên ngai
  c1_be_gay: 10.359, // con dấu: GÃY TAY NGAI TRÁI
  c2_bao_vat_quoc_gia: 12.239, // chữ lớn: BẢO VẬT QUỐC GIA
  c2_ngai_vang_duy_nhat: 15.394, // nhãn: Ngai duy nhất còn nguyên vẹn
  c2_khoi_to: 18.324, // nhãn: Bị khởi tố, tạm giam
  c2_sao_khach_leo_len: 22.244, // con dấu: SAO LEO LÊN ĐƯỢC?
  c3_dua_ve_bao_tang: 24.124, // nhãn: Ngai thật → bảo tàng
  c3_mot_ban_sao: 26.139, // chữ lớn: BẢN SAO 1:1
  c3_chup_hinh_voi: 30.074, // nhãn: Bạn từng chụp hình với nó?
  c4_thang_tu: 31.369, // nhãn: Tháng 4/2026
  c4_go_cung_chat: 35.709, // chữ lớn: GỖ CÙNG CHẤT
  c4_son_ta_va_vang: 38.489, // con dấu: SƠN TA + VÀNG THẬT
  c4_hoi_dong_chuyen_mon: 39.664, // nhãn: Không làm sai yếu tố gốc
  c4_bon_thang_sau: 43.029, // chữ lớn: 4/6/2026
  c5_mot_vet_seo: 48.974, // chữ lớn: MỘT VẾT SẸO
  c5_nen_giau_di: 50.794, // con dấu: GIẤU ĐI?
  c5_ghi_ro_cho: 51.949, // nhãn: Hay ghi rõ cho người xem?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Vỡ thành 14 mảnh", start: 0.0, end: 11.689 },
  { id: "c2", title: "Bảo vật quốc gia", start: 11.689, end: 23.379 },
  { id: "c3", title: "Bản sao trong điện", start: 23.379, end: 31.209 },
  { id: "c4", title: "Vá bằng sơn và vàng", start: 31.209, end: 46.879 },
  { id: "c5", title: "Vết sẹo", start: 46.879, end: 53.819 },
] as const;

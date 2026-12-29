// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep18. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_bun_bo_hue: 0.987, // chữ lớn: BÚN BÒ HUẾ
  c1_co_phai_xin_phep: 1.735, // con dấu: PHẢI XIN PHÉP HUẾ?
  c2_hai_nghin_khong_tram_muoi_sau: 3.386, // chữ lớn: 2016
  c2_nhan_hieu_chung_nhan: 7.141, // nhãn: Nhãn hiệu chứng nhận
  c2_cung_phai_xin: 10.051, // con dấu: BÁN BÚN CŨNG PHẢI XIN?
  c2_la_cai_lo_go: 12.186, // con dấu: KHÓA: CÁI LOGO
  c2_ai_ban_cung_ghi: 13.991, // chữ lớn: TÊN MÓN: TỰ DO
  c3_thang_sau_nam: 19.026, // nhãn: Tháng 6/2025
  c3_thanh_di_san_quoc_gia: 22.326, // chữ lớn: DI SẢN QUỐC GIA
  c3_hang_mi: 24.266, // nhãn: Tháng 9/2025 · hãng mì gói
  c3_duoc_ghi_ten: 25.826, // chữ lớn: XIN GHI TÊN
  c3_hoan_nghenh: 28.426, // nhãn: Hoan nghênh, có điều kiện
  c4_co_tu_bao_gio: 32.616, // chữ lớn: CÓ TỪ BAO GIỜ?
  c4_bun_gio_heo: 38.386, // nhãn: Ban đầu là bún giò heo?
  c4_thit_bo_them_vao: 39.151, // nhãn: Thịt bò thêm vào sau?
  c5_mang_ten_hue: 41.226, // chữ lớn: MANG TÊN HUẾ
  c5_di_xa_duoc: 45.161, // con dấu: NHỜ VẬY MỚI ĐI XA
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Phải xin phép không?", start: 0.0, end: 3.031 },
  { id: "c2", title: "Khóa logo, không khóa", start: 3.031, end: 17.061 },
  { id: "c3", title: "Chuyện nóng trở lại", start: 17.061, end: 31.871 },
  { id: "c4", title: "Có từ bao giờ?", start: 31.871, end: 40.286 },
  { id: "c5", title: "Tên Huế đi xa", start: 40.286, end: 46.836 },
] as const;

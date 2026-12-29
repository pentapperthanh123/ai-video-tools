// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep21. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_khu_mo_thai_giam: 1.375, // chữ lớn: KHU MỘ THÁI GIÁM
  c1_khong_co_ai: 4.276, // con dấu: 2 NGÔI KHÔNG AI NẰM
  c2_ca_doi_trong_cung: 5.749, // chữ lớn: CẢ ĐỜI TRONG CUNG
  c2_khong_vo: 8.124, // nhãn: Không vợ, không con
  c2_khong_ai_cung_gio: 11.084, // con dấu: SỢ KHÔNG AI CÚNG GIỖ
  c3_tam_tram_bon_muoi_tam: 12.964, // nhãn: Khoảng năm 1848
  c3_chau_phuoc_nang: 14.509, // chữ lớn: CHÂU PHƯỚC NĂNG
  c3_gop_tien_gop_dat: 18.084, // nhãn: Góp tiền, góp đất
  c3_vua_tu_duc_dat_ten: 19.244, // nhãn: Vua Tự Đức đặt tên
  c3_la_tu_hieu: 20.414, // chữ lớn: CHÙA TỪ HIẾU
  c4_mot_nghin_chin_tram_linh_mot: 24.489, // nhãn: Văn bia 1901
  c4_biet_nuong_nho: 29.334, // con dấu: BIẾT NƯƠNG NHỜ VÀO ĐÂU?
  c4_chung_hai_muoi_lam: 31.094, // chữ lớn: CHỪNG 25 NGÔI
  c4_ba_bac_theo: 32.639, // nhãn: Ba bậc theo vai vế
  c4_la_mo_gio: 34.459, // nhãn: 2 ngôi trống: mộ gió
  c5_ram_thang_muoi_mot: 37.479, // chữ lớn: RẰM THÁNG 11
  c5_le_gio_chung: 39.804, // nhãn: Lễ giỗ chung (âm lịch)
  c5_tung_so_khong_ai: 40.979, // nhãn: Từng sợ không ai cúng
  c5_hon_mot_tram_nam: 44.084, // chữ lớn: HƠN 100 NĂM HƯƠNG KHÓI
} as const;

export const CHAPTERS = [
  { id: "c1", title: "2 ngôi không người", start: 0.0, end: 5.004 },
  { id: "c2", title: "Sợ không ai giỗ", start: 5.004, end: 12.024 },
  { id: "c3", title: "Góp tiền dựng chùa", start: 12.024, end: 23.744 },
  { id: "c4", title: "Văn bia 1901", start: 23.744, end: 36.554 },
  { id: "c5", title: "Hơn trăm năm hương", start: 36.554, end: 45.564 },
] as const;

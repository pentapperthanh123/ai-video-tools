// Tự sinh từ episodes/ep13/vo.json bằng episodes/ep13/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep13/beats.map.json). */
export const BEATS = {
  c1_cao_20m: 0.873, // nhãn: Cao 20m · Dài 50m
  c1_bo_hoang: 6.075, // con dấu: NỔI TIẾNG NHỜ BỎ HOANG
  c2_70_ty: 11.977, // chữ lớn: 70 TỶ ĐỒNG
  c2_mo_cua_2004: 15.661, // chữ lớn: NĂM 2004
  c2_san_khau: 16.931, // nhãn: Sân khấu 2.500 chỗ · Máng trượt
  c2_dong_cua_2011: 23.962, // chữ lớn: 2011 · BỎ HOANG
  c3_thuy_cung: 27.96, // chữ lớn: THỦY CUNG 3 TẦNG
  c3_ham_rang: 31.469, // nhãn: Cầu thang xoắn lên miệng rồng
  c3_ba_ca_sau: 36.744, // con dấu: 3 CON CÁ SẤU
  c4_bao_my_2016: 42.383, // chữ lớn: BÁO MỸ 2016
  c4_yeu_tim: 46.017, // nhãn: "Không dành cho người yếu tim"
  c4_mv_quoc_te: 49.558, // chữ lớn: MV QUỐC TẾ
  c5_pha_do_2024: 55.941, // chữ lớn: ĐẦU NĂM 2024
  c5_nam_giap_thin: 58.396, // con dấu: SUÝT ĐẬP NĂM RỒNG
  c5_giu_lai: 61.323, // nhãn: TP. Huế thỏa thuận giữ lại
  c6_20_ty: 63.726, // chữ lớn: CHỈNH TRANG 20 TỶ
  c6_mien_phi: 68.431, // nhãn: >2km đá granite · Miễn phí
  c6_khong_leo: 71.299, // nhãn: Chỉ đứng ngắm, không leo rồng
  c6_nghi_cung_la: 74.756, // chữ lớn: 70 TỶ → VẮNG TANH
  c6_nua_vong: 77.299, // nhãn: Rêu phong hay sáng đẹp?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Nổi tiếng vì bỏ hoang", start: 0.0, end: 6.7 },
  { id: "c2", title: "Công viên 70 tỷ", start: 6.7, end: 26.157 },
  { id: "c3", title: "Bên trong bụng rồng", start: 26.157, end: 39.912 },
  { id: "c4", title: "Báo Mỹ & MV quốc tế", start: 39.912, end: 52.777 },
  { id: "c5", title: "Suýt bị đập năm Rồng", start: 52.777, end: 63.042 },
  { id: "c6", title: "Lột xác 20 tỷ", start: 63.042, end: 81.967 },
] as const;

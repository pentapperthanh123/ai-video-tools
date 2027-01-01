// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep17. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_hon_muoi_ky: 0.807, // chữ lớn: HƠN 10 KÝ VÀNG
  c1_khong_nam_o_hue: 1.943, // con dấu: KHÔNG Ở HUẾ
  c1_bao_tang_tu_nhan: 4.466, // nhãn: Bắc Ninh · bảo tàng tư nhân
  c1_hoang_de_chi_bao: 6.008, // chữ lớn: HOÀNG ĐẾ CHI BẢO
  c1_tam_tram_hai_muoi_ba: 7.748, // nhãn: Đúc năm 1823 · vua Minh Mạng
  c1_trao_an_o_ngo_mon: 12.268, // nhãn: 1945 · trao ấn ở Ngọ Môn
  c2_chin_tram_nam_muoi_hai: 15.953, // chữ lớn: 1952
  c2_nghia_do: 18.863, // nhãn: Nghĩa Đô, Hà Nội
  c2_an_va_kiem: 22.018, // con dấu: ẤN VÀ KIẾM
  c2_giao_lai_cho: 23.193, // nhãn: Giao lại cho phía Bảo Đại
  c2_sang_phap: 26.558, // chữ lớn: 1953 → PHÁP
  c3_gan_bay_muoi_nam: 27.268, // nhãn: Gần 70 năm sau
  c3_phien_dau_dung_lai: 30.438, // con dấu: PARIS: DỪNG ĐẤU GIÁ
  c3_nha_suu_tap: 33.368, // nhãn: Một nhà sưu tập ở Bắc Ninh
  c3_sau_phay_mot: 35.188, // chữ lớn: 6,1 TRIỆU EURO
  c3_mot_tram_nam_muoi_ba: 36.733, // nhãn: Hơn 153 tỷ đồng
  c4_thi_nen_ve_lai: 43.523, // nhãn: Nên về chỗ vua dùng?
  c4_khong_ai_bo_tien: 46.108, // nhãn: Không ai bỏ tiền thì sao?
  c4_khong_giu_nua: 49.998, // nhãn: Khi không giữ nữa
  c4_cho_nha_nuoc: 51.543, // chữ lớn: → NHÀ NƯỚC
  c5_da_ve_toi_viet_nam: 53.408, // chữ lớn: ĐÃ VỀ VIỆT NAM
  c5_them_mot_quang: 55.993, // con dấu: THÊM MỘT QUÃNG NỮA?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Không ở Huế", start: 0.0, end: 15.208 },
  { id: "c2", title: "Dưới nền nhà đổ", start: 15.208, end: 27.108 },
  { id: "c3", title: "6,1 triệu euro", start: 27.108, end: 42.013 },
  { id: "c4", title: "Hai bên đều có lý", start: 42.013, end: 52.288 },
  { id: "c5", title: "Còn một quãng nữa?", start: 52.288, end: 58.238 },
] as const;

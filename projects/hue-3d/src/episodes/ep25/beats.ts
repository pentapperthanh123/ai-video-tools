// Tự sinh từ episodes/ep25/vo.json bằng episodes/ep25/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep25/beats.map.json). */
export const BEATS = {
  c1_nham: 0.822, // con dấu: KHÔNG PHẢI CỬA KINH THÀNH
  c1_13_cua: 4.924, // chữ lớn: 13 CỬA NGOÀI
  c1_mo_2026: 6.931, // chữ lớn: MỞ LẠI 2026
  c2_1805: 10.825, // chữ lớn: 1805 – 1832
  c2_10km: 21.039, // chữ lớn: CHU VI ~10 KM · 520 HA
  c2_21m: 25.105, // nhãn: Cao 6,6 m · Dày 21 m
  c2_24_phao_dai: 30.961, // chữ lớn: 24 PHÁO ĐÀI VAUBAN
  c2_hao_nuoc: 35.801, // nhãn: Hào rộng 30–40 m
  c3_ky_dai: 40.307, // chữ lớn: KỲ ĐÀI & PHU VĂN LÂU
  c3_than_cong: 44.889, // nhãn: 4 Tứ Thời · 5 Ngũ Hành
  c3_4_cua_nam: 47.966, // chữ lớn: 4 CỬA MẶT NAM
  c3_cua_ngan: 53.787, // nhãn: Thể Nhơn (Cửa Ngăn)
  c3_cua_sap: 60.718, // con dấu: QUẢNG ĐỨC (CỬA SẬP 1953)
  c3_nha_do: 62.255, // nhãn: Nhà Đồ · Thượng Tứ
  c4_cua_huu: 67.389, // chữ lớn: MẶT TÂY (3 CỬA)
  c4_cua_hau: 75.495, // nhãn: Bắc: Cửa Hậu & Trấn Bình Môn
  c4_dong_ba: 79.852, // nhãn: Đông: Đông Ba & Kẻ Trài
  c4_ke_trai: 86.854, // con dấu: CỬA KẺ TRÀI MỞ 30/5/2026
  c5_thuy_quan: 95.003, // chữ lớn: 2 CỬA THỦY QUAN
  c5_ngu_ha: 99.435, // nhãn: Sông Ngự Hà xuyên tâm
  c6_hoang_thanh: 111.034, // chữ lớn: HOÀNG THÀNH (ĐẠI NỘI)
  c6_ngo_mon: 115.106, // chữ lớn: NGỌ MÔN · 5 LỐI ĐI
  c6_3_cua: 124.977, // nhãn: Hiển Nhơn · Chương Đức · Hòa Bình
  c7_tu_cam: 132.575, // chữ lớn: VÒNG 3: TỬ CẤM THÀNH
  c7_dai_cung: 138.012, // nhãn: Đại Cung Môn 1947 → Phục dựng
  c8_unesco: 144.604, // chữ lớn: DI SẢN UNESCO 1993
  c8_di_dan: 148.098, // nhãn: Giải tỏa Thượng Thành & Eo Bầu
  c8_chon_cua: 159.046, // chữ lớn: BẠN CHỌN CỬA NÀO?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Nhầm Ngọ Môn & 2026", start: 0.0, end: 10.135 },
  { id: "c2", title: "Pháo đài Vauban", start: 10.135, end: 37.63 },
  { id: "c3", title: "4 cửa mặt Nam", start: 37.63, end: 65.905 },
  { id: "c4", title: "Tây, Bắc & Kẻ Trài", start: 65.905, end: 91.14 },
  { id: "c5", title: "2 cửa dưới mặt nước", start: 91.14, end: 105.19 },
  { id: "c6", title: "Hoàng thành 4 cửa", start: 105.19, end: 129.775 },
  { id: "c7", title: "Tử Cấm Thành", start: 129.775, end: 143.97 },
  { id: "c8", title: "Thượng Thành 2026", start: 143.97, end: 164.235 },
] as const;

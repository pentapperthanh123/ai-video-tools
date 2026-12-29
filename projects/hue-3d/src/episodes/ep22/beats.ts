// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep22. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_ao_dai_ra_doi: 0.05, // chữ lớn: HUẾ HAY HÀ NỘI?
  c1_cung_co_ly: 3.14, // con dấu: BÊN NÀO CŨNG CÓ LÝ
  c2_phe_hue_noi_truoc: 4.028, // nhãn: Phe Huế nói trước
  c2_bay_tram_bon_muoi_bon: 5.653, // chữ lớn: 1744 · PHÚ XUÂN
  c2_cai_khuy: 9.603, // nhãn: Áo cài khuy, mặc với quần
  c2_ao_nam_than: 14.338, // chữ lớn: ÁO NĂM THÂN
  c2_tien_than_cua_ao_dai: 15.688, // nhãn: Tiền thân của áo dài
  c2_tam_tram_hai_muoi_tam: 19.643, // chữ lớn: 1828 · CẤM VÁY
  c2_dat_luon_cau_ca: 22.813, // nhãn: Dân đặt luôn câu ca
  c2_cam_quan_khong_day: 25.123, // con dấu: QUẦN KHÔNG ĐÁY = VÁY
  c3_phe_ha_noi: 27.573, // nhãn: Phe Hà Nội
  c3_cat_tuong: 30.548, // chữ lớn: CÁT TƯỜNG · LEMUR
  c3_cho_om_nguoi: 32.858, // nhãn: Những năm 1930, cắt áo ôm người
  c4_ra_doi_ngay_nao: 37.533, // nhãn: Mốc chính xác?
  c4_chua_xac_dinh_duoc: 40.428, // con dấu: CHƯA XÁC ĐỊNH ĐƯỢC
  c5_noi_ve_goc: 41.723, // nhãn: Gốc: Huế có lý
  c5_noi_ve_dang: 43.333, // nhãn: Dáng: Hà Nội có lý
  c5_mac_ca_hai: 46.878, // con dấu: MẶC CẢ HAI
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Huế hay Hà Nội?", start: 0.0, end: 3.868 },
  { id: "c2", title: "Phe Huế", start: 3.868, end: 27.023 },
  { id: "c3", title: "Phe Hà Nội", start: 27.023, end: 36.203 },
  { id: "c4", title: "Mốc chính xác?", start: 36.203, end: 41.368 },
  { id: "c5", title: "Mặc cả hai", start: 41.368, end: 48.163 },
] as const;

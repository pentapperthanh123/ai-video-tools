// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep17. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_voi_dau_voi_ho: 1.366, // chữ lớn: VOI ĐẤU HỔ
  c1_duoc_dinh_san: 3.33, // con dấu: ĐỊNH SẴN TỪ TRƯỚC
  c1_con_da_vien: 6.574, // nhãn: Cồn Dã Viên, giữa sông Hương
  c1_tam_tram_hai_muoi_chin: 9.534, // chữ lớn: 1829
  c1_boi_thang_ve_phia: 12.039, // con dấu: HỔ BƠI TỚI THUYỀN VUA
  c2_xay_ho_quyen: 14.879, // chữ lớn: HỔ QUYỀN · 1830
  c2_bon_muoi_bon_met: 16.879, // nhãn: Lòng sân rộng 44 m
  c2_nam_chuong: 18.034, // nhãn: 5 chuồng nhốt hổ
  c3_thi_khong_can: 20.679, // con dấu: TRẬN ĐẤU KHÔNG CÂN
  c3_bi_bo_doi: 23.249, // nhãn: Bị bỏ đói
  c3_be_nanh_tuot_mong: 24.209, // nhãn: Bị bẻ nanh, tuốt móng
  c3_su_lieu_goc: 27.969, // nhãn: Chưa tìm được sử liệu gốc
  c3_la_loi_ke: 29.514, // con dấu: NGHE LÀ LỜI KỂ
  c4_sao_phai_ep: 30.419, // chữ lớn: SAO ÉP HỔ THUA?
  c4_voi_la_suc_manh: 33.394, // nhãn: Voi = sức mạnh nhà vua
  c4_ho_la_cai_ac: 34.939, // nhãn: Hổ = cái ác
  c5_tran_cuoi_cung: 37.664, // chữ lớn: TRẬN CUỐI: 1904
  c5_voi_van_thang: 41.224, // con dấu: VOI VẪN THẮNG
  c5_dau_truong_la_ma: 42.984, // nhãn: “Đấu trường La Mã” của Việt Nam?
  c5_la_da_thua_roi: 46.544, // con dấu: BƯỚC RA LÀ ĐÃ THUA
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Voi đấu hổ", start: 0.0, end: 13.759 },
  { id: "c2", title: "Xây Hổ Quyền", start: 13.759, end: 18.974 },
  { id: "c3", title: "Trận đấu không cân", start: 18.974, end: 30.259 },
  { id: "c4", title: "Vì sao ép hổ thua?", start: 30.259, end: 37.504 },
  { id: "c5", title: "Trận cuối 1904", start: 37.504, end: 48.024 },
] as const;

// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep23. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_cao_hai_muoi_met: 0.997, // chữ lớn: RỒNG CAO 20 M
  c1_nho_bi_bo_hoang: 4.646, // con dấu: NỔI TIẾNG VÌ BỎ HOANG
  c2_khong_tram_linh_mot: 6.308, // chữ lớn: 2001 · 70 TỶ
  c2_nhung_it_khach: 12.373, // nhãn: 2004 xong, nhưng ít khách
  c2_roi_bo_khong: 13.983, // con dấu: RỒI BỎ KHÔNG
  c2_bao_nuoc_ngoai: 17.533, // nhãn: Báo nước ngoài viết bài
  c2_khach_tay_tim_toi: 18.768, // chữ lớn: KHÁCH TÂY TÌM TỚI
  c3_nam_giap_thin: 27.298, // chữ lớn: NĂM GIÁP THÌN 2024
  c3_dap_con_rong: 24.713, // con dấu: SẼ ĐẬP CON RỒNG
  c3_nhieu_nguoi_tiec: 28.848, // nhãn: Nhiều người tiếc
  c3_thoa_thuan_giu_lai: 30.653, // chữ lớn: GIỮ LẠI
  c4_vao_cua_mien_phi: 34.923, // chữ lớn: VÀO CỬA MIỄN PHÍ
  c4_khong_duoc_leo: 37.118, // con dấu: KHÔNG LEO LÊN RỒNG
  c5_khong_keo_duoc_khach: 39.453, // nhãn: 70 tỷ: không kéo được khách
  c5_bo_hoang_gan: 40.493, // chữ lớn: BỎ HOANG GẦN 20 NĂM
  c5_lai_tim_toi: 43.208, // con dấu: KHÁCH LẠI TÌM TỚI
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Nổi tiếng vì bỏ hoang", start: 0.0, end: 5.563 },
  { id: "c2", title: "Công viên 70 tỷ", start: 5.563, end: 21.058 },
  { id: "c3", title: "Suýt bị đập", start: 21.058, end: 33.218 },
  { id: "c4", title: "Giờ ra sao?", start: 33.218, end: 37.863 },
  { id: "c5", title: "Nghĩ cũng lạ", start: 37.863, end: 44.493 },
] as const;

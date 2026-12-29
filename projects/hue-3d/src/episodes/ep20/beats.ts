// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep20. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_chin_khau_sung: 0.05, // chữ lớn: THƯỢNG TƯỚNG QUÂN
  c1_chua_ra_tran: 2.96, // con dấu: 0 TRẬN
  c2_tam_tram_linh_ba: 4.812, // chữ lớn: 1803
  c2_cua_nha_tay_son: 7.137, // nhãn: Đồng thu của nhà Tây Sơn
  c2_thanh_chin_khau: 8.862, // con dấu: ĐÚC THÀNH 9 KHẨU
  c2_bon_mua: 10.427, // nhãn: Xuân · Hạ · Thu · Đông
  c2_ngu_hanh: 11.777, // nhãn: Kim · Mộc · Thủy · Hỏa · Thổ
  c2_khoang_muoi_tan: 14.752, // chữ lớn: ≈ 10 TẤN MỖI KHẨU
  c3_tam_tram_muoi_sau: 16.242, // chữ lớn: 1816
  c3_than_oai_vo_dich: 18.177, // nhãn: Thần oai vô địch
  c3_bo_non_cui_chao: 22.582, // con dấu: BỎ NÓN CÚI CHÀO
  c4_giai_thoai_ke: 23.682, // con dấu: GIAI THOẠI
  c4_danh_truong: 28.787, // chữ lớn: DỌA ĐÁNH TRƯỢNG
  c4_sung_lan_banh: 30.967, // nhãn: Súng lăn bánh liền
  c5_tam_tram_tam_muoi_lam: 34.472, // chữ lớn: 1885
  c5_nau_thanh_tien: 39.772, // con dấu: SUÝT BỊ NẤU THÀNH TIỀN
  c5_moi_duoc_tra: 43.137, // nhãn: 1888 mới được trả
  c5_cua_nguoi_thua: 44.702, // nhãn: Đúc từ đồng của người thua
  c5_dem_nau_chay: 46.637, // nhãn: Suýt bị người thắng nấu chảy
  c5_hai_lan_thang_thua: 50.002, // con dấu: NẾM ĐỦ HAI LẦN
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Tướng quân 0 trận", start: 0.0, end: 4.067 },
  { id: "c2", title: "Đúc từ đồng Tây Sơn", start: 4.067, end: 15.497 },
  { id: "c3", title: "Thượng tướng quân", start: 15.497, end: 23.522 },
  { id: "c4", title: "Lá thư dọa súng", start: 23.522, end: 31.907 },
  { id: "c5", title: "Hai lần thắng thua", start: 31.907, end: 51.482 },
] as const;

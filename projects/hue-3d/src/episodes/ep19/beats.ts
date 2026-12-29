// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep19. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
export const BEATS = {
  c1_thuoc_loai_nho_nhat: 0.618, // chữ lớn: NHỎ NHẤT
  c1_ton_kem_nhat: 3.259, // con dấu: MÀ TỐN KÉM NHẤT
  c1_chin_tram_hai_muoi: 5.197, // chữ lớn: 1920 → 1931
  c1_vua_mat: 7.797, // nhãn: 1925: vua mất, lăng dở dang
  c1_ba_muoi_mot: 10.772, // nhãn: 11 năm mới xong
  c2_tang_thue_dat: 15.417, // chữ lớn: TĂNG THUẾ 30%?
  c2_chua_thay_van_ban_goc: 18.392, // con dấu: CHƯA THẤY VĂN BẢN GỐC
  c2_sat_thep_xi_mang: 19.762, // nhãn: Sắt, thép, xi măng: Pháp
  c2_do_su: 21.747, // nhãn: Sứ, thủy tinh: Trung Quốc, Nhật
  c3_lay_tung_manh: 24.782, // chữ lớn: TỪNG MẢNH MỘT
  c3_thanh_rong: 26.132, // nhãn: Ghép thành rồng, thành hoa
  c4_nguoi_che_noi: 28.567, // nhãn: Chê: dân khổ, nửa ta nửa Tây
  c4_nguoi_khen_noi: 32.682, // nhãn: Khen: tay nghề hiếm có
  c4_gan_mot_tram_nam: 36.362, // nhãn: Gần 100 năm sau
  c4_xep_hang_mua_ve: 37.907, // chữ lớn: XẾP HÀNG MUA VÉ
  c5_la_kiet_tac: 39.982, // chữ lớn: CÔNG CỦA AI?
  c5_cua_ong_vua: 41.722, // nhãn: Vua · thợ · dân đóng thuế
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Nhỏ mà tốn kém", start: 0.0, end: 13.047 },
  { id: "c2", title: "Tiền ở đâu ra?", start: 13.047, end: 24.427 },
  { id: "c3", title: "Đập ra, ghép lại", start: 24.427, end: 28.407 },
  { id: "c4", title: "Chê và khen", start: 28.407, end: 39.237 },
  { id: "c5", title: "Công của ai?", start: 39.237, end: 45.122 },
] as const;

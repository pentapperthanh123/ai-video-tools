// Tự sinh từ episodes/ep06/vo.json bằng episodes/ep06/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep06/beats.map.json). */
export const BEATS = {
  c1_ba: 0.551, // 3 cây cầu
  c1_trao: 1.078, // Mộc TRÁO TÊN
  c1_bh: 2.184, // Thẻ cầu sắt: BẠCH HỔ
  c1_bh_dv: 4.179, // Thẻ lật ra tên gốc DÃ VIÊN
  c1_dv: 5.3, // Thẻ cầu đường bộ: DÃ VIÊN
  c1_dv_bh: 7.293, // Thẻ lật ra tên lúc khởi công BẠCH HỔ
  c2_1908: 10.54, // Mốc 1908
  c2_con: 11.745, // Ghim cồn Dã Viên
  c2_ten: 13.54, // Tên gốc: CẦU DÃ VIÊN
  c2_chia: 15.51, // Cồn chia cầu làm hai
  c2_bac: 16.748, // Bắc 302,1 m
  c2_nam: 18.738, // Nam 102,7 m
  c3_hoi: 20.775, // Tên BẠCH HỔ?
  c3_go: 23.096, // Cầu gỗ trên sông Kẻ Vạn
  c3_kevan: 23.955, // Ghim sông Kẻ Vạn
  c3_gialong: 25.312, // Có từ đời Gia Long
  c3_loite: 26.923, // Tên LỢI TẾ
  c3_1990: 28.491, // Mốc 1990
  c3_sap: 29.396, // Cầu gỗ sập
  c3_betong: 31.206, // Cầu bê tông thay thế
  c3_kl: 32.126, // Biển KIM LONG
  c3_olai: 33.96, // BẠCH HỔ về cầu sắt
  c4_songsong: 36.91, // Cầu đường bộ cạnh cầu sắt
  c4_bh: 40.261, // Tên lúc khởi công
  c4_2012: 41.13, // Thông xe 31/8/2012
  c4_chot: 45.83, // Chốt tên DÃ VIÊN
  c4_77: 47.003, // 77% phiếu thuận
  c4_chumoi: 50.278, // Tên cũ có chủ mới
  c5_bh: 52.497, // Cầu tàu chạy = Bạch Hổ
  c5_dv: 54.257, // 6 vọng lâu = Dã Viên
  c5_kl: 56.39, // Sông Kẻ Vạn = Kim Long
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Ba cầu tráo tên", start: 0.0, end: 7.985 },
  { id: "c2", title: "Cầu sắt 1908", start: 7.985, end: 20.36 },
  { id: "c3", title: "Cầu gỗ Kẻ Vạn", start: 20.36, end: 35.2 },
  { id: "c4", title: "Dã Viên 2012", start: 35.2, end: 50.94 },
  { id: "c5", title: "Nhớ nhanh ba cầu", start: 50.94, end: 58.37 },
] as const;

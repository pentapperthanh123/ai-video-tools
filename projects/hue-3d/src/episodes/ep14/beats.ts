// Tự sinh từ episodes/ep14/vo.json bằng episodes/ep14/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep14/beats.map.json). */
export const BEATS = {
  c1_phat_lich: 2.027, // chữ: LỄ PHÁT LỊCH
  c1_vua_ban: 2.677, // chữ: VUA BAN LỊCH
  c1_ngo_mon: 5.212, // chữ: NGỌ MÔN
  c1_nhan_toi: 7.513, // con dấu
  c1_roi: 10.02, // con dấu
  c2_thang_2: 13.504, // tờ lịch: tháng 2
  c2_thang_5: 16.459, // tờ lịch: tháng 5
  c2_mot_to: 19.61, // chữ: 1 lần, 1 tờ
  c2_thang_9: 20.254, // tờ lịch: tháng 9
  c2_thang_10: 22.204, // tờ lịch: tháng 10
  c2_bac: 26.278, // số: 20.000
  c2_nam: 27.681, // số: 13.001
  c3_du_thieu: 29.974, // nhãn
  c3_nha_nong: 32.442, // nhãn
  c3_vong_muc: 37.716, // vòng mực
  c3_thuong: 42.454, // con dấu: thưởng
  c3_1849: 43.548, // chữ: 1849
  c3_nhan_toi: 47.981, // con dấu
  c4_nam_loi: 49.489, // chữ: 5 LỐI ĐI
  c4_loi_giua: 51.722, // chữ: LỐI CỦA VUA
  c4_quan: 53.592, // nhãn
  c4_linh: 55.649, // nhãn
  c5_mong_mot: 57.518, // chữ: MỒNG 1 THÁNG CHẠP
  c5_chuong: 61.783, // chuông, trống
  c5_quy: 65.463, // nhãn
  c5_nam_lay: 67.525, // đếm 5
  c5_25: 70.091, // số: 25 cuốn
  c5_1: 71.795, // số: 1 cuốn
  c6_thai_hoa: 73.733, // nhãn
  c6_1840: 75.542, // chữ: 1840
  c6_ca_dan: 80.372, // con dấu
  c7_1879: 82.952, // chữ: 1879
  c7_nhat_thuc: 85.926, // mặt trời bị che
  c7_mong_hai: 87.71, // tờ lịch lật
  c7_1889: 88.448, // chữ: 1889
  c7_lon_xon: 90.898, // con dấu
  c7_roi: 93.25, // con dấu
  c8_1945: 97.652, // chữ: 1945
  c8_dien_thoai: 99.523, // màn hình
  c8_nhu_xua: 102.921, // trao lịch
  c8_ngay_nao: 112.885, // chữ: NGÀY NÀO ĐẦU TIÊN?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Lễ phát lịch", start: 0.0, end: 10.625 },
  { id: "c2", title: "Làm ra cuốn lịch", start: 10.625, end: 29.215 },
  { id: "c3", title: "Trong lịch có gì", start: 29.215, end: 48.595 },
  { id: "c4", title: "Năm lối đi", start: 48.595, end: 56.805 },
  { id: "c5", title: "Vua ban lịch", start: 56.805, end: 72.4 },
  { id: "c6", title: "Dời ra trước cổng", start: 72.4, end: 81.525 },
  { id: "c7", title: "Những năm trục trặc", start: 81.525, end: 95.205 },
  { id: "c8", title: "Bây giờ", start: 95.205, end: 114.45 },
] as const;

// Tự sinh từ episodes/ep12/vo.json bằng episodes/ep12/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep12/beats.map.json). */
export const BEATS = {
  c1_chia: 5.497, // Mộc CHIA TAY?
  c2_don: 14.42, // Thẻ NNC Hồ Vĩnh · Tin đồn
  c2_truyen: 17.196, // Truyền miệng qua năm tháng
  c3_cuoi: 26.945, // Mộc LỄ HẰNG THUẬN
  c3_chuc: 29.645, // Nghi lễ cưới theo Phật giáo
  c4_1710: 38.04, // Phân biệt chuông 1710
  c4_1815: 41.84, // Sáng quả chuông 1815
  c5_108: 48.37, // 108 tiếng chuông ngân dài
  c5_yen: 54.485, // Yên tâm nghe tiếng chuông ngân
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Lời nguyền chia tay?", start: 0.0, end: 11.645 },
  { id: "c2", title: "Chỉ là tin đồn", start: 11.645, end: 23.55 },
  { id: "c3", title: "Lễ hằng thuận", start: 23.55, end: 34.26 },
  { id: "c4", title: "Chuông năm 1815", start: 34.26, end: 45.655 },
  { id: "c5", title: "108 tiếng chuông", start: 45.655, end: 58.49 },
] as const;

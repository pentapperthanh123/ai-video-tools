// Tự sinh từ episodes/ep09/vo.json bằng episodes/ep09/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep09/beats.map.json). */
export const BEATS = {
  c1_1601: 3.405, // Tháp Phước Duyên, thẻ 1601
  c1_truoc: 7.305, // Mộc có từ trước 1601
  c2_1555: 12.24, // Sách Ô châu cận lục 1555
  c2_1558: 18.025, // Nhãn có trước năm 1558
  c3_dunglai: 27.23, // Mộc DỰNG LẠI 1601
  c4_1862: 34.04, // Thẻ 1862 · vua Tự Đức
  c4_hai: 39.43, // Song song 2 tên gọi
  c5_3moc: 44.205, // Timeline 1555 · 1601 · 1862
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Có từ trước 1601", start: 0.0, end: 8.465 },
  { id: "c2", title: "Ô châu cận lục 1555", start: 8.465, end: 21.735 },
  { id: "c3", title: "Mốc dựng lại 1601", start: 21.735, end: 32.905 },
  { id: "c4", title: "1862 đổi tên Linh Mụ", start: 32.905, end: 43.65 },
  { id: "c5", title: "Ba dấu mốc lịch sử", start: 43.65, end: 52.94 },
] as const;

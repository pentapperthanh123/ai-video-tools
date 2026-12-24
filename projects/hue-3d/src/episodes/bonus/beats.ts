// Tự sinh từ episodes/bonus_dau_thau_eiffel/vo.json bằng episodes/bonus_dau_thau_eiffel/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/bonus_dau_thau_eiffel/beats.map.json). */
export const BEATS = {
  c1_sai: 9.135, // Mộc KHÔNG ĐÚNG!
  c2_5hs: 13.24, // 5 hồ sơ dự thầu trên bàn
  c2_win: 20.875, // Sáng hồ sơ Schneider & Letellier
  c3_rot: 27.04, // Sáng hồ sơ Levallois-Perret (đỏ)
  c3_ts: 30.57, // Thẻ TS. Trần Đình Hằng
  c4_1937: 35.365, // Cầu Trường Tiền đại tu 1937–1939
  c4_bac: 44.52, // Cầu sáng nhũ bạc
  c5_chot: 51.595, // Bảng 3 vai trò rõ ràng
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Eiffel xây từ đầu?", start: 0.0, end: 10.045 },
  { id: "c2", title: "Đấu thầu 1897", start: 10.045, end: 21.58 },
  { id: "c3", title: "Bản vẽ trượt thầu", start: 21.58, end: 34.23 },
  { id: "c4", title: "Đại tu 1937–1939", start: 34.23, end: 47.32 },
  { id: "c5", title: "Chốt lại hồ sơ", start: 47.32, end: 57.665 },
] as const;

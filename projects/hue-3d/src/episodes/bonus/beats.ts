// Tự sinh từ episodes/bonus_dau_thau_eiffel/vo.json bằng episodes/bonus_dau_thau_eiffel/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/bonus_dau_thau_eiffel/beats.map.json). */
export const BEATS = {
  c1_eiffel: 1.02, // EIFFEL XÂY?
  c1_khong: 1.69, // KHÔNG PHẢI
  c1_truot: 3.795, // TRƯỢT THẦU
  c2_1897: 5.452, // Năm 1897
  c2_5: 6.295, // 5 hồ sơ dự thầu
  c2_ngay: 12.087, // 23/11/1897
  c2_thang: 10.549, // SCHNEIDER & LETELLIER trúng thầu
  c3_dau: 15.537, // EIFFEL Ở ĐÂU?
  c3_ten: 17.333, // Tên lúc đó: LEVALLOIS-PERRET
  c3_loai: 19.185, // BỊ LOẠI
  c3_noitieng: 21.485, // Bản vẽ trượt lại nổi tiếng
  c3_hang: 22.93, // Theo TS. Trần Đình Hằng
  c3_mang: 25.362, // Bản vẽ lan truyền trên mạng
  c3_chuaai: 28.663, // Bản vẽ bên thắng thầu: ?
  c4_40: 29.719, // 40 NĂM SAU
  c4_1937: 33.343, // Năm 1937
  c4_eiffel: 34.438, // Lấy lại tên EIFFEL
  c4_29: 36.535, // 29 THÁNG
  c4_loidi: 38.754, // Lối đi bộ dời ra ngoài
  c4_bac: 40.525, // Phủ sơn bạc
  c4_tho: 42.622, // Thợ Việt
  c4_hienluong: 44.053, // Thợ rèn làng Hiền Lương
  c4_1953: 45.92, // 1953–1954 sửa lần hai
  c5_xay: 51.974, // Schneider & Letellier XÂY
  c5_sua: 52.55, // Eiffel SỬA
  c5_bua: 53.864, // Thợ Việt cầm búa
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Eiffel xây cầu?", start: 0.0, end: 4.355 },
  { id: "c2", title: "Đấu thầu 1897", start: 4.355, end: 14.535 },
  { id: "c3", title: "Bản vẽ trượt thầu", start: 14.535, end: 29.485 },
  { id: "c4", title: "Đại tu 1937–1939", start: 29.485, end: 49.33 },
  { id: "c5", title: "Ai xây, ai sửa?", start: 49.33, end: 56.33 },
] as const;

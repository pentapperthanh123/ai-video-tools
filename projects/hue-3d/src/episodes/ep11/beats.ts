// Tự sinh từ episodes/ep11/vo.json bằng episodes/ep11/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep11/beats.map.json). */
export const BEATS = {
  c1_sai: 4.435, // Mộc SAI ĐƠN VỊ!
  c1_can: 6.43, // 3.285 cân ≈ 1.985,8 kg
  c2_size: 15.663, // Cao 240 cm · Miệng 140 cm
  c2_2013: 22.2, // QĐ 2599/QĐ-TTg
  c3_bia: 26.787, // Soi bia đá + rùa 2,24 m
  c3_size: 31.459, // Bia 3,89 × 1,68 × 0,25 m · 1.250 chữ Hán
  c3_an: 38.025, // Nhấn ấn 9 chữ trên Thiên Mụ
  c3_2020: 41.625, // QĐ 88/QĐ-TTg (15/1/2020)
  c4_xe: 49.575, // Hiện xe Austin A95 xanh nhạt
  c4_dba: 52.307, // Biển số DBA 599
} as const;

export const CHAPTERS = [
  { id: "c1", title: "3.285 cân ≠ kg!", start: 0.0, end: 12.3 },
  { id: "c2", title: "Đại Hồng Chung 1710", start: 12.3, end: 25.465 },
  { id: "c3", title: "Bia đá 1715", start: 25.465, end: 43.96 },
  { id: "c4", title: "Xe xanh DBA 599", start: 43.96, end: 58.11 },
  { id: "c5", title: "Ba di vật, một chùa", start: 58.11, end: 63.41 },
] as const;

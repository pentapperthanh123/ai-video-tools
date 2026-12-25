// Tự sinh từ episodes/ep11/vo.json bằng episodes/ep11/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep11/beats.map.json). */
export const BEATS = {
  c1_3285: 1.568, // 3.285 kg?
  c1_sai: 3.634, // SAI
  c1_tan: 4.018, // Lệch hơn 1 tấn
  c1_khac: 5.411, // Dòng chữ khắc trên chuông
  c1_can: 6.878, // Đơn vị: CÂN thời xưa
  c1_1986: 8.497, // ≈ 1.986 kg
  c2_ten: 11.073, // Tên ĐẠI HỒNG CHUNG
  c2_1710: 13.538, // Đúc năm 1710
  c2_vac: 16.607, // Vàng bạc thả vào vạc đồng
  c2_soi: 18.327, // Vạc đồng đang sôi
  c2_cao: 19.245, // So với người đứng cạnh
  c2_rong: 20.55, // Miệng rộng 1,4 m
  c2_khongdanh: 23.288, // Không đánh nữa
  c3_rua: 25.467, // Rùa đá dài hơn 2 m
  c3_bia: 27.245, // Tấm bia trên lưng rùa
  c3_1715: 28.675, // Dựng năm 1715
  c3_1250: 29.721, // 1.250 chữ Hán
  c3_bvqg: 32.856, // BẢO VẬT QUỐC GIA
  c4_ngo: 34.758, // Mèo Mệ ngạc nhiên
  c4_oto: 36.263, // Chiếc ô tô trong chùa
  c4_austin: 37.877, // AUSTIN xanh nhạt
  c4_bien: 39.263, // Biển số DBA 599
  c4_1963: 41.526, // Năm 1963
  c4_ngai: 43.29, // Hòa thượng Thích Quảng Đức
  c4_1964: 47.233, // Đưa về Huế năm 1964
  c5_ba: 48.395, // Ba di vật
  c5_sau: 49.114, // Phía sau ngọn tháp
  c5_buoc: 52.311, // Đi thêm vài chục bước
} as const;

export const CHAPTERS = [
  { id: "c1", title: "3.285 cân hay kg?", start: 0.0, end: 10.5 },
  { id: "c2", title: "Đại Hồng Chung 1710", start: 10.5, end: 24.125 },
  { id: "c3", title: "Rùa cõng bia 1715", start: 24.125, end: 33.975 },
  { id: "c4", title: "Chiếc xe DBA 599", start: 33.975, end: 48.17 },
  { id: "c5", title: "Đi thêm vài bước", start: 48.17, end: 53.67 },
] as const;

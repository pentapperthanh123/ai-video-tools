// Tự sinh từ episodes/ep04/vo.json bằng episodes/ep04/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep04/beats.map.json). */
export const BEATS = {
  c1_ba: 4.955, // Mộc 3 LẦN SẬP
  c1_bac: 8.46, // Tô sáng 4 nhịp bờ bắc (tả ngạn)
  c1_nam: 10.42, // Đối chiếu 2 nhịp bờ nam còn nguyên
  c1_hoi: 11.905, // Câu hỏi mở
  c2_bao: 15.135, // Đổi ánh sáng bão
  c2_ngay: 16.035, // Thẻ 11/9/1904
  c2_cuon: 19.455, // Nhịp bờ bắc nghiêng xuống sông (minh họa 4 vài)
  c2_minhhoa: 23.04, // Ghi chú không quy thẳng số nhịp
  c3_1946: 29.41, // Thẻ 1946
  c3_no: 31.58, // Chớp nổ + sập bờ bắc
  c3_bac: 37.31, // Đánh dấu lần 2 cùng vùng
  c4_1968: 43.975, // Thẻ Tết Mậu Thân 1968
  c4_vne: 49.1, // Nguồn VnExpress 28/10/2017
  c4_tuoitre: 53.45, // Thẻ nguồn nhân chứng Tuổi Trẻ Kỳ 3
  c4_23h: 54.57, // Đêm 23:00
  c4_tru3: 55.558, // Đánh dấu trụ minh họa
  c4_nhip4: 56.83, // Nhịp sập minh họa
  c5_ba: 59.584, // 3 thẻ 1904 · 1946 · 1968
  c5_phong: 60.92, // Dòng 1904
  c5_tranh: 61.455, // Dòng 1946 rồi 1968
  c5_bac: 62.211, // Kết luận: 4 nhịp phía bắc
  c5_chieu: 63.636, // Hai điều còn bỏ ngỏ
  c5_chua: 66.245, // Mộc CHƯA KHẲNG ĐỊNH
} as const;

export const CHAPTERS = [
  { id: "c1", title: "3 lần, 1 nửa cầu", start: 0.0, end: 13.54 },
  { id: "c2", title: "Bão Giáp Thìn 1904", start: 13.54, end: 27.655 },
  { id: "c3", title: "Bom mìn 1946", start: 27.655, end: 41.34 },
  { id: "c4", title: "Mậu Thân 1968", start: 41.34, end: 59.36 },
  { id: "c5", title: "Dấu hỏi còn mở", start: 59.36, end: 67.595 },
] as const;

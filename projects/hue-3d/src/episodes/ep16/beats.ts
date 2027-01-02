// Tự sinh từ episodes/ep16/vo.json bằng episodes/ep16/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep16/beats.map.json). */
export const BEATS = {
  c1_co_loi_don: 0.083, // chữ lớn: CÓ LỜI ĐỒN
  c1_khong_co_vua: 2.404, // con dấu: DƯỚI MỘ KHÔNG CÓ VUA?
  c1_mot_cho_khac: 4.838, // nhãn: Chôn ở một chỗ khác?
  c1_hai_tram_nguoi: 5.883, // chữ lớn: 200 NGƯỜI
  c1_khong_ai_lo: 7.719, // con dấu: CHỈ LÀ LỜI ĐỒN
  c2_chua_tung_chung_minh: 12.032, // con dấu: CHƯA CÓ BẰNG CHỨNG
  c2_khong_thay_su_lieu: 13.16, // nhãn: Sử liệu không chép
  c2_nam_1883: 16.583, // chữ lớn: 1883
  c2_buu_thanh: 22.176, // nhãn: An táng tại Bửu Thành
  c3_tu_nam_1864: 27.548, // chữ lớn: 1864
  c3_luc_con_song: 29.03, // nhãn: Xây lúc vua còn sống
  c3_nam_1867: 31.212, // nhãn: Xong phần cung điện 1867
  c3_cung_dien_thu_hai: 37.921, // chữ lớn: NƠI NGHỈ NGƠI
  c3_khong_con_noi_doi: 40.148, // nhãn: Không có con nối dõi
  c3_khiem_cung_ky: 46.322, // nhãn: Bia Khiêm Cung Ký 1871
  c4_van_nien_co: 52.831, // nhãn: Vạn Niên Cơ
  c4_ba_nam: 55.034, // nhãn: Ép tiến độ còn 3 năm
  c4_xuong_linh_mau_dan: 56.867, // nhãn: Thành xây xương lính
  c4_nam_1866: 59.041, // chữ lớn: 1866
  c4_loan_chay_voi: 66.15, // con dấu: LOẠN CHÀY VÔI
  c4_khiem_cung: 69.427, // nhãn: Đổi tên thành Khiêm Cung
  c4_la_minh_doan: 73.389, // con dấu: MÌNH ĐOÁN THÔI
  c5_nam_1913: 78.243, // chữ lớn: 1913
  c5_mahe: 79.948, // nhãn: Khâm sứ Pháp Mahé
  c5_dao_ma_khong_bai: 85.362, // nhãn: Đào mả không Bài
  c5_hoa_khiem_10_ngay: 88.486, // nhãn: Đào điện Hòa Khiêm >10 ngày
  c5_chang_thay_gi: 89.206, // con dấu: KHÔNG TÌM THẤY GÌ
  c6_mo_nghi_trang: 92.998, // nhãn: Mộ nghi trang?
  c6_khong_bai_nao: 94.117, // con dấu: KHÔNG AI CHỈ RA ĐƯỢC
  c6_hai_tram_linh_canh: 103.899, // nhãn: 200 lính canh bảo vệ
  c6_con_so_200: 109.01, // chữ lớn: CON SỐ 200
  c6_khong_ai_biet_tu_dau: 111.115, // nhãn: Ai cũng kể, từ đâu ra?
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Lời đồn", start: 0.0, end: 8.91 },
  { id: "c2", title: "Sử liệu ghi gì?", start: 8.91, end: 23.315 },
  { id: "c3", title: "Lăng xây lúc sống", start: 23.315, end: 49.03 },
  { id: "c4", title: "Loạn Chày Vôi 1866", start: 49.03, end: 75.17 },
  { id: "c5", title: "Cuộc đào tìm 1913", start: 75.17, end: 90.085 },
  { id: "c6", title: "Con số 200", start: 90.085, end: 112.795 },
] as const;

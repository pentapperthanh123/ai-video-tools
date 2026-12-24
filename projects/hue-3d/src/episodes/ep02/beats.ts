// Tự sinh từ episodes/ep02/vo.json bằng episodes/ep02/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep02/beats.map.json). */
export const BEATS = {
  c1_dau: 0.081, // Máy quay lao tới đầu cầu
  c1_bien: 0.808, // Khoanh hai tấm biển
  c1_ten: 1.566, // Chữ 2 CÁI TÊN
  c1_phai: 2.48, // Lia sang biển bê tông bên phải
  c1_truong: 3.066, // Chữ TRƯỜNG TIỀN sáng
  c1_trai: 3.79, // Quất máy sang tấm sắt bên trái
  c1_trang: 4.592, // Chữ TRÀNG TIỀN sáng
  c1_hoi: 5.45, // Lùi ra, hai tên đối nhau
  c1_goc: 6.157, // Mộc TÊN NÀO LÀ GỐC?
  c2_ve: 6.965, // Chui qua lỗ vuông đồng tiền về 1776
  c2_1776: 7.548, // Thẻ 1776
  c2_trinh: 8.764, // Bay vào xưởng bên sông
  c2_sung: 10.161, // Đống súng đồng
  c2_dap: 11.979, // Nòng súng vỡ đôi
  c2_nau: 12.503, // Lò rực, đồng chảy
  c2_duc: 13.141, // Rót đồng vào khuôn
  c2_dong: 14.272, // Đồng tiền lớn bật lên
  c2_canh: 14.84, // Sáng hai chữ Cảnh Hưng
  c2_hung: 15.06, // Chữ HƯNG sáng
  c2_thuan: 15.28, // Sáng hai chữ Thuận Bảo
  c2_bao: 15.524, // Chữ BẢO sáng, đủ bốn chữ
  c2_thang: 16.102, // Thanh thời gian 22/2 đến 30/6 âm lịch
  c2_quan: 17.805, // Xâu tiền chất đầy sân
  c2_xuong: 18.851, // Nhìn cả xưởng từ trên cao
  c2_truong: 20.278, // Chữ TRƯỜNG = xưởng
  c2_bac: 21.126, // Nhãn BỜ BẮC
  c2_nghi: 22.425, // Khói tắt, lều dỡ dần
  c2_ten: 23.703, // Tên TRƯỜNG TIỀN ở lại
  c2_do: 24.613, // Đò cập bến
  c2_cau: 25.563, // Cầu thép hiện ra đúng chỗ bến đò
  c3_giay: 26.615, // Mở tờ giấy tên cầu
  c3_doi: 27.69, // Tờ giấy lật nhanh
  c3_khanh: 28.911, // Cầu năm 1900
  c3_thai: 30.567, // Tên THÀNH THÁI
  c3_day: 31.39, // Gạch tên cũ
  c3_cle: 32.778, // Tên CLÉMENCEAU
  c3_45: 33.78, // Gạch tên cũ, sang 1945
  c3_hoang: 35.165, // Tên NGUYỄN HOÀNG
  c3_hue: 36.055, // Người đi trên cầu
  c3_van: 37.072, // Bong bóng lời nói
  c3_goi: 37.699, // TRƯỜNG TIỀN! khắp cầu
  c3_75: 38.687, // Sang sau 1975
  c3_dan: 40.312, // Tên dân gọi bay vào tờ giấy
  c3_chinh: 41.177, // Mộc CHÍNH THỨC
  c4_the: 42.225, // Tấm sắt Tràng Tiền
  c4_dau: 42.946, // Dấu hỏi
  c4_hai: 43.956, // Hai tên chụm lại
  c4_han: 45.092, // Chữ 場 hiện ra
  c4_doc1: 45.925, // Nhánh đọc TRƯỜNG
  c4_doc2: 47.034, // Nhánh đọc TRÀNG
  c4_hanoi: 48.085, // Biển phố Tràng Tiền, Hà Nội
  c4_lo: 50.126, // Nối về đồng tiền
  c4_hue: 51.26, // Về lại đầu cầu
  c4_sat: 52.812, // Cận tấm sắt tán đinh
  c4_dv: 53.397, // Dòng C.TY CẦU 1 THĂNG LONG
  c4_91: 54.514, // Dòng KHÔI PHỤC 1991-1995
  c4_sao: 55.975, // Kính lúp soi chữ TRÀNG
  c4_khong: 57.406, // Thẻ CHƯA TÌM THẤY TÀI LIỆU
  c5_pta: 59.537, // Thẻ nguồn Phan Thuận An
  c5_dung: 61.394, // Lia tới biển bê tông
  c5_truong: 61.942, // Mộc TRƯỜNG TIỀN
  c5_26: 62.86, // Đêm sơn cầu 2026
  c5_son: 64.334, // Vệt sơn chạy qua từng nhịp
  c5_bac: 64.898, // Cả cầu sáng nhũ bạc
  c5_bao: 65.697, // Thẻ báo Tuổi Trẻ 18/7/2026
  c5_xoa: 66.8, // Dòng XÓA TÊN TRÀNG TIỀN
  c5_khong: 67.851, // Mộc KHÔNG CÓ TRONG DANH MỤC
  c5_danh: 68.518, // Chốt danh mục
  c5_ra: 69.808, // Hai tấm biển cùng khung
  c5_hai: 70.928, // Chữ VẪN 2 TÊN
  c5_t3: 72.089, // Thẻ TẬP 03
  c5_loi: 72.942, // Sáng lối đi bộ
  c5_ngoai: 73.728, // Mũi tên ra ngoài vòm thép
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Một cầu, hai biển", start: 0.0, end: 6.745 },
  { id: "c2", title: "Lò đúc tiền 1776", start: 6.745, end: 26.375 },
  { id: "c3", title: "Tên trên giấy tờ", start: 26.375, end: 41.99 },
  { id: "c4", title: "Trường hay Tràng?", start: 41.99, end: 59.28 },
  { id: "c5", title: "Tên nào đúng?", start: 59.28, end: 74.585 },
] as const;

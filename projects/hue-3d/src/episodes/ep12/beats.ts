// Tự sinh từ episodes/ep12/vo.json bằng episodes/ep12/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep12/beats.map.json). */
export const BEATS = {
  c1_dung: 0.593, // Đôi yêu nhau dắt tay
  c1_chiatay: 2.119, // KẺO CHIA TAY!
  c1_nghe: 3.906, // Mèo Mệ nhún vai
  c2_doi: 5.564, // Đôi trai gái ngày xưa
  c2_cam: 7.306, // Bị ngăn cấm
  c2_mat: 7.996, // Chàng trai mờ dần
  c2_hon: 10.962, // Linh hồn ở lại chùa
  c2_chiare: 12.224, // Chia rẽ các đôi
  c3_hovinh: 15.658, // NNC Hồ Vĩnh
  c3_khongthat: 16.794, // KHÔNG CÓ THẬT
  c3_phanthuanan: 18.259, // NNC Phan Thuận An
  c3_canhgiac: 20.082, // Lời đồn để cảnh giác
  c3_nguoclai: 23.151, // NGƯỢC LẠI!
  c3_hangthuan: 24.386, // LỄ HẰNG THUẬN
  c3_cuoi: 25.437, // Cô dâu chú rể
  c4_tieng: 28.35, // Tiếng chuông
  c4_cadao: 29.156, // Câu ca dao
  c4_cadao2: 31.423, // Câu ca dao, vế sau
  c4_khongphai: 33.834, // Không phải Đại Hồng Chung 1710
  c4_1815: 36.32, // Đúc năm 1815
  c4_gialong: 37.201, // Đời vua Gia Long
  c5_sang: 38.074, // 3 giờ 30 sáng
  c5_toi: 38.981, // 19 giờ 30
  c5_108: 40.345, // 108 TIẾNG
  c5_phiennao: 42.692, // 108 phiền não
  c5_namtay: 44.331, // Đôi yêu nhau nắm tay lên chùa
  c5_nguoi: 48.024, // Giận gì cũng nguôi
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Lời nguyền chia tay?", start: 0.0, end: 4.545 },
  { id: "c2", title: "Chuyện tình dang dở", start: 4.545, end: 13.925 },
  { id: "c3", title: "Chỉ là lời đồn", start: 13.925, end: 26.88 },
  { id: "c4", title: "Quả chuông 1815", start: 26.88, end: 37.855 },
  { id: "c5", title: "108 tiếng chuông", start: 37.855, end: 49.42 },
] as const;

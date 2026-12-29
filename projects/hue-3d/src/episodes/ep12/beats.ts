// Tự sinh từ episodes/ep12/vo.json bằng episodes/ep12/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep12/beats.map.json). */
export const BEATS = {
  c1_chuaha: 2.114, // Chùa Hà cầu duyên
  c1_chiatay: 2.777, // Đồn chia tay chùa Thiên Mụ
  c1_hangthuan: 8.766, // Nghịch lý: lễ Hằng Thuận trong chùa
  c2_doi: 14.251, // Đôi trai gái xưa
  c2_cam: 15.737, // Gia đình cấm cản vì môn đăng hộ đối
  c2_mat: 18.92, // Chàng trai mờ dần
  c2_hon: 22.995, // Lời đồn oan hồn vất vưởng
  c2_chiare: 24.737, // Chia rẽ các đôi yêu nhau
  c3_hovinh: 27.584, // NNC Hồ Vĩnh
  c3_khongthat: 29.896, // KHÔNG CÓ THẬT
  c3_hangthuan: 33.666, // Lễ hằng thuận trong chùa
  c3_hang: 36.709, // Giải nghĩa Hằng - Thuận
  c4_phanthuanan: 48.69, // NNC Phan Thuận An
  c4_canhgiac: 51.078, // Lời đồn để cảnh giác
  c4_ramrap: 55.593, // Khuôn viên đồi Hà Khê xưa rậm rạp
  c4_giuy: 63.231, // Vào chốn trang nghiêm giữ ý tứ
  c5_chiatay: 66.505, // Sao vẫn có đôi chia tay thật?
  c5_thienkien: 69.07, // Thiên kiến xác nhận
  c5_amthi: 70.037, // Hiệu ứng tự ám thị
  c5_dochochua: 75.63, // Đổ thừa cho chùa cho nhẹ lòng
  c6_tieng: 82.852, // Tiếng chuông Thiên Mụ
  c6_1710: 83.785, // Đại Hồng Chung 1710 Bảo vật quốc gia
  c6_sang: 89.429, // 3 giờ 30 sáng
  c6_toi: 90.354, // 7 giờ 30 tối
  c6_1815: 92.64, // Quả chuông 1815 đời Gia Long
  c6_108: 94.645, // 108 tiếng chuông
  c6_pheptinh: 97.86, // Phép tính 6x3x2x3 = 108 phiền não
  c6_thieutri: 102.69, // Câu thơ vua Thiệu Trị
  c6_namtay: 108.995, // Nắm tay lên chùa
  c6_nguoi: 112.541, // Giận gì chắc cũng nguôi
  c6_cuoiluon: 115.688, // Câu hỏi mở kéo bình luận
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Đồn chia tay?", start: 0.0, end: 11.32 },
  { id: "c2", title: "Tích cũ bến sông", start: 11.32, end: 26.405 },
  { id: "c3", title: "Lễ Hằng Thuận", start: 26.405, end: 46.055 },
  { id: "c4", title: "Mẹo của người xưa", start: 46.055, end: 64.005 },
  { id: "c5", title: "Sao vẫn chia tay?", start: 64.005, end: 80.61 },
  { id: "c6", title: "108 tiếng chuông", start: 80.61, end: 117.245 },
] as const;

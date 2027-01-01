// Tự sinh từ episodes/ep15/vo.json bằng episodes/ep15/tools/build_vo.py. Không sửa tay.
/** Giây tính từ đầu thân tập, khớp đúng tiếng được đọc (episodes/ep15/beats.map.json). */
export const BEATS = {
  c1_voi_dau_ho: 1.503, // voi và hổ lao vào nhau; chữ lớn: VOI ĐẤU HỔ
  c1_ho_phai_thua: 3.892, // con dấu: HỔ PHẢI THUA
  c2_thuyen: 9.447, // đoàn thuyền chúa Nguyễn ra cồn
  c2_40_voi: 12.628, // đàn voi dàn hàng
  c2_18_ho: 13.529, // đàn hổ dàn hàng
  c2_het_tran: 15.086, // bãi cồn vắng, chỉ còn dấu chân
  c3_dut_day: 21.46, // dây buộc hổ đứt
  c3_xuong_nuoc: 22.31, // hổ lao xuống sông
  c3_day_ra: 25.506, // sào của vua đẩy hổ lùi
  c4_hai_vong: 28.944, // hai vòng tường mọc lên
  c4_44_met: 29.985, // dây đo căng ngang sân: 44 m
  c4_nam_chuong: 32.385, // năm cửa chuồng
  c4_keo_day: 33.312, // lính kéo dây, cửa gỗ nhấc lên
  c5_khong_can: 36.394, // cân đòn nghiêng hẳn về phía voi
  c5_be_nanh: 38.011, // bóng hổ trên tường mất nanh
  c5_rut_mong: 38.663, // bóng vuốt biến mất
  c5_buoc_coc: 48.055, // dây buộc hổ căng
  c5_len_dau_voi: 49.99, // hổ nhảy lên đầu voi
  c5_bo_chay: 51.706, // voi quay đầu chạy
  c6_suc_manh: 55.012, // voi ngự bên cờ vua
  c6_cai_ac: 56.613, // bóng hổ lớn trùm lên
  c7_di_ngang: 62.886, // voi đi ngang trước mặt hổ
  c7_nhay_1: 66.131, // hổ nhảy lên trán voi lần một
  c7_hat_xuong: 67.749, // voi hất hổ văng ra
  c7_nhay_2: 69.38, // lần hai
  c7_ep_tuong: 71.569, // voi ép hổ vào chân tường
  c7_voi_thang: 72.597, // voi giơ vòi
  c8_voi_re: 74.887, // cổng điện Voi Ré
  c8_chuong_trong: 79.444, // năm cửa chuồng mở trống
  c9_la_ma: 82.162, // hai đấu trường cạnh nhau
  c9_thua_roi: 85.261, // con dấu: ĐÃ THUA RỒI
} as const;

export const CHAPTERS = [
  { id: "c1", title: "Voi đấu với hổ", start: 0.0, end: 4.785 },
  { id: "c2", title: "Trận đấu năm 1750", start: 4.785, end: 16.605 },
  { id: "c3", title: "Hổ bơi ra sông", start: 16.605, end: 26.225 },
  { id: "c4", title: "Xây Hổ Quyền", start: 26.225, end: 34.74 },
  { id: "c5", title: "Trận đấu không cân", start: 34.74, end: 52.43 },
  { id: "c6", title: "Sao phải ép hổ thua?", start: 52.43, end: 58.815 },
  { id: "c7", title: "Trận cuối 1904", start: 58.815, end: 73.355 },
  { id: "c8", title: "Nơi thờ voi chiến", start: 73.355, end: 80.555 },
  { id: "c9", title: "Đấu trường La Mã?", start: 80.555, end: 86.375 },
] as const;

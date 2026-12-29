// EP20 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_chin_khau_sung, until: end(0), row: 0, kind: "big", text: "THƯỢNG TƯỚNG QUÂN" },
  { at: B.c1_chua_ra_tran, until: end(0), row: 1, kind: "stamp", text: "0 TRẬN" },
  { at: B.c2_tam_tram_linh_ba, until: end(1), row: 0, kind: "big", text: "1803" },
  { at: B.c2_cua_nha_tay_son, until: end(1), row: 1, kind: "pill", text: "Đồng thu của nhà Tây Sơn" },
  { at: B.c2_thanh_chin_khau, until: end(1), row: 2, kind: "stamp", text: "ĐÚC THÀNH 9 KHẨU" },
  { at: B.c2_bon_mua, until: end(2), row: 0, kind: "pill", text: "Xuân · Hạ · Thu · Đông" },
  { at: B.c2_ngu_hanh, until: end(2), row: 1, kind: "pill", text: "Kim · Mộc · Thủy · Hỏa · Thổ" },
  { at: B.c2_khoang_muoi_tan, until: end(2), row: 2, kind: "big", text: "≈ 10 TẤN MỖI KHẨU" },
  { at: B.c3_tam_tram_muoi_sau, until: end(3), row: 0, kind: "big", text: "1816" },
  { at: B.c3_than_oai_vo_dich, until: end(3), row: 1, kind: "pill", text: "Thần oai vô địch" },
  { at: B.c3_bo_non_cui_chao, until: end(3), row: 2, kind: "stamp", text: "BỎ NÓN CÚI CHÀO" },
  { at: B.c4_giai_thoai_ke, until: end(4), row: 0, kind: "stamp", text: "GIAI THOẠI" },
  { at: B.c4_danh_truong, until: end(4), row: 1, kind: "big", text: "DỌA ĐÁNH TRƯỢNG" },
  { at: B.c4_sung_lan_banh, until: end(4), row: 2, kind: "pill", text: "Súng lăn bánh liền" },
  { at: B.c5_tam_tram_tam_muoi_lam, until: end(5), row: 0, kind: "big", text: "1885" },
  { at: B.c5_nau_thanh_tien, until: end(5), row: 1, kind: "stamp", text: "SUÝT BỊ NẤU THÀNH TIỀN" },
  { at: B.c5_moi_duoc_tra, until: end(5), row: 2, kind: "pill", text: "1888 mới được trả" },
  { at: B.c5_cua_nguoi_thua, until: end(6), row: 0, kind: "pill", text: "Đúc từ đồng của người thua" },
  { at: B.c5_dem_nau_chay, until: end(6), row: 1, kind: "pill", text: "Suýt bị người thắng nấu chảy" },
  { at: B.c5_hai_lan_thang_thua, until: end(6), row: 2, kind: "stamp", text: "NẾM ĐỦ HAI LẦN" },
];

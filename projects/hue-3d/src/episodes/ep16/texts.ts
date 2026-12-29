// EP16 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_co_loi_don, until: end(0), row: 0, kind: "big", text: "CÓ LỜI ĐỒN" },
  { at: B.c1_khong_co_vua, until: end(0), row: 1, kind: "stamp", text: "DƯỚI MỘ KHÔNG CÓ VUA?" },
  { at: B.c1_mot_cho_khac, until: end(1), row: 0, kind: "pill", text: "Chôn ở một chỗ khác?" },
  { at: B.c1_hai_tram_nguoi, until: end(1), row: 1, kind: "big", text: "200 NGƯỜI" },
  { at: B.c1_khong_ai_lo, until: end(1), row: 2, kind: "stamp", text: "CHỈ LÀ LỜI ĐỒN" },
  { at: B.c2_chua_tung_duoc_chung_minh, until: end(2), row: 0, kind: "stamp", text: "CHƯA CÓ BẰNG CHỨNG" },
  { at: B.c2_chua_thay_su_lieu, until: end(2), row: 1, kind: "pill", text: "Chưa thấy sử liệu ghi số 200" },
  { at: B.c3_tu_luc_vua_con_song, until: end(3), row: 0, kind: "pill", text: "Xây lúc vua còn sống" },
  { at: B.c3_nghi_ngoi_o_day, until: end(3), row: 1, kind: "big", text: "NƠI NGHỈ NGƠI" },
  { at: B.c3_tam_tram_tam_muoi_ba, until: end(3), row: 2, kind: "pill", text: "Vua mất năm 1883" },
  { at: B.c3_tam_tram_sau_muoi_sau, until: end(4), row: 0, kind: "big", text: "1866" },
  { at: B.c3_loan_chay_voi, until: end(4), row: 1, kind: "stamp", text: "LOẠN CHÀY VÔI" },
  { at: B.c3_co_the_ky_uc, until: end(5), row: 0, kind: "pill", text: "Ký ức nuôi lời đồn?" },
  { at: B.c3_la_minh_doan, until: end(5), row: 1, kind: "stamp", text: "MÌNH ĐOÁN THÔI" },
  { at: B.c4_mo_nghi_trang, until: end(6), row: 0, kind: "pill", text: "Mộ nghi trang?" },
  { at: B.c4_mo_that_nam_o_dau, until: end(6), row: 1, kind: "stamp", text: "KHÔNG AI CHỈ RA ĐƯỢC" },
  { at: B.c5_con_so_hai_tram, until: end(7), row: 0, kind: "big", text: "CON SỐ 200" },
  { at: B.c5_khong_ai_biet_tu_dau, until: end(7), row: 1, kind: "pill", text: "Ai cũng kể, từ đâu ra?" },
];

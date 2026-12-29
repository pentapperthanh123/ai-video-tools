// EP13 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_tay_ngai_vua, until: end(0), row: 0, kind: "big", text: "TAY NGAI" },
  { at: B.c1_muoi_bon_manh, until: end(0), row: 1, kind: "stamp", text: "VỠ 14 MẢNH" },
  { at: B.c1_khong_phai_vi_chien_tranh, until: end(0), row: 2, kind: "pill", text: "Không phải vì chiến tranh" },
  { at: B.c1_hai_muoi_bon_thang_nam, until: end(1), row: 0, kind: "big", text: "24/5/2025" },
  { at: B.c1_leo_len_ngai, until: end(1), row: 1, kind: "pill", text: "Leo lên ngai" },
  { at: B.c1_be_gay, until: end(1), row: 2, kind: "stamp", text: "GÃY TAY NGAI TRÁI" },
  { at: B.c2_bao_vat_quoc_gia, until: end(2), row: 0, kind: "big", text: "BẢO VẬT QUỐC GIA" },
  { at: B.c2_ngai_vang_duy_nhat, until: end(2), row: 1, kind: "pill", text: "Ngai duy nhất còn nguyên vẹn" },
  { at: B.c2_khoi_to, until: end(3), row: 0, kind: "pill", text: "Bị khởi tố, tạm giam" },
  { at: B.c2_sao_khach_leo_len, until: end(3), row: 1, kind: "stamp", text: "SAO LEO LÊN ĐƯỢC?" },
  { at: B.c3_dua_ve_bao_tang, until: end(4), row: 0, kind: "pill", text: "Ngai thật → bảo tàng" },
  { at: B.c3_mot_ban_sao, until: end(4), row: 1, kind: "big", text: "BẢN SAO 1:1" },
  { at: B.c3_chup_hinh_voi, until: end(4), row: 2, kind: "pill", text: "Bạn từng chụp hình với nó?" },
  { at: B.c4_thang_tu, until: end(5), row: 0, kind: "pill", text: "Tháng 4/2026" },
  { at: B.c4_go_cung_chat, until: end(5), row: 1, kind: "big", text: "GỖ CÙNG CHẤT" },
  { at: B.c4_son_ta_va_vang, until: end(5), row: 2, kind: "stamp", text: "SƠN TA + VÀNG THẬT" },
  { at: B.c4_hoi_dong_chuyen_mon, until: end(6), row: 0, kind: "pill", text: "Không làm sai yếu tố gốc" },
  { at: B.c4_bon_thang_sau, until: end(6), row: 1, kind: "big", text: "4/6/2026" },
  { at: B.c5_mot_vet_seo, until: end(7), row: 0, kind: "big", text: "MỘT VẾT SẸO" },
  { at: B.c5_nen_giau_di, until: end(7), row: 1, kind: "stamp", text: "GIẤU ĐI?" },
  { at: B.c5_ghi_ro_cho, until: end(7), row: 2, kind: "pill", text: "Hay ghi rõ cho người xem?" },
];

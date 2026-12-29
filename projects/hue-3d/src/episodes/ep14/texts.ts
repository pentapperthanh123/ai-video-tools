// EP14 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_lam_dan, until: end(0), row: 0, kind: "big", text: "LÀM DÂN, HƠN LÀM VUA?" },
  { at: B.c1_le_thoai_vi, until: end(0), row: 1, kind: "pill", text: "Lễ thoái vị của vua Bảo Đại" },
  { at: B.c1_khong_he_doc, until: end(0), row: 2, kind: "stamp", text: "HÔM ĐÓ KHÔNG ĐỌC" },
  { at: B.c1_ba_muoi_thang_tam, until: end(1), row: 0, kind: "big", text: "30/8/1945" },
  { at: B.c1_truoc_ngo_mon, until: end(1), row: 1, kind: "pill", text: "Trước Ngọ Môn" },
  { at: B.c1_trao_an_va_kiem, until: end(1), row: 2, kind: "pill", text: "Trao ấn và kiếm" },
  { at: B.c2_do_lai, until: end(2), row: 0, kind: "pill", text: "Tuổi Trẻ dò lại, 2025" },
  { at: B.c2_khong_co_cau_nay, until: end(2), row: 1, kind: "stamp", text: "KHÔNG CÓ CÂU NÀY" },
  { at: B.c2_huy_can, until: end(3), row: 0, kind: "big", text: "CÙ HUY CẬN" },
  { at: B.c2_phai_doan, until: end(3), row: 1, kind: "pill", text: "Trong phái đoàn nhận ấn kiếm" },
  { at: B.c2_khong_co_cau_ay, until: end(3), row: 2, kind: "stamp", text: "CŨNG NÓI: KHÔNG CÓ" },
  { at: B.c3_vay_no_o_dau_ra, until: end(4), row: 0, kind: "big", text: "VẬY Ở ĐÂU RA?" },
  { at: B.c3_chi_la_som_hon, until: end(4), row: 1, kind: "pill", text: "Có thật, chỉ là sớm hơn" },
  { at: B.c3_muoi_bay_thang_tam, until: end(5), row: 0, kind: "big", text: "17/8" },
  { at: B.c3_chieu_gui_quoc_dan, until: end(5), row: 1, kind: "pill", text: "Chiếu gửi quốc dân" },
  { at: B.c3_chieu_gui_hoang_toc, until: end(5), row: 2, kind: "pill", text: "25/8 · Chiếu gửi hoàng tộc" },
  { at: B.c4_muoi_ba_ngay, until: end(6), row: 0, kind: "big", text: "SỚM HƠN 13 NGÀY" },
  { at: B.c4_ghep_vao_khung_canh, until: end(6), row: 1, kind: "pill", text: "Người đời sau ghép vào" },
  { at: B.c5_cau_noi_la_that, until: end(7), row: 0, kind: "big", text: "CÂU THẬT" },
  { at: B.c5_duoc_ghep_vao_sau, until: end(7), row: 1, kind: "stamp", text: "CẢNH GHÉP" },
];

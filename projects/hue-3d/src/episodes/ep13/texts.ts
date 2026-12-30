// EP13 (Hồ Thủy Tiên): bảng mốc chữ đồng bộ beats.map.json (không dùng cho render chính — render qua chapters.tsx).
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_cao_20m, until: end(0), row: 0, kind: "pill", text: "Cao 20m · Dài 50m · Đồi Thiên An" },
  { at: B.c1_bo_hoang, until: end(0), row: 1, kind: "stamp", text: "NỔI TIẾNG NHỜ BỎ HOANG" },
  { at: B.c2_70_ty, until: end(1), row: 0, kind: "big", text: "70 TỶ ĐỒNG" },
  { at: B.c2_mo_cua_2004, until: end(2), row: 0, kind: "big", text: "NĂM 2004" },
  { at: B.c2_dong_cua_2011, until: end(3), row: 0, kind: "big", text: "2011 · BỎ HOANG" },
  { at: B.c3_thuy_cung, until: end(4), row: 0, kind: "big", text: "THỦY CUNG 3 TẦNG" },
  { at: B.c3_ba_ca_sau, until: end(5), row: 0, kind: "stamp", text: "3 CON CÁ SẤU" },
  { at: B.c4_bao_my_2016, until: end(6), row: 0, kind: "big", text: "BÁO MỸ 2016" },
  { at: B.c4_mv_quoc_te, until: end(7), row: 0, kind: "big", text: "MV QUỐC TẾ" },
  { at: B.c5_pha_do_2024, until: end(8), row: 0, kind: "big", text: "ĐẦU NĂM 2024" },
  { at: B.c5_nam_giap_thin, until: end(8), row: 1, kind: "stamp", text: "SUÝT ĐẬP NĂM RỒNG" },
  { at: B.c6_20_ty, until: end(9), row: 0, kind: "big", text: "CHỈNH TRANG 20 TỶ" },
  { at: B.c6_khong_leo, until: end(10), row: 0, kind: "pill", text: "Chỉ đứng ngắm, không leo rồng" },
  { at: B.c6_nghi_cung_la, until: end(11), row: 0, kind: "big", text: "70 TỶ → VẮNG TANH" },
];

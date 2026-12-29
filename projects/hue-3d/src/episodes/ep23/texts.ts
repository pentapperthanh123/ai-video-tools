// EP23 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_cao_hai_muoi_met, until: end(0), row: 0, kind: "big", text: "RỒNG CAO 20 M" },
  { at: B.c1_nho_bi_bo_hoang, until: end(0), row: 1, kind: "stamp", text: "NỔI TIẾNG VÌ BỎ HOANG" },
  { at: B.c2_khong_tram_linh_mot, until: end(1), row: 0, kind: "big", text: "2001 · 70 TỶ" },
  { at: B.c2_nhung_it_khach, until: end(1), row: 1, kind: "pill", text: "2004 xong, nhưng ít khách" },
  { at: B.c2_roi_bo_khong, until: end(1), row: 2, kind: "stamp", text: "RỒI BỎ KHÔNG" },
  { at: B.c2_bao_nuoc_ngoai, until: end(2), row: 0, kind: "pill", text: "Báo nước ngoài viết bài" },
  { at: B.c2_khach_tay_tim_toi, until: end(2), row: 1, kind: "big", text: "KHÁCH TÂY TÌM TỚI" },
  { at: B.c3_nam_giap_thin, until: end(3), row: 0, kind: "big", text: "NĂM GIÁP THÌN 2024" },
  { at: B.c3_dap_con_rong, until: end(3), row: 1, kind: "stamp", text: "SẼ ĐẬP CON RỒNG" },
  { at: B.c3_nhieu_nguoi_tiec, until: end(4), row: 0, kind: "pill", text: "Nhiều người tiếc" },
  { at: B.c3_thoa_thuan_giu_lai, until: end(4), row: 1, kind: "big", text: "GIỮ LẠI" },
  { at: B.c4_vao_cua_mien_phi, until: end(5), row: 0, kind: "big", text: "VÀO CỬA MIỄN PHÍ" },
  { at: B.c4_khong_duoc_leo, until: end(5), row: 1, kind: "stamp", text: "KHÔNG LEO LÊN RỒNG" },
  { at: B.c5_khong_keo_duoc_khach, until: end(6), row: 0, kind: "pill", text: "70 tỷ: không kéo được khách" },
  { at: B.c5_bo_hoang_gan, until: end(6), row: 1, kind: "big", text: "BỎ HOANG GẦN 20 NĂM" },
  { at: B.c5_lai_tim_toi, until: end(6), row: 2, kind: "stamp", text: "KHÁCH LẠI TÌM TỚI" },
];

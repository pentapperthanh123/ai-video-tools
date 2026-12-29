// EP21 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_khu_mo_thai_giam, until: end(0), row: 0, kind: "big", text: "KHU MỘ THÁI GIÁM" },
  { at: B.c1_khong_co_ai, until: end(0), row: 1, kind: "stamp", text: "2 NGÔI KHÔNG AI NẰM" },
  { at: B.c2_ca_doi_trong_cung, until: end(1), row: 0, kind: "big", text: "CẢ ĐỜI TRONG CUNG" },
  { at: B.c2_khong_vo, until: end(1), row: 1, kind: "pill", text: "Không vợ, không con" },
  { at: B.c2_khong_ai_cung_gio, until: end(1), row: 2, kind: "stamp", text: "SỢ KHÔNG AI CÚNG GIỖ" },
  { at: B.c3_tam_tram_bon_muoi_tam, until: end(2), row: 0, kind: "pill", text: "Khoảng năm 1848" },
  { at: B.c3_chau_phuoc_nang, until: end(2), row: 1, kind: "big", text: "CHÂU PHƯỚC NĂNG" },
  { at: B.c3_gop_tien_gop_dat, until: end(2), row: 2, kind: "pill", text: "Góp tiền, góp đất" },
  { at: B.c3_vua_tu_duc_dat_ten, until: end(3), row: 0, kind: "pill", text: "Vua Tự Đức đặt tên" },
  { at: B.c3_la_tu_hieu, until: end(3), row: 1, kind: "big", text: "CHÙA TỪ HIẾU" },
  { at: B.c4_mot_nghin_chin_tram_linh_mot, until: end(4), row: 0, kind: "pill", text: "Văn bia 1901" },
  { at: B.c4_biet_nuong_nho, until: end(4), row: 1, kind: "stamp", text: "BIẾT NƯƠNG NHỜ VÀO ĐÂU?" },
  { at: B.c4_chung_hai_muoi_lam, until: end(5), row: 0, kind: "big", text: "CHỪNG 25 NGÔI" },
  { at: B.c4_ba_bac_theo, until: end(5), row: 1, kind: "pill", text: "Ba bậc theo vai vế" },
  { at: B.c4_la_mo_gio, until: end(5), row: 2, kind: "pill", text: "2 ngôi trống: mộ gió" },
  { at: B.c5_ram_thang_muoi_mot, until: end(6), row: 0, kind: "big", text: "RẰM THÁNG 11" },
  { at: B.c5_le_gio_chung, until: end(6), row: 1, kind: "pill", text: "Lễ giỗ chung (âm lịch)" },
  { at: B.c5_tung_so_khong_ai, until: end(7), row: 0, kind: "pill", text: "Từng sợ không ai cúng" },
  { at: B.c5_hon_mot_tram_nam, until: end(7), row: 1, kind: "big", text: "HƠN 100 NĂM HƯƠNG KHÓI" },
];

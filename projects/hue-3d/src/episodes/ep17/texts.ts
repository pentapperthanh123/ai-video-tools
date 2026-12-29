// EP17 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_voi_dau_voi_ho, until: end(0), row: 0, kind: "big", text: "VOI ĐẤU HỔ" },
  { at: B.c1_duoc_dinh_san, until: end(0), row: 1, kind: "stamp", text: "ĐỊNH SẴN TỪ TRƯỚC" },
  { at: B.c1_con_da_vien, until: end(1), row: 0, kind: "pill", text: "Cồn Dã Viên, giữa sông Hương" },
  { at: B.c1_tam_tram_hai_muoi_chin, until: end(1), row: 1, kind: "big", text: "1829" },
  { at: B.c1_boi_thang_ve_phia, until: end(1), row: 2, kind: "stamp", text: "HỔ BƠI TỚI THUYỀN VUA" },
  { at: B.c2_xay_ho_quyen, until: end(2), row: 0, kind: "big", text: "HỔ QUYỀN · 1830" },
  { at: B.c2_bon_muoi_bon_met, until: end(2), row: 1, kind: "pill", text: "Lòng sân rộng 44 m" },
  { at: B.c2_nam_chuong, until: end(2), row: 2, kind: "pill", text: "5 chuồng nhốt hổ" },
  { at: B.c3_thi_khong_can, until: end(3), row: 0, kind: "stamp", text: "TRẬN ĐẤU KHÔNG CÂN" },
  { at: B.c3_bi_bo_doi, until: end(3), row: 1, kind: "pill", text: "Bị bỏ đói" },
  { at: B.c3_be_nanh_tuot_mong, until: end(3), row: 2, kind: "pill", text: "Bị bẻ nanh, tuốt móng" },
  { at: B.c3_su_lieu_goc, until: end(4), row: 0, kind: "pill", text: "Chưa tìm được sử liệu gốc" },
  { at: B.c3_la_loi_ke, until: end(4), row: 1, kind: "stamp", text: "NGHE LÀ LỜI KỂ" },
  { at: B.c4_sao_phai_ep, until: end(5), row: 0, kind: "big", text: "SAO ÉP HỔ THUA?" },
  { at: B.c4_voi_la_suc_manh, until: end(5), row: 1, kind: "pill", text: "Voi = sức mạnh nhà vua" },
  { at: B.c4_ho_la_cai_ac, until: end(5), row: 2, kind: "pill", text: "Hổ = cái ác" },
  { at: B.c5_tran_cuoi_cung, until: end(6), row: 0, kind: "big", text: "TRẬN CUỐI: 1904" },
  { at: B.c5_voi_van_thang, until: end(6), row: 1, kind: "stamp", text: "VOI VẪN THẮNG" },
  { at: B.c5_dau_truong_la_ma, until: end(7), row: 0, kind: "pill", text: "“Đấu trường La Mã” của Việt Nam?" },
  { at: B.c5_la_da_thua_roi, until: end(7), row: 1, kind: "stamp", text: "BƯỚC RA LÀ ĐÃ THUA" },
];

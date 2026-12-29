// EP19 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_thuoc_loai_nho_nhat, until: end(0), row: 0, kind: "big", text: "NHỎ NHẤT" },
  { at: B.c1_ton_kem_nhat, until: end(0), row: 1, kind: "stamp", text: "MÀ TỐN KÉM NHẤT" },
  { at: B.c1_chin_tram_hai_muoi, until: end(1), row: 0, kind: "big", text: "1920 → 1931" },
  { at: B.c1_vua_mat, until: end(1), row: 1, kind: "pill", text: "1925: vua mất, lăng dở dang" },
  { at: B.c1_ba_muoi_mot, until: end(1), row: 2, kind: "pill", text: "11 năm mới xong" },
  { at: B.c2_tang_thue_dat, until: end(2), row: 0, kind: "big", text: "TĂNG THUẾ 30%?" },
  { at: B.c2_chua_thay_van_ban_goc, until: end(2), row: 1, kind: "stamp", text: "CHƯA THẤY VĂN BẢN GỐC" },
  { at: B.c2_sat_thep_xi_mang, until: end(3), row: 0, kind: "pill", text: "Sắt, thép, xi măng: Pháp" },
  { at: B.c2_do_su, until: end(3), row: 1, kind: "pill", text: "Sứ, thủy tinh: Trung Quốc, Nhật" },
  { at: B.c3_lay_tung_manh, until: end(4), row: 0, kind: "big", text: "TỪNG MẢNH MỘT" },
  { at: B.c3_thanh_rong, until: end(4), row: 1, kind: "pill", text: "Ghép thành rồng, thành hoa" },
  { at: B.c4_nguoi_che_noi, until: end(5), row: 0, kind: "pill", text: "Chê: dân khổ, nửa ta nửa Tây" },
  { at: B.c4_nguoi_khen_noi, until: end(5), row: 1, kind: "pill", text: "Khen: tay nghề hiếm có" },
  { at: B.c4_gan_mot_tram_nam, until: end(6), row: 0, kind: "pill", text: "Gần 100 năm sau" },
  { at: B.c4_xep_hang_mua_ve, until: end(6), row: 1, kind: "big", text: "XẾP HÀNG MUA VÉ" },
  { at: B.c5_la_kiet_tac, until: end(7), row: 0, kind: "big", text: "CÔNG CỦA AI?" },
  { at: B.c5_cua_ong_vua, until: end(7), row: 1, kind: "pill", text: "Vua · thợ · dân đóng thuế" },
];

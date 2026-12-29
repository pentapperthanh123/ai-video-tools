// EP18 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_bun_bo_hue, until: end(0), row: 0, kind: "big", text: "BÚN BÒ HUẾ" },
  { at: B.c1_co_phai_xin_phep, until: end(0), row: 1, kind: "stamp", text: "PHẢI XIN PHÉP HUẾ?" },
  { at: B.c2_hai_nghin_khong_tram_muoi_sau, until: end(1), row: 0, kind: "big", text: "2016" },
  { at: B.c2_nhan_hieu_chung_nhan, until: end(1), row: 1, kind: "pill", text: "Nhãn hiệu chứng nhận" },
  { at: B.c2_cung_phai_xin, until: end(1), row: 2, kind: "stamp", text: "BÁN BÚN CŨNG PHẢI XIN?" },
  { at: B.c2_la_cai_lo_go, until: end(2), row: 0, kind: "stamp", text: "KHÓA: CÁI LOGO" },
  { at: B.c2_ai_ban_cung_ghi, until: end(2), row: 1, kind: "big", text: "TÊN MÓN: TỰ DO" },
  { at: B.c3_thang_sau_nam, until: end(3), row: 0, kind: "pill", text: "Tháng 6/2025" },
  { at: B.c3_thanh_di_san_quoc_gia, until: end(3), row: 1, kind: "big", text: "DI SẢN QUỐC GIA" },
  { at: B.c3_hang_mi, until: end(4), row: 0, kind: "pill", text: "Tháng 9/2025 · hãng mì gói" },
  { at: B.c3_duoc_ghi_ten, until: end(4), row: 1, kind: "big", text: "XIN GHI TÊN" },
  { at: B.c3_hoan_nghenh, until: end(4), row: 2, kind: "pill", text: "Hoan nghênh, có điều kiện" },
  { at: B.c4_co_tu_bao_gio, until: end(5), row: 0, kind: "big", text: "CÓ TỪ BAO GIỜ?" },
  { at: B.c4_bun_gio_heo, until: end(5), row: 1, kind: "pill", text: "Ban đầu là bún giò heo?" },
  { at: B.c4_thit_bo_them_vao, until: end(5), row: 2, kind: "pill", text: "Thịt bò thêm vào sau?" },
  { at: B.c5_mang_ten_hue, until: end(6), row: 0, kind: "big", text: "MANG TÊN HUẾ" },
  { at: B.c5_di_xa_duoc, until: end(6), row: 1, kind: "stamp", text: "NHỜ VẬY MỚI ĐI XA" },
];

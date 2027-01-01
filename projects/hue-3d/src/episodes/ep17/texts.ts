// EP17 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_hon_muoi_ky, until: end(0), row: 0, kind: "big", text: "HƠN 10 KÝ VÀNG" },
  { at: B.c1_khong_nam_o_hue, until: end(0), row: 1, kind: "stamp", text: "KHÔNG Ở HUẾ" },
  { at: B.c1_bao_tang_tu_nhan, until: end(0), row: 2, kind: "pill", text: "Bắc Ninh · bảo tàng tư nhân" },
  { at: B.c1_hoang_de_chi_bao, until: end(1), row: 0, kind: "big", text: "HOÀNG ĐẾ CHI BẢO" },
  { at: B.c1_tam_tram_hai_muoi_ba, until: end(1), row: 1, kind: "pill", text: "Đúc năm 1823 · vua Minh Mạng" },
  { at: B.c1_trao_an_o_ngo_mon, until: end(1), row: 2, kind: "pill", text: "1945 · trao ấn ở Ngọ Môn" },
  { at: B.c2_chin_tram_nam_muoi_hai, until: end(2), row: 0, kind: "big", text: "1952" },
  { at: B.c2_nghia_do, until: end(2), row: 1, kind: "pill", text: "Nghĩa Đô, Hà Nội" },
  { at: B.c2_an_va_kiem, until: end(2), row: 2, kind: "stamp", text: "ẤN VÀ KIẾM" },
  { at: B.c2_giao_lai_cho, until: end(3), row: 0, kind: "pill", text: "Giao lại cho phía Bảo Đại" },
  { at: B.c2_sang_phap, until: end(3), row: 1, kind: "big", text: "1953 → PHÁP" },
  { at: B.c3_gan_bay_muoi_nam, until: end(4), row: 0, kind: "pill", text: "Gần 70 năm sau" },
  { at: B.c3_phien_dau_dung_lai, until: end(4), row: 1, kind: "stamp", text: "PARIS: DỪNG ĐẤU GIÁ" },
  { at: B.c3_nha_suu_tap, until: end(5), row: 0, kind: "pill", text: "Một nhà sưu tập ở Bắc Ninh" },
  { at: B.c3_sau_phay_mot, until: end(5), row: 1, kind: "big", text: "6,1 TRIỆU EURO" },
  { at: B.c3_mot_tram_nam_muoi_ba, until: end(5), row: 2, kind: "pill", text: "Hơn 153 tỷ đồng" },
  { at: B.c4_thi_nen_ve_lai, until: end(6), row: 0, kind: "pill", text: "Nên về chỗ vua dùng?" },
  { at: B.c4_khong_ai_bo_tien, until: end(6), row: 1, kind: "pill", text: "Không ai bỏ tiền thì sao?" },
  { at: B.c4_khong_giu_nua, until: end(7), row: 0, kind: "pill", text: "Khi không giữ nữa" },
  { at: B.c4_cho_nha_nuoc, until: end(7), row: 1, kind: "big", text: "→ NHÀ NƯỚC" },
  { at: B.c5_da_ve_toi_viet_nam, until: end(8), row: 0, kind: "big", text: "ĐÃ VỀ VIỆT NAM" },
  { at: B.c5_them_mot_quang, until: end(8), row: 1, kind: "stamp", text: "THÊM MỘT QUÃNG NỮA?" },
];

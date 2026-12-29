// EP22 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_ao_dai_ra_doi, until: end(0), row: 0, kind: "big", text: "HUẾ HAY HÀ NỘI?" },
  { at: B.c1_cung_co_ly, until: end(0), row: 1, kind: "stamp", text: "BÊN NÀO CŨNG CÓ LÝ" },
  { at: B.c2_phe_hue_noi_truoc, until: end(1), row: 0, kind: "pill", text: "Phe Huế nói trước" },
  { at: B.c2_bay_tram_bon_muoi_bon, until: end(1), row: 1, kind: "big", text: "1744 · PHÚ XUÂN" },
  { at: B.c2_cai_khuy, until: end(1), row: 2, kind: "pill", text: "Áo cài khuy, mặc với quần" },
  { at: B.c2_ao_nam_than, until: end(2), row: 0, kind: "big", text: "ÁO NĂM THÂN" },
  { at: B.c2_tien_than_cua_ao_dai, until: end(2), row: 1, kind: "pill", text: "Tiền thân của áo dài" },
  { at: B.c2_tam_tram_hai_muoi_tam, until: end(3), row: 0, kind: "big", text: "1828 · CẤM VÁY" },
  { at: B.c2_dat_luon_cau_ca, until: end(3), row: 1, kind: "pill", text: "Dân đặt luôn câu ca" },
  { at: B.c2_cam_quan_khong_day, until: end(3), row: 2, kind: "stamp", text: "QUẦN KHÔNG ĐÁY = VÁY" },
  { at: B.c3_phe_ha_noi, until: end(4), row: 0, kind: "pill", text: "Phe Hà Nội" },
  { at: B.c3_cat_tuong, until: end(4), row: 1, kind: "big", text: "CÁT TƯỜNG · LEMUR" },
  { at: B.c3_cho_om_nguoi, until: end(4), row: 2, kind: "pill", text: "Những năm 1930, cắt áo ôm người" },
  { at: B.c4_ra_doi_ngay_nao, until: end(5), row: 0, kind: "pill", text: "Mốc chính xác?" },
  { at: B.c4_chua_xac_dinh_duoc, until: end(5), row: 1, kind: "stamp", text: "CHƯA XÁC ĐỊNH ĐƯỢC" },
  { at: B.c5_noi_ve_goc, until: end(6), row: 0, kind: "pill", text: "Gốc: Huế có lý" },
  { at: B.c5_noi_ve_dang, until: end(6), row: 1, kind: "pill", text: "Dáng: Hà Nội có lý" },
  { at: B.c5_mac_ca_hai, until: end(6), row: 2, kind: "stamp", text: "MẶC CẢ HAI" },
];

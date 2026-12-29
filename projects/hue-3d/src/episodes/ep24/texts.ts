// EP24 (bản khung): chữ trên hình, hiện đúng tiếng đọc trong beats.map.json và tắt ở cuối đoạn.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_nha_nay_noi_nha_kia, until: end(0), row: 0, kind: "big", text: "NHÀ NỐI NHÀ BÀY MÂM" },
  { at: B.c1_nhung_nguoi_khong_quen, until: end(0), row: 1, kind: "stamp", text: "GIỖ NGƯỜI KHÔNG QUEN" },
  { at: B.c2_thang_bay_nam, until: end(1), row: 0, kind: "big", text: "THÁNG 7/1885" },
  { at: B.c2_kinh_do_that_thu, until: end(1), row: 1, kind: "stamp", text: "KINH ĐÔ THẤT THỦ" },
  { at: B.c2_co_nguon_ghi, until: end(2), row: 0, kind: "pill", text: "Có nguồn ghi khoảng 1.200 người" },
  { at: B.c2_nhieu_ngan, until: end(2), row: 1, kind: "pill", text: "Có nơi viết nhiều ngàn" },
  { at: B.c2_chua_co_con_so, until: end(2), row: 2, kind: "stamp", text: "CHƯA CÓ CON SỐ CHẮC" },
  { at: B.c3_hai_muoi_ba_thang_nam, until: end(3), row: 0, kind: "big", text: "23 THÁNG 5 ÂM LỊCH" },
  { at: B.c3_toi_cuoi_thang, until: end(3), row: 1, kind: "pill", text: "Cúng tới cuối tháng" },
  { at: B.c4_chao_loang, until: end(4), row: 0, kind: "pill", text: "Cháo loãng, cơm nắm, muối" },
  { at: B.c4_nuoc_trong, until: end(4), row: 1, kind: "pill", text: "Nước trong, nước chè" },
  { at: B.c4_cho_nguoi_chet_khat, until: end(4), row: 2, kind: "stamp", text: "CHO NGƯỜI ĐÓI, NGƯỜI KHÁT" },
  { at: B.c4_mot_dong_lua, until: end(5), row: 0, kind: "big", text: "MỘT ĐỐNG LỬA" },
  { at: B.c4_toi_suoi, until: end(5), row: 1, kind: "pill", text: "Cho người chết dưới nước" },
  { at: B.c5_tam_tram_chin_muoi_bon, until: end(6), row: 0, kind: "big", text: "1894" },
  { at: B.c5_dan_am_hon, until: end(6), row: 1, kind: "pill", text: "Lập đàn Âm Hồn" },
  { at: B.c5_hon_mot_tram_bon_muoi, until: end(7), row: 0, kind: "big", text: "HƠN 140 NĂM" },
  { at: B.c5_them_cui, until: end(7), row: 1, kind: "pill", text: "Đống lửa vẫn có người thêm củi" },
];

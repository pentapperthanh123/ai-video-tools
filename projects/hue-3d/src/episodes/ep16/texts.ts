// EP16 (bản khung tạm, sẽ thay bằng chapters.tsx sau khi duyệt điểm A): chữ trên hình theo beats.map.json.
import type { Line } from "../draft";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";

const end = (i: number) => TIMING.scenes[i].end + (i === TIMING.scenes.length - 1 ? 1 : -0.12);

export const LINES: readonly Line[] = [
  { at: B.c1_co_loi_don, until: end(0), row: 0, kind: "big", text: "CÓ LỜI ĐỒN" },
  { at: B.c1_khong_co_vua, until: end(0), row: 1, kind: "stamp", text: "DƯỚI MỘ KHÔNG CÓ VUA?" },
  { at: B.c1_mot_cho_khac, until: end(1), row: 0, kind: "pill", text: "Chôn ở một chỗ khác?" },
  { at: B.c1_hai_tram_nguoi, until: end(1), row: 1, kind: "big", text: "200 NGƯỜI" },
  { at: B.c1_khong_ai_lo, until: end(1), row: 2, kind: "stamp", text: "CHỈ LÀ LỜI ĐỒN" },
  { at: B.c2_chua_tung_chung_minh, until: end(2), row: 0, kind: "stamp", text: "CHƯA CÓ BẰNG CHỨNG" },
  { at: B.c2_khong_thay_su_lieu, until: end(3), row: 0, kind: "pill", text: "Sử liệu không chép" },
  { at: B.c2_nam_1883, until: end(3), row: 1, kind: "big", text: "1883" },
  { at: B.c2_buu_thanh, until: end(3), row: 2, kind: "pill", text: "An táng tại Bửu Thành" },
  { at: B.c3_tu_nam_1864, until: end(4), row: 0, kind: "big", text: "1864" },
  { at: B.c3_luc_con_song, until: end(4), row: 1, kind: "pill", text: "Xây lúc vua còn sống" },
  { at: B.c3_nam_1867, until: end(5), row: 0, kind: "pill", text: "Xong phần cung điện 1867" },
  { at: B.c3_cung_dien_thu_hai, until: end(5), row: 1, kind: "big", text: "NƠI NGHỈ NGƠI" },
  { at: B.c3_khong_con_noi_doi, until: end(6), row: 0, kind: "pill", text: "Không có con nối dõi" },
  { at: B.c3_khiem_cung_ky, until: end(6), row: 1, kind: "pill", text: "Bia Khiêm Cung Ký 1871" },
  { at: B.c4_van_nien_co, until: end(7), row: 0, kind: "pill", text: "Vạn Niên Cơ" },
  { at: B.c4_ba_nam, until: end(7), row: 1, kind: "pill", text: "Ép tiến độ còn 3 năm" },
  { at: B.c4_xuong_linh_mau_dan, until: end(7), row: 2, kind: "pill", text: "Thành xây xương lính" },
  { at: B.c4_nam_1866, until: end(8), row: 0, kind: "big", text: "1866" },
  { at: B.c4_loan_chay_voi, until: end(8), row: 1, kind: "stamp", text: "LOẠN CHÀY VÔI" },
  { at: B.c4_khiem_cung, until: end(9), row: 0, kind: "pill", text: "Đổi tên thành Khiêm Cung" },
  { at: B.c4_la_minh_doan, until: end(9), row: 1, kind: "stamp", text: "MÌNH ĐOÁN THÔI" },
  { at: B.c5_nam_1913, until: end(10), row: 0, kind: "big", text: "1913" },
  { at: B.c5_mahe, until: end(10), row: 1, kind: "pill", text: "Khâm sứ Pháp Mahé" },
  { at: B.c5_dao_ma_khong_bai, until: end(11), row: 0, kind: "pill", text: "Đào mả không Bài" },
  { at: B.c5_hoa_khiem_10_ngay, until: end(11), row: 1, kind: "pill", text: "Đào điện Hòa Khiêm >10 ngày" },
  { at: B.c5_chang_thay_gi, until: end(11), row: 2, kind: "stamp", text: "KHÔNG TÌM THẤY GÌ" },
  { at: B.c6_mo_nghi_trang, until: end(12), row: 0, kind: "pill", text: "Mộ nghi trang?" },
  { at: B.c6_khong_bai_nao, until: end(12), row: 1, kind: "stamp", text: "KHÔNG AI CHỈ RA ĐƯỢC" },
  { at: B.c6_hai_tram_linh_canh, until: end(13), row: 0, kind: "pill", text: "200 lính canh bảo vệ" },
  { at: B.c6_con_so_200, until: end(14), row: 0, kind: "big", text: "CON SỐ 200" },
  { at: B.c6_khong_ai_biet_tu_dau, until: end(14), row: 1, kind: "pill", text: "Ai cũng kể, từ đâu ra?" },
];

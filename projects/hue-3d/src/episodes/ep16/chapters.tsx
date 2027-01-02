// EP16 (Khiêm Lăng): poster text in the safe top band y = 250..450. A label never outlives the scene it belongs to.
import React from "react";
import { GOLD, PAPER, Pill, RED, Stamp, W } from "../../sheet/kit";
import { Big, sayer } from "../../sheet/plus";
import { INK } from "../../tokens";
import { BEATS, CHAPTERS } from "./beats";
import { END, T } from "./shots";
import { SPOKEN } from "./ui";

const [, , C3, , C5] = CHAPTERS;
const say = sayer(SPOKEN);

export const Chapters: React.FC = () => (
  <>
    <Big x={W / 2} y={295} at={BEATS.c1_co_loi_don} until={BEATS.c1_khong_co_vua - 0.1} size={108} color={GOLD}>CÓ LỜI ĐỒN</Big>
    <Stamp x={W / 2} y={325} at={BEATS.c1_khong_co_vua} until={T.chon_cho_khac - 0.03} size={62} color={RED} r={-2}>KHÔNG CÓ VUA?</Stamp>
    <Pill x={W / 2} y={305} at={T.chon_cho_khac + 0.05} until={T.hai_tram_duoc - 0.03} bg={INK} fg={PAPER} size={40}>Chôn ở một chỗ khác?</Pill>
    <Big x={W / 2} y={295} at={BEATS.c1_hai_tram_nguoi} until={BEATS.c1_khong_ai_lo - 0.1} size={114} color={GOLD}>200 NGƯỜI</Big>
    <Stamp x={W / 2} y={325} at={BEATS.c1_khong_ai_lo} until={T.chua_chung_minh - 0.03} size={64} color={RED} r={-2}>CHỈ LÀ LỜI ĐỒN</Stamp>
    <Stamp x={W / 2} y={320} at={BEATS.c2_chua_tung_chung_minh} until={T.su_lieu_khong_chep - 0.03} size={58} color={RED} r={-2}>CHƯA CÓ BẰNG CHỨNG</Stamp>
    <Pill x={W / 2} y={305} at={BEATS.c2_khong_thay_su_lieu} until={T.vua_mat_1883 - 0.03} bg={INK} fg={PAPER} size={40}>Sử liệu không chép</Pill>
    <Big x={W / 2} y={295} at={BEATS.c2_nam_1883} until={T.xay_ham_mo - 0.03} size={126} color={PAPER}>1883</Big>
    <Pill x={W / 2} y={305} at={T.xay_ham_mo + 0.05} until={T.an_tang_buu_thanh - 0.03} bg={INK} fg={PAPER} size={40}>Đường hầm và huyệt mộ</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c2_buu_thanh} until={T.sao_don_dai - 0.03} bg={INK} fg={GOLD} size={40}>An táng tại Bửu Thành</Pill>
    <Big x={W / 2} y={295} at={BEATS.c3_tu_nam_1864} until={BEATS.c3_luc_con_song - 0.1} size={126} color={GOLD}>1864</Big>
    <Pill x={W / 2} y={305} at={BEATS.c3_luc_con_song} until={T.xong_1867 - 0.03} bg={INK} fg={PAPER} size={40}>Xây lúc vua còn sống</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c3_nam_1867} until={T.doc_sach_tho - 0.03} bg={INK} fg={GOLD} size={38}>Xong phần cung điện 1867</Pill>
    <Big x={W / 2} y={295} at={BEATS.c3_cung_dien_thu_hai} until={T.khong_co_con - 0.03} size={100} color={PAPER}>NƠI NGHỈ NGƠI</Big>
    <Pill x={W / 2} y={305} at={BEATS.c3_khong_con_noi_doi} until={T.bia_vua_con - 0.03} bg={INK} fg={PAPER} size={38}>Không có con nối dõi</Pill>
    <Pill x={W / 2} y={305} at={T.bia_vua_con + 0.05} until={T.vua_tu_viet_bia - 0.03} bg={INK} fg={PAPER} size={38}>Lệ thường: con viết bia cho cha</Pill>
    <Big x={W / 2} y={295} at={say("bảy mươi mốt")} until={T.khiem_cung_ky - 0.03} size={126} color={GOLD}>1871</Big>
    <Pill x={W / 2} y={305} at={BEATS.c3_khiem_cung_ky} until={C3.end - 0.05} bg={INK} fg={GOLD} size={38}>Vua tự viết, tự nhận lỗi</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c4_van_nien_co} until={T.ep_tien_do - 0.03} bg={INK} fg={PAPER} size={40}>Tên ban đầu: Vạn Niên Cơ</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c4_ba_nam} until={T.xuong_linh_mau_dan - 0.03} bg={RED} fg={PAPER} size={38}>Ép tiến độ còn 3 năm</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c4_xuong_linh_mau_dan} until={BEATS.c4_nam_1866 - 0.1} bg={INK} fg={GOLD} size={38}>Thành xây xương lính</Pill>
    <Big x={W / 2} y={295} at={BEATS.c4_nam_1866} until={T.cam_chay_voi - 0.03} size={126} color={GOLD}>1866</Big>
    <Stamp x={W / 2} y={320} at={BEATS.c4_loan_chay_voi} until={T.doi_ten_khiem_cung - 0.03} size={66} color={RED} r={-2}>LOẠN CHÀY VÔI</Stamp>
    <Pill x={W / 2} y={305} at={BEATS.c4_khiem_cung} until={T.ky_uc_nuoi_don - 0.03} bg={INK} fg={GOLD} size={38}>Đổi tên thành Khiêm Cung</Pill>
    <Stamp x={W / 2} y={320} at={T.minh_doan + 0.05} until={T.kho_bau_phap_thuoc - 0.03} size={64} color={RED} r={-2}>MÌNH ĐOÁN THÔI</Stamp>
    <Big x={W / 2} y={295} at={BEATS.c5_nam_1913} until={T.mahe_dao_1913 - 0.03} size={126} color={GOLD}>1913</Big>
    <Pill x={W / 2} y={305} at={T.mahe_dao_1913 + 0.05} until={T.nguyen_huu_bai - 0.03} bg={INK} fg={PAPER} size={40}>Khâm sứ Pháp Mahé</Pill>
    <Pill x={W / 2} y={305} at={T.nguyen_huu_bai + 0.05} until={BEATS.c5_dao_ma_khong_bai - 0.1} bg={INK} fg={PAPER} size={38}>Thượng thư Nguyễn Hữu Bài</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c5_dao_ma_khong_bai} until={T.dao_10_ngay_khong - 0.03} bg={INK} fg={GOLD} size={38}>“Đào mả không Bài”</Pill>
    <Pill x={W / 2} y={305} at={T.dao_10_ngay_khong + 0.05} until={BEATS.c5_chang_thay_gi - 0.1} bg={INK} fg={PAPER} size={36}>Đào hơn 10 ngày ở điện Hòa Khiêm</Pill>
    <Stamp x={W / 2} y={320} at={BEATS.c5_chang_thay_gi} until={C5.end - 0.05} size={58} color={RED} r={-2}>KHÔNG TÌM THẤY GÌ</Stamp>
    <Pill x={W / 2} y={305} at={BEATS.c6_mo_nghi_trang} until={BEATS.c6_khong_bai_nao - 0.1} bg={INK} fg={PAPER} size={40}>Có bài ngờ là mộ nghi trang</Pill>
    <Stamp x={W / 2} y={320} at={BEATS.c6_khong_bai_nao} until={T.so_200_khac - 0.03} size={54} color={RED} r={-2}>KHÔNG AI CHỈ RA ĐƯỢC</Stamp>
    <Pill x={W / 2} y={305} at={T.so_200_khac + 0.05} until={T.hai_tram_linh_canh - 0.03} bg={INK} fg={PAPER} size={38}>Một con số 200 khác</Pill>
    <Pill x={W / 2} y={305} at={BEATS.c6_hai_tram_linh_canh} until={T.ngoi_mo_rung_thong - 0.03} bg={INK} fg={GOLD} size={38}>200 lính canh bảo vệ</Pill>
    <Big x={W / 2} y={295} at={BEATS.c6_con_so_200} until={T.ket_con_so_200 - 0.03} size={112} color={GOLD}>CON SỐ 200</Big>
    <Pill x={W / 2} y={305} at={BEATS.c6_khong_ai_biet_tu_dau} until={END} bg={INK} fg={PAPER} size={38}>Ai cũng kể, từ đâu ra?</Pill>
  </>
);

// EP13 (Hồ Thủy Tiên): lớp chữ 2D sạch gọn, đúng mốc lời đọc (B.* / CH.*), cách TopBar thoáng đẹp.
import React from "react";
import { BLUE, GOLD, GREEN, PAPER, Pill, RED, Stamp, W } from "../../sheet/kit";
import { Big } from "../../sheet/plus";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { CH } from "./ui";

export const Chapters: React.FC = () => (
  <>
    {/* c1: Nổi tiếng vì bỏ hoang (s1) */}
    <Pill x={W / 2} y={272} at={B.c1_cao_20m} until={CH.c1.end} bg={INK} fg={PAPER} size={35}>
      Cao 20m · Dài 50m · Đồi Thiên An
    </Pill>
    <Stamp x={W / 2} y={392} at={B.c1_bo_hoang} until={CH.c1.end} size={58} color={RED} r={-2}>
      NỔI TIẾNG NHỜ BỎ HOANG
    </Stamp>

    {/* c2: Công viên 70 tỷ (s2, s3, s4) */}
    <Pill x={W / 2} y={276} at={CH.c2.start + 0.35} until={B.c2_70_ty} bg={INK} fg={PAPER} size={35}>
      Hồ Thủy Tiên · Đồi Thiên An · Gần 50 ha
    </Pill>
    <Big y={294} at={B.c2_70_ty} until={B.c2_mo_cua_2004} size={92} color={GOLD} r={-2}>
      70 TỶ ĐỒNG
    </Big>
    <Pill x={W / 2} y={394} at={B.c2_70_ty} until={B.c2_mo_cua_2004} bg={BLUE} fg={PAPER} size={34}>
      Khởi công 2001 · Rộng gần 50 ha
    </Pill>

    <Big y={294} at={B.c2_mo_cua_2004} until={19.05} size={92} color={GOLD} r={1}>
      NĂM 2004
    </Big>
    <Pill x={W / 2} y={394} at={B.c2_san_khau} until={19.05} bg={INK} fg={PAPER} size={34}>
      Sân khấu 2.500 chỗ · Máng trượt
    </Pill>

    <Big y={294} at={19.18} until={22.42} size={82} color={GOLD} r={-1}>
      VẮNG KHÁCH · ĐỔI CHỦ
    </Big>
    <Pill x={W / 2} y={392} at={19.35} until={22.42} bg={INK} fg={PAPER} size={34}>
      Khán đài trống không · Chuyển chủ 2008
    </Pill>

    <Big y={296} at={22.52} until={CH.c2.end} size={84} color={GOLD} r={-1}>
      2011 · BỎ HOANG
    </Big>
    <Pill x={W / 2} y={394} at={B.c2_dong_cua_2011} until={CH.c2.end} bg={RED} fg={PAPER} size={34}>
      Đổi chủ 2008 → Đóng cửa 2011
    </Pill>

    {/* c3: Bên trong bụng rồng (s5 cutaway, s6a slides, s6b crocs) */}
    <Big y={292} at={B.c3_thuy_cung} until={33.20} size={82} color={GOLD} r={-1}>
      THỦY CUNG 3 TẦNG
    </Big>
    <Pill x={W / 2} y={390} at={B.c3_ham_rang} until={33.20} bg={BLUE} fg={PAPER} size={34}>
      Cầu thang xoắn lên miệng rồng
    </Pill>

    <Big y={294} at={33.35} until={B.c3_ba_ca_sau - 0.15} size={78} color={GOLD} r={1}>
      MÁNG TRƯỢT BỎ HOANG
    </Big>
    <Pill x={W / 2} y={392} at={33.50} until={B.c3_ba_ca_sau - 0.15} bg={INK} fg={PAPER} size={34}>
      Rễ cây bám kín · Hồ cạn nứt nẻ
    </Pill>

    <Stamp x={W / 2} y={310} at={B.c3_ba_ca_sau} until={CH.c3.end} size={64} color={RED} r={2}>
      3 CON CÁ SẤU
    </Stamp>
    <Pill x={W / 2} y={416} at={B.c3_ba_ca_sau} until={CH.c3.end} bg={INK} fg={PAPER} size={34}>
      Bỏ lại trong hồ cạn · Kiểm lâm di dời
    </Pill>

    {/* c4: Báo Mỹ & MV quốc tế (s7, s8) */}
    <Big y={294} at={B.c4_bao_my_2016} until={B.c4_mv_quoc_te - 0.8} size={88} color={GOLD} r={-2}>
      BÁO MỸ 2016
    </Big>
    <Pill x={W / 2} y={394} at={B.c4_yeu_tim} until={B.c4_mv_quoc_te - 0.8} bg={INK} fg={PAPER} size={32}>
      Huffington Post: "Không dành cho người yếu tim"
    </Pill>

    <Big y={294} at={B.c4_mv_quoc_te - 0.7} until={CH.c4.end} size={88} color={GOLD} r={1}>
      MV QUỐC TẾ
    </Big>
    <Pill x={W / 2} y={394} at={B.c4_mv_quoc_te} until={CH.c4.end} bg={BLUE} fg={PAPER} size={34}>
      BBC · CNN đưa tin · Nhiều MV quay tại Huế
    </Pill>

    {/* c5: Suýt bị đập năm Rồng (s9) */}
    <Big y={292} at={B.c5_pha_do_2024} until={CH.c5.end} size={86} color={GOLD} r={-1}>
      ĐẦU NĂM 2024
    </Big>
    <Stamp x={W / 2} y={404} at={B.c5_nam_giap_thin} until={B.c5_giu_lai} size={56} color={RED} r={-2}>
      SUÝT ĐẬP NĂM RỒNG
    </Stamp>
    <Pill x={W / 2} y={404} at={B.c5_giu_lai} until={CH.c5.end} bg={GREEN} fg={PAPER} size={35}>
      TP. Huế đàm phán giữ lại con rồng
    </Pill>

    {/* c6: Lột xác 20 tỷ (s10, s11, s12) */}
    <Big y={292} at={B.c6_20_ty} until={B.c6_khong_leo - 0.8} size={78} color={GOLD} r={1}>
      CHỈNH TRANG 20 TỶ
    </Big>
    <Pill x={W / 2} y={390} at={B.c6_mien_phi} until={B.c6_khong_leo - 0.8} bg={GREEN} fg={PAPER} size={34}>
      Hơn 2km đá granite · Mở cửa miễn phí
    </Pill>

    <Pill x={W / 2} y={288} at={B.c6_khong_leo - 0.7} until={B.c6_nghi_cung_la - 0.4} bg={RED} fg={PAPER} size={35}>
      Lưu ý: Chỉ đứng ngắm, không leo thân rồng
    </Pill>

    <Big y={296} at={B.c6_nghi_cung_la} until={CH.c6.end + 1} size={76} color={GOLD} r={-1}>
      70 TỶ → VẮNG TANH
    </Big>
    <Pill x={W / 2} y={396} at={B.c6_nua_vong} until={CH.c6.end + 1} bg={INK} fg={PAPER} size={35}>
      Rêu phong ma mị hay sáng đẹp bây giờ?
    </Pill>
  </>
);

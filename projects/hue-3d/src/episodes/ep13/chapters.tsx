// EP13 (Hồ Thủy Tiên): lớp chữ 2D sạch gọn, căn khớp 100% từng ranh giới phân cảnh (KHÔNG tràn qua cảnh sau!),
// kích thước gọn vừa safe-zone 1080×1920, không che mặt rồng hay nhân vật.
import React from "react";
import { BLUE, GOLD, GREEN, PAPER, Pill, RED, Stamp, W } from "../../sheet/kit";
import { Big } from "../../sheet/plus";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { CH } from "./ui";

export const Chapters: React.FC = () => (
  <>
    {/* c1: Nổi tiếng vì bỏ hoang (s1a 0.0->3.3, s1b 3.3->6.7) */}
    <Pill x={W / 2} y={272} at={B.c1_cao_20m} until={CH.c1.end - 0.06} bg={INK} fg={PAPER} size={35}>
      Cao 20m · Dài 50m · Đồi Thiên An
    </Pill>
    <Stamp x={W / 2} y={392} at={5.05} until={CH.c1.end - 0.06} size={56} color={RED} r={-2}>
      NỔI TIẾNG NHỜ BỎ HOANG
    </Stamp>

    {/* c2: Công viên 70 tỷ (s2a 6.7->10.7, s2b 10.7->14.455, s3a/b 14.455->19.11, s4a 19.11->22.5, s4b 22.5->26.157) */}
    <Pill x={W / 2} y={272} at={CH.c2.start + 0.30} until={10.65} bg={INK} fg={PAPER} size={35}>
      Hồ Thủy Tiên · Đồi Thiên An · Gần 50 ha
    </Pill>
    <Big y={288} at={10.80} until={14.40} size={90} color={GOLD} r={-2}>
      70 TỶ ĐỒNG
    </Big>
    <Pill x={W / 2} y={388} at={11.15} until={14.40} bg={BLUE} fg={PAPER} size={34}>
      Khởi công 2001 · Rộng gần 50 ha
    </Pill>

    <Big y={288} at={14.55} until={19.05} size={90} color={GOLD} r={1}>
      NĂM 2004
    </Big>
    <Pill x={W / 2} y={388} at={15.10} until={19.05} bg={INK} fg={PAPER} size={34}>
      Sân khấu 2.500 chỗ · Máng trượt
    </Pill>

    <Big y={288} at={19.20} until={22.42} size={80} color={GOLD} r={-1}>
      VẮNG KHÁCH · ĐỔI CHỦ
    </Big>
    <Pill x={W / 2} y={386} at={19.45} until={22.42} bg={INK} fg={PAPER} size={34}>
      Khán đài trống không · Chuyển chủ 2008
    </Pill>

    <Big y={288} at={22.58} until={CH.c2.end - 0.06} size={84} color={GOLD} r={-1}>
      2011 · ĐÓNG CỬA
    </Big>
    <Pill x={W / 2} y={386} at={23.20} until={CH.c2.end - 0.06} bg={RED} fg={PAPER} size={34}>
      Bỏ hoang giữa rừng thông Thiên An
    </Pill>

    {/* c3: Bên trong bụng rồng (s5a/b 26.157->33.277, s6a 33.277->36.2, s6b 36.2->39.912) */}
    <Big y={286} at={26.40} until={33.20} size={82} color={GOLD} r={-1}>
      THỦY CUNG 3 TẦNG
    </Big>
    <Pill x={W / 2} y={384} at={29.95} until={33.20} bg={BLUE} fg={PAPER} size={34}>
      Cầu thang xoắn lên miệng rồng
    </Pill>

    <Big y={288} at={33.35} until={36.12} size={78} color={GOLD} r={1}>
      MÁNG TRƯỢT BỎ HOANG
    </Big>
    <Pill x={W / 2} y={386} at={33.55} until={36.12} bg={INK} fg={PAPER} size={34}>
      Rễ cây bám kín · Hồ cạn nứt nẻ
    </Pill>

    <Stamp x={W / 2} y={306} at={36.35} until={CH.c3.end - 0.06} size={64} color={RED} r={2}>
      3 CON CÁ SẤU
    </Stamp>
    <Pill x={W / 2} y={412} at={36.55} until={CH.c3.end - 0.06} bg={INK} fg={PAPER} size={34}>
      Bỏ lại trong hồ cạn · Kiểm lâm di dời
    </Pill>

    {/* c4: Báo Mỹ & MV quốc tế (s7 39.912->46.507, s8 46.507->52.777) */}
    <Big y={288} at={40.20} until={46.42} size={88} color={GOLD} r={-2}>
      BÁO MỸ 2016
    </Big>
    <Pill x={W / 2} y={386} at={43.00} until={46.42} bg={INK} fg={PAPER} size={33}>
      Báo Mỹ: "Không dành cho người yếu tim"
    </Pill>

    <Big y={288} at={46.62} until={CH.c4.end - 0.06} size={88} color={GOLD} r={1}>
      MV QUỐC TẾ
    </Big>
    <Pill x={W / 2} y={386} at={48.00} until={CH.c4.end - 0.06} bg={BLUE} fg={PAPER} size={34}>
      BBC · CNN đưa tin · Nhiều MV quay tại Huế
    </Pill>

    {/* c5: Suýt bị đập năm Rồng (s9a 52.777->59.6, s9b 59.6->63.042) */}
    <Big y={286} at={53.10} until={CH.c5.end - 0.06} size={86} color={GOLD} r={-1}>
      ĐẦU NĂM 2024
    </Big>
    <Stamp x={W / 2} y={396} at={55.80} until={59.52} size={56} color={RED} r={-2}>
      SUÝT ĐẬP NĂM RỒNG
    </Stamp>
    <Pill x={W / 2} y={396} at={59.68} until={CH.c5.end - 0.06} bg={GREEN} fg={PAPER} size={35}>
      TP. Huế đàm phán giữ lại con rồng
    </Pill>

    {/* c6: Lột xác 20 tỷ (s10 63.042->69.462, s11 69.462->73.647, s12 73.647->81.967) */}
    <Big y={286} at={63.30} until={69.38} size={78} color={GOLD} r={1}>
      CHỈNH TRANG 20 TỶ
    </Big>
    <Pill x={W / 2} y={384} at={65.40} until={69.38} bg={GREEN} fg={PAPER} size={34}>
      Hơn 2km đá granite · Mở cửa miễn phí
    </Pill>

    <Pill x={W / 2} y={282} at={69.58} until={73.56} bg={RED} fg={PAPER} size={34}>
      Lưu ý: Chỉ đứng ngắm, không leo thân rồng
    </Pill>

    <Big y={288} at={73.85} until={CH.c6.end + 1} size={76} color={GOLD} r={-1}>
      70 TỶ → VẮNG TANH
    </Big>
    <Pill x={W / 2} y={388} at={76.80} until={CH.c6.end + 1} bg={INK} fg={PAPER} size={34}>
      Rêu phong ma mị hay sáng đẹp bây giờ?
    </Pill>
  </>
);

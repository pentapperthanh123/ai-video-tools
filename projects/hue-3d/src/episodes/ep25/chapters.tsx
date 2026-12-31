// EP25 (Kinh Thành Huế): Trình bày 2D phong phú (NameBoard, Card, Tag, Way, Strike, Mark, Bubble, Bars, Dim, Stamp)
// đặt gọn trong vùng an toàn (TOP=276, SUB=412, STAMP_Y=434) và khóa không bao giờ chồng chéo.
import React from "react";
import { BLUE, Dim, GOLD, GREEN, Pill, RED, Stamp, useT, W } from "../../sheet/kit";
import { Bars, Big, Bubble, Card, dots, Mark, NameBoard, rollTo, Strike, Tag, Way } from "../../sheet/plus";
import type { ShotSpec } from "../../three/spec";
import { INK } from "../../tokens";
import { SHOT } from "./shots";
import { say } from "./ui";

const TOP = 276;
const SUB = 412;
const STAMP_Y = 434;
const out = (s: ShotSpec) => s.b - 0.05;

const Roll: React.FC<{
  readonly at: number;
  readonly land: number;
  readonly until: number;
  readonly to: number;
  readonly from?: number;
  readonly pre?: string;
  readonly post: string;
  readonly y?: number;
  readonly size?: number;
  readonly color?: string;
}> = ({ at, land, until, to, from = 0, pre = "", post, y = TOP, size = 94, color = GOLD }) => {
  const t = useT();
  return (
    <Big y={y} at={at} until={until} size={size} color={color} r={-1.5}>
      {pre}{dots(rollTo(t, land, to, land - at, from))}{post}
    </Big>
  );
};

export const Chapters: React.FC = () => {
  const s = SHOT;

  return (
    <>
      {/* c1: Phá hiểu lầm Ngọ Môn & 2026 */}
      <Big y={TOP} at={say("Ngọ Môn là cổng") - 0.1} until={out(s.ngo_mon_nham)} size={78} r={-1}>
        CỬA KINH THÀNH?
      </Big>
      <Strike x={W / 2} y={TOP + 6} w={680} at={say("là cổng") + 0.08} until={out(s.ngo_mon_nham)} color={RED} />
      <Mark x={860} y={SUB} ok={false} at={say("là cổng") + 0.18} until={out(s.ngo_mon_nham)} size={88} />
      <Stamp x={W / 2} y={STAMP_Y} at={say("là cổng") + 0.15} until={out(s.ngo_mon_nham)} size={70} r={-3}>
        NHẦM RỒI!
      </Stamp>

      <Big y={TOP} at={say("vòng giữa")} until={say("mười ba cửa") - 0.05} size={82} color={GOLD} r={-1}>
        3 LỚP THÀNH
      </Big>
      <Roll at={say("mười ba cửa") - 0.25} land={say("cửa")} until={out(s.ba_vong)} to={13} post=" CỬA NGOÀI" />
      <Tag shot={s.ba_vong} at={s.ba_vong.a + 0.55} until={out(s.ba_vong)} world={[0, 35, 0]} bg={GOLD} far={70}>
        3 · Tử Cấm Thành
      </Tag>
      <Tag shot={s.ba_vong} at={s.ba_vong.a + 0.25} until={out(s.ba_vong)} world={[-30, 17, 0]} bg="#fff3d2" far={75}>
        2 · Hoàng Thành (Ngọ Môn)
      </Tag>

      <NameBoard
        names={[
          { at: s.mo_ke_trai_intro.a, text: "ĐÓNG KÍN > 100 NĂM", sub: "Cửa Kẻ Trài · từ 1885", bg: "#8d2f29" },
          { at: say("mở lại vào năm"), text: "MỞ LẠI · 2026!", sub: "Thông xe sau 1 thế kỷ", bg: GREEN },
        ]}
        until={out(s.mo_ke_trai_intro)} y={325} w={740} size={62} r={-1}
      />

      {/* c2: Xây dựng & Pháo đài Vauban */}
      <NameBoard
        names={[
          { at: s.khoi_cong_1805.a, text: "1805 · KHỞI CÔNG", sub: "Triều vua Gia Long", bg: "#1b4d89" },
          { at: say("Minh Mạng"), text: "1832 · HOÀN CHỈNH", sub: "Triều vua Minh Mạng", bg: "#8d581c" },
        ]}
        until={out(s.khoi_cong_1805)} y={325} w={720} size={64} r={-1}
      />
      <Big y={TOP} at={s.dan_phu_1805.a} until={out(s.dan_phu_1805)} size={78} color={GOLD} r={-1}>
        CÔNG TRÌNH QUÂN SỰ
      </Big>
      <Pill x={W / 2} y={SUB} at={say("hàng vạn lượt")} until={out(s.dan_phu_1805)} size={36}>
        Hàng vạn lượt binh lính & dân phu
      </Pill>

      <Roll at={say("mười cây số") - 0.3} land={say("cây số")} until={say("năm trăm") - 0.05} to={10} post=" KM CHU VI" />
      <Roll at={say("năm trăm")} land={say("héc-ta")} until={out(s.chu_vi_10km)} to={520} from={100} post=" HÉC-TA" />
      <Way
        shot={s.chu_vi_10km} at={s.chu_vi_10km.a + 0.2} until={out(s.chu_vi_10km)} color={GOLD} th={2.4} dur={1.4}
        pts={[[-105, 4, 105], [-105, 4, -105], [105, 4, -105], [105, 4, 105], [-102, 4, 105]]}
      />

      <Big y={TOP} at={say("sáu mét rưỡi")} until={say("hai mươi mốt") - 0.05} size={84} r={-1}>
        CAO 6,6 M
      </Big>
      <Roll at={say("hai mươi mốt")} land={say("mét, hai mặt")} until={out(s.cat_lop_21m)} to={21} pre="DÀY " post=" M" />
      <Dim shot={s.cat_lop_21m} at={say("hai mươi mốt")} until={out(s.cat_lop_21m)} a={[-10.5, 7.2, 6]} b={[10.5, 7.2, 6]} color={GOLD} width={8} />
      <Tag shot={s.cat_lop_21m} at={say("nện đất")} until={out(s.cat_lop_21m)} world={[0, 5.2, 16]} bg={GOLD} far={68}>
        Lõi nện đất 18 m
      </Tag>

      <Roll at={say("hai mươi bốn")} land={say("pháo đài")} until={out(s.phao_dai_24)} to={24} post=" PHÁO ĐÀI VAUBAN" size={74} />
      <Pill x={W / 2} y={SUB} at={say("bắn chéo")} until={out(s.phao_dai_24)} size={36}>
        Bắn chéo · Không góc chết
      </Pill>

      <Big y={TOP} at={s.hao_nuoc.a} until={out(s.hao_nuoc)} size={80} color={GOLD} r={-1}>
        HÀO RỘNG 30–40 M
      </Big>
      <Dim shot={s.hao_nuoc} at={say("hào nước")} until={out(s.hao_nuoc)} a={[-18.0, 1.2, 5.2]} b={[-54.0, 1.2, 5.2]} color={GOLD} width={8} />

      {/* c3: Mặt tiền & 4 cửa mặt Nam */}
      <Big y={TOP} at={s.ky_dai_phu_van_lau.a} until={out(s.ky_dai_phu_van_lau)} size={74} color={GOLD} r={-1}>
        MẶT TIỀN SÔNG HƯƠNG
      </Big>
      <Tag shot={s.ky_dai_phu_van_lau} at={say("Kỳ Đài")} until={out(s.ky_dai_phu_van_lau)} world={[26, 15, 0]} bg={GOLD} dx={-140} dir="down" far={48}>
        Kỳ Đài 3 tầng
      </Tag>
      <Tag shot={s.ky_dai_phu_van_lau} at={say("Phu Văn Lâu")} until={out(s.ky_dai_phu_van_lau)} world={[-14, 11, 0]} bg="#fff3d2" dir="up" far={68}>
        Phu Văn Lâu (1819)
      </Tag>

      <Roll at={s.cuu_vi_than_cong.a} land={say("chín khẩu") + 0.3} until={out(s.cuu_vi_than_cong)} to={9} post=" KHẨU THẦN CÔNG" size={76} />
      <Pill x={W / 2} y={SUB} at={say("bốn mùa")} until={out(s.cuu_vi_than_cong)} size={35}>
        4 khẩu Tứ Thời (Xuân-Hạ-Thu-Đông) · 5 khẩu Ngũ Hành
      </Pill>

      <Big y={TOP} at={s.bon_cua_nam.a} until={out(s.bon_cua_nam)} size={82} color={GOLD} r={-1}>
        4 CỬA MẶT NAM
      </Big>
      <Pill x={W / 2} y={SUB} at={say("Thể Nhơn")} until={out(s.bon_cua_nam)} size={35}>
        Thể Nhơn & Quảng Đức (Hoàng gia)
      </Pill>

      <Big y={TOP} at={s.cua_ngan.a} until={out(s.cua_ngan)} size={78} color={GOLD} r={-1}>
        THỂ NHƠN (CỬA NGĂN)
      </Big>
      <Bubble shot={s.cua_ngan} at={say("giăng dây")} until={out(s.cua_ngan)} mouth={[-12.0, 2.2, 2.0]} x={320} y={445} w={420} h={96} size={32}>
        Vua qua · Lính giăng dây!
      </Bubble>

      <NameBoard
        names={[
          { at: s.cua_sap_1953.a, text: "CỬA QUẢNG ĐỨC", sub: "Cửa bên phải Kỳ Đài", bg: "#1b4d89" },
          { at: say("đánh sập"), text: "CỬA SẬP (1953)", sub: "Sập vòm sau trận đại hồng thủy", bg: RED },
        ]}
        until={out(s.cua_sap_1953)} y={330} w={720} size={62} r={-1}
      />

      <Big y={TOP} at={s.cua_nha_do.a} until={out(s.cua_nha_do)} size={78} color={GOLD} r={-1}>
        CỬA NHÀ ĐỒ
      </Big>
      <Tag shot={s.cua_nha_do} at={say("kho binh khí")} until={out(s.cua_nha_do)} world={[14.5, 4.5, -10.5]} bg={GOLD} far={75}>
        Kho binh khí triều Nguyễn
      </Tag>

      <Big y={TOP} at={s.cua_thuong_tu.a} until={out(s.cua_thuong_tu)} size={78} color={GOLD} r={-1}>
        CỬA THƯỢNG TỨ
      </Big>
      <Tag shot={s.cua_thuong_tu} at={say("nuôi ngựa")} until={out(s.cua_thuong_tu)} world={[12.5, 3.8, 10.5]} bg="#fff3d2" far={75}>
        Chuồng nuôi ngựa của vua
      </Tag>

      {/* c4: Tây, Bắc & Kẻ Trài */}
      <Big y={TOP} at={s.cua_huu_1885.a} until={out(s.cua_huu_1885)} size={78} color={GOLD} r={-1}>
        MẶT TÂY · CỬA HỮU
      </Big>
      <Card x={W / 2} y={448} w={740} title="CHIẾU CẦN VƯƠNG · 1885" tone={RED} at={say("rút khỏi kinh thành")} until={out(s.cua_huu_1885)}>
        <div style={{ fontSize: 30, fontWeight: 700, color: INK, textAlign: "center" }}>
          Vua Hàm Nghi xuất thành ban chiếu kháng Pháp
        </div>
      </Card>

      <Big y={TOP} at={s.chanh_tay_an_hoa.a} until={out(s.chanh_tay_an_hoa)} size={76} r={-1}>
        CHÁNH TÂY & AN HÒA
      </Big>

      <Big y={TOP} at={s.mat_bac_hau.a} until={out(s.mat_bac_hau)} size={76} color={GOLD} r={-1}>
        CỬA HẬU · MẶT BẮC
      </Big>
      <Way shot={s.mat_bac_hau} at={say("Trấn Bình Môn")} until={out(s.mat_bac_hau)} pts={[[104, 3, 55], [122, 3, 55], [132, 3, 55]]} color={GOLD} th={1.8} />
      <Pill x={W / 2} y={SUB} at={say("Trấn Bình Đài")} until={out(s.mat_bac_hau)} size={35}>
        Trấn Bình Môn sang pháo đài Trấn Bình Đài
      </Pill>

      <Big y={TOP} at={s.dong_ba_ke_trai.a} until={out(s.dong_ba_ke_trai)} size={78} color={GOLD} r={-1}>
        ĐÔNG BA & KẺ TRÀI
      </Big>
      <Pill x={W / 2} y={SUB} at={say("chợ lớn nhất")} until={out(s.dong_ba_ke_trai)} size={35}>
        Đông Ba sát chợ · Kẻ Trài gần Mang Cá
      </Pill>

      <NameBoard
        names={[
          { at: s.mo_ke_trai_2026.a, text: "BỊ BÍT TỪ 1885", sub: "Đóng kín suốt hơn 100 năm", bg: "#7d2c26" },
          { at: say("ba mươi tháng năm"), text: "MỞ THÔNG XE · 30/5/2026", sub: "Cửa Kẻ Trài chính thức mở lại", bg: GREEN },
        ]}
        until={out(s.mo_ke_trai_2026)} y={325} w={760} size={58} r={-1}
      />

      {/* c5: 2 cửa dưới nước */}
      <Big y={TOP} at={s.hai_thuy_quan.a} until={out(s.hai_thuy_quan)} size={82} color={GOLD} r={-1}>
        2 CỬA THỦY QUAN
      </Big>
      <Pill x={W / 2} y={SUB} at={say("Tây Thành")} until={out(s.hai_thuy_quan)} size={35}>
        Tây Thành & Đông Thành Thủy Quan
      </Pill>

      <Big y={TOP} at={s.ngu_ha_thuyen.a} until={out(s.ngu_ha_thuyen)} size={80} color={GOLD} r={-1}>
        SÔNG NGỰ HÀ XUYÊN TÂM
      </Big>
      <Pill x={W / 2} y={SUB} at={say("chống ngập lụt")} until={out(s.ngu_ha_thuyen)} size={35}>
        Chở lương · Tiêu thoát lũ · Phòng thủ thủy
      </Pill>

      {/* c6: Phố xá & Hoàng thành 4 cửa */}
      <Big y={TOP} at={s.pho_xa_ngoai_thanh.a} until={out(s.pho_xa_ngoai_thanh)} size={78} color={GOLD} r={-1}>
        PHỐ XÁ VÒNG NGOÀI
      </Big>
      <Pill x={W / 2} y={SUB} at={say("quan dân")} until={out(s.pho_xa_ngoai_thanh)} size={36}>
        Sau 13 cửa là khu ở của quan dân
      </Pill>

      <Big y={TOP} at={s.hoang_thanh_vong_2.a} until={out(s.hoang_thanh_vong_2)} size={78} color={GOLD} r={-1}>
        HOÀNG THÀNH (ĐẠI NỘI)
      </Big>
      <Pill x={W / 2} y={SUB} at={say("đúng bốn cửa")} until={out(s.hoang_thanh_vong_2)} size={36}>
        Rộng &gt; 600 m · Đúng 4 cửa
      </Pill>

      <Big y={TOP} at={s.ngo_mon_5_loi.a} until={out(s.ngo_mon_5_loi)} size={80} color={GOLD} r={-1}>
        NGỌ MÔN · 5 LỐI ĐI
      </Big>
      <Pill x={W / 2} y={SUB} at={say("quan văn võ")} until={out(s.ngo_mon_5_loi)} size={34}>
        Giữa: Vua · Cạnh: Quan · Ngoài: Voi ngựa
      </Pill>

      <Big y={TOP} at={s.hien_nhon_chuong_duc.a} until={out(s.hien_nhon_chuong_duc)} size={76} color={GOLD} r={-1}>
        3 CỬA HOÀNG THÀNH
      </Big>
      <Card x={W / 2} y={452} w={760} title="PHÂN VAI 3 MẶT" tone="#235b59" at={say("Hiển Nhơn")} until={out(s.hien_nhon_chuong_duc)}>
        <div style={{ fontSize: 28, fontWeight: 700, color: INK, textAlign: "center", lineHeight: 1.3 }}>
          Đông: Hiển Nhơn (Văn) · Tây: Chương Đức (Võ) · Bắc: Hòa Bình
        </div>
      </Card>

      {/* c7: Tử Cấm Thành */}
      <Big y={TOP} at={s.thai_hoa_noi_that.a} until={out(s.thai_hoa_noi_that)} size={80} color={GOLD} r={-1}>
        ĐIỆN THÁI HÒA
      </Big>
      <Big y={TOP} at={s.tu_cam_thanh.a} until={out(s.tu_cam_thanh)} size={78} color={GOLD} r={-1}>
        VÒNG 3 · TỬ CẤM THÀNH
      </Big>
      <Dim shot={s.tu_cam_thanh} at={say("ba mét bảy")} until={out(s.tu_cam_thanh)} a={[-1.0, 0.2, 16.0]} b={[-1.0, 3.92, 16.0]} color={GOLD} width={8} />
      <Pill x={W / 2} y={SUB} at={say("ba mét bảy")} until={out(s.tu_cam_thanh)} size={36}>
        Tường gạch vồ cao 3,72 m
      </Pill>

      <NameBoard
        names={[
          { at: s.dai_cung_mon.a, text: "ĐẠI CUNG MÔN · 1947", sub: "Cung điện bị tàn phá nặng nề", bg: "#7d2c26" },
          { at: say("phục dựng trở lại"), text: "ĐANG PHỤC DỰNG · 2026", sub: "Nghiên cứu phục hồi kiến trúc gỗ", bg: BLUE },
        ]}
        until={out(s.dai_cung_mon)} y={330} w={740} size={58} r={-1}
      />

      {/* c8: Di dân Thượng Thành & 2026 */}
      <Big y={TOP} at={s.di_dan_thuong_thanh.a} until={out(s.di_dan_thuong_thanh)} size={76} color={GOLD} r={-1}>
        GIẢI TỎA THƯỢNG THÀNH
      </Big>
      <Card x={W / 2} y={548} w={780} title="HÀNH TRÌNH TRẢ LẠI BỜ THÀNH" tone={BLUE} at={say("U-nét-cô")} until={out(s.di_dan_thuong_thanh)}>
        <Bars
          w={720} size={27}
          rows={[
            { at: say("U-nét-cô"), label: "1993 · UNESCO công nhận Di sản Thế giới", value: 45, text: "1993", color: BLUE },
            { at: say("từ năm hai nghìn"), label: "2019 · Di dân lịch sử trên Thượng Thành", value: 82, text: "2019", color: GOLD },
            { at: say("Eo Bầu"), label: "2026 · Dải công viên bờ thành xanh", value: 100, text: "2026", color: GREEN },
          ]}
        />
      </Card>

      <Big y={TOP} at={s.ket_2026.a} until={out(s.ket_2026)} size={80} color={GOLD} r={-1}>
        DIỆN MẠO · 2026
      </Big>
      <Stamp x={W / 2} y={STAMP_Y} at={say("đang dần trở lại")} until={out(s.ket_2026)} size={66} color={GREEN} r={-2}>
        THÀNH CỔ HỒI SINH
      </Stamp>

      {/* Kết: 4 thẻ chọn 4 cửa được nhắc trong câu hỏi cuối (Neo chặt bên trong s.cau_hoi_ket!) */}
      <Big y={TOP} at={s.cau_hoi_ket.a} until={s.cau_hoi_ket.b} size={74} r={-1}>
        BẠN CHỌN CỬA NÀO?
      </Big>
      <Pill x={305} y={412} at={say("muốn đi qua")} until={s.cau_hoi_ket.b} bg={GOLD} fg={INK} size={31}>
        1 · THƯỢNG TỨ
      </Pill>
      <Pill x={775} y={412} at={say("muốn đi qua") + 0.55} until={s.cau_hoi_ket.b} bg="#1b4d89" size={31}>
        2 · ĐÔNG BA
      </Pill>
      <Pill x={305} y={500} at={say("muốn đi qua") + 1.05} until={s.cau_hoi_ket.b} bg={RED} size={31}>
        3 · NGỌ MÔN
      </Pill>
      <Pill x={775} y={500} at={say("thử Cửa Kẻ Trài")} until={s.cau_hoi_ket.b} bg={GREEN} size={31}>
        4 · KẺ TRÀI 2026
      </Pill>
    </>
  );
};

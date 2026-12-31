import React from "react";
import { drift, GOLD, GREEN, h1, Ink, PAPER, Pill, pop, Put, ramp, RED, Stamp, TEAL, useT, W, win } from "../../sheet/kit";
import { Bars, Big, Card, Mark, NameBoard, Strike, Tag, Way } from "../../sheet/plus";
import { INK } from "../../tokens";
import { SHOTS } from "./shots";
import { CH, say } from "./ui";

const at = (id: string) => SHOTS.find((q) => q.id === id) ?? SHOTS[0];
const TOP = 304;

export const Chapters: React.FC = () => {
  const t = useT();
  const sMo = at("mo_hom");
  const sVua = at("vua_ban");
  const sNgo = at("day_ngo_mon");
  const sLuat = at("canh_bao_luat");
  const sTinh = at("tinh_lich_t2");
  const sKhac = at("khac_van_go");
  const sBia = at("dong_bia_dong_dau");
  const s1809 = at("in_1809_bac_nam");
  const sDu = at("thang_du_thieu");
  const sNong = at("nha_nong_vong_muc");
  const s1842 = at("thuong_1842_sai_1849");
  const sNam = at("nam_loi");
  const sChan = at("bi_chan");
  const sKieu = at("kieu_vua");
  const sQuan = at("quan_hai_ben");
  const sVoi = at("voi_ngua");
  const sMong = at("mong_mot");
  const sChuong = at("chuong_trong");
  const sNgoi = at("vua_ngoi");
  const sLay = at("dai_than_nam_lay");
  const sBac = at("chia_theo_bac");
  const sThai = at("thai_hoa");
  const sDoi = at("doi_ra");
  const sTrieu = at("trieu_dinh");
  const sDan = at("ca_dan");
  const s1879 = at("nhat_thuc_1879");
  const s1889 = at("linh_1889");
  const sMuoi = at("muoi_mot");
  const sPhone = at("dien_thoai_1945");
  const sTai = at("tai_hien");
  const sNhan = at("nhan_lich");
  const sLat = at("lat_trang");

  const t1849 = say("Còn năm");
  const tMoPhone = say("mở điện thoại");
  const picks = [
    { at: say("lật xem"), x: 310, y: 470, label: "Mồng 1 Tết", bg: GOLD, fg: INK },
    { at: say("lật xem") + 0.16, x: 750, y: 470, label: "Ngày xuất hành", bg: PAPER, fg: INK },
    { at: say("lật xem") + 0.32, x: 310, y: 565, label: "Ngày cưới hỏi", bg: "#ffdfc8", fg: INK },
    { at: say("lật xem") + 0.48, x: 750, y: 565, label: "Ngày kỵ cổ", bg: RED, fg: PAPER },
  ] as const;

  const conf = Array.from({ length: 14 }, (_, i) => {
    const start = say("cả dân") + 0.05 + (i % 5) * 0.08;
    const u = Math.max(0, t - start);
    const show = t >= start && t < sDan.b + 0.2;
    if (!show) return null;
    const x = 140 + h1(i, 1) * 800 + Math.sin(u * 5 + i) * 35;
    const y = 380 + u * (260 + h1(i, 2) * 180);
    return (
      <Put key={i} x={x} y={y} r={u * 240 * (i % 2 ? 1 : -1)} o={win(t, start, sDan.b, 0.05, 0.2)}>
        <div style={{ width: 22, height: 14, background: [GOLD, RED, TEAL, PAPER][i % 4], border: `3px solid ${INK}`, borderRadius: 4 }} />
      </Put>
    );
  });

  return (
    <>
      {/* c1: Lễ phát lịch */}
      <Big at={say("phát lịch") - 0.1} until={sMo.b} y={TOP} size={92} color={GOLD}>CHỈ ĐỂ PHÁT LỊCH</Big>

      <Big at={sVua.a} until={sVua.b} y={TOP} size={98} color={PAPER}>LỊCH VUA BAN</Big>

      <NameBoard
        names={[{ at: sNgo.a, text: "CỔNG NGỌ MÔN", sub: "Hoàng thành Huế", bg: RED, fg: PAPER }]}
        until={sNgo.b}
        y={TOP + 20}
        w={720}
        size={88}
      />

      {/* TopBar bottom edge = y 226. All titles strictly y >= 306 so ZERO overlap with TopBar progress bar! */}
      <Big at={say("nhận tội") - 0.15} until={sLuat.b} y={308} size={84} color={RED}>SAI LÀ NHẬN TỘI</Big>
      <Stamp at={say("phạt roi") - 0.05} until={sLuat.b} x={W / 2} y={415} size={62} color={RED} r={-3}>LỘN XỘN: PHẠT ROI!</Stamp>

      {/* c2: Làm ra cuốn lịch */}
      <NameBoard
        names={[
          { at: sTinh.a, text: "THÁNG 2 · KHÂM THIÊN GIÁM", sub: "Tính toán lịch cả năm", bg: "#174a9c", fg: PAPER },
        ]}
        until={sTinh.b}
        y={324}
        w={860}
        size={60}
      />
      <Tag shot={sTinh} at={say("tính ngày tháng")} until={sTinh.b} world={[0, 0.9, 0.62]} size={38} bg={GOLD} far={115}>TÍNH NGÀY THÁNG</Tag>

      <Big at={sKhac.a} until={sKhac.b} y={308} size={80} color={GOLD}>THÁNG 5 · KHẮC VÁN</Big>
      <Tag shot={sKhac} at={say("một tờ") - 0.15} until={sKhac.b} world={[1.95, 1.35, 0.48]} size={36} bg={PAPER} far={95}>MỖI LẦN 1 TỜ</Tag>

      <Pill at={sBia.a + 0.05} until={say("Tháng Mười") - 0.25} x={W / 2} y={308} size={40} bg={GOLD} fg={INK}>THÁNG 9: BÌA VÀNG</Pill>
      <Pill at={say("Tháng Mười") - 0.25} until={sBia.b} x={W / 2} y={308} size={40} bg={RED} fg={PAPER}>THÁNG 10: ĐÓNG DẤU</Pill>
      <Tag shot={sBia} at={say("thành quyển") - 0.1} until={sBia.b} world={[1.65, 1.45, 0.48]} size={38} bg={PAPER} far={85}>ĐÓNG QUYỂN</Tag>

      <Card at={s1809.a} until={s1809.b} y={388} w={860} title="NĂM 1809 · SỐ LƯỢNG IN LỊCH" tone={INK}>
        <Bars
          w={800}
          max={22000}
          rows={[
            { at: say("ngoài Bắc"), label: "Ngoài Bắc", value: 20000, text: "20.000 cuốn", color: GOLD },
            { at: say("trong Nam"), label: "Trong Nam", value: 13001, text: "13.001 cuốn", color: TEAL },
          ]}
        />
      </Card>

      {/* c3: Trong lịch có gì & thưởng phạt */}
      <Pill at={sDu.a + 0.1} until={sDu.b} x={310} y={308} size={36} bg={GREEN} fg={PAPER}>THÁNG ĐỦ · NGÀY TỐT</Pill>
      <Pill at={say("ngày xấu") - 0.25} until={sDu.b} x={770} y={308} size={36} bg={RED} fg={PAPER}>THÁNG THIẾU · NGÀY XẤU</Pill>

      <Big at={sNong.a} until={say("cấm hát") - 0.1} y={308} size={82} color={GOLD}>XEM LỊCH LÀM ĐỒNG</Big>
      <Big at={say("cấm hát") - 0.1} until={sNong.b} y={308} size={80} color={PAPER}>VÒNG MỰC CẤM HÁT</Big>
      <Tag shot={sNong} at={say("cấm hát")} until={sNong.b} world={[0.25, 1.15, 1.56]} size={36} bg={INK} fg={GOLD} far={115}>KHOANH MỰC · CẤM TIỆC</Tag>

      <Big at={s1842.a} until={t1849 - 0.1} y={308} size={74} color={GOLD}>1842 · ĐƯỢC THƯỞNG</Big>
      <Pill at={say("ba tháng lương") - 0.1} until={t1849 - 0.1} x={W / 2} y={408} size={36} bg={GREEN} fg={PAPER}>THƯỞNG 3 THÁNG LƯƠNG</Pill>
      <Mark at={say("ba tháng lương")} until={t1849 - 0.1} x={885} y={408} ok size={76} />
      <Big at={t1849 - 0.1} until={s1842.b} y={308} size={72} color={RED}>1849 · SAI THÁNG 7-8</Big>
      <Stamp at={say("nhận tội", 1) - 0.1} until={s1842.b} x={W / 2} y={415} size={62} color={RED} r={-3}>DÂNG SỚ NHẬN TỘI</Stamp>

      {/* c4: Năm lối đi */}
      <Big at={sNam.a} until={sNam.b} y={308} size={86} color={GOLD}>NĂM LỐI VÀO CỔNG</Big>
      {[
        { x: 0, n: "1", c: RED },
        { x: -4.7, n: "2", c: GOLD },
        { x: 4.7, n: "3", c: GOLD },
        { x: -9.5, n: "4", c: TEAL },
        { x: 9.5, n: "5", c: TEAL },
      ].map((q, i) => (
        <Tag key={q.n} shot={sNam} at={sNam.a + i * 0.1} until={sNam.b} world={[q.x, 1.5, 4.5]} size={36} bg={q.c} fg={q.c === GOLD ? INK : PAPER} far={85}>{q.n}</Tag>
      ))}

      <Stamp at={say("không phải")} until={sChan.b} x={W / 2} y={334} size={72} color={RED} r={-4}>KHÔNG TỰ Ý ĐI!</Stamp>

      <Way shot={sKieu} at={sKieu.a} until={sKieu.b} pts={[[0, 0.08, 3.6], [0, 0.08, 8.6]]} color={GOLD} th={0.34} />
      <Tag shot={sKieu} at={sKieu.a + 0.1} until={sKieu.b} world={[0, 2.0, 4.6]} size={38} bg={GOLD} far={115}>LỐI GIỮA · VUA</Tag>

      {/* Screen LEFT (-X) = Quan Văn (blue robes); Screen RIGHT (+X) = Quan Võ (red robes) */}
      <Way shot={sQuan} at={sQuan.a} until={sQuan.b} pts={[[-4.7, 0.08, 0.5], [-2.4, 0.08, 6.5]]} color="#2878c4" th={0.40} />
      <Way shot={sQuan} at={sQuan.a + 0.15} until={sQuan.b} pts={[[4.7, 0.08, 0.5], [2.4, 0.08, 6.5]]} color={RED} th={0.40} />
      <Pill at={sQuan.a + 0.1} until={sQuan.b} x={290} y={310} size={36} bg="#2878c4" fg={PAPER}>TRÁI: QUAN VĂN</Pill>
      <Pill at={say("quan võ") - 0.15} until={sQuan.b} x={790} y={310} size={36} bg={RED} fg={PAPER}>PHẢI: QUAN VÕ</Pill>

      <Big at={sVoi.a} until={sVoi.b} y={308} size={80} color={GOLD}>HAI LỐI NGOÀI CÙNG</Big>
      <Pill at={sVoi.a + 0.15} until={sVoi.b} x={240} y={405} size={34} bg={PAPER} fg={INK}>LÍNH</Pill>
      <Pill at={sVoi.a + 0.45} until={sVoi.b} x={540} y={405} size={34} bg={GOLD} fg={INK}>VOI</Pill>
      <Pill at={sVoi.a + 0.75} until={sVoi.b} x={840} y={405} size={34} bg={TEAL} fg={PAPER}>NGỰA</Pill>

      {/* c5: Vua ban lịch */}
      <NameBoard
        names={[{ at: sMong.a, text: "MỒNG 1 THÁNG CHẠP", sub: "Văn bên trái · Võ bên phải", bg: INK, fg: GOLD }]}
        until={sMong.b}
        y={324}
        w={780}
        size={64}
      />
      <Tag shot={sMong} at={say("quan văn bên trái")} until={sMong.b} world={[-3.0, 1.9, 6.0]} size={36} bg="#2878c4" fg={PAPER} far={95}>VĂN</Tag>
      <Tag shot={sMong} at={say("quan võ bên phải")} until={sMong.b} world={[3.0, 1.9, 6.0]} size={36} bg={RED} fg={PAPER} far={95}>VÕ</Tag>

      <Big at={sChuong.a} until={sChuong.b} y={308} size={82} color={GOLD}>CHUÔNG TRỐNG ĐỔ HỒI</Big>

      <Big at={sNgoi.a} until={sNgoi.b} y={308} size={80} color={PAPER}>VUA NGỰ TRÊN LẦU</Big>

      <Pill at={sLay.a + 0.05} until={say("Cả sân") - 0.05} x={W / 2} y={308} size={38} bg={GOLD} fg={INK}>ĐẠI THẦN QUỲ XIN LỊCH</Pill>
      <Stamp at={say("lạy năm lạy") - 0.05} until={sLay.b} x={W / 2} y={345} size={74} color={RED} r={-3}>CẢ SÂN LẠY 5 LẠY</Stamp>

      <Big at={sBac.a} until={sBac.b} y={308} size={80} color={PAPER}>CHIA THEO CẤP BẬC</Big>
      <Tag shot={sBac} at={say("hai mươi lăm")} until={sBac.b} world={[-1.35, 2.05, 5.2]} size={36} bg={GOLD} far={95}>QUAN LỚN: 25 CUỐN</Tag>
      <Tag shot={sBac} at={say("mỗi làng") - 0.35} until={sBac.b} world={[1.35, 1.35, 5.2]} size={36} bg={TEAL} fg={PAPER} far={95}>MỖI LÀNG: 1 CUỐN</Tag>

      {/* c6: Dời ra trước cổng */}
      <NameBoard
        names={[
          { at: sThai.a, text: "ĐIỆN THÁI HÒA", sub: "Trước 1840 · Sâu bên trong", bg: "#7a4a28", fg: PAPER },
        ]}
        until={sThai.b}
        y={324}
        w={720}
        size={72}
      />

      <Big at={sDoi.a} until={sDoi.b} y={308} size={66} color={GOLD}>1840 · DỜI RA NGỌ MÔN</Big>
      <Pill at={say("Minh Mạng")} until={sDoi.b} x={W / 2} y={398} size={34} bg={INK} fg={GOLD}>VUA MINH MẠNG</Pill>

      <Pill at={sTrieu.a + 0.05} until={sTrieu.b} x={300} y={310} size={36} bg={RED} fg={PAPER}>KHÔNG CHỈ TRIỀU ĐÌNH</Pill>
      <Strike at={say("triều đình")} until={sTrieu.b} x={300} y={310} w={420} color={GOLD} th={14} />

      <Big at={sDan.a} until={sDan.b} y={308} size={88} color={GOLD}>BAN TỚI CẢ DÂN!</Big>
      {conf}

      {/* c7: Những năm trục trặc */}
      <Big at={s1879.a} until={s1879.b} y={308} size={74} color={RED}>1879 · NHẬT THỰC</Big>
      <Pill at={say("sang mồng hai") - 0.35} until={s1879.b} x={W / 2} y={405} size={38} bg={GOLD} fg={INK}>MỒNG 1 → DỜI MỒNG 2</Pill>

      <Big at={s1889.a} until={s1889.b} y={308} size={72} color={GOLD}>1889 · LÍNH LỘN XỘN</Big>

      <Card at={sMuoi.a} until={sMuoi.b} y={372} w={740} title="ĐỀ NGHỊ XỬ PHẠT NĂM 1889" tone={RED}>
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            <Ink size={72} color={RED}>11 ROI</Ink>
            <div style={{ fontSize: 26, fontWeight: 800, color: INK }}>Phạt đánh</div>
          </div>
          <div style={{ width: 4, height: 84, background: INK, opacity: 0.25 }} />
          <div style={{ textAlign: "center" }}>
            <Ink size={72} color={INK}>1 THÁNG</Ink>
            <div style={{ fontSize: 26, fontWeight: 800, color: INK }}>Phạt lương</div>
          </div>
        </div>
      </Card>

      {/* c8: Bây giờ */}
      <Big at={sPhone.a} until={tMoPhone - 0.25} y={308} size={76} color={PAPER}>GIỮ TỚI NĂM 1945</Big>
      <Pill at={say("hết triều Nguyễn")} until={tMoPhone - 0.25} x={W / 2} y={398} size={34} bg={INK} fg={GOLD}>HẾT TRIỀU NGUYỄN</Pill>
      <Big at={tMoPhone - 0.15} until={sPhone.b} y={308} size={76} color={GOLD}>MỞ ĐIỆN THOẠI XEM</Big>

      <Big at={sTai.a} until={sTai.b} y={308} size={70} color={GOLD}>LỄ TÁI HIỆN ĐẦU NĂM</Big>
      <Pill at={say("đầu năm mới")} until={sTai.b} x={W / 2} y={398} size={34} bg={GREEN} fg={PAPER}>TRƯỚC NGỌ MÔN HÔM NAY</Pill>

      <Big at={sNhan.a} until={sNhan.b} y={TOP} size={74} color={PAPER}>LỊCH VUA BAN CHO BẠN</Big>

      <Put x={W / 2} y={TOP - 10 + drift(t, 5, 2.2)} o={win(t, sLat.a, CH.c8.end + 0.9, 0.08, 0.2)} s={0.7 + 0.3 * pop(t, sLat.a, 12, 210)}>
        <Ink size={84} color={PAPER}>XEM NGÀY NÀO</Ink>
      </Put>
      <Put x={W / 2} y={TOP + 76 + drift(t, 5, 2.2)} o={win(t, sLat.a, CH.c8.end + 0.9, 0.08, 0.2)} s={0.7 + 0.3 * pop(t, sLat.a, 12, 210)}>
        <Ink size={84} color={GOLD}>ĐẦU TIÊN?</Ink>
      </Put>
      {picks.map((p) => (
        <Pill
          key={p.label}
          at={p.at}
          until={CH.c8.end + 0.9}
          x={p.x}
          y={p.y + Math.sin((t - p.at) * 3) * 4}
          size={34}
          bg={p.bg}
          fg={p.fg}
          maxW={410}
        >
          {p.label}
        </Pill>
      ))}
    </>
  );
};
void ramp;

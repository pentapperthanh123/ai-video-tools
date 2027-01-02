// EP15: words on the picture. Each one lands on the words of the voice-over it repeats; no captions, no source lines.
import React from "react";
import { GOLD, PAPER, Pill, RED, Stamp, TEAL, useT, W } from "../../sheet/kit";
import { Big, NameBoard, rollTo, Strike, Tag } from "../../sheet/plus";
import { cageAt, onRing } from "../../three/sets/hoQuyen";
import { INK } from "../../tokens";
import { SHOTS } from "./shots";
import { say } from "./ui";

const at = (id: string) => { const s = SHOTS.find((q) => q.id === id); if (!s) throw new Error(`ep15: không có cảnh "${id}"`); return s; };
const TOP = 320, SUB = 430;

export const Chapters: React.FC = () => {
  const t = useT();
  const s = { mo: at("mo_dau"), thua: at("ho_thua"), thuyen: at("thuyen_12"), phap: at("phap"), bay: at("voi_ho"), vang: at("bai_vang"), dut: at("dut_day"), boi: at("boi_thuyen"), sao: at("cam_sao"), xay: at("xay"), rong: at("rong_44"), ngoi: at("vua_ngoi"), can: at("khong_can"), doi: at("bo_doi"), chung: at("nhan_chung"), anh: at("hai_nguoi_anh"), coc: at("buoc_coc"), chay: at("bo_chay"), phai: at("sao_phai"), vua: at("voi_vua"), ac: at("ho_ac"), t1904: at("tran_1904"), ngang: at("di_ngang"), khen: at("vua_khen"), nhay1: at("nhay_1"), nhay2: at("nhay_2"), ep: at("ep_tuong"), thang: at("voi_thang"), duong: at("duong_400"), tho: at("dien_tho"), trong: at("chuong_trong"), la: at("la_ma"), ket: at("ket") };
  const tVoiDau = say("voi đấu"), tNuoc = say("bơi thẳng"), tNanh = say("bẻ nanh"), tMong = say("rút móng");
  return (
    <>
      {/* c1 */}
      <Big at={tVoiDau} until={s.mo.b} y={TOP + 20} size={150} color={GOLD}>VOI ĐẤU HỔ</Big>
      <Stamp x={W / 2} y={TOP + 30} at={say("phải thua")} until={s.thua.b} size={118} color={RED}><div style={{ paddingTop: 20 }}>HỔ PHẢI THUA</div></Stamp>

      {/* c2 */}
      <NameBoard names={[{ at: s.thuyen.a + 0.05, text: "NĂM 1750", sub: "Chúa Nguyễn Phúc Khoát", bg: PAPER, fg: INK }]} until={say("mười hai chiếc") - 0.05} y={TOP + 30} w={700} />
      <Big at={say("mười hai chiếc")} until={say("ra cồn") - 0.02} y={TOP + 30} size={136} color={GOLD}>12 THUYỀN</Big>
      <Pill x={W / 2} y={TOP + 10} at={say("ra cồn")} until={s.thuyen.b} size={62} bg={TEAL}>Cồn Dã Viên</Pill>
      <Pill x={W / 2} y={TOP} at={say("Một người Pháp")} until={s.phap.b} size={56} bg={TEAL}>Một người Pháp kể lại</Pill>
      <Big at={say("bốn mươi con voi")} until={say("mười tám con hổ") - 0.02} y={TOP + 30} size={170} color={PAPER}>40 VOI</Big>
      <Big at={say("mười tám con hổ")} until={s.bay.b} y={TOP + 30} size={170} color={GOLD}><div style={{ paddingTop: 20 }}>18 HỔ</div></Big>
      <Pill x={W / 2} y={TOP} at={say("không còn")} until={s.vang.b} size={58} bg={INK}>Không còn con hổ nào sống</Pill>

      {/* c3 */}
      <NameBoard names={[{ at: say("Chuyện kể"), text: "NĂM 1829", sub: "Chuyện kể bên sông Hương", bg: PAPER, fg: INK }]} until={s.dut.b} y={TOP + 30} w={700} />
      <Pill x={W / 2} y={TOP} at={tNuoc} until={s.boi.b} size={56} bg={RED}>Bơi tới thuyền rồng!</Pill>
      <Pill x={W / 2} y={TOP} at={say("Vua Minh Mạng")} until={s.sao.b} size={56} bg={GOLD} fg={INK}>Vua Minh Mạng cầm sào</Pill>

      {/* c4 */}
      <NameBoard names={[{ at: say("Hổ Quyền"), text: "HỔ QUYỀN", bg: RED, fg: PAPER }]} until={s.xay.b} y={TOP + 20} w={640} />
      <Pill x={W / 2} y={SUB + 20} at={say("Hổ Quyền") + 0.2} until={s.xay.b} size={50} bg={PAPER} fg={INK}>Xây năm 1830</Pill>
      <Big at={s.rong.a + 0.1} until={s.rong.b} y={TOP + 30} size={170} color={GOLD}>{`${rollTo(t, say("bốn mươi bốn") + 0.25, 44, say("bốn mươi bốn") + 0.15 - s.rong.a)} MÉT`}</Big>
      {[0, 1, 2, 3, 4].map((i) => <Tag key={i} shot={s.ngoi} at={say("năm chuồng") - 0.16 + (4 - i) * 0.07} until={s.ngoi.b + 0.16} world={onRing(cageAt(i), 21.7, 2.6)} size={54} far={60}>{5 - i}</Tag>)}

      {/* c5 */}
      <Stamp x={W / 2} y={TOP + 20} at={say("không cân")} until={s.can.b} size={124} color={RED}><div style={{ paddingTop: 20 }}>KHÔNG CÂN</div></Stamp>
      <Pill x={W / 2} y={TOP} at={say("bỏ đói")} until={s.doi.b} size={62} bg={INK}>Bỏ đói</Pill>
      <Pill x={W / 2 - 200} y={SUB + 22} at={tNanh} until={s.doi.b} size={62} bg={RED}>Bẻ nanh</Pill>
      <Pill x={W / 2 + 200} y={SUB + 22} at={tMong} until={s.doi.b} size={62} bg={RED}>Rút móng</Pill>
      <Big at={say("Năm một nghìn tám trăm hai mươi hai")} until={s.chung.b} y={TOP + 30} size={160} color={GOLD}>1822</Big>
      <Pill x={W / 2} y={TOP} at={say("Sài Gòn")} until={s.anh.b} size={56} bg={TEAL}>Phái bộ Anh ở Sài Gòn</Pill>
      <Pill x={W / 2} y={TOP} at={say("khâu miệng")} until={say("buộc vào") - 0.02} size={60} bg={INK}>Khâu miệng</Pill>
      <Pill x={W / 2} y={TOP} at={say("buộc vào")} until={s.coc.b} size={60} bg={INK}>Buộc vào cọc</Pill>
      <Big at={say("bỏ chạy")} until={s.chay.b} y={TOP + 20} size={140} color={GOLD}>VOI BỎ CHẠY!</Big>

      {/* c6 */}
      <NameBoard names={[{ at: say("voi là"), text: "VOI", bg: GOLD, fg: INK }]} until={s.vua.b} y={TOP + 20} w={420} />
      <Pill x={W / 2} y={SUB + 20} at={say("sức mạnh")} until={s.vua.b} size={54} bg={PAPER} fg={INK}>Sức mạnh nhà vua</Pill>
      <NameBoard names={[{ at: s.ac.a + 0.05, text: "HỔ", bg: INK, fg: PAPER }]} until={s.ac.b} y={TOP + 20} w={420} />
      <Pill x={W / 2} y={SUB + 20} at={say("cái ác")} until={s.ac.b} size={54} bg={RED}>Cái ác</Pill>

      {/* c7 */}
      <NameBoard names={[{ at: say("một nghìn chín trăm"), text: "1904", sub: "Lời kể ông Phạm Khắc Hòe", bg: PAPER, fg: INK }]} until={s.t1904.b} y={TOP + 30} w={680} />
      <Pill x={W / 2} y={TOP} at={say("năm con voi")} until={say("con nào")} size={56} bg={INK}>5 CON VOI ĐỰC</Pill>
      <Pill x={W / 2} y={TOP} at={say("sợ bỏ chạy")} until={s.ngang.a} size={56} bg={RED}>ĐỀU BỎ CHẠY!</Pill>
      <Pill x={W / 2} y={TOP} at={say("voi cái")} until={s.khen.a} size={56} bg={GOLD} fg={INK}>VOI CÁI ĐỐI MẶT</Pill>
      <Pill x={W / 2} y={TOP} at={say("khen voi")} until={s.khen.b} size={62} bg={GOLD} fg={INK}>Voi gan dạ!</Pill>
      <Pill x={W / 2} y={TOP} at={say("trán voi")} until={s.nhay1.b} size={72} bg={RED}>Lần 1</Pill>
      <Pill x={W / 2} y={TOP} at={say("lần nữa")} until={s.nhay2.b} size={72} bg={RED}>Lần 2</Pill>
      <Pill x={W / 2} y={TOP} at={say("nghẹt thở")} until={s.thang.a} size={52} bg={RED}>ÉP TƯỜNG · GIẪM CHẾT</Pill>
      <Big at={s.thang.a + 0.05} until={s.thang.b} y={TOP} size={120} color={GOLD}>VOI THẮNG</Big>

      {/* c8 */}
      <Big at={say("bốn trăm")} until={say("điện Voi Ré") - 0.05} y={TOP + 20} size={150} color={GOLD}>~400 MÉT</Big>
      <NameBoard names={[{ at: say("điện Voi Ré"), text: "ĐIỆN VOI RÉ", bg: RED, fg: PAPER }]} until={s.duong.b} y={TOP + 20} w={700} />
      <Pill x={W / 2} y={TOP} at={say("nơi thờ") + 0.1} until={s.tho.b} size={60} bg={RED}>Thờ những con voi chiến</Pill>
      <Pill x={W / 2} y={TOP} at={say("năm cái")} until={s.trong.b} size={62} bg={INK}>5 cái chuồng trống</Pill>

      {/* c9 */}
      <Big at={say("la mã")} until={s.la.b} y={TOP + 10} size={124} color={PAPER}>LA MÃ?</Big>
      <Strike at={s.la.b - 0.5} until={s.la.b} x={W / 2} y={TOP + 10} w={540} />
      <Stamp x={W / 2} y={TOP + 30} at={say("thua rồi")} until={s.ket.b + 1} size={124} color={RED}><div style={{ paddingTop: 20 }}>ĐÃ THUA RỒI</div></Stamp>
    </>
  );
};

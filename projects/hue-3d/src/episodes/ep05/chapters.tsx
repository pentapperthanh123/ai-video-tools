// EP05 text layer. Everything appears on the word that names it.
import React from "react";
import { Arrow, Bars, Big, Bubble, Card, NameBoard, Strike, Tag } from "../../sheet/plus";
import { BLUE, Dim, GOLD, GREEN, Pill, RED, Stamp, TEAL, useT, W } from "../../sheet/kit";
import { PX } from "../../three/sets/phuXuan";
import { TT } from "../../three/sets/truongTien";
import { ramp } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_NAME } from "./counts";
import { shotOf, T_BREAK, tide } from "./shots";
import { CH, say } from "./ui";

const WOOD = "#e3b56a";
const vn = (n: number) => n.toFixed(2).replace(".", ",");

const Chapter1: React.FC = () => {
  const end = CH.c1.end, a = shotOf("c1a");
  return (
    <>
      <NameBoard y={356} w={820} size={150} until={a.b} names={[{ at: B.c1_moi - 0.05, text: "CẦU MỚI", bg: WOOD, fg: INK }]} />
      <Stamp x={W / 2} y={560} at={B.c1_tuoi} until={a.b} size={104} color={RED} r={-4}>HƠN 50 TUỔI</Stamp>
      <NameBoard y={350} w={880} size={128} until={B.c1_hoi - 0.1} names={[{ at: B.c1_phuxuan, text: "CẦU PHÚ XUÂN" }]} />
      <Big at={B.c1_hoi} until={end} y={336} size={118} r={-2}>GIÀ VẬY RỒI</Big>
      <Big at={say("vẫn gọi là")} until={end} y={470} size={112} color={GOLD} r={-2}>VẪN GỌI LÀ MỚI?</Big>
    </>
  );
};

const Chapter2: React.FC = () => {
  const end = CH.c2.end, a = shotOf("c2a"), b = shotOf("c2b"), c = shotOf("c2c");
  return (
    <>
      <Pill x={W / 2} y={312} at={say("Tết Mậu Thân")} until={a.b} size={52} bg={INK}>Tết Mậu Thân</Pill>
      <Big at={B.c2_1968 - 0.75} until={T_BREAK - 0.1} y={456} size={210} color={GOLD} r={-3}>1968</Big>
      <Pill x={W / 2} y={420} at={B.c2_gay} until={a.b} size={46} bg={BLUE}>Cầu Trường Tiền</Pill>
      <Stamp x={W / 2} y={556} at={T_BREAK} until={a.b} size={124} color={RED} r={-4}>GÃY NHỊP</Stamp>
      <Big at={say("cầu phao")} until={b.b} y={346} size={168} color={GOLD} r={-3}>CẦU PHAO</Big>
      <Pill x={W / 2} y={486} at={say("cầu phao")} until={b.b} size={48} bg={INK}>Dựng tạm để qua sông</Pill>
      <Tag shot={c} at={say("mặt cầu")} until={c.b} world={(t) => [-163.6, PX.PONTOON + tide(t), 2.7]} size={44} far={150} dx={-60}>MẶT CẦU</Tag>
      <Tag shot={c} at={B.c2_phao} until={c.b} world={(t) => [-162.4, 0.3 + tide(t), 3.7]} size={44} bg={RED} fg="#fff6e6" dir="down" far={90}>PHAO NỔI</Tag>
      <Big at={B.c2_len} until={B.c2_xuong - 0.06} y={330} size={122} r={-2}>NƯỚC LÊN</Big>
      <Big at={say("cầu lên")} until={B.c2_xuong - 0.06} y={466} size={138} color={GOLD} r={-2}>CẦU LÊN</Big>
      <Arrow at={B.c2_len} until={B.c2_xuong - 0.06} x0={640} y0={800} x1={640} y1={580} bend={0} th={26} color={GOLD} />
      <Big at={B.c2_xuong} until={end} y={330} size={116} r={2}>NƯỚC XUỐNG</Big>
      <Big at={say("cầu xuống")} until={end} y={466} size={132} color={GOLD} r={2}>CẦU XUỐNG</Big>
      <Arrow at={B.c2_xuong} until={end} x0={640} y0={580} x1={640} y1={800} bend={0} th={26} color={TEAL} />
    </>
  );
};

const Chapter3: React.FC = () => {
  const t = useT(), end = CH.c3.end, a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c"), d = shotOf("c3d"), y = PX.DECK + 0.6;
  const len = say("mét") - 0.3;
  return (
    <>
      <Big at={B.c3_1970 - 0.7} until={a.b} y={356} size={220} color={GOLD} r={-3}>1970</Big>
      <Pill x={W / 2} y={520} at={B.c3_betong} until={a.b} size={54} bg={INK}>Cầu bê tông</Pill>
      <Pill x={W / 2} y={630} at={say("ngay ở")} until={a.b} size={50} bg={GREEN}>Đúng chỗ cầu phao</Pill>
      <Dim shot={b} at={B.c3_dai - 0.1} until={b.b} a={[-PX.X, y, 14]} b={[PX.X, y, 14]} k={ramp(t, B.c3_dai - 0.1, len - B.c3_dai + 0.1)} color={GOLD} width={9} />
      <Big at={B.c3_dai - 0.1} until={b.b} y={360} size={176} color={GOLD} r={-2}>{vn(374.65 * ramp(t, B.c3_dai - 0.1, len - B.c3_dai + 0.1))} M</Big>
      <Dim shot={c} at={B.c3_rong - 0.2} until={c.b} a={[-108, y, -PX.W]} b={[-108, y, PX.W]} width={9} />
      <Big at={B.c3_rong - 0.1} until={c.b} y={346} size={150} r={-2}>RỘNG 17 M</Big>
      <Dim shot={c} at={say("lòng xe")} until={c.b} a={[-119, y - 0.4, -PX.ROAD]} b={[-119, y - 0.4, PX.ROAD]} color={GOLD} width={9} />
      <Big at={B.c3_12 - 0.1} until={c.b} y={490} size={118} color={GOLD} r={-2}>LÒNG XE 12 M</Big>
      <Card at={d.a} until={end} y={430} w={920}>
        <Bars w={860} size={38} rows={[{ at: d.a - 0.3, label: "Lòng xe cầu Phú Xuân", value: 12, text: "12 m", color: GOLD }, { at: B.c3_56 - 0.1, label: "Lòng xe cầu Trường Tiền", value: 5.6, text: "5,6 m", color: "#9fd0e8" }]} />
      </Card>
      <Stamp x={W / 2} y={704} at={B.c3_gap} until={end} size={108} color={RED} r={-4}>HƠN GẤP ĐÔI</Stamp>
      <Dim shot={d} at={B.c3_56 - 0.1} until={d.b} a={[-61, TT.DECK + 0.7, -2.8]} b={[-61, TT.DECK + 0.7, 2.8]} width={9} />
    </>
  );
};

const Chapter4: React.FC = () => {
  const end = CH.c4.end, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c"), d = shotOf("c4d"), px = say("Phú Xuân", 1);
  return (
    <>
      <Pill x={W / 2} y={300} at={say("tên đầu")} until={a.b} size={48} bg={INK}>Tên đầu tiên trên giấy tờ</Pill>
      <NameBoard y={450} w={920} size={128} until={a.b} names={[{ at: px - 0.05, text: "CẦU PHÚ XUÂN" }, { at: T_NAME[0], text: "CẦU SÔNG HƯƠNG", bg: GREEN }]} />
      <Strike at={px + 0.2} until={T_NAME[0]} x={W / 2} y={456} w={860} />
      <Pill x={W / 2} y={300} at={say("Sau năm")} until={b.b} size={54} bg={INK}>Sau năm 1975</Pill>
      <NameBoard y={450} w={920} size={128} until={b.b} names={[{ at: b.a, text: "CẦU SÔNG HƯƠNG", bg: GREEN }, { at: T_NAME[1], text: "CẦU PHÚ XUÂN" }]} />
      <Pill x={W / 2} y={300} at={say("người dân")} until={c.b} size={54} bg={INK}>Người dân gọi gọn</Pill>
      <NameBoard y={460} w={820} size={150} r={-2} until={c.b} names={[{ at: T_NAME[2], text: "CẦU MỚI", bg: WOOD, fg: INK }]} />
      <Tag shot={d} at={d.a + 0.05} until={end} world={[-10, PX.DECK + 1, 0]} size={52} dir="down" far={110}>CẦU MỚI: XÂY SAU</Tag>
      <Tag shot={d} at={say("sau cầu Trường")} until={end} world={[-20, 20, PX.TT_Z]} size={52} bg={BLUE} fg="#fff6e6" far={150}>TRƯỜNG TIỀN: CÓ TRƯỚC</Tag>
    </>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end + 1, a = shotOf("c5a"), b = shotOf("c5b"), c = shotOf("c5c");
  return (
    <>
      <Big at={B.c5_dv - 0.1} until={a.b} y={336} size={140} r={-2}>CẦU DÃ VIÊN</Big>
      <Big at={say("hai nghìn")} until={a.b} y={490} size={170} color={GOLD} r={-2}>2012</Big>
      <Big at={B.c5_nh - 0.1} until={B.c5_hon - 0.45} y={336} size={96} r={-2}>CẦU NGUYỄN HOÀNG</Big>
      <Big at={say("hai nghìn", 1)} until={B.c5_hon - 0.45} y={490} size={170} color={GOLD} r={-2}>2025</Big>
      <Stamp x={W / 2} y={380} at={B.c5_hon - 0.05} until={b.b} size={108} color={GREEN} r={-4}>ĐỀU MỚI HƠN</Stamp>
      <Bubble shot={c} at={say("Cầu Mới", 2)} until={say("cây cầu năm")} mouth={[-200.7, 7.0, 29.2]} x={410} y={620} w={640} h={140} size={60}>Cầu Mới ở đâu?</Bubble>
      <Tag shot={c} at={say("cây cầu năm")} until={c.b} world={[-168, PX.DECK + 1.5, PX.W]} size={60} far={190} dx={-120}>CÂY CẦU NĂM 1970</Tag>
      <NameBoard y={356} w={820} size={150} until={end} names={[{ at: say("chữ Mới"), text: "CẦU MỚI", bg: WOOD, fg: INK }]} />
      <Stamp x={W / 2} y={560} at={B.c5_rieng} until={end} size={104} color={RED} r={-4}>TÊN RIÊNG</Stamp>
    </>
  );
};

export const Chapters: React.FC = () => {
  const t = useT(), on = (c: { start: number; end: number }, tail = 0.3) => t >= c.start - 0.05 && t < c.end + tail;
  return (
    <>
      {on(CH.c1) ? <Chapter1 /> : null}
      {on(CH.c2) ? <Chapter2 /> : null}
      {on(CH.c3) ? <Chapter3 /> : null}
      {on(CH.c4) ? <Chapter4 /> : null}
      {on(CH.c5, 2) ? <Chapter5 /> : null}
    </>
  );
};

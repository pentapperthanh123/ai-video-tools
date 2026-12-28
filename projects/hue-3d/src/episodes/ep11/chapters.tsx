// EP11 v5 text layer: cutaway inside Tháp Phước Duyên. Every label lands on the exact spoken word and clears before the next beat.
import React from "react";
import { Big, NameBoard, Tag } from "../../sheet/plus";
import { BLUE, Dim, GOLD, GREEN, PAPER, Pill, RED, Stamp, useT, W } from "../../sheet/kit";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH, say } from "./ui";

/** header rows under the progress bar (its lower edge is y 226): the camera keeps the spire below the last row in use */
const ROW1 = 290;

const Chapter1: React.FC = () => {
  const { end } = CH.c1, a = shotOf("c1a"), b = shotOf("c1b"), c = shotOf("c1c");
  return (
    <>
      <Big at={say("tới bảy tầng") - 0.05} until={a.b} y={322} size={112} color={GOLD} r={-2}>THÁP 7 TẦNG</Big>
      <Tag shot={b} at={B.c1_sau - 0.05} until={b.b} world={[-0.9, 24.4, -8]} size={46} bg={RED} fg={PAPER} dir="up" far={30} dx={-320}>DỪNG Ở TẦNG 6</Tag>
      <Tag shot={b} at={say("phải bắc thang") - 0.05} until={b.b} world={[-0.8, 25.8, -7.8]} size={46} bg={GOLD} fg={INK} dir="down" far={-55} dx={330}>BẮC THANG RỜI!</Tag>
      <Pill x={W / 2} y={ROW1} at={B.c1_21m - 0.2} until={end} size={44} bg={INK}>Cao 21 mét</Pill>
      <Dim shot={c} a={[5.8, 10.5, -8]} b={[5.8, 31.8, -8]} at={B.c1_21m - 0.1} until={end} color={GOLD} width={9} />
      <Stamp x={W / 2} y={416} at={say("răng lại chừa") - 0.1} until={end} size={58} color={RED} r={-2}>VÌ SAO CHỪA TẦNG CUỐI?</Stamp>
    </>
  );
};

const Chapter2: React.FC = () => {
  const { end } = CH.c2;
  return (
    <>
      <Pill x={W / 2} y={ROW1} at={B.c2_1844 - 0.25} until={B.c2_vesau - 0.1} size={44} bg={INK}>Khởi công 1844 · Vua Thiệu Trị</Pill>
      <Pill x={W / 2} y={ROW1} at={B.c2_vesau - 0.1} until={B.c2_batgiac - 0.15} size={44} bg={GREEN}>Về sau đổi tên</Pill>
      <NameBoard
        y={456}
        w={840}
        size={104}
        until={end}
        names={[
          { at: B.c2_tunhan - 0.15, text: "TỪ NHÂN", sub: "Tên đầu tiên", bg: BLUE },
          { at: B.c2_phuocduyen - 0.15, text: "PHƯỚC DUYÊN", sub: "Tên ngày nay", bg: "#9e2f2b" },
        ]}
      />
      <Pill x={W / 2} y={ROW1} at={B.c2_batgiac - 0.15} until={end} size={42} bg={GOLD} fg={INK}>8 mặt bát giác · thu nhỏ lên đỉnh</Pill>
    </>
  );
};

const Chapter3: React.FC = () => {
  const { end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b");
  return (
    <>
      <Pill x={W / 2} y={ROW1} at={B.c3_bia - 0.1} until={a.b} size={44} bg={INK}>Văn bia năm 1846</Pill>
      <Big at={B.c3_thatphat - 0.1} until={a.b} y={408} size={80} color={GOLD} r={-2}>QUÁ KHỨ THẤT PHẬT</Big>
      <Pill x={W / 2} y={522} at={say("bảy vị Phật") - 0.05} until={a.b} size={42} bg={BLUE}>Bảy vị Phật thời quá khứ</Pill>
      <Pill x={W / 2} y={ROW1} at={B.c3_tang7 - 0.1} until={end} size={44} bg={RED}>Tầng 7 — cao nhất</Pill>
      <Big at={say("tương truyền") - 0.1} until={end} y={408} size={78} color={PAPER} r={-1}>TƯƠNG TRUYỀN XƯA KIA</Big>
      <Tag shot={b} at={B.c3_tuong - 0.05} until={end} world={[0.2, 26.9, -8.4]} size={44} bg={GOLD} fg={INK} dir="down" far={130}>Tượng Phật bằng vàng</Tag>
    </>
  );
};

const Chapter4: React.FC = () => {
  const { end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b"), t = useT();
  const isLv = t >= b.a;
  return (
    <>
      <Pill x={W / 2} y={ROW1} at={B.c4_giu - 0.2} until={a.b} size={42} bg={RED}>3 lớp bảo vệ · tư liệu kể lại</Pill>
      {!isLv ? (
        <>
          <Tag shot={a} at={B.c4_chanhtong - 0.15} until={a.b} world={[0, 12.2, -5.0]} size={42} bg={GOLD} fg={INK} dir="up" far={70} dx={-250}>① Chánh tổng — Khóa tầng 1</Tag>
          <Tag shot={a} at={B.c4_bole - 0.15} until={a.b} world={[1.45, 27.0, -7.8]} size={40} bg={BLUE} fg={PAPER} dir="up" far={70} dx={320}>② Bộ Lễ — Khóa tầng 7</Tag>
          <Tag shot={a} at={B.c4_bocong - 0.15} until={a.b} world={[-1.0, 25.4, -7.6]} size={36} bg={GREEN} fg={PAPER} dir="up" far={-30} dx={-360}>③ Bộ Công — Thang gỗ</Tag>
        </>
      ) : null}
      <Big at={B.c4_baben - 0.15} until={end} y={306} size={74} color={GOLD} r={-2}>PHẢI ĐỦ CẢ BA BÊN</Big>
      <Stamp x={W / 2} y={432} at={say("người mang chìa") - 0.05} until={end} size={64} color={GREEN} r={-2}>MANG CHÌA · MANG THANG</Stamp>
    </>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end + 1;
  return (
    <>
      <Pill x={W / 2} y={ROW1} at={say("Lần tới đứng") + 0.35} until={B.c5_okhoa - 0.25} size={44} bg={INK}>Lần tới ghé tháp Phước Duyên</Pill>
      <Big at={B.c5_okhoa - 0.25} until={end} y={322} size={102} color={GOLD} r={-2}>Ổ KHÓA 3 TẦNG</Big>
      <Pill x={W / 2} y={454} at={say("của người xưa") - 0.05} until={end} size={44} bg={RED}>Của người xưa đó nha</Pill>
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

// EP09 text layer. Everything appears on the word that names it.
import React from "react";
import { Big, Bubble, Mark, NameBoard, Strike, Tag } from "../../sheet/plus";
import { BLUE, body, box, BROWN, count, display, GOLD, GREEN, OLD, OnBoard, PAPER, Pill, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { pageFace } from "../../three/sets/archive";
import { ramp } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_BOOK, T_YEARS } from "./counts";
import { LORD, shotOf } from "./shots";
import { CH, say } from "./ui";

const Chapter1: React.FC = () => {
  const t = useT(), a = shotOf("c1a"), b = shotOf("c1b");
  return (
    <>
      <Big at={B.c1_1601 - 0.1} until={a.b} y={392} size={236} color={GOLD} r={-3}>1601</Big>
      <Strike at={B.c1_khong} until={a.b} x={W / 2} y={392} w={640} r={-7} th={26} />
      <Pill x={W / 2} y={560} at={B.c1_khong + 0.12} until={a.b} size={46} bg={RED}>Không phải năm chùa ra đời</Pill>
      <Tag shot={b} at={B.c1_sach} until={B.c1_nua - 0.1} world={[-0.8, 3.36, 0.1]} size={62} far={130}>MỘT CUỐN SÁCH</Tag>
      {t >= B.c1_nua && t < b.b ? (
        <Put x={W / 2} y={400} o={win(t, B.c1_nua, b.b, 0.08, 0.14)} s={0.8 + 0.2 * pop(t, B.c1_nua)} style={{ background: "rgba(22, 18, 28, 0.86)", border: `5px solid ${INK}`, borderRadius: 28, padding: "18px 42px 14px", textAlign: "center", boxShadow: `0 8px 0 ${INK}` }}>
          <div style={{ ...display(80, PAPER), lineHeight: 1.05, whiteSpace: "nowrap" }}>VIẾT TRƯỚC ĐÓ</div>
          <div style={{ ...display(92, GOLD), lineHeight: 1.05, whiteSpace: "nowrap" }}>GẦN NỬA THẾ KỶ</div>
        </Put>
      ) : null}
    </>
  );
};

/** a page of the book, 480 x 660 px laid on the 3D paper */
const Page: React.FC<{ side: -1 | 1; at: number; children: React.ReactNode }> = ({ side, at, children }) => {
  const t = useT(), shot = shotOf("c2a");
  if (t < at || t >= shot.b) return null;
  return <OnBoard shot={shot} face={pageFace(side)} w={480} h={660} style={{ padding: 34, textAlign: "center", opacity: win(t, at, shot.b + 1, 0.2) }}>{children}</OnBoard>;
};

const Chapter2: React.FC = () => {
  const t = useT(), { end } = CH.c2, b = shotOf("c2b"), brown = "#5a3426", line = (y: number, w: number) => <div key={y} style={{ position: "absolute", left: 60 + (360 - w) / 2, top: y, width: w, height: 9, borderRadius: 5, background: brown, opacity: 0.28 }} />;
  return (
    <>
      <Page side={-1} at={T_BOOK[0] + 0.45}>
        <div style={{ position: "absolute", inset: 22, border: `8px solid ${brown}` }} />
        <div style={{ ...display(96, brown), lineHeight: 1.08, marginTop: 64, whiteSpace: "normal", opacity: ramp(t, B.c2_ochau - 0.05, 0.25) }}>Ô CHÂU CẬN LỤC</div>
        <div style={{ ...body(42, RED), marginTop: 22, opacity: ramp(t, B.c2_tacgia - 0.05, 0.22) }}>Dương Văn An</div>
        {[490, 530, 570].map((y, i) => line(y, 320 - i * 45))}
      </Page>
      <Page side={1} at={T_BOOK[1] + 0.6}>
        <div style={{ ...body(48, brown), marginTop: 40, opacity: ramp(t, B.c2_1555 - 0.05, 0.2) }}>Soạn năm</div>
        <div style={{ ...display(176, RED), opacity: ramp(t, B.c2_1555, 0.2), transform: `scale(${0.6 + 0.4 * pop(t, B.c2_1555)})` }}>1555</div>
        <div style={{ ...body(44, brown), marginTop: 28, opacity: ramp(t, say("vùng đất Thuận Hóa"), 0.2) }}>Chép về vùng đất</div>
        <div style={{ ...display(72, brown), opacity: ramp(t, say("Thuận Hóa"), 0.2) }}>THUẬN HÓA</div>
        {[560, 596].map((y, i) => line(y, 300 - i * 60))}
      </Page>
      <Big at={B.c2_ochau} until={B.c2_tacgia - 0.08} y={352} size={92} color={GOLD} r={-2}>Ô CHÂU CẬN LỤC</Big>
      <Pill x={W / 2} y={322} at={B.c2_tacgia - 0.04} until={shotOf("c2a").b} size={46} bg={RED}>Dương Văn An • Địa chí cổ nhất</Pill>
      <Tag shot={b} at={say("chúa Nguyễn Hoàng")} until={end} world={(q) => { const p = LORD(q); return [p[0], p[1] + 2.75, p[2]]; }} size={46} far={255} dx={40} bg={PAPER}>CHÚA NGUYỄN HOÀNG</Tag>
      <Stamp x={W / 2} y={392} at={B.c2_chua} until={B.c2_1558 - 1.15} size={86} color={RED} r={-4}>CHƯA VÀO ĐÂY</Stamp>
      <Pill x={W / 2} y={300} at={say("Ba năm sau")} until={end} size={44} bg={INK}>3 năm sau cuốn sách</Pill>
      <Big at={B.c2_1558} until={end} y={436} size={206} color={GOLD} r={-3}>1558</Big>
    </>
  );
};

const Chapter3: React.FC = () => {
  const { end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b");
  return (
    <>
      <Big at={B.c3_1601 - 0.1} until={B.c3_dunglai - 0.12} y={385} size={130} color={GOLD} r={-3}>1601 CÓ GÌ?</Big>
      <Stamp x={W / 2} y={424} at={B.c3_dunglai} until={say("Chuyện kể")} size={82} color={RED} r={-4}>DỰNG LẠI CHÙA</Stamp>
      <Tag shot={a} at={B.c3_hakhe} until={a.b} world={[0.9, 8.9, 14.2]} size={56} far={70} dx={130} bg={GREEN} fg={PAPER}>ĐỒI HÀ KHÊ</Tag>
      <Pill x={W / 2} y={306} at={say("Chuyện kể")} until={B.c3_chanchua - 0.45} size={44} bg={BROWN}>Chuyện kể rằng…</Pill>
      <Tag shot={b} at={B.c3_aodo} until={B.c3_chanchua - 0.45} world={[0.35, 10.62, 12.9]} size={46} dir="up" far={28} dx={265} bg={RED} fg={PAPER}>ÁO ĐỎ</Tag>
      <Tag shot={b} at={say("quần lục")} until={B.c3_chanchua - 0.45} world={[-0.1, 9.45, 12.9]} size={52} far={10} dx={-260} bg={GREEN} fg={PAPER}>QUẦN LỤC</Tag>
      <Bubble shot={b} at={B.c3_chanchua - 0.4} until={b.b} mouth={[0.3, 11.78, 12.9]} x={W / 2} y={530} w={820} h={215} size={56} gap={48} maxTail={115}>Rồi sẽ có vị <span style={{ color: RED }}>chân chúa</span><br />tới đây lập chùa</Bubble>
      <NameBoard y={392} w={820} size={150} until={end} names={[{ at: B.c3_thienmu - 0.05, text: "THIÊN MỤ", sub: "Chúa đặt tên chùa", bg: RED }]} />
      <Pill x={W / 2} y={572} at={B.c3_nghia} until={end} size={50} bg={GOLD} fg={INK}>= Bà mụ nhà trời</Pill>
    </>
  );
};

/** swaddled baby for the thought of the king */
const Baby: React.FC = () => (
  <svg width={176} height={176} viewBox="0 0 176 176" style={{ display: "block", margin: "0 auto" }}>
    <ellipse cx={88} cy={118} rx={50} ry={48} fill="#f0c04a" stroke={INK} strokeWidth={6} /><path d="M 44 104 Q 88 150 132 104" fill="none" stroke={INK} strokeWidth={5} /><path d="M 52 138 Q 88 112 124 138" fill="none" stroke={RED} strokeWidth={9} />
    <circle cx={88} cy={62} r={40} fill="#ffe0c0" stroke={INK} strokeWidth={6} /><path d="M 82 24 q 10 -16 18 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d="M 68 62 q 7 -8 14 0 M 96 62 q 7 -8 14 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /><path d="M 78 78 q 10 10 20 0" fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/** 1862 to 1869: one tick a year */
const SevenYears: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), at = T_YEARS[0] - 0.35;
  if (t < at || t >= until) return null;
  const n = count(t, T_YEARS), x0 = 60, dx = 98;
  return (
    <Put x={W / 2} y={404} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} r={0} style={{ ...box(PAPER, INK, "18px 24px 20px"), width: 860 }}>
      <svg width={800} height={128} viewBox="0 0 800 128" style={{ display: "block" }}>
        <line x1={x0} y1={74} x2={x0 + 7 * dx} y2={74} stroke="#cdbfa4" strokeWidth={16} strokeLinecap="round" />
        <line x1={x0} y1={74} x2={x0 + n * dx} y2={74} stroke={RED} strokeWidth={16} strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x0 + i * dx} cy={74} r={i <= n ? 19 : 13} fill={i <= n ? (i === 7 ? GREEN : RED) : OLD} stroke={INK} strokeWidth={5} />)}
        <text x={x0 - 6} y={32} fontSize={42} fontWeight={800} fill={INK} textAnchor="middle">1862</text>
        {n >= 7 ? <text x={x0 + 7 * dx} y={32} fontSize={42} fontWeight={800} fill={GREEN} textAnchor="middle">1869</text> : null}
      </svg>
      <div style={{ ...display(62, INK), textAlign: "center" }}>KIÊNG {Math.max(1, n)} NĂM</div>
    </Put>
  );
};

const Chapter4: React.FC = () => {
  const { end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b");
  return (
    <>
      <Pill x={W / 2} y={348} at={CH.c4.start + 0.18} until={B.c4_1862 - 0.08} size={48} bg={BROWN}>Tên ấy từng bị kiêng…</Pill>
      <Big at={B.c4_1862} until={a.b} y={372} size={176} color={GOLD} r={-3}>1862</Big>
      <Pill x={W / 2} y={504} at={say("vua Tự Đức")} until={a.b} size={44} bg={RED}>Vua Tự Đức</Pill>
      <Bubble think shot={a} at={B.c4_con - 0.85} until={a.b} mouth={[0.1, 11.75, -61.4]} x={780} y={700} w={270} h={236} size={30}><Baby /></Bubble>
      <NameBoard y={392} w={840} size={150} until={b.b} names={[{ at: B.c4_thien - 0.1, text: <><span style={{ color: GOLD }}>THIÊN</span> MỤ</>, sub: "Tên đang dùng", bg: BLUE }, { at: B.c4_linhmu - 0.12, text: <><span style={{ color: GOLD }}>LINH</span> MỤ</>, sub: "Tên đổi năm 1862", bg: RED }]} />
      <Strike at={B.c4_doi - 0.1} until={B.c4_linhmu - 0.02} x={372} y={412} w={380} r={-6} />
      <Pill x={W / 2} y={574} at={B.c4_thien} until={B.c4_doi - 0.08} size={46} bg={INK}>Thiên là trời: sợ phạm tới Trời</Pill>
      <Pill x={W / 2} y={574} at={B.c4_linhthieng} until={b.b} size={50} bg={GOLD} fg={INK}>= Bà mụ linh thiêng</Pill>
      <SevenYears until={B.c4_dunglai - 0.32} />
      <NameBoard y={400} w={840} size={150} until={end} names={[{ at: B.c4_dunglai - 0.3, text: "THIÊN MỤ", sub: "Tên cũ dùng lại", bg: BLUE }]} />
    </>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end + 1, a = shotOf("c5a");
  return (
    <>
      <Bubble shot={a} at={B.c5_quen - 0.1} until={a.b} mouth={[-1.25, 4.75, 47.3]} x={285} y={1140} w={400} h={146} size={58} gap={44} maxTail={90} bg={BLUE} fg={PAPER}>Thiên Mụ</Bubble>
      <Bubble shot={a} at={B.c5_quen + 0.25} until={a.b} mouth={[1.3, 4.75, 47.1]} x={755} y={1140} w={370} h={146} size={58} gap={44} maxTail={90} bg={RED} fg={PAPER}>Linh Mụ</Bubble>
      <NameBoard x={282} y={372} w={496} size={96} r={-2} until={end} names={[{ at: B.c5_tm - 0.05, text: "THIÊN MỤ", bg: BLUE }]} />
      <NameBoard x={798} y={372} w={496} size={96} r={2} until={end} names={[{ at: B.c5_lm - 0.05, text: "LINH MỤ", bg: RED }]} />
      <Mark ok at={B.c5_dung} until={end} x={282} y={478} size={104} />
      <Mark ok at={B.c5_dung + 0.14} until={end} x={798} y={478} size={104} />
      <Stamp x={W / 2} y={588} at={B.c5_dung + 0.05} until={end} size={88} color={GREEN} r={-3}>ĐỀU ĐÚNG</Stamp>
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

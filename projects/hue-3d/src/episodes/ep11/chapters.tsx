// EP11 text layer. Everything appears on the word that names it.
import React from "react";
import { Big, NameBoard, rollTo, dots, Strike, Tag, Way } from "../../sheet/plus";
import { BLUE, body, Dim, display, drift, GOLD, GREEN, Ink, PAPER, Pill, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_CHARS } from "./counts";
import { shotOf } from "./shots";
import { CH, say } from "./ui";

const Chapter1: React.FC = () => {
  const a = shotOf("c1a"), { end } = CH.c1;
  return (
    <>
      <Big at={B.c1_3285} until={a.b} y={372} size={176} color={GOLD} r={-3}>3.285 KG</Big>
      <Strike at={B.c1_sai} until={a.b} x={W / 2} y={376} w={820} r={-5} th={24} />
      <Stamp x={300} y={566} at={B.c1_sai + 0.05} until={a.b} size={118} color={RED} r={-8}>SAI!</Stamp>
      <Pill x={700} y={574} at={B.c1_tan - 0.2} until={a.b} size={50} bg={INK}>Lệch hơn 1 tấn</Pill>
      <Pill x={W / 2} y={318} at={B.c1_khac - 0.05} until={B.c1_can - 0.2} size={50} bg={GOLD} fg={INK}>Chữ khắc trên chuông</Pill>
      <Big at={B.c1_can - 0.1} until={end} y={336} size={142} color={GOLD} r={-2}>3.285 CÂN</Big>
      <Pill x={W / 2} y={450} at={say("thời xưa") - 0.05} until={end} size={44} bg={INK}>Cân thời xưa, không phải kg</Pill>
      <Big at={B.c1_1986 - 0.1} until={end} y={586} size={142} color={PAPER} r={2}>≈ 1.986 KG</Big>
    </>
  );
};

const Chapter2: React.FC = () => {
  const { end } = CH.c2, a = shotOf("c2a"), b = shotOf("c2b"), c = shotOf("c2c");
  return (
    <>
      <NameBoard y={372} w={960} size={132} until={a.b} names={[{ at: B.c2_ten - 0.05, text: "ĐẠI HỒNG CHUNG", bg: BLUE }]} />
      <Pill x={330} y={546} at={say("chúa Nguyễn Phúc Chu")} until={a.b} size={42} bg={INK}>Chúa Nguyễn Phúc Chu</Pill>
      <Big at={B.c2_1710 - 0.25} until={a.b} x={800} y={552} size={150} color={GOLD} r={3}>1710</Big>
      <Pill x={W / 2} y={312} at={b.a + 0.1} until={b.b} size={46} bg={INK}>Người ta kể…</Pill>
      <Tag shot={b} at={B.c2_vac} until={b.b} world={[1.2, 12.9, 3.2]} size={58} far={230} dx={-60}>VÀNG BẠC, CỦA QUÝ</Tag>
      <Tag shot={b} at={say("vạc đồng")} until={b.b} world={[0, 9.9, 5.2]} size={52} dir="down" far={150} dx={-40} bg={RED} fg={PAPER}>VẠC ĐỒNG ĐANG SÔI</Tag>
      <Dim shot={c} a={[18.9, 10.09, -26.2]} b={[18.9, 12.5, -26.2]} at={B.c2_cao} until={c.b} color={GOLD} width={9} />
      <Big at={B.c2_cao} until={c.b} y={352} size={100} color={GOLD} r={-2}>CAO HƠN ĐẦU NGƯỜI</Big>
      <Dim shot={c} a={[17.3, 9.98, -26.2]} b={[18.7, 9.98, -26.2]} at={B.c2_rong} until={c.b} color={PAPER} width={9} />
      <Tag shot={c} at={say("một phẩy bốn")} until={c.b} world={[18, 9.95, -26.2]} size={62} dir="down" far={56} bg={PAPER}>MIỆNG RỘNG 1,4 M</Tag>
      <Pill x={W / 2} y={318} at={say("pháp khí")} until={end} size={54} bg={GREEN}>Giữ làm pháp khí</Pill>
      <Stamp x={W / 2} y={478} at={B.c2_khongdanh} until={end} size={88} color={RED} r={-4}>KHÔNG ĐÁNH NỮA</Stamp>
    </>
  );
};

const Chapter3: React.FC = () => {
  const t = useT(), { end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c"), d = shotOf("c3d");
  const n = t < T_CHARS[0] ? 0 : Math.max(50, Math.round(rollTo(t, T_CHARS[1], 1250, T_CHARS[1] - T_CHARS[0]) / 50) * 50);
  return (
    <>
      <Tag shot={a} at={B.c3_rua - 0.05} until={a.b} world={[-17.2, 10.55, -26.4]} size={60} far={420} dx={-40}>RÙA ĐÁ</Tag>
      <Dim shot={a} a={[-16.5, 9.82, -25.9]} b={[-16.5, 9.82, -28.6]} at={say("dài hơn")} until={a.b} color={GOLD} width={10} />
      <Tag shot={a} at={say("hai mét")} until={a.b} world={[-16.5, 9.82, -27.2]} size={76} dir="down" far={90} bg={PAPER}>HƠN 2 M</Tag>
      <Pill x={W / 2} y={318} at={B.c3_bia - 0.05} until={b.b} size={50} bg={INK}>Tấm bia trên lưng rùa</Pill>
      <Big at={B.c3_1715} until={b.b} y={452} size={176} color={GOLD} r={-3}>1715</Big>
      {n > 0 && t < c.b ? <Put x={W / 2} y={372} o={win(t, T_CHARS[0], c.b, 0.06, 0.14)} s={0.7 + 0.3 * pop(t, T_CHARS[0])} r={-2 + drift(t, 0.4, 2.4)}><Ink size={190} color={GOLD}>{dots(n)}</Ink></Put> : null}
      <Pill x={W / 2} y={520} at={say("chữ Hán")} until={c.b} size={54} bg={RED}>chữ Hán</Pill>
      <Tag shot={d} at={say("Cả chuông") + 0.2} until={end} world={[18, 18.4, -27]} size={58} far={70} bg={GOLD}>CHUÔNG</Tag>
      <Tag shot={d} at={say("lẫn bia") + 0.2} until={end} world={[-18, 18.4, -27]} size={58} far={70} bg={GOLD}>BIA</Tag>
      <Stamp x={W / 2} y={392} at={B.c3_bvqg} until={end} size={96} color={RED} r={-4}>BẢO VẬT QUỐC GIA</Stamp>
    </>
  );
};

/** number plate, black with white letters as on the car */
const Plate: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={W / 2} y={392} o={win(t, at, until, 0.06, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} r={-2 + drift(t, 0.3, 2.6)} style={{ background: "#17161b", border: `7px solid ${INK}`, outline: `6px solid ${PAPER}`, outlineOffset: -18, borderRadius: 20, padding: "34px 62px 22px", boxShadow: `9px 10px 0 ${INK}` }}><span style={{ ...display(168, PAPER), letterSpacing: 6 }}>DBA 599</span></Put>;
};

/** lotus for the sentence about the monk: no bounce, only a slow fade */
const Lotus: React.FC = () => (
  <svg width={170} height={112} viewBox="0 0 170 112" style={{ display: "block", margin: "0 auto 4px" }}>
    {[-62, -38, -15, 15, 38, 62].map((a) => <path key={a} d="M 85 104 C 62 74 66 38 85 14 C 104 38 108 74 85 104 Z" fill={Math.abs(a) > 50 ? "#f3b7c4" : Math.abs(a) > 30 ? "#f7c9d2" : "#fbdde3"} stroke={INK} strokeWidth={4} transform={`rotate(${a} 85 104)`} />)}
    <path d="M 85 104 C 66 76 69 42 85 20 C 101 42 104 76 85 104 Z" fill="#fff0f2" stroke={INK} strokeWidth={4} />
  </svg>
);
const Homage: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={470} o={win(t, at, until, 0.4, 0.3)} style={{ background: PAPER, border: `6px solid ${INK}`, borderRadius: 24, padding: "20px 44px 22px", textAlign: "center" }}>
      <Lotus />
      <div style={{ ...body(42, "#6d4a30") }}>Hòa thượng</div>
      <div style={{ ...display(84, INK), paddingTop: 8 }}>THÍCH QUẢNG ĐỨC</div>
    </Put>
  );
};

const Chapter4: React.FC = () => {
  const { end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c");
  return (
    <>
      <Pill x={W / 2} y={318} at={say("Thứ ba")} until={B.c4_oto - 0.1} size={50} bg={INK}>Thứ ba…</Pill>
      <Stamp x={W / 2} y={380} at={B.c4_oto + 0.12} until={a.b} size={92} color={RED} r={-4}>MỘT CHIẾC Ô TÔ!</Stamp>
      <Big at={B.c4_austin} until={B.c4_bien - 0.45} y={360} size={176} color="#bfe0f2" r={-3}>AUSTIN</Big>
      <Pill x={W / 2} y={496} at={say("màu xanh")} until={B.c4_bien - 0.45} size={48} bg={INK}>Màu xanh nhạt</Pill>
      <Plate at={B.c4_bien - 0.05} until={b.b} />
      <Big at={B.c4_1963 - 0.4} until={B.c4_ngai - 0.3} y={372} size={176} color={PAPER}>1963</Big>
      <Homage at={B.c4_ngai - 0.25} until={c.b} />
      <Big at={say("Một năm sau")} until={end} y={352} size={150} color={GOLD}>1964</Big>
      <Stamp x={W / 2} y={506} at={B.c4_1964 + 0.2} until={end} size={96} color={GREEN} r={-3}>XE VỀ HUẾ</Stamp>
    </>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end + 1, a = shotOf("c5a"), c = shotOf("c5c");
  return (
    <>
      <Tag shot={a} at={B.c5_ba - 0.05} until={a.b} world={[18, 19, -27]} size={54} far={70}>CHUÔNG</Tag>
      <Tag shot={a} at={B.c5_ba + 0.12} until={a.b} world={[-18, 19, -27]} size={54} far={70}>BIA</Tag>
      <Tag shot={a} at={B.c5_ba + 0.29} until={a.b} world={[-27, 14.8, -94]} size={54} far={70}>XE</Tag>
      <Stamp x={W / 2} y={1420} at={B.c5_sau} until={a.b} size={96} color={RED} r={-3}>PHÍA SAU THÁP</Stamp>
      <Pill x={W / 2} y={318} at={say("chụp hình")} until={shotOf("c5b").b} size={50} bg={INK}>Chụp hình xong…</Pill>
      <Way shot={c} at={B.c5_buoc - 0.75} until={end} pts={[[-7.0, 9.1, 6], [-7.6, 9.1, -6], [-8.2, 9.1, -15], [-9.4, 9.1, -24]]} />
      <Big at={B.c5_buoc - 0.75} until={end} y={332} size={104} r={-2}>ĐI THÊM</Big>
      <Big at={B.c5_buoc - 0.2} until={end} y={456} size={112} color={GOLD} r={-2}>VÀI CHỤC BƯỚC</Big>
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

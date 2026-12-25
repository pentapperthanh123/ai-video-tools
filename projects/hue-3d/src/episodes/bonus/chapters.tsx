// Bonus text layer. Every line, name and number comes up on the word that names it (BEATS, or say() for the words between).
import React from "react";
import { BLUE, body, display, GOLD, GREEN, OnBoard, PAPER, Pill, pop, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { Big, Card, NameBoard, rollTo, Strike, Tag } from "../../sheet/plus";
import { calFace, docFace, docFront, DocPose, easelFace } from "../../three/sets/eiffel";
import { NET } from "../../three/sets/eiffelNet";
import { ShotSpec, V3 } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { boardFace, ROAD } from "./bridgeSet";
import { T_DOCS, T_FLIP, T_LEAF, T_SPIN, T_STAMP } from "./counts";
import { docFind, docHook, docSlide, docWin, shotOf } from "./shots";
import { CH, say } from "./ui";

const mid: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center" };

/** lettering that lies on a cover, a board or a sheet in the picture */
const On: React.FC<{ readonly shot: ShotSpec; readonly face: readonly V3[]; readonly at: number; readonly until: number; readonly w: number; readonly h: number; readonly children: React.ReactNode }> = ({ shot, face, at, until, w, h, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <OnBoard shot={shot} face={face} w={w} h={h} style={{ ...mid, opacity: win(t, at, until, 0.05, 0.05) }}>{children}</OnBoard>;
};
/** name on a dossier */
const Name: React.FC<{ readonly flat?: boolean; readonly shot: ShotSpec; readonly pose: DocPose; readonly at: number; readonly until: number; readonly size: number; readonly lines: readonly string[] }> = ({ flat, shot, pose, at, until, size, lines }) =>
  docFront(pose) ? <On shot={shot} face={flat ? docFace(pose, -0.43, -0.17, 0.43, 0.17) : docFace(pose)} at={at} until={until} w={840} h={392}>{lines.map((x) => <div key={x} style={{ ...display(size, INK), whiteSpace: "nowrap" }}>{x}</div>)}</On> : null;
/** print of the rubber stamp on a dossier; it shows as soon as the stamp goes up again */
const Print: React.FC<{ readonly shot: ShotSpec; readonly pose: DocPose; readonly at: number; readonly until: number; readonly color: string; readonly children: string }> = ({ shot, pose, at, until, color, children }) =>
  docFront(pose) ? <On shot={shot} face={docFace(pose, -0.43, -0.35, 0.43, -0.01)} at={at + 0.13} until={until} w={840} h={392}><div style={{ ...display(118, color), whiteSpace: "nowrap", border: `14px solid ${color}`, borderRadius: 26, padding: "14px 30px 4px", transform: "rotate(-4deg)" }}>{children}</div></On> : null;

const Chapter1: React.FC = () => {
  const t = useT(), a = shotOf("c1a"), b = shotOf("c1b");
  if (t >= CH.c1.end + 0.4) return null;
  return (
    <>
      <Big at={B.c1_eiffel} until={a.b} y={400} size={156} color={GOLD} r={-2}>EIFFEL XÂY?</Big>
      <Strike at={B.c1_khong} until={a.b} x={W / 2} y={398} w={880} r={-4} />
      <Big at={B.c1_khong + 0.05} until={a.b} y={586} size={132} color="#ff6b52" r={2}>KHÔNG PHẢI</Big>
      <Name shot={b} pose={docHook(t)} at={b.a} until={b.b + 0.3} size={210} lines={["EIFFEL"]} />
      <Print shot={b} pose={docHook(t)} at={T_STAMP[0]} until={b.b + 0.3} color={RED}>TRƯỢT THẦU</Print>
      <Stamp x={W / 2} y={400} at={T_STAMP[0]} until={b.b} size={118} color={RED} r={-4}>TRƯỢT THẦU</Stamp>
    </>
  );
};

const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2, a = shotOf("c2a"), b = shotOf("c2b"), c = shotOf("c2c"), d = shotOf("c2d"), e = shotOf("c2e");
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const off = T_LEAF[2] + 0.12;
  return (
    <>
      <Big at={B.c2_1897} until={a.b} y={400} size={176} color={GOLD} r={-2}>NĂM 1897</Big>
      <Big at={B.c2_5} until={b.b} y={370} size={112} color={PAPER} r={-2}>5 HỒ SƠ DỰ THẦU</Big>
      {T_DOCS.map((at, i) => { const p = docSlide(i, t); return p ? <Name key={i} flat shot={b} pose={p} at={at - 0.3} until={b.b} size={210} lines={["HỒ SƠ"]} /> : null; })}
      <Name shot={c} pose={docWin(t)} at={B.c2_thang} until={c.b} size={136} lines={["SCHNEIDER", ...(t >= say("Lơ-te-li-ê") ? ["& LETELLIER"] : [])]} />
      <Big at={B.c2_thang} until={c.b} y={322} size={116} color={PAPER} r={-2}>SCHNEIDER</Big>
      <Big at={say("Lơ-te-li-ê")} until={c.b} y={448} size={116} color={PAPER} r={-1}>&amp; LETELLIER</Big>
      <Print shot={c} pose={docWin(t)} at={T_STAMP[1]} until={c.b} color={GREEN}>TRÚNG THẦU</Print>
      <Stamp x={W / 2} y={598} at={T_STAMP[1]} until={c.b} size={104} color={GREEN} r={-4}>TRÚNG THẦU</Stamp>
      <On shot={d} face={calFace()} at={d.a} until={off} w={760} h={920}><div style={{ ...display(110, RED) }}>THÁNG 11</div></On>
      <On shot={d} face={calFace()} at={off} until={d.b} w={760} h={920}>
        <div style={{ ...display(112, RED) }}>THÁNG 11</div>
        <div style={{ ...display(440, INK), lineHeight: "430px", transform: `scale(${0.75 + 0.25 * pop(t, off)})` }}>23</div>
        <div style={{ ...display(140, INK) }}>1897</div>
      </On>
      <Big at={off} until={d.b} y={352} size={148} color={GOLD} r={-2}>23/11/1897</Big>
      <Big at={say("giao xây cầu")} until={e.b} y={400} size={128} color={PAPER} r={-2}>GIAO XÂY CẦU</Big>
    </>
  );
};

const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c"), d = shotOf("c3d"), e = shotOf("c3e");
  if (t < start - 0.1 || t >= end + 0.4) return null;
  const half = (T_SPIN[0] + T_SPIN[1]) / 2, k = [say("các bản thiết kế"), say("của hãng này")].map((x) => (t >= x ? 1 : 0)), [sx, sy, sz] = NET.SCREEN;
  return (
    <>
      <Big at={B.c3_dau - 0.37} until={a.b} y={400} size={150} color={GOLD} r={-2}>EIFFEL</Big>
      <Big at={B.c3_dau} until={a.b} y={556} size={132} color={PAPER} r={1}>Ở ĐÂU?</Big>
      <Name shot={a} pose={docFind(t)} at={B.c3_dau - 0.37} until={a.b} size={210} lines={["EIFFEL"]} />
      <Name shot={b} pose={docFind(t)} at={b.a} until={half} size={210} lines={["EIFFEL"]} />
      <Name shot={b} pose={docFind(t)} at={half} until={b.b} size={146} lines={["LEVALLOIS", "-PERRET"]} />
      <Print shot={b} pose={docFind(t)} at={T_STAMP[2]} until={b.b} color={RED}>BỊ LOẠI</Print>
      <Pill x={W / 2} y={290} at={say("hãng mang tên")} until={b.b} size={42} bg={PAPER} fg={INK}>TÊN LÚC ĐÓ</Pill>
      <Big at={B.c3_ten} until={b.b} y={398} size={106} color={GOLD} r={-1}>LEVALLOIS-PERRET</Big>
      <Stamp x={W / 2} y={552} at={T_STAMP[2]} until={b.b} size={112} color={RED} r={-4}>BỊ LOẠI</Stamp>
      <Tag shot={c} at={say("bản vẽ trượt")} until={c.b} world={[sx, sy - NET.SH / 2 + 0.25, sz + 0.1]} size={48} bg={RED} fg={PAPER} dir="down" far={120} dx={190}>BẢN VẼ TRƯỢT</Tag>
      <Big at={B.c3_noitieng} until={c.b} y={400} size={138} color={PAPER} r={-2}>NỔI TIẾNG HƠN</Big>
      <Pill x={W / 2} y={400} at={B.c3_hang} until={say("các bản thiết kế")} size={50} bg={BLUE} fg={PAPER}>THEO TS. TRẦN ĐÌNH HẰNG</Pill>
      <Card at={say("các bản thiết kế")} until={d.b} y={430} w={900} title="THEO TS. TRẦN ĐÌNH HẰNG" tone={BLUE}>
        <div style={{ ...body(44, INK), textAlign: "center", opacity: k[0] }}>Bản thiết kế đang lan truyền</div>
        <div style={{ ...display(62, RED), textAlign: "center", paddingTop: 8, opacity: k[1], whiteSpace: "nowrap" }}>LÀ CỦA LEVALLOIS-PERRET</div>
      </Card>
      <Name shot={e} pose={{ pos: [1.55, 0.62, 2.25], tilt: 1.35, yaw: -0.2, s: 0.95 }} at={e.a} until={e.b} size={136} lines={["SCHNEIDER", "& LETELLIER"]} />
      <Pill x={W / 2} y={300} at={say("bản vẽ của bên")} until={e.b} size={48} bg={GREEN} fg={PAPER}>BẢN VẼ BÊN THẮNG THẦU</Pill>
      <On shot={e} face={easelFace()} at={B.c3_chuaai} until={e.b} w={1150} h={850}><div style={{ ...display(640, RED), lineHeight: "700px", transform: `scale(${0.5 + 0.5 * pop(t, B.c3_chuaai)})` }}>?</div></On>
      <Big at={B.c3_chuaai} until={e.b} y={440} size={134} color={PAPER} r={-2}>CHƯA AI THẤY</Big>
    </>
  );
};

const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c"), d = shotOf("c4d"), e = shotOf("c4e"), f = shotOf("c4f"), g = shotOf("c4g"), h = shotOf("c4h"), i = shotOf("c4i");
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const L = T_FLIP[1] - T_FLIP[0], face = boardFace(-50, "one");
  return (
    <>
      <Big at={B.c4_40} until={a.b} y={400} size={156} color={GOLD} r={-2}>40 NĂM SAU</Big>
      <On shot={b} face={face} at={b.a} until={T_FLIP[0] + 0.12 * L} w={1360} h={502}><div style={{ ...display(150, PAPER), whiteSpace: "nowrap" }}>LEVALLOIS-PERRET</div></On>
      <On shot={b} face={face} at={T_FLIP[0] + 0.86 * L} until={b.b} w={1360} h={502}><div style={{ ...display(330, GOLD), paddingTop: 30 }}>EIFFEL</div></On>
      <Big at={B.c4_1937} until={b.b} y={352} size={184} color={GOLD} r={-2}>1937</Big>
      <Pill x={W / 2} y={300} at={say("đại tu")} until={c.b} size={52} bg={RED} fg={PAPER}>ĐẠI TU</Pill>
      {t >= B.c4_29 ? <Big at={B.c4_29} until={c.b} y={446} size={176} color={GOLD} r={-2}>{`${rollTo(t, B.c4_29 + 0.5, 29, 0.5, 1)} THÁNG`}</Big> : null}
      <Pill x={W / 2} y={300} at={say("lối đi bộ")} until={d.b} size={52} bg={BLUE} fg={PAPER}>LỐI ĐI BỘ</Pill>
      <Big at={B.c4_loidi} until={d.b} y={428} size={126} color={PAPER} r={-2}>RA NGOÀI VÒM</Big>
      <Big at={B.c4_bac} until={e.b} y={400} size={176} color="#eaf1f7" r={-2}>SƠN BẠC</Big>
      <Tag shot={f} at={say("người Pháp")} until={f.b} world={[8.3, ROAD + 1.95, 1.35]} size={54} bg={PAPER} fg={INK} far={250} dx={-60}>KỸ SƯ PHÁP</Tag>
      <Tag shot={f} at={B.c4_tho} until={f.b} world={[8.9, ROAD + 1.95, -0.2]} size={64} bg={RED} fg={PAPER} far={420} dx={-120}>THỢ VIỆT</Tag>
      <Big at={say("thợ rèn")} until={g.b} y={330} size={104} color={PAPER} r={-2}>THỢ RÈN</Big>
      <Big at={B.c4_hienluong} until={g.b} y={460} size={138} color={GOLD} r={1}>HIỀN LƯƠNG</Big>
      <Big at={B.c4_1953} until={h.b} y={400} size={158} color={GOLD} r={-2}>{t < say("năm mươi bốn") ? "1953" : "1953 – 1954"}</Big>
      <Big at={say("sửa cầu thêm")} until={i.b} y={400} size={98} color={PAPER} r={-2}>SỬA THÊM LẦN NỮA</Big>
    </>
  );
};

/** board of c5a: the name on its word, then the verb on its word */
const Sign: React.FC<{ readonly i: 0 | 1; readonly name: number; readonly verb: number; readonly word: string; readonly lines: readonly (readonly [string, number])[]; readonly size: number }> = ({ i, name, verb, word, lines, size }) => {
  const t = useT(), s = shotOf("c5a");
  return (
    <On shot={s} face={boardFace(24, i)} at={Math.min(name, verb)} until={s.b} w={860} h={530}>
      <div style={{ ...display(236, GOLD), lineHeight: "220px", paddingTop: 18, opacity: t >= verb ? 1 : 0, transform: `scale(${0.6 + 0.4 * pop(t, verb)})` }}>{word}</div>
      {lines.map(([x, at]) => <div key={x} style={{ ...display(size, PAPER), lineHeight: `${Math.round(size * 1.06)}px`, whiteSpace: "nowrap", opacity: t >= at ? 1 : 0 }}>{x}</div>)}
    </On>
  );
};

const Chapter5: React.FC = () => {
  const t = useT(), { start, end } = CH.c5, a = shotOf("c5a"), stay = end + 0.5; // the last lines stay up to the last frame
  if (t < start - 0.1 || t >= stay) return null;
  const n1 = say("Xơ-nai-đơ", 1), n2 = say("Lơ-te-li-ê", 1);
  return (
    <>
      <Sign i={0} name={n1} verb={B.c5_xay} word="XÂY" lines={[["SCHNEIDER", n1], ["& LETELLIER", n2]]} size={126} />
      <Sign i={1} name={B.c5_sua} verb={say("sửa cầu", 1)} word="SỬA" lines={[["EIFFEL", B.c5_sua]]} size={210} />
      <Pill x={W / 2} y={310} at={say("Nên nói cho đúng")} until={a.b} size={54} bg={PAPER} fg={INK}>NÓI CHO ĐÚNG</Pill>
      <Pill x={W / 2} y={310} at={say("cầm búa")} until={stay} size={54} bg={RED} fg={PAPER}>NGƯỜI CẦM BÚA</Pill>
      <NameBoard names={[{ at: say("thợ Việt mình"), text: "THỢ VIỆT MÌNH", bg: "#b8402f" }]} until={stay} y={446} w={880} size={112} />
    </>
  );
};

export const Chapters: React.FC = () => <><Chapter1 /><Chapter2 /><Chapter3 /><Chapter4 /><Chapter5 /></>;

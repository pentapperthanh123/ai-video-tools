// EP12 text layer. Everything appears on the word that names it.
import React from "react";
import { Big, Card, Mark, NameBoard, rollTo } from "../../sheet/plus";
import { BLUE, body, box, display, drift, GOLD, GREEN, PAPER, Pill, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { clamp01, ramp } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_CLEAR, T_COUNT108, T_MEND } from "./counts";
import { shotOf } from "./shots";
import { CH, say } from "./ui";

const LEFT = "M 100 176 C 34 130 8 96 8 60 C 8 28 32 10 56 10 C 78 10 92 22 100 40 L 84 72 L 112 96 L 88 128 Z", RIGHT = "M 100 176 C 166 130 192 96 192 60 C 192 28 168 10 144 10 C 122 10 108 22 100 40 L 84 72 L 112 96 L 88 128 Z";
/** a heart in two halves; gap(t): 0 = whole, 1 = apart */
export const Heart: React.FC<{ at: number; until: number; x: number; y: number; size: number; gap: (t: number) => number }> = ({ at, until, x, y, size, gap }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const g = clamp01(gap(t)), beat = 1 + 0.035 * Math.sin(t * 5.2) * (1 - g);
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.06, 0.14)} s={(0.5 + 0.5 * pop(t, at, 11, 220)) * beat} r={drift(t, 0.8, 2.6)}>
      <svg width={size} height={size} viewBox="-30 -10 260 200" style={{ display: "block", overflow: "visible" }}>
        {([[LEFT, -1], [RIGHT, 1]] as const).map(([d, s]) => <path key={s} d={d} transform={`translate(${s * 17 * g} ${10 * g}) rotate(${s * 9 * g} 100 176)`} fill="#e8455a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />)}
        {g < 0.05 ? <path d="M 100 172 C 38 128 12 96 12 60 C 12 30 34 14 56 14 C 78 14 92 26 100 44 C 108 26 122 14 144 14 C 166 14 188 30 188 60 C 188 96 162 128 100 172 Z" fill="#e8455a" /> : null}
        <ellipse cx={50 - 17 * g} cy={44 + 10 * g} rx={17} ry={11} fill="#fff" opacity={0.7} transform="rotate(-32 50 44)" />
      </svg>
    </Put>
  );
};

const Chapter1: React.FC = () => {
  const end = CH.c1.end, a = shotOf("c1a");
  return (
    <>
      <Big at={B.c1_dung - 0.1} until={B.c1_chiatay - 0.12} y={330} size={116} r={-2}>ĐỪNG DẮT NHAU</Big>
      <Big at={say("lên chùa")} until={B.c1_chiatay - 0.12} y={466} size={138} color={GOLD} r={-2}>LÊN CHÙA NÀY?</Big>
      <Stamp x={W / 2} y={360} at={B.c1_chiatay} until={end} size={112} color={RED} r={-4}>KẺO CHIA TAY!</Stamp>
      <Heart at={B.c1_chiatay} until={a.b} x={W / 2} y={620} size={250} gap={(t) => ramp(t, B.c1_chiatay + 0.18, 0.25)} />
    </>
  );
};

const Chapter2: React.FC = () => {
  const end = CH.c2.end, a = shotOf("c2a"), b = shotOf("c2b");
  return (
    <>
      <Pill x={W / 2} y={312} at={say("Chuyện kể")} until={B.c2_cam - 0.1} size={50} bg={INK}>Chuyện kể rằng…</Pill>
      <Heart at={say("thương nhau")} until={a.b} x={W / 2} y={620} size={230} gap={(t) => ramp(t, B.c2_cam + 0.05, 0.25)} />
      <Stamp x={W / 2} y={360} at={B.c2_cam} until={a.b} size={104} color={RED} r={-4}>GIA ĐÌNH CẤM</Stamp>
      <Pill x={W / 2} y={322} at={B.c2_mat} until={say("cô gái") - 0.1} size={56} bg={INK}>Chàng trai mất</Pill>
      <Pill x={W / 2} y={322} at={say("cô gái")} until={b.b} size={56} bg={RED}>Cô gái bị ép gả</Pill>
      <Big at={B.c2_hon} until={B.c2_chiare - 0.1} y={360} size={92} color="#d7ecff" r={-2}>LINH HỒN Ở LẠI</Big>
      <Stamp x={W / 2} y={360} at={B.c2_chiare} until={end} size={100} color={RED} r={-4}>CHIA RẼ CÁC ĐÔI</Stamp>
    </>
  );
};

/** a researcher's name and what this person says; no portrait */
const Scholar: React.FC<{ at: number; until: number; name: string; children: React.ReactNode }> = ({ at, until, name, children }) => (
  <Card at={at} until={until} y={440} w={900} title="Nhà nghiên cứu" tone={BLUE}>
    <div style={{ ...display(82, INK), textAlign: "center", paddingTop: 8 }}>{name}</div>
    <div style={{ minHeight: 132, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </Card>
);

const Chapter3: React.FC = () => {
  const t = useT(), end = CH.c3.end, a = shotOf("c3a"), b = shotOf("c3b");
  return (
    <>
      <Scholar at={B.c3_hovinh - 0.05} until={a.b} name="HỒ VĨNH"><div style={{ ...display(84, RED), opacity: ramp(t, B.c3_khongthat, 0.1), transform: `scale(${1.5 - 0.5 * pop(t, B.c3_khongthat)}) rotate(-3deg)` }}>KHÔNG CÓ THẬT</div></Scholar>
      <Scholar at={B.c3_phanthuanan - 0.05} until={b.b} name="PHAN THUẬN AN"><div style={{ textAlign: "center" }}><div style={{ ...display(62, RED), opacity: ramp(t, B.c3_canhgiac - 0.25, 0.15) }}>LỜI ĐỒN ĐỂ CẢNH GIÁC</div><div style={{ ...body(42, INK), opacity: ramp(t, say("giữ ý"), 0.15) }}>Giữ ý ở chốn trang nghiêm</div></div></Scholar>
      <Stamp x={W / 2} y={344} at={B.c3_nguoclai} until={B.c3_hangthuan - 0.15} size={128} color={GREEN} r={-4}>NGƯỢC LẠI!</Stamp>
      <Big at={B.c3_hangthuan - 0.1} until={end} y={340} size={122} color={GOLD} r={-2}>LỄ HẰNG THUẬN</Big>
      <Pill x={W / 2} y={466} at={B.c3_cuoi} until={end} size={48} bg={RED}>Lễ cưới theo nghi thức nhà Phật</Pill>
    </>
  );
};

const Chapter4: React.FC = () => {
  const t = useT(), end = CH.c4.end, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c");
  const line = (at: number) => ({ opacity: ramp(t, at, 0.3) });
  return (
    <>
      <Big at={B.c4_tieng} until={a.b} y={360} size={142} color={GOLD} r={-2}>TIẾNG CHUÔNG</Big>
      {t >= B.c4_cadao && t < b.b ? (
        <Put x={W / 2} y={400} o={win(t, B.c4_cadao, b.b, 0.25, 0.2)} style={{ ...box(PAPER, INK, "22px 34px 24px"), width: 930, textAlign: "center" }}>
          <div style={{ ...body(49, INK), lineHeight: 1.36, whiteSpace: "nowrap" }}>Gió đưa cành trúc la đà,</div>
          <div style={{ ...body(49, INK), lineHeight: 1.36, whiteSpace: "nowrap" }}><span style={line(say("tiếng chuông Thiên"))}>Tiếng chuông <span style={{ color: RED }}>Thiên Mụ,</span></span> <span style={line(B.c4_cadao2)}>canh gà</span></div>
          <div style={{ ...body(49, INK), lineHeight: 1.36, whiteSpace: "nowrap", ...line(say("Thọ Xương")) }}>Thọ Xương.</div>
        </Put>
      ) : null}
      <NameBoard y={372} w={960} size={132} until={c.b} names={[{ at: say("Đại Hồng") - 0.05, text: "ĐẠI HỒNG CHUNG", bg: BLUE }]} />
      <Mark ok={false} at={say("Đại Hồng") + 0.35} until={c.b} x={W / 2} y={560} size={150} />
      <Big at={B.c4_1815 - 0.6} until={end} y={372} size={210} color={GOLD} r={-3}>1815</Big>
      <Mark ok at={B.c4_1815 - 0.2} until={end} x={890} y={350} size={130} />
      <Pill x={W / 2} y={540} at={B.c4_gialong} until={end} size={54} bg={INK}>Đời vua Gia Long</Pill>
    </>
  );
};

const Clock: React.FC<{ at: number; until: number; x: number; hour: number; label: string; night: string }> = ({ at, until, x, hour, label, night }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const h = ((hour + 0.5) / 12) * 360;
  return (
    <Put x={x} y={410} o={win(t, at, until, 0.08, 0.16)} s={0.6 + 0.4 * pop(t, at, 12, 210)} r={drift(t, 0.5, 2.8, x)} style={{ textAlign: "center" }}>
      <svg width={250} height={250} viewBox="0 0 250 250" style={{ display: "block", margin: "0 auto" }}>
        <circle cx={130} cy={131} r={108} fill={INK} /><circle cx={125} cy={125} r={108} fill={PAPER} stroke={INK} strokeWidth={9} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={125} y1={34} x2={125} y2={i % 3 ? 45 : 54} stroke={INK} strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" transform={`rotate(${i * 30} 125 125)`} />)}
        <line x1={125} y1={125} x2={125} y2={72} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${h} 125 125)`} /><line x1={125} y1={125} x2={125} y2={48} stroke={RED} strokeWidth={8} strokeLinecap="round" transform="rotate(180 125 125)" /><circle cx={125} cy={125} r={10} fill={INK} />
      </svg>
      <div style={{ ...display(58, PAPER), background: night, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 20px 2px", marginTop: 10, whiteSpace: "nowrap" }}>{label}</div>
    </Put>
  );
};

/** 108 dots: they come with the strokes and go out with the worries */
const Dots: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), at = T_COUNT108[0];
  if (t < at || t >= until) return null;
  const n = Math.round(rollTo(t, T_COUNT108[1], 108, T_COUNT108[1] - T_COUNT108[0])), off = 108 * clamp01((t - T_CLEAR[0]) / (T_CLEAR[1] - T_CLEAR[0])), clearing = t >= say("để xóa");
  return (
    <Put x={W / 2} y={440} o={win(t, at, until, 0.1, 0.16)} s={0.76 + 0.24 * pop(t, at, 12, 200)} r={drift(t, 0.25, 3)} style={{ ...box(PAPER, INK, "16px 26px 20px"), width: 900, textAlign: "center" }}>
      <div style={{ ...display(78, clearing ? GREEN : RED), paddingTop: 6 }}>{clearing ? "XÓA 108 PHIỀN NÃO" : `${n} TIẾNG CHUÔNG`}</div>
      <svg width={840} height={208} viewBox="0 0 840 208" style={{ display: "block" }}>
        {Array.from({ length: 108 }, (_, i) => { const k = i < n ? clamp01(1 - (off - i) / 6) : 0; return <circle key={i} cx={33 + (i % 27) * 29.8} cy={30 + Math.floor(i / 27) * 49} r={11.5} fill={i < n ? "#7a4b78" : "#e6dcc6"} stroke={INK} strokeWidth={3.5} opacity={i < n ? k : 0.35} />; })}
      </svg>
    </Put>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end + 1, a = shotOf("c5a"), b = shotOf("c5b");
  return (
    <>
      <Clock at={B.c5_sang - 0.02} until={T_COUNT108[0] - 0.05} x={290} hour={3} label="3 GIỜ 30 SÁNG" night="#4a5fa0" />
      <Clock at={B.c5_toi - 0.02} until={T_COUNT108[0] - 0.05} x={790} hour={7} label="7 GIỜ 30 TỐI" night="#3a2f6b" />
      <Dots until={a.b} />
      <Big at={B.c5_namtay - 0.3} until={b.b} y={340} size={116} r={-2}>CỨ NẮM TAY NHAU</Big>
      <Big at={say("lên chùa", 1)} until={b.b} y={476} size={132} color={GOLD} r={-2}>MÀ LÊN CHÙA</Big>
      <Big at={say("một trăm linh tám", 2)} until={B.c5_nguoi - 0.35} y={350} size={104} r={-2}>108 TIẾNG CHUÔNG</Big>
      <Heart at={say("có giận")} until={end} x={W / 2} y={586} size={220} gap={(t) => 1 - ramp(t, T_MEND[0] - 0.05, 0.22)} />
      <Stamp x={W / 2} y={360} at={B.c5_nguoi - 0.3} until={end} size={80} color={GREEN} r={-3}>GIẬN GÌ CŨNG NGUÔI</Stamp>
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

// EP10 text layer. Everything appears on the word that names it.
import React from "react";
import { Big, NameBoard, rollTo, Tag, Way } from "../../sheet/plus";
import { box, Dim, display, drift, GOLD, GREEN, h1, PAPER, Pill, pj, pop, Put, RED, Stamp, Svg, TEAL, useT, W, win } from "../../sheet/kit";
import { framePos, TM } from "../../three/sets/thienMu";
import { TIERS } from "../../three/sets/thienMuParts";
import { TT } from "../../three/sets/truongTien";
import { clamp01, V3 } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_FALL, T_FRAME, T_TIERS } from "./counts";
import { shotOf } from "./shots";
import { CH, say } from "./ui";

const WHEEL: V3 = [0, 19.4, 8.6];

/** strokes of wind that run past a point of the picture */
const Wind: React.FC<{ at: number; until: number; y: number; n?: number; h?: number; dir?: 1 | -1 }> = ({ at, until, y, n = 7, h = 420, dir = 1 }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Svg o={win(t, at, until, 0.2, 0.2) * 0.92}>
      {Array.from({ length: n }, (_, i) => {
        const u = ((t - at) * (0.62 + 0.25 * h1(i, 1)) + h1(i)) % 1, len = 170 + 150 * h1(i, 2), x = (dir > 0 ? u : 1 - u) * (W + 2 * len) - len, yy = y + (h1(i, 3) - 0.5) * h, d = dir * len;
        return <path key={i} d={`M ${x - d} ${yy} q ${d * 0.35} ${-22} ${d * 0.66} 0 t ${d * 0.34} ${-4}`} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" opacity={Math.sin(Math.PI * u)} />;
      })}
    </Svg>
  );
};

/** slanting rain over the bridge shot (the pagoda has rain of its own) */
const Rain: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Svg o={0.6}>
      {Array.from({ length: 70 }, (_, i) => { const u = (h1(i) + t * (1.5 + h1(i, 1) * 0.6)) % 1, x = h1(i, 2) * (W + 500) - u * 420, y = u * 2100 - 150, l = 90 + 60 * h1(i, 3); return <line key={i} x1={x} y1={y} x2={x - l * 0.38} y2={y + l} stroke="#e4eefb" strokeWidth={4} strokeLinecap="round" />; })}
    </Svg>
  );
};

/** the tower seen from above: eight sides drawn one after another */
const EightSides: React.FC<{ at: number; until: number; x: number; y: number }> = ({ at, until, x, y }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const R = 74, p = Array.from({ length: 9 }, (_, i) => { const a = (Math.PI / 4) * i + Math.PI / 8; return [100 + R * Math.sin(a), 92 - R * Math.cos(a)] as const; }), n = clamp01((t - at) / 0.4) * 8;
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at)} r={drift(t, 1, 2.4)} style={{ ...box(PAPER, INK, "10px 14px 8px"), width: 236, textAlign: "center" }}>
      <svg width={200} height={184} viewBox="0 0 200 184" style={{ display: "block" }}>
        <polygon points={p.slice(0, 8).map((q) => q.join(",")).join(" ")} fill="#e3a58c" />
        {p.slice(0, 8).map((q, i) => (i < n ? <line key={i} x1={q[0]} y1={q[1]} x2={p[i + 1][0]} y2={p[i + 1][1]} stroke={RED} strokeWidth={12} strokeLinecap="round" /> : null))}
        <circle cx={100} cy={92} r={26} fill={GOLD} stroke={INK} strokeWidth={5} />
      </svg>
      <div style={display(46, INK)}>8 MẶT</div>
    </Put>
  );
};

/** a number beside each storey, from the ground up */
const Storeys: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), shot = shotOf("c3a");
  if (t < T_TIERS[0] || t >= until) return null;
  return (
    <>
      {TIERS.map(({ r, h, y }, i) => {
        const p = pj(shot, t, [-(r * 1.3 + 1.0), TM.HILL_Y + y + h * 0.55, TM.TOWER[2]]);
        return t < T_TIERS[i] ? null : (
          <Put key={i} x={p.x} y={p.y} o={win(t, T_TIERS[i], until, 0.05, 0.14)} s={0.5 + 0.5 * pop(t, T_TIERS[i], 11, 230)} style={{ ...display(i === 6 ? 58 : 46, i === 6 ? PAPER : INK), background: i === 6 ? RED : GOLD, border: `5px solid ${INK}`, borderRadius: 999, width: i === 6 ? 82 : 66, height: i === 6 ? 82 : 66, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 7, boxSizing: "border-box", boxShadow: `4px 5px 0 ${INK}` }}>{i + 1}</Put>
        );
      })}
    </>
  );
};

const Chapter1: React.FC = () => {
  const s = shotOf("c1"), end = CH.c1.end, ask = B.c1_dau - 0.12;
  return (
    <>
      <Big at={B.c1_truoc + 0.05} until={ask} y={318} size={74} r={-2}>NGAY TRƯỚC NGỌN THÁP</Big>
      <Tag shot={s} at={B.c1_dinh} until={B.c1_banhxe} world={WHEEL} size={54} far={96}>1 NGÔI ĐÌNH</Tag>
      <Tag shot={s} at={B.c1_banhxe} until={B.c1_quay} world={WHEEL} size={50} far={96}>GẮN BÁNH XE</Tag>
      <Wind at={B.c1_quay - 0.1} until={ask + 0.2} y={760} />
      <Tag shot={s} at={B.c1_quay} until={ask} world={WHEEL} size={50} far={96} bg={TEAL} fg={PAPER}>GIÓ THỔI LÀ QUAY</Tag>
      <Stamp x={W / 2} y={440} at={ask} until={end} size={112} color={RED} r={-4}>GIỜ ĐÂU RỒI?</Stamp>
    </>
  );
};

const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2, cut = B.c2_dung - 0.14, y = rollTo(t, B.c2_1844 + 0.1, 1844, 1.25, 2026);
  return (
    <>
      <Big at={start + 0.12} until={cut} y={400} size={230} color={GOLD} r={-3}>{String(y)}</Big>
      <Pill x={W / 2} y={560} at={say("Vua Thiệu Trị")} until={cut} size={42} bg={RED}>Đời vua Thiệu Trị</Pill>
      <NameBoard y={400} w={900} size={96} until={end} names={[{ at: B.c2_tunhan, text: "THÁP TỪ NHÂN", sub: "Tên đầu tiên · năm 1844" }, { at: B.c2_phuocduyen - 0.1, text: "THÁP PHƯỚC DUYÊN", sub: "Tên từ năm sau", bg: RED }]} />
    </>
  );
};

const Chapter3: React.FC = () => {
  const { start, end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c"), TZ = TM.TOWER[2], top: V3 = [6.4, 30.4, TZ], foot: V3 = [7.3, 9, TZ + 1], nho = say("càng lên cao");
  const f5 = TM.HILL_Y + TIERS[5].y, f3 = TM.HILL_Y + TIERS[3].y, f2 = TM.HILL_Y + TIERS[2].y;
  return (
    <>
      <Dim shot={a} a={foot} b={[7.3, 30, TZ + 1]} at={B.c3_21 - 0.45} until={a.b} color={PAPER} width={8} />
      <Tag shot={a} at={B.c3_21} until={a.b} world={top} size={76} far={20} dx={70} bg={PAPER}>21 m</Tag>
      <EightSides at={B.c3_mat} until={nho - 0.1} x={186} y={470} />
      <Storeys until={a.b} />
      <Big at={nho} until={a.b} y={330} size={66} r={-2}>CÀNG CAO CÀNG NHỎ LẠI</Big>
      <Tag shot={b} at={B.c3_phat} until={B.c3_thang - 0.05} world={[1.2, f2 + 1.0, TZ - 1.4]} size={50} far={210} dx={-30}>TẦNG NÀO CŨNG THỜ PHẬT</Tag>
      <Tag shot={b} at={B.c3_thang} until={b.b} world={[-1.5, f3 + 1.6, TZ + 0.6]} size={52} far={250} dx={40} bg={TEAL} fg={PAPER}>CẦU THANG XOẮN ỐC</Tag>
      <Tag shot={c} at={B.c3_bacthang} until={B.c3_300 - 0.1} world={[-0.9, f5 + 2.0, TZ + 0.3]} size={56} far={330} dx={60} bg={TEAL} fg={PAPER}>TẦNG 7: PHẢI BẮC THANG</Tag>
      <Tag shot={c} at={B.c3_300} until={end} world={[0, f5 + 3.9, TZ - 0.7]} size={72} far={170} bg={GOLD}>TƯỢNG PHẬT 300 KG</Tag>
      <Pill x={W / 2} y={300} at={start + 0.1} until={B.c3_21 - 0.05} size={40} bg={INK}>Tháp Phước Duyên</Pill>
    </>
  );
};

const Chapter4: React.FC = () => {
  const { end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c"), d = shotOf("c4d");
  return (
    <>
      <NameBoard y={372} w={900} size={92} until={a.b} names={[{ at: B.c4_dinh - 0.05, text: "ĐÌNH HƯƠNG NGUYỆN", sub: "Ngay phía trước tháp", bg: RED }]} />
      <Tag shot={b} at={B.c4_phapluan} until={B.c4_gio - 0.1} world={[0, 20.4, 8.6]} size={56} far={110}>BÁNH XE PHÁP LUÂN</Tag>
      <Pill x={W / 2} y={318} at={say("biểu tượng")} until={B.c4_gio - 0.1} size={42} bg={RED}>Biểu tượng của nhà Phật</Pill>
      <Wind at={B.c4_gio - 0.25} until={b.b} y={820} n={9} h={700} />
      <Big at={B.c4_gio} until={b.b} y={345} size={84} color={GOLD} r={-2}>XOAY THEO CHIỀU GIÓ</Big>
      <Wind at={c.a} until={c.b} y={760} n={10} h={900} />
      <Pill x={W / 2} y={300} at={say("trận bão")} until={c.b} size={42} bg={INK}>Trận bão năm Giáp Thìn</Pill>
      <Big at={B.c4_1904} until={T_FALL[0] - 0.12} y={430} size={190} color={GOLD} r={-3}>1904</Big>
      <Stamp x={W / 2} y={440} at={T_FALL[0]} until={c.b} size={118} color={RED} r={-4}>ĐÌNH SẬP</Stamp>
      <Rain at={d.a} until={d.b} />
      <Pill x={W / 2} y={300} at={d.a + 0.08} until={end} size={42} bg={INK}>Cũng năm 1904, cũng trận bão đó</Pill>
      <Big at={say("bốn vài")} until={end} y={430} size={116} color={GOLD} r={-2}>MẤT 4 VÀI CẦU</Big>
      <Tag shot={d} at={B.c4_tt} until={end} world={[-40, TT.DECK + 7, 0]} size={44} far={110} dx={120} bg={PAPER}>CẦU TRƯỜNG TIỀN</Tag>
    </>
  );
};

const Chapter5: React.FC = () => {
  const t = useT(), end = CH.c5.end + 1, a = shotOf("c5a"), b = shotOf("c5b"), c = shotOf("c5c"), d = shotOf("c5d");
  const k = clamp01((t - T_FRAME[0]) / (T_FRAME[1] - T_FRAME[0]));
  return (
    <>
      <Big at={B.c5_khong} until={say("Năm một nghìn chín trăm linh bảy") - 0.1} y={380} size={108} color={GOLD} r={-3}>KHÔNG MẤT HẲN!</Big>
      <Big at={B.c5_1907} until={a.b} y={400} size={200} color={GOLD} r={-3}>1907</Big>
      <Pill x={W / 2} y={545} at={say("vua Thành Thái")} until={a.b} size={42} bg={RED}>Vua Thành Thái cho sửa chùa</Pill>
      <Tag shot={b} at={B.c5_suon} until={T_FRAME[1] - 0.1} world={(q) => { const p = framePos(clamp01((q - T_FRAME[0]) / (T_FRAME[1] - T_FRAME[0]))); return [p[0], p[1] + 8.6, p[2]]; }} size={52} far={90}>BỘ SƯỜN GỖ</Tag>
      <Tag shot={b} at={B.c5_diatang} until={b.b} world={[0, 19.6, TM.DIATANG[2]]} size={60} far={120} bg={RED} fg={PAPER}>NƠI THỜ ĐỊA TẠNG</Tag>
      {k > 0 && k < 1 ? null : <Pill x={W / 2} y={318} at={T_FRAME[1]} until={b.b} size={42} bg={INK}>Dựng lại ở phía trong</Pill>}
      <Big at={B.c5_ditiep - 0.05} until={c.b} y={350} size={86} r={-2}>ĐI TIẾP QUA NGỌN THÁP</Big>
      <Way shot={c} at={B.c5_ditiep - 0.05} until={c.b} pts={[[-7.2, 9.1, 3.5], [-7.7, 9.1, -8], [-7.2, 9.1, -17], [-3.8, 9.1, -27], [0, 9.1, -36.5]]} />
      <Tag shot={d} at={B.c5_trongdo - 0.15} until={end} world={[1.3, 13.4, -107.4]} size={58} far={170} dx={-40} bg={GOLD}>NGÔI ĐÌNH NĂM XƯA</Tag>
      <Pill x={W / 2} y={318} at={d.a + 0.1} until={end} size={42} bg={GREEN}>Điện thờ Địa Tạng, ở phía trong</Pill>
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

// EP10 text layer. Everything appears on the word that names it. Time line and counter: pack data-charts.
import React from "react";
import { PanelSizeProvider, RevealProvider } from "@core/layout/Reveal";
import { CounterStat, LineReveal } from "@packs/data-charts";
import { Big, NameBoard, rollTo, Tag } from "../../sheet/plus";
import { box, Dim, display, OnBoard, GOLD, GREEN, h1, PAPER, Pill, pj, pop, Put, RED, Stamp, Svg, TEAL, useT, W, win } from "../../sheet/kit";
import { framePos, TM } from "../../three/sets/thienMu";
import { clamp01, V3 } from "../../three/spec";
import { INK, THEME } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_FRAME, T_JOINT, T_PHOTO } from "./counts";
import { jointK, shotOf } from "./shots";
import { CH, say } from "./ui";

const WHEEL: V3 = [0, 19.4, 8.6], SLAB: readonly V3[] = [[-3.5, 9.84, 10.9], [2.5, 9.84, 10.9], [2.5, 9.84, 13.0], [-3.5, 9.84, 13.0]];

/** pack components read the voice time through RevealProvider and their size through PanelSizeProvider */
const Pack: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => <RevealProvider offsetSec={0}><PanelSizeProvider w={w} h={h}>{children}</PanelSizeProvider></RevealProvider>;

/** strokes of wind that run past a point of the picture */
const Wind: React.FC<{ at: number; until: number; y: number; n?: number; h?: number }> = ({ at, until, y, n = 7, h = 420 }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Svg o={win(t, at, until, 0.2, 0.2) * 0.92}>
      {Array.from({ length: n }, (_, i) => {
        const u = ((t - at) * (0.62 + 0.25 * h1(i, 1)) + h1(i)) % 1, len = 170 + 150 * h1(i, 2), x = u * (W + 2 * len) - len, yy = y + (h1(i, 3) - 0.5) * h;
        return <path key={i} d={`M ${x - len} ${yy} q ${len * 0.35} ${-22} ${len * 0.66} 0 t ${len * 0.34} ${-4}`} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" opacity={Math.sin(Math.PI * u)} />;
      })}
    </Svg>
  );
};

/** words painted on the stone floor of the lost đình */
const Floor: React.FC<{ id: string; at: number; until: number; children: React.ReactNode }> = ({ id, at, until, children }) => {
  const t = useT(), shot = shotOf(id);
  if (t < Math.max(at, shot.a) || t >= Math.min(until, shot.b)) return null;
  return <OnBoard shot={shot} face={SLAB} w={583} h={204} style={{ ...display(132, RED), opacity: win(t, at, until, 0.16, 0.12), textAlign: "center", lineHeight: "216px", letterSpacing: 6 }}>{children}</OnBoard>;
};

/** the view of a phone camera: four corners, a focus frame that holds both people from head to foot */
const COUPLE: readonly V3[] = [-1.35, 1.42].flatMap((x) => [9.76, 12.28].map((y): V3 => [x, y, 10]));
const Finder: React.FC<{ until: number }> = ({ until }) => {
  const t = useT();
  if (t >= until) return null;
  const s = shotOf("c1a"), c = COUPLE.map((q) => pj(s, t, q)), o = win(t, -1, until, 0.1, 0.16), hit = t >= T_PHOTO[0] - 0.25, m = 34 - 16 * pop(t, T_PHOTO[0] - 0.25);
  const x0 = Math.min(...c.map((q) => q.x)) - m, x1 = Math.max(...c.map((q) => q.x)) + m, y0 = Math.min(...c.map((q) => q.y)) - m, y1 = Math.max(...c.map((q) => q.y)) + m;
  const corner = (x: number, y: number, dx: number, dy: number) => <path key={`${x}${y}`} d={`M ${x + 120 * dx} ${y} L ${x} ${y} L ${x} ${y + 120 * dy}`} fill="none" stroke={PAPER} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <Svg o={o}>
      {[corner(84, 300, 1, 1), corner(996, 300, -1, 1), corner(84, 1764, 1, -1), corner(996, 1764, -1, -1)]}
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={16} fill="none" stroke={hit ? "#7dff8a" : GOLD} strokeWidth={9} />
    </Svg>
  );
};

/** tenon and mortise: a beam slides out of the post and back in, together with the frame behind the card */
const Joint: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const d = 150 * jointK(t), out = d > 6, wood = "#c98a48", dark = "#7f4a26", light = "#e0a865";
  return (
    <Put x={W / 2} y={452} o={win(t, at, until, 0.1, 0.14)} s={0.78 + 0.22 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 22px 14px"), width: 800, textAlign: "center" }}>
      <svg width={740} height={236} viewBox="0 0 740 236" style={{ display: "block", margin: "0 auto" }} stroke={INK} strokeWidth={6} strokeLinejoin="round">
        <rect x={128} y={6} width={128} height={224} fill={dark} />
        <rect x={150} y={82} width={106} height={56} fill="#2c1a12" />
        <path d={`M ${262 + d} 58 H 716 V 162 H ${262 + d} V 138 H ${156 + d} V 82 H ${262 + d} Z`} fill={wood} />
        <path d={`M ${290 + d} 88 H 700 M ${290 + d} 124 H 700`} stroke={light} strokeWidth={5} fill="none" />
        <rect x={128} y={6} width={22} height={224} fill={dark} />
        <path d="M 150 6 H 256 V 82 H 150 Z M 150 138 H 256 V 230 H 150 Z" fill={dark} />
        {out ? null : <path d="M 150 82 H 256 V 138 H 150 Z" fill={dark} />}
      </svg>
      <div style={{ ...display(60, t >= T_JOINT[1] ? GREEN : t >= T_JOINT[0] ? RED : INK), marginTop: 8 }}>{t >= T_JOINT[1] ? "RÁP LẠI ĐƯỢC" : t >= T_JOINT[0] ? "THÁO RA ĐƯỢC" : "RÁP BẰNG MỘNG"}</div>
    </Put>
  );
};

/** 1844 to 1904: a tick every ten years, at its true place on the line */
const SixtyYears: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), at = shotOf("c3c").a, end = B.c3_don + 0.1, tick = (i: number) => at + 0.3 + ((end - at - 0.3) * i) / 6;
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={398} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "14px 24px 18px"), width: 880 }}>
      <Pack w={820} h={170}>
        <LineReveal id="ep10-years" theme={THEME} w={820} h={150} size={44} at={at - 0.1} dur={0.2} span={{ from: "y0", to: "y6", at: tick(0), color: GOLD }}
          points={Array.from({ length: 7 }, (_, i) => ({ id: `y${i}`, x: 1844 + i * 10, at: i ? tick(i) + 0.1 : undefined, color: i === 6 ? RED : GOLD, label: i === 0 || i === 6 ? String(1844 + i * 10) : undefined }))} />
      </Pack>
      <div style={{ ...display(66, INK), textAlign: "center" }}>60 NĂM ĐÓN GIÓ</div>
    </Put>
  );
};

/** a numbered stop on the way in */
const Stop: React.FC<{ n: number; at: number; until: number; world: V3; dx: number; bg?: string; children: React.ReactNode }> = ({ n, at, until, world, dx, bg = PAPER, children }) => (
  <Tag shot={shotOf("c5g")} at={at} until={until} world={world} size={56} far={36} dx={dx} bg={bg} fg={bg === PAPER ? INK : PAPER}>{n}. {children}</Tag>
);

const Chapter1: React.FC = () => {
  const a = shotOf("c1a"), b = shotOf("c1b"), { end } = CH.c1, ask = say("Giờ nó") - 0.08;
  return (
    <>
      <Finder until={B.c1_dung - 0.2} />
      <Big at={B.c1_dung - 0.1} until={B.c1_nen - 0.06} y={330} size={104} color={PAPER} r={-2}>BẠN ĐANG ĐỨNG…</Big>
      <Floor id="c1a" at={B.c1_nen - 0.05} until={a.b + 1}>NỀN ĐÌNH</Floor>
      <Big at={B.c1_dinh} until={a.b} y={330} size={96} color={GOLD} r={-2}>CỦA MỘT NGÔI ĐÌNH</Big>
      <Tag shot={b} at={B.c1_banhxe} until={B.c1_quay - 0.32} world={WHEEL} size={58} far={96}>CÓ BÁNH XE</Tag>
      <Wind at={B.c1_quay - 0.4} until={ask + 0.2} y={760} />
      <Tag shot={b} at={B.c1_quay - 0.3} until={ask} world={WHEEL} size={58} far={96} bg={TEAL} fg={PAPER}>GIÓ THỔI LÀ QUAY</Tag>
      <Stamp x={W / 2} y={440} at={ask + 0.04} until={end} size={106} color={RED} r={-4}>GIỜ ĐÂU RỒI?</Stamp>
    </>
  );
};

const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2, a = shotOf("c2a"), b = shotOf("c2b"), c = shotOf("c2c"), TZ = TM.TOWER[2];
  return (
    <>
      <Big at={start + 0.14} until={a.b} y={384} size={206} color={GOLD} r={-3}>{String(rollTo(t, B.c2_1844 + 0.3, 1844, 1.1, 2026))}</Big>
      <Pill x={W / 2} y={532} at={say("vua Thiệu Trị")} until={B.c2_tho - 0.04} size={50} bg={RED}>Vua Thiệu Trị</Pill>
      <Pill x={W / 2} y={532} at={B.c2_tho} until={a.b} size={50} bg={RED}>Mừng thọ bà nội</Pill>
      <Big at={say("Mừng thọ kiểu") - 0.02} until={B.c2_dung - 0.06} y={352} size={96} color={PAPER} r={-2}>QUÀ KIỂU NHÀ VUA</Big>
      <Big at={B.c2_dung} until={B.c2_21 - 0.14} y={352} size={130} color={GOLD} r={-2}>THÁP 7 TẦNG</Big>
      <Dim shot={b} a={[7.3, 9, TZ + 1]} b={[7.3, 30, TZ + 1]} at={B.c2_21 - 0.4} until={b.b} color={PAPER} width={9} />
      <Big at={B.c2_21 - 0.1} until={b.b} y={352} size={150} color={GOLD} r={-2}>CAO 21 m</Big>
      <Pill x={W / 2} y={318} at={c.a + 0.1} until={B.c2_ten - 0.1} size={48} bg={INK}>Ngay trước tháp</Pill>
      <Big at={B.c2_go} until={B.c2_ten - 0.1} y={436} size={112} color={GOLD} r={-2}>ĐÌNH GỖ 3 GIAN</Big>
      <NameBoard y={392} w={920} size={98} until={end} names={[{ at: B.c2_ten - 0.06, text: "ĐÌNH HƯƠNG NGUYỆN", sub: "Dựng năm 1844", bg: RED }]} />
    </>
  );
};

const Chapter3: React.FC = () => {
  const { start, end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b");
  return (
    <>
      <Pill x={W / 2} y={318} at={start + 0.12} until={B.c3_nghi - 0.06} size={48} bg={INK}>Đình Hương Nguyện để làm gì?</Pill>
      <Pill x={W / 2} y={336} at={B.c3_nghi - 0.02} until={a.b} size={72} bg={RED}>Nơi vua nghỉ chân</Pill>
      <Pill x={W / 2} y={452} at={B.c3_le} until={a.b} size={48} bg={INK}>trước khi vào lễ chùa</Pill>
      <NameBoard y={384} w={860} size={130} until={B.c3_gio - 0.1} names={[{ at: B.c3_phapluan - 0.06, text: "PHÁP LUÂN", sub: "Biểu tượng của nhà Phật", bg: RED }]} />
      <Wind at={B.c3_gio - 0.1} until={b.b} y={820} n={9} h={700} />
      <Big at={B.c3_gio} until={b.b} y={350} size={100} color={GOLD} r={-2}>GIÓ CHIỀU NÀO</Big>
      <Big at={B.c3_xoay - 0.42} until={b.b} y={462} size={100} color={PAPER} r={-2}>XOAY CHIỀU ĐÓ</Big>
      <SixtyYears until={end} />
    </>
  );
};

const Chapter4: React.FC = () => {
  const { start, end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c");
  return (
    <>
      <Wind at={a.a} until={a.b} y={820} n={10} h={900} />
      <Pill x={W / 2} y={306} at={start + 0.12} until={a.b} size={48} bg={INK}>Bão năm Giáp Thìn</Pill>
      <Big at={say("mười một")} until={a.b} y={442} size={150} color={GOLD} r={-3}>11/9/1904</Big>
      <Pill x={W / 2} y={318} at={b.a + 0.1} until={b.b} size={48} bg={INK}>Huế và vùng phụ cận</Pill>
      {/* the figure counts up while it is read */}
      <Tally until={b.b} />
      <Tag shot={c} at={B.c4_thap + 0.1} until={B.c4_go - 0.2} world={[0, 33.2, TM.TOWER[2]]} size={62} far={60} dx={-20} bg={GREEN} fg={PAPER}>THÁP GẠCH: ĐỨNG</Tag>
      <Pill x={W / 2} y={318} at={B.c4_go - 0.1} until={B.c4_sap - 0.1} size={52} bg={INK}>Còn ngôi đình gỗ…</Pill>
      <Stamp x={W / 2} y={432} at={B.c4_sap} until={end} size={132} color={RED} r={-4}>ĐÌNH SẬP</Stamp>
    </>
  );
};

const Tally: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), at = B.c4_22 - 0.35;
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={494} o={win(t, at, until, 0.1, 0.14)} s={0.78 + 0.22 * pop(t, at)} style={{ ...box(PAPER, INK, "10px 30px 18px"), width: 820, textAlign: "center" }}>
      <Pack w={760} h={190}><CounterStat id="ep10-homes" theme={THEME} from={0} value={22000} sep="." size={150} color={RED} at={B.c4_22 + 0.85} dur={1.15} label="ngôi nhà bị phá hủy (khoảng)" /></Pack>
    </Put>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end + 1, a = shotOf("c5a"), c = shotOf("c5c"), d = shotOf("c5d"), e = shotOf("c5e"), f = shotOf("c5f"), g = shotOf("c5g"), h = shotOf("c5h");
  return (
    <>
      <Big at={a.a + 0.15} until={a.b} y={372} size={124} color={PAPER} r={-3}>VẬY LÀ HẾT?</Big>
      <Joint at={shotOf("c5b").a + 0.1} until={shotOf("c5b").b} />
      <Big at={c.a + 0.1} until={c.b} y={384} size={206} color={GOLD} r={-3}>1907</Big>
      <Pill x={W / 2} y={532} at={say("vua Thành Thái")} until={c.b} size={50} bg={RED}>Vua Thành Thái cho sửa chùa</Pill>
      <Tag shot={d} at={B.c5_suon} until={T_FRAME[1] - 0.1} world={(q) => { const p = framePos(clamp01((q - T_FRAME[0]) / (T_FRAME[1] - T_FRAME[0]))); return [p[0], p[1] + 8.6, p[2]]; }} size={56} far={90}>BỘ KHUNG GỖ</Tag>
      <Tag shot={d} at={B.c5_diatang - 0.05} until={B.c5_khong - 0.5} world={[0, 19.6, TM.DIATANG[2]]} size={62} far={120} bg={RED} fg={PAPER}>NƠI THỜ ĐỊA TẠNG</Tag>
      <Stamp x={W / 2} y={372} at={B.c5_khong - 0.05} until={B.c5_doicho - 0.12} size={118} color={GREEN} r={-3}>KHÔNG MẤT!</Stamp>
      <Big at={B.c5_doicho - 0.06} until={d.b} y={372} size={116} color={GOLD} r={-2}>CHỈ DỜI CHỖ</Big>
      <Floor id="c5e" at={B.c5_nen - 0.08} until={e.b + 1}>NỀN ĐÌNH</Floor>
      <Floor id="c5f" at={0} until={f.b + 1}>NỀN ĐÌNH</Floor>
      <Pill x={W / 2} y={336} at={f.a + 0.1} until={f.b} size={70} bg={RED}>Nhìn xuống chân mình</Pill>
      <Stop n={1} at={B.c5_quathap} until={g.b} world={[0, 31, TM.TOWER[2]]} dx={190}>THÁP</Stop>
      <Stop n={2} at={B.c5_dien + 0.05} until={g.b} world={[2.4, 20.2, TM.HALL[2]]} dx={230}>CHÍNH ĐIỆN</Stop>
      <Stop n={3} at={B.c5_sau - 0.05} until={g.b} world={[0, 19.6, TM.DIATANG[2]]} dx={-60} bg={RED}>ĐIỆN ĐỊA TẠNG</Stop>
      <Tag shot={h} at={B.c5_bosuon} until={end} world={[1.3, 13.4, -107.4]} size={60} dir="down" far={500} dx={60} bg={GOLD}>BỘ KHUNG NĂM XƯA</Tag>
      <Pill x={W / 2} y={318} at={h.a + 0.1} until={end} size={48} bg={GREEN}>Điện Địa Tạng, phía sau chính điện</Pill>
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

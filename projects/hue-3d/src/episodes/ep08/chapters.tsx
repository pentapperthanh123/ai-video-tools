// EP08 text layer. Every line, number and label comes up on the word that names it (BEATS, or say() for the words between).
import React from "react";
import { INK } from "../../tokens";
import { BLUE, Dim, display, GOLD, OnBoard, PAPER, Pill, pj, pop, Put, ramp, RED, Stamp, Svg, useT, W, win } from "../../sheet/kit";
import { Big, dots, NameBoard, rollTo, Tag } from "../../sheet/plus";
import { longH, longTop, longX, NH, PAGODA } from "../../three/sets/nguyenHoang";
import { pileTop, plateFace, signFace } from "../../three/sets/thuanAn";
import { clamp01, ShotSpec, smoother, V3 } from "../../three/spec";
import { BEATS as B } from "./beats";
import { T_CLOTH, T_SIX } from "./counts";
import { shotOf, sixX } from "./shots";
import { CH, say } from "./ui";

/** big number that sits beside a dimension line, tied to a point of the 3D picture */
const Near: React.FC<{ readonly shot: ShotSpec; readonly world: V3; readonly at: number; readonly until: number; readonly dx?: number; readonly dy?: number; readonly size: number; readonly color?: string; readonly children: React.ReactNode }> = ({ shot, world, at, until, dx = 0, dy = 0, size, color = GOLD, children }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const p = pj(shot, t, world);
  return <Big at={at} until={until} x={p.x + dx} y={p.y + dy} size={size} color={color}>{children}</Big>;
};

const Chapter1: React.FC = () => {
  const t = useT(), a = shotOf("c1a"), b = shotOf("c1b"), c = shotOf("c1c");
  if (t >= CH.c1.end + 0.3) return null;
  return (
    <>
      <Big at={say("Huế có thêm")} until={a.b} y={318} size={82} color={PAPER} r={-2}>HUẾ CÓ THÊM</Big>
      <Big at={B.c1_hai} until={a.b} y={432} size={112} color={GOLD} r={1}>2 CÂY CẦU MỚI</Big>
      <Tag shot={b} at={B.c1_long} until={b.b} world={[longX(7) - 1.2, NH.WALK + longH(longX(7)) - 1.9, NH.LONG_Z]} size={58} bg={RED} fg={PAPER} dir="down" far={120} dx={-250}>LỌNG VÀNG</Tag>
      <Big at={B.c1_bien} until={c.b} y={380} size={132} color="#bfe4ff" r={-2}>CỬA BIỂN</Big>
    </>
  );
};

/** number of a lane, on the roof of its car */
const Lane: React.FC<{ readonly i: number }> = ({ i }) => {
  const t = useT(), sh = shotOf("c2b"), at = T_SIX[i];
  if (t < at || t >= sh.b) return null;
  const p = pj(sh, t, [sixX(t)[i], NH.DECK + 1.9, [-8.55, -5.35, -2.15, 2.15, 5.35, 8.55][i]]);
  return (
    <Put x={p.x} y={p.y} o={win(t, at, sh.b, 0.05)} s={0.4 + 0.6 * pop(t, at, 11, 240)}
      style={{ ...display(46, INK), width: 66, height: 66, lineHeight: "62px", textAlign: "center", background: GOLD, border: `5px solid ${INK}`, borderRadius: 40, boxSizing: "border-box" }}>{i + 1}</Put>
  );
};

const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2, a = shotOf("c2a"), b = shotOf("c2b"), c = shotOf("c2c"), d = shotOf("c2d");
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const dive = B.c2_rong - 0.62, R = -NH.W - 7;
  return (
    <>
      <NameBoard names={[{ at: B.c2_nh, text: "NGUYỄN HOÀNG", sub: "CẦU", bg: BLUE }]} until={a.b} y={345} w={800} size={92} />
      <Pill x={W / 2} y={474} at={say("thông xe ngày")} until={a.b} size={40} bg={PAPER} fg={INK}>THÔNG XE</Pill>
      <Big at={B.c2_ngay} until={a.b} y={578} size={112} color={GOLD} r={-1}>26/3/2025</Big>
      <Dim shot={b} at={B.c2_dai} until={dive} a={[-NH.X, NH.DECK, R]} b={[NH.X, NH.DECK, R]} color={PAPER} width={9} />
      <Near shot={b} at={B.c2_dai} until={dive} world={[4, NH.DECK, R]} dx={-196} size={112} color={GOLD}>380 m</Near>
      <Dim shot={b} at={B.c2_rong + 0.05} until={b.b} a={[-107, NH.WALK + 0.2, -NH.W]} b={[-107, NH.WALK + 0.2, NH.W]} color={PAPER} width={9} />
      <Near shot={b} at={B.c2_rong + 0.05} until={b.b} world={[-107, NH.WALK + 0.2, 0]} dy={112} size={128} color={GOLD}>43 m</Near>
      <Big at={B.c2_lan} until={b.b} y={380} size={118} color={PAPER} r={-1}>6 LÀN Ô TÔ</Big>
      {T_SIX.map((_, i) => <Lane key={i} i={i} />)}
      <Pill x={W / 2} y={300} at={say("lấy ý tưởng")} until={c.b} size={40} bg={PAPER} fg={INK}>Ý TƯỞNG</Pill>
      <Big at={B.c2_hac} until={c.b} y={412} size={126} color={PAPER} r={-2}>HẠC CHẦU</Big>
      <Big at={say("Thiên Mụ")} until={c.b} y={548} size={126} color={PAPER} r={1}>THIÊN MỤ</Big>
      <Tag shot={d} at={say("ngôi chùa")} until={d.b} world={[PAGODA[0], PAGODA[1] + 41, PAGODA[2]]} size={46} bg={PAPER} far={60}>CHÙA THIÊN MỤ</Tag>
    </>
  );
};

/** line through the tops of the lamps, drawn from the near end to the far one */
const ArcLine: React.FC<{ readonly shot: ShotSpec; readonly at: number; readonly until: number }> = ({ shot, at, until }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const k = ramp(t, at, 0.62), n = 80, pts: string[] = [];
  for (let i = 0; i <= n * k; i++) {
    const u = (i / n) * (NH.N - 1), x = longX(u), p = pj(shot, t, [x, longTop(u)[1] + 1.1, NH.LONG_Z]);
    if (p.x > -300 && p.x < W + 500) pts.push(`${pts.length ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  if (pts.length < 2) return null;
  return <Svg o={win(t, at, until, 0.04)}><path d={pts.join(" ")} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={pts.join(" ")} fill="none" stroke="#fff6e6" strokeWidth={12} strokeLinecap="round" /></Svg>;
};

const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c"), d = shotOf("c3d");
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const lowX = longX(0), low = NH.WALK + longH(lowX), high = NH.WALK + longH(0);
  return (
    <>
      <Tag shot={a} at={B.c3_long} until={a.b} world={[longX(4) - 0.8, NH.WALK + longH(longX(4)) - 1.5, NH.LONG_Z - 1.4]} size={52} bg={RED} fg={PAPER} dir="down" far={90} dx={-290}>ĐÈN HÌNH LỌNG</Tag>
      <Dim shot={b} at={B.c3_thap} until={b.b} a={[lowX + 1.75, NH.WALK, NH.LONG_Z]} b={[lowX + 1.75, low, NH.LONG_Z]} color={RED} width={11} />
      <Big at={B.c3_thap} until={b.b} y={420} size={168} color={GOLD} r={-2}>4,6 m</Big>
      <Dim shot={c} at={B.c3_cao} until={c.b} a={[0, NH.WALK, NH.LONG_Z + 2.1]} b={[0, high, NH.LONG_Z + 2.1]} color={RED} width={11} />
      <Tag shot={c} at={B.c3_cao} until={c.b} world={[0, high - 2.2, NH.LONG_Z - 1.5]} size={92} bg={RED} fg={PAPER} dir="down" far={40} dx={-300}>HƠN 14 m</Tag>
      <ArcLine shot={d} at={B.c3_cung - 0.42} until={d.b} />
      <Big at={B.c3_cung} until={d.b} y={430} size={126} color={PAPER} r={-2}>VÒNG CUNG</Big>
    </>
  );
};

/** lettering on the plate at the foot of a pile */
const Plate: React.FC<{ readonly shot: ShotSpec; readonly i: 0 | 1; readonly at: number; readonly until: number; readonly color: string; readonly size: number; readonly children: string }> = ({ shot, i, at, until, color, size, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <OnBoard shot={shot} face={plateFace(i)} w={840} h={230} style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: win(t, at, until, 0.06, 0.05) }}><div style={{ ...display(size, color), transform: `scale(${0.6 + 0.4 * pop(t, at)})`, paddingTop: size * 0.1 }}>{children}</div></OnBoard>;
};

const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4, a = shotOf("c4a"), b = shotOf("c4b"), c = shotOf("c4c"), d = shotOf("c4d"), e = shotOf("c4e"), f = shotOf("c4f"), g = shotOf("c4g"), h = shotOf("c4h");
  if (t < start - 0.1 || t >= end + 0.5) return null;
  const votes = say("tám nghìn"), fall = smoother(clamp01((t - T_CLOTH[0]) / (T_CLOTH[1] - T_CLOTH[0]))), down = clamp01((fall * fall * 10.5 - 0.95) / 3.1); // the lettering shows only above the upper edge of the falling cloth
  return (
    <>
      <Tag shot={a} at={B.c4_ct} until={a.b} world={[-34, 1, 30]} size={52} bg={PAPER} dir="down" far={190} dx={40}>CỬA BIỂN THUẬN AN</Tag>
      <Pill x={W / 2} y={318} at={say("thông xe kỹ thuật")} until={b.b} size={44} bg={PAPER} fg={INK}>THÔNG XE KỸ THUẬT</Pill>
      <Big at={B.c4_ngay} until={b.b} y={440} size={124} color={GOLD} r={-1}>30/4/2026</Big>
      <Big at={B.c4_dai} until={c.b} y={400} size={176} color={GOLD} r={-2}>2,36 km</Big>
      <Big at={B.c4_do} until={d.b} y={312} size={104} color={PAPER} r={-2}>TRỤ CHỮ A</Big>
      <Pill x={W / 2} y={416} at={say("sơn đỏ")} until={d.b} size={60} bg={RED} fg={PAPER}>SƠN ĐỎ</Pill>
      <Tag shot={e} at={B.c4_tau} until={e.b} world={(q) => [6, 15, -30 + 34 * ((q - e.a) / (e.b - e.a))]} size={54} bg={PAPER} far={250} dx={60}>TÀU 5.000 TẤN</Tag>
      <Pill x={W / 2} y={306} at={B.c4_binhchon} until={f.b} size={44} bg={BLUE} fg={PAPER}>BÌNH CHỌN TÊN CẦU</Pill>
      {t >= votes - 0.1 && t < f.b ? <Big at={votes - 0.1} until={f.b} y={430} size={116} color={GOLD}>{`HƠN ${dots(rollTo(t, say("lượt tham gia"), 8400, 0.95, 3000))}`}</Big> : null}
      <Big at={say("lượt tham gia")} until={f.b} y={546} size={74} color={PAPER}>LƯỢT THAM GIA</Big>
      {([0, 1] as const).map((i) => <React.Fragment key={i}><Plate shot={f} i={i} at={f.a} until={f.b} color="#8a7a68" size={190}>?</Plate><Plate shot={g} i={i} at={g.a} until={B.c4_cuathuan} color="#8a7a68" size={190}>?</Plate></React.Fragment>)}
      <Tag shot={g} at={B.c4_564} until={g.b} world={pileTop(0)} size={112} bg={RED} fg={PAPER} far={46}>56,4%</Tag>
      <Plate shot={g} i={0} at={B.c4_cuathuan} until={g.b} color={RED} size={122}>CỬA THUẬN</Plate>
      <Plate shot={g} i={1} at={B.c4_cuathuan + 0.2} until={g.b} color="#2f7fae" size={108}>THAI DƯƠNG</Plate>
      <Tag shot={g} at={B.c4_cuathuan + 0.2} until={g.b} world={pileTop(1)} size={52} bg="#2f7fae" fg={PAPER} far={40}>43,6%</Tag>
      <Big at={say("Ngày bốn tháng mười") + 0.16} until={h.b} y={340} size={128} color={GOLD} r={-1}>4/11/2026</Big>
      {t >= T_CLOTH[0] && t < h.b ? (
        <OnBoard shot={h} face={signFace()} w={1480} h={310} style={{ clipPath: `inset(0 0 ${(1 - down) * 100}% 0)` }}>
          <div style={{ position: "absolute", inset: 14, border: "9px solid #fff6e6", borderRadius: 24 }} />
          <div style={{ ...display(176, PAPER), height: 310, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 16, boxSizing: "border-box" }}>CẦU CỬA THUẬN</div>
        </OnBoard>
      ) : null}
      <Stamp x={W / 2} y={500} at={B.c4_chinhthuc} until={h.b} size={74} color={RED} r={-3}>TÊN CHÍNH THỨC</Stamp>
    </>
  );
};

const Chapter5: React.FC = () => {
  const t = useT(), { start, end } = CH.c5, a = shotOf("c5a"), stay = end + 0.5; // the last lines stay up to the last frame
  if (t < start - 0.1 || t >= stay) return null;
  return (
    <>
      <Big at={B.c5_do} until={a.b} y={400} size={176} color={PAPER} r={-2}>ĐI ĐÒ</Big>
      <Stamp x={W / 2} y={420} at={B.c5_tram - 0.18} until={say("Bây giờ") - 0.01} size={112} color={RED} r={-4}>HƠN 100 NĂM</Stamp>
      <Big at={B.c5_phut} until={stay} y={360} size={150} color={PAPER} r={-2}>VÀI PHÚT</Big>
      <Big at={say("chạy xe")} until={stay} y={512} size={122} color="#8fd3ff" r={1}>CHẠY XE</Big>
    </>
  );
};

export const Chapters: React.FC = () => <><Chapter1 /><Chapter2 /><Chapter3 /><Chapter4 /><Chapter5 /></>;

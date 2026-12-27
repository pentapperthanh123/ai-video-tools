// EP09 v6 text layer. Everything appears on the word that names it. Map: pack map-story. Charts and counters: pack data-charts.
import React from "react";
import { PanelSizeProvider, RevealProvider } from "@core/layout/Reveal";
import { BarRace, CounterStat, LineReveal } from "@packs/data-charts";
import { MapFrame, mixView, PinMarker, RouteLine } from "@packs/map-story";
import { Big, Bubble, Card, NameBoard, Strike, Tag } from "../../sheet/plus";
import { BLUE, body, box, BROWN, count, display, drift, GOLD, GREEN, H, Ink, OLD, OnBoard, PAPER, Pill, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { pageFace } from "../../three/sets/archive";
import { BOAT_Y } from "../../three/sets/thienMu";
import { ramp } from "../../three/spec";
import { INK, THEME } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_BOOK, T_SAIL, T_YEARS } from "./counts";
import { CHUA, CUA_VIET, LAND, NEAR, RIVERS, THANH_HOA, WAY, WIDE } from "./map";
import { shotOf } from "./shots";
import { CH, say } from "./ui";

/** pack components read the voice time through RevealProvider and their size through PanelSizeProvider */
const Pack: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => <RevealProvider offsetSec={0}><PanelSizeProvider w={w} h={h}>{children}</PanelSizeProvider></RevealProvider>;

/** swaddled baby for the thought of the king */
const Baby: React.FC<{ size?: number }> = ({ size = 176 }) => (
  <svg width={size} height={size} viewBox="0 0 176 176" style={{ display: "block", margin: "0 auto" }}>
    <ellipse cx={88} cy={118} rx={50} ry={48} fill="#f0c04a" stroke={INK} strokeWidth={6} /><path d="M 44 104 Q 88 150 132 104" fill="none" stroke={INK} strokeWidth={5} /><path d="M 52 138 Q 88 112 124 138" fill="none" stroke={RED} strokeWidth={9} />
    <circle cx={88} cy={62} r={40} fill="#ffe0c0" stroke={INK} strokeWidth={6} /><path d="M 82 24 q 10 -16 18 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d="M 68 62 q 7 -8 14 0 M 96 62 q 7 -8 14 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /><path d="M 78 78 q 10 10 20 0" fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

const Chapter1: React.FC = () => {
  const a = shotOf("c1a"), b = shotOf("c1b");
  return (
    <>
      <Big at={B.c1_bay - 0.2} until={a.b} y={374} size={196} color={GOLD} r={-3}>7 NĂM</Big>
      <NameBoard y={572} w={760} size={136} until={a.b} names={[{ at: B.c1_ten - 0.05, text: "THIÊN MỤ", bg: BLUE }]} />
      <Strike at={B.c1_khong + 0.05} until={a.b} x={W / 2} y={582} w={840} r={-8} th={30} />
      <Pill x={W / 2} y={724} at={B.c1_khong + 0.2} until={a.b} size={50} bg={RED}>Không được gọi tên này</Pill>
      <Bubble think shot={b} at={B.c1_con - 0.42} until={b.b} mouth={[-0.45, 11.85, -64.2]} x={748} y={470} w={400} h={350} size={30} gap={60}><Baby size={262} /></Bubble>
    </>
  );
};

/** 1862 to 1869: one tick a year, at its true place on the line */
const SevenYears: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), at = shotOf("c2c").a, n = count(t, T_YEARS);
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={404} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "14px 24px 18px"), width: 880 }}>
      <Pack w={820} h={170}>
        <LineReveal id="ep09-years" theme={THEME} w={820} h={150} size={44} at={at - 0.1} dur={0.2} span={{ from: "y0", to: "y7", at: T_YEARS[0], color: RED }}
          points={Array.from({ length: 8 }, (_, i) => ({ id: `y${i}`, x: 1862 + i, at: i ? T_YEARS[i - 1] + 0.22 : undefined, color: i === 7 ? GREEN : RED, label: i === 0 || i === 7 ? String(1862 + i) : undefined }))} />
      </Pack>
      <div style={{ ...display(66, INK), textAlign: "center" }}>KIÊNG {Math.max(1, n)} NĂM</div>
    </Put>
  );
};

/** how long the three adopted sons reigned, in days: 20-23/7/1883 · 2/12/1883-31/7/1884 · 19/9/1885-28/1/1889 */
const Reigns: React.FC<{ until: number }> = ({ until }) => (
  <Card at={B.c2_vuahet + 0.45} until={until} y={432} w={900} title="Mỗi người ở ngôi bao lâu?" tone={BROWN}>
    <Pack w={850} h={280}>
      <BarRace id="ep09-reigns" theme={THEME} size={44} dur={0.45} rows={[
        { id: "dk", label: "Đồng Khánh", value: 1227, text: "hơn 3 năm", color: GOLD, at: B.c2_vuahet + 0.75 },
        { id: "kp", label: "Kiến Phúc", value: 242, text: "gần 8 tháng", color: GREEN, at: B.c2_vuahet + 1.05 },
        { id: "dd", label: "Dục Đức", value: 3, text: "3 NGÀY", color: RED, at: B.c2_bangay - 0.05, strong: true },
      ]} />
    </Pack>
  </Card>
);

const Chapter2: React.FC = () => {
  const { end } = CH.c2, a = shotOf("c2a"), b = shotOf("c2b"), c = shotOf("c2c"), d = shotOf("c2d");
  return (
    <>
      <Big at={B.c2_1862} until={a.b} y={372} size={176} color={GOLD} r={-3}>1862</Big>
      <Pill x={W / 2} y={504} at={B.c2_vua} until={B.c2_tuoi - 0.06} size={48} bg={RED}>Vua Tự Đức</Pill>
      <Pill x={W / 2} y={504} at={B.c2_tuoi - 0.02} until={a.b} size={48} bg={RED}>Vua Tự Đức, ngoài 30 tuổi</Pill>
      <Bubble think shot={a} at={B.c2_con - 0.55} until={a.b} mouth={[0.1, 11.75, -61.4]} x={780} y={700} w={270} h={236} size={30}><Baby /></Bubble>
      <NameBoard y={392} w={840} size={150} until={b.b} names={[{ at: B.c2_thien - 0.1, text: <><span style={{ color: GOLD }}>THIÊN</span> MỤ</>, sub: "Tên đang dùng", bg: BLUE }, { at: B.c2_linhmu - 0.12, text: <><span style={{ color: GOLD }}>LINH</span> MỤ</>, sub: "Tên mới, năm 1862", bg: RED }]} />
      <Strike at={B.c2_doi - 0.05} until={B.c2_linhmu - 0.02} x={372} y={412} w={380} r={-6} />
      <Pill x={W / 2} y={574} at={B.c2_thien + 0.1} until={B.c2_so - 0.06} size={50} bg={INK}>Thiên = Trời</Pill>
      <Pill x={W / 2} y={574} at={B.c2_so} until={B.c2_linhmu - 0.1} size={48} bg={INK}>Sợ phạm tới Trời</Pill>
      <Pill x={W / 2} y={574} at={B.c2_linhthieng} until={b.b} size={50} bg={GOLD} fg={INK}>= Bà mụ linh thiêng</Pill>
      <SevenYears until={B.c2_lai - 0.34} />
      <NameBoard y={400} w={840} size={150} until={c.b} names={[{ at: B.c2_lai - 0.3, text: "THIÊN MỤ", sub: "1869: dùng lại tên cũ", bg: BLUE }]} />
      <Big at={B.c2_hoi - 0.2} until={B.c2_khong - 0.12} y={400} size={132} color={PAPER} r={-3}>CÒN CON CÁI?</Big>
      <Stamp x={W / 2} y={392} at={B.c2_khong} until={B.c2_ba - 0.16} size={84} color={RED} r={-4}>KHÔNG CÓ CON RUỘT</Stamp>
      <Big at={B.c2_ba - 0.05} until={d.b} y={382} size={132} color={PAPER} r={-2}>3 NGƯỜI CHÁU</Big>
      <Pill x={W / 2} y={510} at={B.c2_nuoi} until={d.b} size={50} bg={GREEN}>Nhận làm con nuôi</Pill>
      <Big at={say("Lạ là") - 0.05} until={B.c2_vuahet + 0.38} y={392} size={150} color={PAPER} r={-3}>CẢ BA…</Big>
      <Reigns until={end} />
    </>
  );
};

const Chapter3: React.FC = () => {
  const { start, end } = CH.c3, a = shotOf("c3a"), b = shotOf("c3b"), c = shotOf("c3c");
  return (
    <>
      <Big at={start + 0.4} until={say("Chuyện kể") - 0.1} y={400} size={138} color={GOLD} r={-3}>BÀ MỤ LÀ AI?</Big>
      <Pill x={W / 2} y={316} at={say("Chuyện kể")} until={B.c3_chanchua - 0.45} size={46} bg={BROWN}>Chuyện kể rằng…</Pill>
      <Tag shot={a} at={B.c3_hakhe} until={a.b} world={[0.4, 9.6, 14.2]} size={62} far={150} dx={60} bg={GREEN} fg={PAPER}>ĐỒI HÀ KHÊ</Tag>
      <Tag shot={b} at={B.c3_aodo} until={B.c3_chanchua - 0.45} world={[0.35, 10.62, 12.9]} size={46} dir="up" far={28} dx={265} bg={RED} fg={PAPER}>ÁO ĐỎ</Tag>
      <Tag shot={b} at={B.c3_quanluc} until={B.c3_chanchua - 0.45} world={[-0.1, 9.45, 12.9]} size={52} far={10} dx={-260} bg={GREEN} fg={PAPER}>QUẦN LỤC</Tag>
      <Bubble shot={b} at={B.c3_chanchua - 0.4} until={b.b} mouth={[0.02, 11.78, 12.9]} x={W / 2} y={530} w={820} h={215} size={56} gap={48} maxTail={115}>Rồi sẽ có vị <span style={{ color: RED }}>chân chúa</span><br />tới đây lập chùa</Bubble>
      <Big at={B.c3_1601 - 0.15} until={c.b} y={378} size={190} color={GOLD} r={-3}>1601</Big>
      <Pill x={W / 2} y={514} at={say("chúa Nguyễn Hoàng")} until={B.c3_dung - 0.12} size={48} bg={RED}>Chúa Nguyễn Hoàng</Pill>
      <Pill x={W / 2} y={514} at={B.c3_dung - 0.08} until={c.b} size={52} bg={RED}>Cho dựng chùa</Pill>
      <NameBoard y={392} w={840} size={150} until={end} names={[{ at: B.c3_thienmu - 0.05, text: "THIÊN MỤ", sub: "Chúa đặt tên chùa", bg: BLUE }]} />
      <Pill x={W / 2} y={574} at={B.c3_nghia} until={end} size={50} bg={GOLD} fg={INK}>= Bà mụ nhà trời</Pill>
    </>
  );
};

/** a page of the book, 480 x 660 px laid on the 3D paper */
const Page: React.FC<{ side: -1 | 1; at: number; children: React.ReactNode }> = ({ side, at, children }) => {
  const t = useT(), shot = shotOf("c4b");
  if (t < at || t >= shot.b) return null;
  return <OnBoard shot={shot} face={pageFace(side)} w={480} h={660} style={{ padding: 34, textAlign: "center", opacity: win(t, at, shot.b + 1, 0.2) }}>{children}</OnBoard>;
};

const Boat: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(0 -1.6) rotate(${drift(t, 4, 1.3)}) scale(1.35)`} stroke={INK} strokeWidth={0.45} strokeLinejoin="round">
    <path d="M -4.6 0.6 Q 0 3.4 4.8 0.2 L 3.6 2.6 Q 0 4.4 -3.4 2.6 Z" fill="#8a5a32" /><path d="M 0 1.6 L 0 -7" fill="none" strokeWidth={0.6} /><path d="M 0.4 -6.6 Q 4.6 -3.4 3.6 0.4 L 0.4 0.6 Z" fill="#f4e3bf" /><path d="M -0.4 -5.6 Q -3.6 -3 -2.8 0.4 L -0.4 0.6 Z" fill="#e8cf9c" /><path d="M 0 -7 L -2.4 -6.2 L 0 -5.5 Z" fill={RED} />
  </g>
);

/** 1555: the temple is there, the lord is not. 1558: he comes by sea. */
const SeaWay: React.FC = () => {
  const t = useT(), s = shotOf("c4d");
  if (t < s.a || t >= s.b) return null;
  const view = mixView(NEAR, WIDE, ramp(t, B.c4_1558 - 0.35, 0.9)), old = t < B.c4_1558 + 0.42;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Pack w={W} h={H}>
        <MapFrame id="ep09-map" theme={THEME} view={view} land={LAND} rivers={RIVERS} sea="#a9d8e6" ground="#f0dcab">
          <RouteLine id="ep09-way" points={WAY} at={T_SAIL[0]} dur={T_SAIL[1] - T_SAIL[0]} color={RED} head={() => <Boat t={t} />} />
          <PinMarker id="ep09-pin-chua" place={CHUA} label="Chùa Thiên Mụ" sub={old ? "đã có trong sách" : undefined} at={s.a + 0.2} color={GREEN} side="left" sizeRatio={0.05} />
          {t >= T_SAIL[0] ? <PinMarker id="ep09-pin-th" place={THANH_HOA} label="Thanh Hóa" at={T_SAIL[0] - 0.1} color={BROWN} side="below" sizeRatio={0.05} /> : null}
          {t >= T_SAIL[1] - 0.2 ? <PinMarker id="ep09-pin-cv" place={CUA_VIET} label="Cửa Việt" at={T_SAIL[1]} color={RED} side="left" sizeRatio={0.042} /> : null}
        </MapFrame>
      </Pack>
      <Big at={s.a + 0.1} until={B.c4_1558 + 0.4} y={400} size={196} color={GOLD} r={-3}>1555</Big>
      <Stamp x={W / 2} y={590} at={B.c4_chua} until={B.c4_1558 - 0.1} size={78} color={RED} r={-3}>CHÚA CHƯA VÀO</Stamp>
      <Big at={B.c4_1558 + 0.42} until={s.b} x={760} y={430} size={180} color={GOLD} r={-3}>1558</Big>
      <Pill x={760} y={560} at={B.c4_1558 + 0.6} until={s.b} size={44} bg={RED}>3 năm sau</Pill>
      <Put x={40} y={H - 330} ax={0} o={0.9} style={{ ...body(28, INK), background: "rgba(255,246,230,0.8)", borderRadius: 12, padding: "4px 16px" }}>Bản đồ minh họa</Put>
    </div>
  );
};

const Chapter4: React.FC = () => {
  const t = useT(), { end } = CH.c4, a = shotOf("c4a"), c = shotOf("c4c"), e = shotOf("c4e"), brown = "#5a3426";
  const line = (y: number, w: number) => <div key={y} style={{ position: "absolute", left: 60 + (360 - w) / 2, top: y, width: w, height: 9, borderRadius: 5, background: brown, opacity: 0.28 }} />;
  return (
    <>
      <Stamp x={W / 2} y={420} at={B.c4_khong} until={a.b} size={112} color={RED} r={-5}>KHÔNG KHỚP!</Stamp>
      <Page side={-1} at={T_BOOK[0] + 0.45}>
        <div style={{ position: "absolute", inset: 22, border: `8px solid ${brown}` }} />
        <div style={{ ...display(96, brown), lineHeight: 1.08, marginTop: 54, whiteSpace: "normal" }}>Ô CHÂU CẬN LỤC</div>
        <div style={{ ...body(40, brown), marginTop: 26, opacity: ramp(t, say("cuốn sách soạn"), 0.22) }}>Soạn năm</div>
        <div style={{ ...display(128, RED), lineHeight: 1, opacity: ramp(t, B.c4_1555, 0.2), transform: `scale(${0.6 + 0.4 * pop(t, B.c4_1555)})` }}>1555</div>
      </Page>
      <Page side={1} at={T_BOOK[1] + 0.55}>
        {[70, 108, 146].map((y, i) => line(y, 330 - i * 40))}
        <div style={{ position: "absolute", left: 24, right: 24, top: 196, background: `linear-gradient(90deg, rgba(246,196,69,0.75) ${100 * ramp(t, B.c4_muc, 0.45)}%, rgba(246,196,69,0) ${100 * ramp(t, B.c4_muc, 0.45)}%)`, borderRadius: 14, padding: "14px 0 6px" }}>
          <div style={{ ...display(66, RED), opacity: ramp(t, B.c4_muc - 0.05, 0.2) }}>THIÊN MỤ TỰ</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 316, ...body(42, brown), opacity: ramp(t, B.c4_tuc, 0.2) }}>= Chùa Thiên Mụ</div>
        {[430, 468, 506, 544].map((y, i) => line(y, 340 - i * 36))}
      </Page>
      <Big at={B.c4_1555} until={say("đã có mục") + 0.1} y={362} size={186} color={GOLD} r={-3}>1555</Big>
      <Stamp x={W / 2} y={372} at={B.c4_muc + 0.02} until={shotOf("c4b").b} size={92} color={GREEN} r={-3}>ĐÃ CÓ TÊN CHÙA</Stamp>
      <Pill x={W / 2} y={318} at={c.a + 0.15} until={c.b} size={46} bg={BROWN}>Sách tả ngôi chùa</Pill>
      <Tag shot={c} at={B.c4_nui - 0.05} until={c.b} world={[0, 14.4, 0]} size={60} far={70} dx={0} bg={GREEN} fg={PAPER}>TRÊN ĐỈNH NÚI</Tag>
      <Tag shot={c} at={B.c4_song - 0.35} until={c.b} world={[4.2, BOAT_Y - 0.4, 54]} size={60} far={70} dx={-60} bg={BLUE} fg={PAPER}>DƯỚI: DÒNG SÔNG</Tag>
      <SeaWay />
      <Card at={e.a + 0.1} until={end} y={468} w={900} title="Từ cuốn sách tới lúc chúa dựng chùa" tone={BLUE}>
        <Pack w={850} h={330}>
          <div style={{ height: 150 }}><CounterStat id="ep09-46" theme={THEME} value={46} unit="năm" size={150} color={RED} at={B.c4_46 + 0.2} dur={0.9} /></div>
          <LineReveal id="ep09-axis" theme={THEME} w={850} h={170} size={48} at={e.a + 0.25} dur={0.5} span={{ from: "a", to: "c", at: B.c4_46 - 0.55, color: RED }}
            points={[{ id: "a", x: 1555, label: "1555", sub: "sách", color: GREEN, at: e.a + 0.35 }, { id: "c", x: 1601, label: "1601", sub: "dựng chùa", color: RED, at: say("chúa dựng chùa") }]} />
        </Pack>
      </Card>
      <Stamp x={W / 2} y={800} at={B.c4_roi - 0.05} until={end} size={88} color={GREEN} r={-3}>ĐÃ CÓ CHÙA RỒI</Stamp>
    </>
  );
};

const Chapter5: React.FC = () => {
  const { start } = CH.c5, end = CH.c5.end + 1, a = shotOf("c5a"), b = shotOf("c5b");
  return (
    <>
      <Big at={start + 0.35} until={B.c5_khong - 0.35} y={400} size={150} color={GOLD} r={-3}>AI DỰNG?</Big>
      <Stamp x={W / 2} y={400} at={B.c5_khong - 0.3} until={say("Có tài liệu") - 0.05} size={96} color={RED} r={-4}>SÁCH KHÔNG NÓI</Stamp>
      <Pill x={W / 2} y={400} at={say("Có tài liệu")} until={say("vốn là chùa") - 0.06} size={56} bg={BROWN}>Có tài liệu cho rằng…</Pill>
      <Card at={say("vốn là chùa") - 0.12} until={a.b} y={410} w={880} title="Có tài liệu cho rằng" tone={BROWN}>
        <CardLine at={say("vốn là chùa") - 0.1}>CHÙA CỦA NGƯỜI CHĂM?</CardLine>
      </Card>
      <Bubble shot={b} at={say("người Huế") - 0.05} until={b.b} mouth={[-1.25, 4.75, 47.3]} x={285} y={1090} w={400} h={146} size={58} gap={44} maxTail={90} bg={BLUE} fg={PAPER}>Thiên Mụ</Bubble>
      <Bubble shot={b} at={say("vẫn gọi")} until={b.b} mouth={[1.3, 4.75, 47.1]} x={755} y={1090} w={370} h={146} size={58} gap={44} maxTail={90} bg={RED} fg={PAPER}>Linh Mụ</Bubble>
      <Pill x={W / 2} y={340} at={B.c5_haiten - 0.1} until={b.b} size={52} bg={INK}>Cả hai tên vẫn được gọi</Pill>
      <Big at={B.c5_ban} until={end} y={340} size={118} color={PAPER} r={-2}>BẠN QUEN GỌI</Big>
      <NameBoard x={252} y={500} w={430} size={96} r={-2} until={end} names={[{ at: B.c5_tm - 0.05, text: "THIÊN MỤ", bg: BLUE }]} />
      <NameBoard x={828} y={500} w={430} size={96} r={2} until={end} names={[{ at: B.c5_lm - 0.05, text: "LINH MỤ", bg: RED }]} />
      <Put x={W / 2} y={502} o={win(useT(), B.c5_lm - 0.25, end, 0.08, 0.14)} s={0.5 + 0.5 * pop(useT(), B.c5_lm - 0.25)}><Ink size={56} color={GOLD}>hay</Ink></Put>
    </>
  );
};
const CardLine: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const t = useT();
  return <div style={{ ...display(70, RED), textAlign: "center", padding: "10px 0 2px", opacity: ramp(t, at, 0.18), transform: `scale(${0.8 + 0.2 * pop(t, at)})`, background: OLD, borderRadius: 14 }}>{children}</div>;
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

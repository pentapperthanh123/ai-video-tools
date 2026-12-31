// EP13 (Hồ Thủy Tiên): lớp chữ. Mỗi lúc một ý, chữ hiện đúng lúc từ đó được đọc và mất trước khi hình cắt.
// Nhãn, thước đo, con dấu bám vào vật thật trong cảnh; không lặp nguyên câu đang đọc.
import React from "react";
import { Img, staticFile } from "remotion";
import { body, box, Dim, display, GOLD, GREEN, H, Ink, News, OnBoard, PAPER, Pill, pj, pop, Put, ramp, RED, Stamp, Svg, useT, W, win } from "../../sheet/kit";
import { Arrow, Big, Bubble, dots, Mark, rollTo, Tag } from "../../sheet/plus";
import { camEase, clamp01, type ShotSpec, type V3 } from "../../three/spec";
import { CROCS, GATE_FACE, headAt, SPINE } from "../../three/sets/hoThuyTienStory";
import { INK } from "../../tokens";
import { SHOT, T } from "./shots";
import { say } from "./ui";

const TOP = 312, SUB = 416;
/** chữ biến mất ngay trước nhát cắt */
const out = (s: ShotSpec) => s.b - 0.05;

/** thước dây bò dọc sống lưng rồng */
const Tape: React.FC<{ readonly shot: ShotSpec; readonly at: number; readonly dur: number }> = ({ shot, at, dur }) => {
  const t = useT();
  if (t < at || t >= shot.b) return null;
  const k = ramp(t, at, dur) * (SPINE.length - 1), n = 70, on = (q: number): V3 => { const i = Math.min(SPINE.length - 2, Math.floor(q)), f = q - i, a = SPINE[i], b = SPINE[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  const p = Array.from({ length: n + 1 }, (_, i) => pj(shot, t, on((i / n) * k))), d = p.map((q, i) => `${i ? "L" : "M"} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" "), e = p[n];
  return <Svg o={win(t, at, shot.b, 0.05, 0.1)}><path d={d} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={GOLD} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={INK} strokeWidth={13} strokeDasharray="4 22" /><circle cx={e.x} cy={e.y} r={17} fill={RED} stroke={INK} strokeWidth={7} /></Svg>;
};

/** số chạy lên rồi dừng đúng lúc đọc xong con số */
const Roll: React.FC<{ readonly at: number; readonly land: number; readonly until: number; readonly to: number; readonly from?: number; readonly pre?: string; readonly post: string; readonly y?: number; readonly size?: number; readonly color?: string }> = ({ at, land, until, to, from = 0, pre = "", post, y = TOP, size = 118, color = GOLD }) => {
  const t = useT();
  return <Big y={y} at={at} until={until} size={size} color={color} r={-2}>{pre}{dots(rollTo(t, land, to, land - at, from))}{post}</Big>;
};

/** màn hình tin tức: chỉ có tên đài bằng chữ thường, không dùng logo */
const Tv: React.FC<{ readonly at: number; readonly until: number; readonly x: number; readonly y: number; readonly r: number; readonly name: string }> = ({ at, until, x, y, r, name }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.06, 0.1)} s={0.5 + 0.5 * pop(t, at, 11, 220)} r={r} style={{ ...box("#2b2f3a", PAPER, "14px"), width: 440 }}>
      <div style={{ position: "relative", height: 250, borderRadius: 12, overflow: "hidden", border: `5px solid ${INK}` }}>
        <Img src={staticFile("ep13/rong_bo_hoang.jpg")} style={{ position: "absolute", left: "-4%", top: -60 - 8 * (t - at), width: "108%" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "rgba(29,27,34,0.88)", padding: "8px 16px 6px", display: "flex", alignItems: "center", gap: 14 }}>
          <span style={display(56, PAPER)}>{name}</span><span style={body(27, GOLD)}>đưa tin</span>
        </div>
      </div>
    </Put>
  );
};

/** báo Mỹ 1/2016: tựa thật của bài viết, dòng dịch được tô khi đọc tới */
const Paper2016: React.FC = () => {
  const t = useT(), s = SHOT.bao, at = say("báo Mỹ"), mark = say("không dành"), until = out(s);
  if (t < at || t >= until) return null;
  const k = pop(t, at, 13, 150), hl = ramp(t, mark, 0.75);
  return (
    <Put x={W / 2} y={600 - 420 * (1 - Math.min(1, k))} o={win(t, at, until, 0.06, 0.12)} s={0.7 + 0.3 * k} r={-2.5 + 16 * (1 - k) + 0.5 * Math.sin(t * 1.6)}>
      <News w={850} head="Huffington Post" date="Mỹ · tháng 1/2016">
        <div style={{ height: 262, overflow: "hidden", border: `5px solid ${INK}`, borderRadius: 8, position: "relative" }}>
          <Img src={staticFile("ep13/rong_bo_hoang.jpg")} style={{ position: "absolute", left: 0, top: -150 - 14 * (t - at), width: "100%", filter: "grayscale(0.85) contrast(1.1)" }} />
        </div>
        <div style={{ ...body(33, "#5b4d55"), marginTop: 14, lineHeight: 1.2 }}>“This Abandoned Waterpark In Vietnam Is Not For The Faint Of Heart”</div>
        <div style={{ ...display(50, INK), marginTop: 14, whiteSpace: "nowrap", lineHeight: 1.14 }}>
          <span style={{ backgroundImage: `linear-gradient(${GOLD}, ${GOLD})`, backgroundRepeat: "no-repeat", backgroundSize: `${hl * 100}% 78%`, backgroundPosition: "0 60%" }}>Không dành cho người yếu tim</span>
        </div>
      </News>
    </Put>
  );
};
/** nhịp tim đập dồn khi đọc tới "yếu tim" */
const Pulse: React.FC = () => {
  const t = useT(), at = say("người yếu tim"), until = out(SHOT.bao);
  if (t < at || t >= until) return null;
  const beat = 1 + 0.2 * Math.abs(Math.sin((t - at) * 11));
  return <Put x={815} y={980} w={150} o={win(t, at, until, 0.05, 0.1)} s={beat * pop(t, at, 10, 240)} r={10}><svg width={150} height={140} viewBox="0 0 100 92" style={{ overflow: "visible" }}><path d="M50 88 C 8 56 2 34 12 18 C 24 0 44 6 50 24 C 56 6 76 0 88 18 C 98 34 92 56 50 88 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M20 44 h16 l7 -15 l11 30 l8 -15 h18" fill="none" stroke={PAPER} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg></Put>;
};

/** khung ngắm của máy quay */
const Rec: React.FC = () => {
  const t = useT(), s = SHOT.quay, a = s.a + 0.12;
  if (t < a || t >= s.b) return null;
  const c = (x: number, y: number, sx: number, sy: number) => `M ${x + sx * 92} ${y} H ${x} V ${y + sy * 92}`, L = 64, R = W - 64, Y0 = 470, Y1 = 1500;
  const d = [c(L, Y0, 1, 1), c(R, Y0, -1, 1), c(L, Y1, 1, -1), c(R, Y1, -1, -1)].join(" "), sec = Math.floor((t - a) * 30);
  return (
    <>
      <Svg><path d={d} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d={d} fill="none" stroke={PAPER} strokeWidth={8} strokeLinecap="round" /></Svg>
      <Put x={104} y={536} ax={0} style={{ ...body(38, PAPER), display: "flex", alignItems: "center", gap: 14 }}><span style={{ width: 28, height: 28, borderRadius: 20, background: Math.floor(t * 2.6) % 2 ? "#7a2a24" : RED, border: `4px solid ${INK}` }} />REC 00:0{Math.floor(sec / 30)}:{String(sec % 30).padStart(2, "0")}</Put>
    </>
  );
};

/** câu hỏi cuối: vạch chia hai thời kỳ trượt theo từng vế được đọc. Trả về x của vạch trên tờ 1080 px */
export const splitX = (t: number): number => {
  const a = T.hoi, m = say("rêu phong hay"), n = say("sáng đẹp"), z = say("bây giờ");
  const go = (from: number, to: number, at: number, d: number) => from + (to - from) * camEase(clamp01((t - at) / d));
  if (t < m) return go(W + 30, 540, a - 0.05, 0.6);
  if (t < n) return go(540, 800, m, 0.42);
  if (t < z) return go(800, 290, n, 0.5);
  return go(290, 540, z, 0.5) + 14 * Math.sin((t - z) * 2.4) * clamp01((t - z - 0.4) / 0.4);
};
const Ask: React.FC = () => {
  const t = useT(), a = T.hoi, m = say("rêu phong hay"), n = say("sáng đẹp");
  if (t < a) return null;
  const x = splitX(t), tab = (at: number, cx: number, bg: string, fg: string, no: string, name: string) => (t < at ? null : (
    <Put x={cx} y={1390} s={0.5 + 0.5 * pop(t, at, 11, 220)} style={{ ...box(bg, fg, "12px 20px 8px"), textAlign: "center", width: 372 }}><div style={display(50, fg)}>{name}</div><div style={body(29, fg)}>bình luận số {no}</div></Put>));
  return (
    <>
      <Svg><line x1={x} y1={-10} x2={x} y2={H + 10} stroke={INK} strokeWidth={26} /><line x1={x} y1={-10} x2={x} y2={H + 10} stroke={PAPER} strokeWidth={12} />
        <g transform={`translate(${x} 1130)`}><circle r={54} fill={PAPER} stroke={INK} strokeWidth={10} /><path d="M -14 -20 L -34 0 L -14 20 M 14 -20 L 34 0 L 14 20" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g></Svg>
      <Big y={TOP} at={say("Bạn thích")} until={999} size={88} color={GOLD} r={-1}>BẠN THÍCH BÊN NÀO?</Big>
      {tab(m, 246, "#4a5a4a", PAPER, "1", "RÊU PHONG")}
      {tab(n, 706, GOLD, INK, "2", "SÁNG ĐẸP")}
    </>
  );
};

/** bốn năm im ắng lật nhanh rồi dừng ở 2016 */
const Years: React.FC = () => {
  const t = useT(), s = SHOT.quen, a = s.a + 0.1, hit = say("mười sáu") - 0.12, until = out(s), i = Math.min(4, Math.floor((t - a) / ((hit - a - 0.5) / 5))), y = t >= hit ? 2016 : 2011 + Math.max(0, i);
  if (t < a || t >= until) return null;
  const at = t >= hit ? hit : a + Math.max(0, i) * ((hit - a - 0.5) / 5), k = pop(t, at, 14, 260);
  return <Put x={W / 2} y={TOP + 26} o={win(t, a, until, 0.08, 0.1)} s={t >= hit ? 0.8 + 0.4 * k : 0.86 + 0.14 * k} r={t >= hit ? -3 : 0}><Ink size={150} color={t >= hit ? GOLD : "#cfd6de"}>{y}</Ink></Put>;
};

/** biển trên cổng đổi tên chủ đúng lúc tờ giấy sang tay */
const Owner: React.FC = () => {
  const t = useT(), s = SHOT.sangTen, turn = say("đổi chủ") + 0.4, u = clamp01((t - turn + 0.15) / 0.3), now = u >= 0.5;
  return (
    <OnBoard shot={s} face={GATE_FACE} w={820} h={170} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...display(118, now ? GOLD : PAPER), transform: `scaleY(${Math.max(0.05, Math.abs(Math.cos(Math.PI * u)))})`, paddingTop: 14, WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{now ? "CHỦ MỚI" : "CHỦ CŨ"}</div>
    </OnBoard>
  );
};

export const Chapters: React.FC = () => {
  const t = useT(), s = SHOT, giu = T.giu, mouth = headAt(0.4, 4.4, -0.2);
  return (
    <>
      {/* c1 */}
      <Dim shot={s.do} at={say("cao hai mươi") + 0.05} a={[-11.6, 0.1, 3]} b={[-11.6, 20, 3]} width={9} color={GOLD} />
      <Roll at={say("cao hai mươi")} land={say("mét")} until={say("dài năm mươi") - 0.02} to={20} pre="CAO " post=" M" />
      <Tape shot={s.do} at={say("dài năm mươi")} dur={0.75} />
      <Roll at={say("dài năm mươi")} land={say("mét này")} until={out(s.do)} to={50} from={20} pre="DÀI " post=" M" />
      <Big y={TOP} at={say("đồi thông")} until={out(s.doi)} size={84} r={-1}>GIỮA ĐỒI THÔNG HUẾ</Big>
      <Big y={TOP} at={say("nổi tiếng thế giới")} until={out(s.hoang)} size={86} color={GOLD} r={-1}>NỔI TIẾNG THẾ GIỚI</Big>
      <Stamp x={W / 2} y={440} at={say("bị bỏ hoang")} until={out(s.hoang)} size={76} r={-3}>VÌ BỊ BỎ HOANG</Stamp>

      {/* c2 */}
      <Big y={TOP} at={say("công viên nước")} until={out(s.banDo)} size={92} color={GOLD} r={-1}>HỒ THỦY TIÊN</Big>
      <Tag shot={s.banDo} at={say("công viên nước") + 0.15} until={out(s.banDo)} world={[0.5, 20, 1]} size={40} far={46}>THỦY CUNG RỒNG</Tag>
      <Tag shot={s.banDo} at={say("hồ Thủy Tiên")} until={out(s.banDo)} world={[-50, 7, 4]} size={40} far={60}>SÂN KHẤU</Tag>
      <Tag shot={s.banDo} at={say("trên đồi")} until={out(s.banDo)} world={[46, 12, 8]} size={40} far={50}>MÁNG TRƯỢT</Tag>
      <Pill x={W / 2} y={SUB} at={say("rộng gần")} until={out(s.banDo)} size={44} bg={GREEN}>Rộng gần 50 héc-ta</Pill>
      <Big y={TOP} at={say("Năm hai nghìn không trăm linh một")} until={T.do70 - 0.04} size={104} r={-1}>NĂM 2001</Big>
      <Roll at={T.do70} land={say("tỷ đồng xây") + 0.1} until={out(s.tien)} to={70} post=" TỶ ĐỒNG" />
      <Pill x={W / 2} y={SUB + 12} at={say("hiện đại")} until={out(s.tien)} size={42}>Hiện đại bậc nhất Huế thời đó</Pill>
      <Big y={TOP} at={say("mở cửa")} until={say("có sân khấu")} size={104} color={GOLD} r={-1}>2004 · MỞ CỬA</Big>
      <Roll at={say("sân khấu nhạc")} land={say("rưỡi chỗ") + 0.12} until={out(s.khanDai)} to={2500} from={1000} post=" CHỖ" />
      <Big y={TOP} at={say("máng trượt nước")} until={out(s.mang)} size={90} color={GOLD} r={2}>MÁNG TRƯỢT NƯỚC</Big>
      <Big y={TOP} at={say("khách thưa")} until={say("lỗ nặng") - 0.04} size={92} r={-1}>KHÁCH THƯA DẦN</Big>
      <Big y={TOP} at={say("lỗ nặng")} until={out(s.vang)} size={126} color={RED} r={-3}>LỖ NẶNG</Big>
      <Arrow at={say("lỗ nặng")} until={out(s.vang)} x0={230} y0={470} x1={820} y1={760} bend={-70} color={RED} th={26} />
      <Owner />
      <Big y={TOP} at={say("năm hai nghìn không trăm linh tám")} until={out(s.sangTen)} size={92} color={GOLD} r={-1}>NĂM 2008</Big>
      <Big y={TOP} at={say("hai nghìn không trăm mười một")} until={out(s.khoaCong)} size={104} color={GOLD} r={-1}>NĂM 2011</Big>
      <Stamp x={W / 2} y={446} at={T.dong} until={out(s.khoaCong)} size={70} r={-3}>ĐÓNG CỬA BỎ HOANG</Stamp>

      {/* c3 */}
      <Big y={TOP} at={say("tòa thủy cung")} until={out(s.baTang)} size={86} color={GOLD} r={-1}>THỦY CUNG 3 TẦNG</Big>
      {([[3.0, "TẦNG 1", 3.0], [6.7, "TẦNG 2", 3.2], [9.3, "TẦNG 3", 2.4]] as const).map(([y, name, x], i) => <Tag key={name} shot={s.baTang} at={say("tòa thủy cung") - 0.05 + i * 0.2} until={out(s.baTang)} world={[-x, y, 2.4]} size={42} far={14} dx={-90}>{name}</Tag>)}
      <Big y={TOP} at={say("cầu thang xoắn")} until={out(s.thang)} size={84} color={GOLD} r={1}>TRONG BỤNG RỒNG</Big>
      <Pill x={W / 2} y={SUB} at={say("Bạn có thể")} until={out(s.ham)} size={36}>Chuyện hồi còn vào trong được</Pill>
      <Big y={TOP} at={say("hàm răng")} until={out(s.ham)} size={86} color={GOLD} r={-1}>RA TỚI HÀM RỒNG</Big>
      <Big y={TOP} at={say("Hơn chục năm")} until={out(s.re)} size={82} r={-1}>HƠN CHỤC NĂM SAU…</Big>
      <Big y={TOP} at={say("ba con cá sấu")} until={out(s.caSau)} size={104} color={GOLD} r={-2}>3 CON CÁ SẤU</Big>
      {CROCS.map((c, i) => <Tag key={i} shot={s.caSau} at={say("ba con cá sấu") + 0.12 + i * 0.22} until={out(s.caSau)} world={[c[0], 2.5, c[2]]} size={48} far={36} bg={RED} fg={PAPER}>{i + 1}</Tag>)}
      <Big y={TOP} at={say("kiểm lâm")} until={out(s.kiemLam)} size={84} color={GOLD} r={-1}>KIỂM LÂM DI DỜI</Big>

      {/* c4 */}
      <Years />
      <Paper2016 />
      <Pulse />
      <Tv at={say("Bê Bê Xê")} until={out(s.phongVien)} x={290} y={470} r={-4} name="BBC" />
      <Tv at={say("Xê En En")} until={out(s.phongVien)} x={786} y={560} r={3} name="CNN" />
      <Big y={TOP} at={say("ca nhạc quốc")} until={out(s.bay)} size={96} color={GOLD} r={-1}>MV QUỐC TẾ</Big>
      <Pill x={W / 2} y={SUB + 176} at={say("bay sang")} until={out(s.bay)} size={42}>Bay sang tận Huế để quay</Pill>
      <Rec />
      <Big y={TOP} at={say("con rồng rêu phong")} until={out(s.quay)} size={84} color={GOLD} r={-1}>BỐI CẢNH: RỒNG RÊU</Big>

      {/* c5 */}
      <Big y={TOP} at={say("Đầu năm")} until={out(s.taDen)} size={100} color={GOLD} r={-1}>ĐẦU NĂM 2024</Big>
      <Pill x={W / 2} y={SUB + 6} at={say("đơn vị trúng")} until={out(s.taDen)} size={42}>Đơn vị trúng đấu giá lên tiếng</Pill>
      <Stamp x={W / 2} y={350} at={say("phá dỡ con")} until={out(s.pha)} size={88} r={-3}>PHÁ DỠ SAU TẾT</Stamp>
      <Big y={TOP} at={say("Giáp Thìn")} until={out(s.namRong)} size={82} color={GOLD} r={-1}>2024 = NĂM CON RỒNG</Big>
      <Bubble shot={s.namRong} at={say("năm con rồng")} until={out(s.namRong)} mouth={mouth} x={690} y={1330} w={560} h={150} size={52} gap={60}>Ơ, năm của tôi mà?</Bubble>
      <Bubble shot={s.danTiec} at={say("tiếc quá")} until={say("cuối cùng") + 0.35} mouth={[-0.6, 4.2, 29]} x={360} y={1010} w={420} h={130} size={58}>Tiếc quá!</Bubble>
      <Stamp x={W / 2} y={350} at={giu} until={out(s.danTiec)} size={96} color={GREEN} r={-3}>GIỮ LẠI RỒNG!</Stamp>
      <Big y={TOP} at={say("chỉ dỡ")} until={out(s.nhaCu)} size={92} r={-1}>CHỈ DỠ NHÀ CŨ</Big>

      {/* c6 */}
      <Roll at={say("chi khoảng")} land={say("tỷ đồng chỉnh") + 0.08} until={out(s.chiTien)} to={20} pre="KHOẢNG " post=" TỶ" size={108} />
      <Big y={TOP} at={say("hơn hai cây")} until={out(s.latDa)} size={92} color={GOLD} r={-1}>HƠN 2 KM ĐƯỜNG ĐÁ</Big>
      <Big y={TOP} at={say("lắp đèn")} until={say("miễn phí") - 0.04} size={96} r={-1}>THẮP ĐÈN</Big>
      <Big y={TOP} at={say("miễn phí")} until={out(s.thapDen)} size={118} color={GOLD} r={-2}>MIỄN PHÍ!</Big>
      <Big y={TOP} at={say("dạo quanh")} until={out(s.dao)} size={84} color={GOLD} r={-1}>DẠO HỒ, CHỤP ẢNH</Big>
      <Big y={TOP} at={say("đừng leo")} until={out(s.dungLeo)} size={96} color={RED} r={-1}>ĐỪNG LEO LÊN RỒNG</Big>
      <Mark at={say("leo trèo")} until={out(s.dungLeo)} x={250} y={600} ok={false} size={150} />
      <Big y={TOP} at={say("Đổ bảy mươi", 1)} until={out(s.vangTanh)} size={112} color={GOLD} r={-1}>ĐỔ 70 TỶ…</Big>
      <Big y={SUB + 24} at={say("vắng tanh")} until={out(s.vangTanh)} size={92} r={2}>VẮNG TANH</Big>
      <Big y={TOP} at={say("bỏ hoang hơn")} until={say("kéo khách") - 0.04} size={100} r={-1}>BỎ HOANG…</Big>
      <Big y={TOP} at={say("kéo khách")} until={out(s.keoKhach)} size={92} color={GOLD} r={1}>KHÁCH TÌM TỚI!</Big>
      {t >= T.hoi ? <Ask /> : null}
    </>
  );
};

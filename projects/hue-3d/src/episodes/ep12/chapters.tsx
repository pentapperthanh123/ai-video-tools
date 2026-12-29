// EP12 v6 text layer (6 chapters, ~2 min). Sky-safe placements (y >= 265, below TopBar; clear of subjects).
import React from "react";
import { Big, Card, Mark, NameBoard, rollTo } from "../../sheet/plus";
import { BLUE, body, box, display, drift, GOLD, GREEN, PAPER, Pill, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { clamp01, ramp } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { T_CLEAR, T_COUNT108, T_MEND } from "./counts";
import { shotOf } from "./shots";
import { CH, say } from "./ui";

const LEFT = "M 100 176 C 34 130 8 96 8 60 C 8 28 32 10 56 10 C 78 10 92 22 100 40 L 84 72 L 112 96 L 88 128 Z";
const RIGHT = "M 100 176 C 166 130 192 96 192 60 C 192 28 168 10 144 10 C 122 10 108 22 100 40 L 84 72 L 112 96 L 88 128 Z";

/** a heart in two halves; gap(t): 0 = whole, 1 = apart */
export const Heart: React.FC<{ at: number; until: number; x: number; y: number; size: number; gap: (t: number) => number }> = ({ at, until, x, y, size, gap }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const g = clamp01(gap(t)), beat = 1 + 0.035 * Math.sin(t * 5.2) * (1 - g);
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.06, 0.14)} s={(0.5 + 0.5 * pop(t, at, 11, 220)) * beat} r={drift(t, 0.8, 2.6)}>
      <svg width={size} height={size} viewBox="-30 -10 260 200" style={{ display: "block", overflow: "visible" }}>
        {([[LEFT, -1], [RIGHT, 1]] as const).map(([d, s]) => (
          <path key={s} d={d} transform={`translate(${s * 17 * g} ${10 * g}) rotate(${s * 9 * g} 100 176)`} fill="#e8455a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        ))}
        {g < 0.05 ? <path d="M 100 172 C 38 128 12 96 12 60 C 12 30 34 14 56 14 C 78 14 92 26 100 44 C 108 26 122 14 144 14 C 166 14 188 30 188 60 C 188 96 162 128 100 172 Z" fill="#e8455a" /> : null}
        <ellipse cx={50 - 17 * g} cy={44 + 10 * g} rx={17} ry={11} fill="#fff" opacity={0.7} transform="rotate(-32 50 44)" />
      </svg>
    </Put>
  );
};

/** a researcher's name and what this person says; no portrait */
const Scholar: React.FC<{ at: number; until: number; name: string; children: React.ReactNode }> = ({ at, until, name, children }) => (
  <Card at={at} until={until} y={428} w={900} title="Nhà nghiên cứu Huế" tone={BLUE}>
    <div style={{ ...display(78, INK), textAlign: "center", paddingTop: 6 }}>{name}</div>
    <div style={{ minHeight: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </Card>
);

const Chapter1: React.FC = () => {
  const end = CH.c1.end, a = shotOf("c1a"), b = shotOf("c1b");
  return (
    <>
      <Pill x={W / 2} y={292} at={B.c1_chuaha - 0.15} until={a.b} size={44} bg={BLUE}>Chùa Hà: cầu duyên</Pill>
      <Stamp x={W / 2} y={412} at={B.c1_chiatay - 0.1} until={a.b} size={66} color={RED} r={-3}>THIÊN MỤ: CHIA TAY?</Stamp>
      <Heart at={B.c1_chiatay} until={a.b} x={W / 2} y={630} size={220} gap={(t) => ramp(t, B.c1_chiatay + 0.18, 0.25)} />
      <Pill x={W / 2} y={290} at={b.a + 0.05} until={end} size={40} bg={INK}>Nghịch lý ít ai ngờ</Pill>
      <Big at={B.c1_hangthuan - 0.25} until={end} y={396} size={94} color={GOLD} r={-2}>LỄ HẰNG THUẬN!</Big>
      <Pill x={W / 2} y={504} at={B.c1_hangthuan + 0.45} until={end} size={38} bg={GREEN}>Nghi lễ cầu phúc kết duyên nhà Phật</Pill>
    </>
  );
};

const Chapter2: React.FC = () => {
  const end = CH.c2.end, a = shotOf("c2a"), b = shotOf("c2b");
  return (
    <>
      <Pill x={W / 2} y={292} at={B.c2_doi - 0.35} until={B.c2_cam - 0.1} size={44} bg={INK}>Dân gian kể tích xưa…</Pill>
      <Heart at={B.c2_doi} until={a.b} x={W / 2} y={512} size={180} gap={(t) => ramp(t, B.c2_cam + 0.05, 0.25)} />
      <Stamp x={W / 2} y={338} at={B.c2_cam - 0.05} until={a.b} size={64} color={RED} r={-3}>MÔN ĐĂNG HỘ ĐỐI</Stamp>
      <Pill x={W / 2} y={288} at={b.a + 0.12} until={B.c2_mat - 0.08} size={44} bg={INK}>Hẹn nhau ra bến sông…</Pill>
      <Pill x={W / 2} y={288} at={B.c2_mat - 0.05} until={say("cô gái") - 0.1} size={46} bg={INK}>Chàng trai mất</Pill>
      <Pill x={W / 2} y={288} at={say("cô gái")} until={say("bị ép") - 0.05} size={46} bg={BLUE}>Cô gái được cứu</Pill>
      <Pill x={W / 2} y={288} at={say("bị ép")} until={shotOf("c2b4").b} size={46} bg={RED}>…rồi bị ép gả đi</Pill>
      <Big at={B.c2_hon - 0.15} until={B.c2_chiare - 0.1} y={356} size={86} color="#d7ecff" r={-2}>ĐỒN: OAN HỒN Ở LẠI</Big>
      <Stamp x={W / 2} y={370} at={B.c2_chiare - 0.05} until={end} size={70} color={RED} r={-3}>CHIA RẼ CÁC ĐÔI</Stamp>
    </>
  );
};

const Chapter3: React.FC = () => {
  const t = useT(), end = CH.c3.end, a = shotOf("c3a");
  return (
    <>
      <Scholar at={B.c3_hovinh - 0.15} until={a.b} name="HỒ VĨNH">
        <div style={{ ...display(80, RED), opacity: ramp(t, B.c3_khongthat, 0.12), transform: `scale(${1.45 - 0.45 * pop(t, B.c3_khongthat)}) rotate(-2deg)` }}>KHÔNG CÓ THẬT</div>
      </Scholar>
      <Big at={B.c3_hangthuan - 0.15} until={end} y={328} size={102} color={GOLD} r={-2}>LỄ HẰNG THUẬN</Big>
      <Pill x={W / 2} y={448} at={B.c3_hangthuan + 0.5} until={B.c3_hang - 0.15} size={40} bg={RED}>Nghi lễ cầu phúc hôn nhân nhà Phật</Pill>
      <Pill x={W / 2} y={448} at={B.c3_hang - 0.1} until={end} size={42} bg={GREEN}>Hằng: Bền lâu · Thuận: Hòa hợp</Pill>
    </>
  );
};

const Chapter4: React.FC = () => {
  const t = useT(), end = CH.c4.end, a = shotOf("c4a"), b = shotOf("c4b");
  return (
    <>
      <Scholar at={B.c4_phanthuanan - 0.15} until={a.b} name="PHAN THUẬN AN">
        <div style={{ textAlign: "center" }}>
          <div style={{ ...display(58, RED), opacity: ramp(t, B.c4_canhgiac - 0.2, 0.15) }}>“LỜI ĐỒN ĐỂ CẢNH GIÁC”</div>
        </div>
      </Scholar>
      <Pill x={W / 2} y={298} at={b.a + 0.1} until={b.b} size={42} bg={INK}>Theo lời nhà sư: đồi Hà Khê xưa</Pill>
      <Big at={B.c4_ramrap - 0.1} until={b.b} y={404} size={66} color={GOLD} r={-2}>RỘNG · RẬM RẠP · VẮNG VẺ</Big>
      <Stamp x={W / 2} y={376} at={say("Người xưa mới") + 0.2} until={end} size={60} color={GREEN} r={-2}>NHẮC KHÉO GIỮ Ý TỨ</Stamp>
      <Pill x={W / 2} y={492} at={B.c4_giuy - 0.5} until={end} size={42} bg={BLUE}>Trang nghiêm nơi cửa Phật</Pill>
    </>
  );
};

const Chapter5: React.FC = () => {
  const end = CH.c5.end, a = shotOf("c5a"), b = shotOf("c5b");
  return (
    <>
      <Stamp x={W / 2} y={322} at={B.c5_chiatay - 0.4} until={B.c5_thienkien - 0.15} size={58} color={RED} r={-2}>SAO VẪN CHIA TAY THẬT?</Stamp>
      <Card at={B.c5_thienkien - 0.1} until={a.b} y={432} w={920} title="2 hiệu ứng tâm lý" tone={BLUE}>
        <div style={{ ...body(40, INK), lineHeight: 1.38 }}>
          <div><span style={{ color: RED }}>①</span> <b>Thiên kiến xác nhận</b></div>
          <div><span style={{ color: RED }}>②</span> <b>Hiệu ứng tự ám thị</b></div>
        </div>
      </Card>
      <Card at={b.a + 0.1} until={say("Thêm tâm lý") - 0.12} y={412} w={920} title="① Thiên kiến xác nhận" tone={BLUE}>
        <div style={{ ...body(38, INK), lineHeight: 1.36 }}>
          <div>• Hàng vạn đôi bền → <span style={{ color: GREEN }}>ít ai kể</span></div>
          <div>• Vài đôi tan vỡ → <span style={{ color: RED }}>đổ cho chùa cho nhẹ lòng</span></div>
        </div>
      </Card>
      <Card at={say("Thêm tâm lý") - 0.08} until={end} y={412} w={920} title="② Hiệu ứng tự ám thị" tone={RED}>
        <div style={{ ...body(38, INK), lineHeight: 1.36 }}>
          <div>Vừa đi vừa lo → căng thẳng, dễ cáu gắt</div>
          <div style={{ color: RED, marginTop: 4 }}>→ Chuyện nhỏ hóa to thật!</div>
        </div>
      </Card>
    </>
  );
};

const Clock: React.FC<{ at: number; until: number; x: number; hour: number; label: string; night: string }> = ({ at, until, x, hour, label, night }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const h = ((hour + 0.5) / 12) * 360;
  return (
    <Put x={x} y={410} o={win(t, at, until, 0.08, 0.16)} s={0.58 + 0.42 * pop(t, at, 12, 210)} r={drift(t, 0.5, 2.8, x)} style={{ textAlign: "center" }}>
      <svg width={210} height={210} viewBox="0 0 250 250" style={{ display: "block", margin: "0 auto" }}>
        <circle cx={130} cy={131} r={108} fill={INK} />
        <circle cx={125} cy={125} r={108} fill={PAPER} stroke={INK} strokeWidth={9} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={125} y1={34} x2={125} y2={i % 3 ? 45 : 54} stroke={INK} strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" transform={`rotate(${i * 30} 125 125)`} />
        ))}
        <line x1={125} y1={125} x2={125} y2={72} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${h} 125 125)`} />
        <line x1={125} y1={125} x2={125} y2={48} stroke={RED} strokeWidth={8} strokeLinecap="round" transform="rotate(180 125 125)" />
        <circle cx={125} cy={125} r={10} fill={INK} />
      </svg>
      <div style={{ ...display(48, PAPER), background: night, border: `5px solid ${INK}`, borderRadius: 16, padding: "8px 18px 2px", marginTop: 8, whiteSpace: "nowrap" }}>{label}</div>
    </Put>
  );
};

/** 108 dots + formula 6 x 3 x 2 x 3 = 108 */
const Dots: React.FC<{ until: number }> = ({ until }) => {
  const t = useT(), at = T_COUNT108[0];
  if (t < at || t >= until) return null;
  const n = Math.round(rollTo(t, T_COUNT108[1], 108, T_COUNT108[1] - T_COUNT108[0]));
  const off = 108 * clamp01((t - T_CLEAR[0]) / (T_CLEAR[1] - T_CLEAR[0]));
  const showFormula = t >= B.c6_pheptinh - 0.15;
  return (
    <Put x={W / 2} y={444} o={win(t, at, until, 0.1, 0.16)} s={0.76 + 0.24 * pop(t, at, 12, 200)} r={drift(t, 0.25, 3)} style={{ ...box(PAPER, INK, "14px 24px 18px"), width: 920, textAlign: "center" }}>
      <div style={{ ...display(68, showFormula ? GREEN : RED), paddingTop: 4 }}>
        {showFormula ? "6 × 3 × 2 × 3 = 108 PHIỀN NÃO" : `${n} TIẾNG CHUÔNG`}
      </div>
      {showFormula ? (
        <div style={{ ...body(30, INK), marginBottom: 6 }}>6 giác quan · 3 cảm giác · 2 trạng thái · 3 thời</div>
      ) : null}
      <svg width={860} height={184} viewBox="0 0 860 184" style={{ display: "block", margin: "0 auto" }}>
        {Array.from({ length: 108 }, (_, i) => {
          const k = i < n ? clamp01(1 - (off - i) / 6) : 0;
          return (
            <circle key={i} cx={36 + (i % 27) * 30.3} cy={26 + Math.floor(i / 27) * 44} r={10.5} fill={i < n ? "#7a4b78" : "#e6dcc6"} stroke={INK} strokeWidth={3} opacity={i < n ? k : 0.35} />
          );
        })}
      </svg>
    </Put>
  );
};

const Chapter6: React.FC = () => {
  const end = CH.c6.end + 1, a = shotOf("c6a"), b = shotOf("c6b"), c = shotOf("c6c"), d = shotOf("c6d");
  return (
    <>
      <NameBoard y={362} w={920} size={96} until={a.b} names={[{ at: B.c6_1710 - 0.1, text: "ĐẠI HỒNG CHUNG 1710", sub: "Gần 2 tấn · Bảo vật quốc gia (chỉ trưng bày)", bg: BLUE }]} />
      <Mark ok={false} at={say("chỉ trưng bày") - 0.1} until={a.b} x={890} y={328} size={112} />

      <Clock at={B.c6_sang - 0.05} until={B.c6_1815 - 0.45} x={300} hour={3} label="3h30 SÁNG" night="#4a5fa0" />
      <Clock at={B.c6_toi - 0.05} until={B.c6_1815 - 0.45} x={780} hour={7} label="19h30 TỐI" night="#3a2f6b" />
      <Big at={B.c6_1815 - 0.4} until={b.b} y={356} size={184} color={GOLD} r={-3}>1815</Big>
      <Mark ok at={B.c6_1815 - 0.1} until={b.b} x={860} y={336} size={118} />
      <Pill x={W / 2} y={504} at={B.c6_1815 + 0.1} until={b.b} size={40} bg={INK}>Chuông đánh hằng ngày · Đời Gia Long</Pill>

      <Dots until={c.b} />

      <Card at={d.a + 0.05} until={d.b} y={392} w={920} title="Thơ vua Thiệu Trị · Thiên Mụ chung thanh" tone={BLUE}>
        <div style={{ ...display(50, RED), textAlign: "center", lineHeight: 1.2 }}>“Bách bát hồng thanh tiêu bách kết”</div>
        <div style={{ ...body(34, INK), textAlign: "center", marginTop: 8 }}>108 tiếng chuông tháo gỡ trăm mối oan kết</div>
      </Card>

      <Big at={B.c6_namtay - 0.25} until={B.c6_nguoi - 0.5} y={336} size={82} color={GOLD} r={-2}>CỨ NẮM TAY LÊN CHÙA</Big>
      <Pill x={W / 2} y={442} at={say("giữ chút ý tứ")} until={B.c6_nguoi - 0.5} size={42} bg={INK}>Giữ chút ý tứ nơi cửa Phật</Pill>
      <Heart at={say("có giận")} until={end} x={W / 2} y={500} size={172} gap={(t) => 1 - ramp(t, T_MEND[0] - 0.05, 0.22)} />
      <Stamp x={W / 2} y={316} at={B.c6_nguoi - 0.25} until={B.c6_cuoiluon - 0.6} size={60} color={GREEN} r={-2}>GIẬN GÌ CŨNG NGUÔI</Stamp>
      <Stamp x={W / 2} y={316} at={B.c6_cuoiluon - 0.55} until={end} size={56} color={RED} r={-2}>ĐI RỒI ĐÃ CƯỚI CHƯA?</Stamp>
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
      {on(CH.c5) ? <Chapter5 /> : null}
      {on(CH.c6, 2) ? <Chapter6 /> : null}
    </>
  );
};

// EP02 · chương 4: vì sao có chữ "Tràng". Một chữ Hán đọc hai cách; bảng sắt của đơn vị sửa cầu; và chỗ chưa có tài liệu.
import React from "react";
import { FONT_BODY, INK } from "../../tokens";
import { body, box, display, drift, GOLD, h1, Ink, PAPER, Pill, pop, Put, ramp, RED, Svg, useT, W, win } from "../../sheet/kit";
import { BEATS as B } from "./beats";
import { Han, Mark, Paper, StreetSign } from "./cards";
import { shotOf } from "./shots";
import { Boards, C_TRANG, C_TRUONG, CH, SteelText } from "./ui";

const Reading: React.FC<{ at: number; name: string; bg: string }> = ({ at, name, bg }) => {
  const t = useT(), on = t >= at, k = pop(t, at, 11, 230);
  return (
    <div style={{ ...box(on ? bg : "#efe2c4", INK, "16px 26px 4px"), display: "flex", alignItems: "center", justifyContent: "center", gap: 14, width: 400, transform: `scale(${on ? 0.86 + 0.14 * k : 0.86})`, opacity: on ? 1 : 0.55 }}>
      <span style={display(84, on ? INK : "#9b8a72")}>{on ? name : "?"}</span>{on ? <Mark at={at + 0.42} ok size={62} /> : null}
    </div>
  );
};

/** 場錢: one written form, two readings */
const HanCard: React.FC = () => {
  const t = useT(), a = B.c4_hai - 0.06, end = B.c4_hanoi - 0.06;
  if (t < a || t >= end) return null;
  const l1 = ramp(t, B.c4_doc1 - 0.1, 0.25), l2 = ramp(t, B.c4_doc2 - 0.1, 0.25), y0 = 826;
  const arm = (x: number, k: number) => <path d={`M392 ${y0 - 40}C392 ${y0 + 14} ${x} ${y0 - 14} ${x} ${y0 + 50}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 2`} />;
  return (
    <>
      <Put x={W / 2} y={322} ay={0} o={win(t, a, end)} s={0.82 + 0.18 * pop(t, a, 15, 170)} r={-0.8 + drift(t, 0.4, 3.3)}>
        <Paper w={900} label="CÙNG MỘT CHỮ HÁN" pad="40px 40px 34px">
          <div style={{ display: "flex", justifyContent: "center", gap: 26 }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, background: GOLD, borderRadius: 24, opacity: 0.55 * ramp(t, B.c4_han, 0.3) }} />
              <Han id="truong" size={318} from={a + 0.12} to={B.c4_han} />
            </div>
            <Han id="tien" size={318} from={a + 0.5} to={B.c4_han + 0.35} />
          </div>
          <div style={{ ...body(33, "#6a4a2c"), display: "flex", justifyContent: "space-around", marginTop: 6 }}><span>nơi, xưởng</span><span>tiền</span></div>
        </Paper>
      </Put>
      <Svg o={win(t, a, end)}>{l1 > 0 ? arm(300, l1) : null}{l2 > 0 ? arm(780, l2) : null}</Svg>
      <Put x={W / 2} y={940} o={win(t, a + 0.3, end)} r={drift(t, 0.4, 2.7)} style={{ display: "flex", gap: 44 }}>
        <Reading at={B.c4_doc1} name="Trường" bg={C_TRUONG} /><Reading at={B.c4_doc2} name="Tràng" bg={C_TRANG} />
      </Put>
    </>
  );
};

const HaNoi: React.FC = () => {
  const t = useT(), a = B.c4_hanoi - 0.02, end = B.c4_hue - 0.06;
  if (t < a || t >= end) return null;
  const s = pop(t, a, 9, 170);
  return (
    <>
      <Put x={W / 2} y={300} ay={0} o={win(t, a, end)} s={0.7 + 0.3 * s} r={(1 - s) * 10 - 1 + drift(t, 1.1, 2.1)}><StreetSign small="PHỐ" name="TRÀNG TIỀN" foot="HÀ NỘI" /></Put>
      <Put x={W / 2} y={706} o={win(t, B.c4_lo - 1.0, end)} s={0.6 + 0.4 * pop(t, B.c4_lo - 1.0)} r={1 + drift(t, 0.4, 2.6)} style={{ ...box(PAPER, INK, "14px 34px 16px"), ...body(42, INK), textAlign: "center" }}>
        Cũng đặt theo <b style={{ color: RED }}>xưởng đúc tiền</b><div style={{ ...body(34, "#6a5a60"), fontWeight: 700 }}>lập khoảng năm 1808</div>
      </Put>
    </>
  );
};

/** magnifier over an empty archive sheet */
const NoSource: React.FC = () => {
  const t = useT(), a = B.c4_sao - 0.06, mid = B.c4_khong - 0.55, end = CH.c4.end + 0.05;
  if (t < a || t >= end) return null;
  const k = pop(t, mid, 14, 180), gx = 360 + 210 * Math.sin((t - mid) * 2.3), gy = 96 + 16 * Math.sin((t - mid) * 3.7);
  return (
    <>
      <Put x={W / 2} y={360} o={win(t, a, end)} s={0.55 + 0.45 * pop(t, a, 11, 220)} r={-2 + drift(t, 0.6, 2.1)}><Ink size={106}>SAO LẠI LÀ <span style={{ color: C_TRANG }}>TRÀNG</span>?</Ink></Put>
      {t >= mid ? (
        <Put x={W / 2} y={468} ay={0} o={win(t, mid, end)} s={0.7 + 0.3 * k} r={1 + drift(t, 0.4, 3)}>
          <Paper w={860} label="KHO TƯ LIỆU" pad="44px 40px 26px">
            <div style={{ position: "relative", height: 268 }}>
              {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ position: "absolute", left: 10, top: 16 + i * 48, width: 520 + 230 * h1(i, 4), height: 15, borderRadius: 9, background: "#7a4a28", opacity: 0.2 }} />)}
              <svg width={780} height={250} viewBox="0 0 780 250" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <g transform={`translate(${gx} ${gy})`}>
                  <path d="M64 64L112 112" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M64 64L112 112" stroke="#c98a3c" strokeWidth={18} strokeLinecap="round" />
                  <circle r={86} fill="rgba(200,232,250,0.72)" stroke={INK} strokeWidth={16} /><circle r={86} fill="none" stroke={GOLD} strokeWidth={5} />
                  <text textAnchor="middle" y={44} style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 124 }} fill={RED}>?</text>
                </g>
              </svg>
            </div>
            <div style={{ position: "relative", ...display(70, "#3b2413"), textAlign: "center" }}>CHƯA THẤY TÀI LIỆU</div>
          </Paper>
        </Put>
      ) : null}
    </>
  );
};

export const Chapter4: React.FC = () => {
  const t = useT();
  if (t < CH.c4.start - 0.05 || t >= CH.c4.end + 0.5) return null;
  const a = CH.c4.start + 0.1, d = B.c4_hue - 0.06, e = B.c4_sao - 0.08;
  return (
    <>
      <SteelText shot={shotOf("c4a")} hot={{ name: a }} />
      <Put x={W / 2} y={346} o={win(t, a, B.c4_hai - 0.06)} s={0.55 + 0.45 * pop(t, a, 11, 220)} r={-2 + drift(t, 0.6, 2.2)}><Ink size={150} color={C_TRANG}>TRÀNG TIỀN</Ink></Put>
      <Put x={W / 2} y={502} o={win(t, B.c4_dau - 0.05, B.c4_hai - 0.06)} s={0.55 + 0.45 * pop(t, B.c4_dau - 0.05, 11, 220)} r={2 + drift(t, 0.6, 2)}><Ink size={150}>Ở ĐÂU RA?</Ink></Put>
      <HanCard />
      <HaNoi />
      <SteelText shot={shotOf("c4d")} hot={{ name: d + 0.5, firm: B.c4_dv, years: B.c4_91 }} />
      <Pill x={W / 2} y={338} at={d + 0.06} until={B.c4_dv - 0.06} size={56} bg={C_TRANG} fg={INK} r={-1}>Còn ở Huế: tấm bảng sắt</Pill>
      <Pill x={W / 2} y={338} at={B.c4_dv - 0.04} until={e} size={56} bg={GOLD} fg={INK} r={1}>Của đơn vị sửa cầu</Pill>
      <Put x={W / 2} y={470} o={win(t, B.c4_91 - 0.05, e)} s={0.55 + 0.45 * pop(t, B.c4_91 - 0.05, 11, 220)} r={-2 + drift(t, 0.6, 2.3)}><Ink size={128}>1991 – 1995</Ink></Put>
      <Boards shot={shotOf("c4e")} />
      <NoSource />
    </>
  );
};

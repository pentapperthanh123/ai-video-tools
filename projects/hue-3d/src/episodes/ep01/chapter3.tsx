// EP01 · chương 3: hai tấm thẻ ca dao đặt cạnh nhau (dị bản đếm đúng / bản phổ biến), rồi hai con số đổi chỗ.
import React from "react";
import { FONT_DISPLAY, INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { body, box, BROWN, CH, clampWave, display, drift, GOLD, GREEN, Ink, OLD, PAPER, Pill, pop, Put, ramp, RED, sayAt, Stamp, Svg, useT, Verse, W, win } from "./ui";

const DIBAN = "ep01-c3-di-ban";

/** aged paper card: double brown frame, corner knots, ribbon label */
export const OldCard: React.FC<{ readonly w: number; readonly label: string; readonly tone?: string; readonly fg?: string; readonly pad?: string; readonly children: React.ReactNode }> = ({ w, label, tone = BROWN, fg = PAPER, pad = "58px 44px 28px", children }) => (
  <div style={{ position: "relative", width: w, boxSizing: "border-box", padding: pad, borderRadius: 16, border: `6px solid ${INK}`, boxShadow: `10px 12px 0 ${INK}`, background: `radial-gradient(110% 90% at 46% 36%, #fdf3d9, ${OLD} 58%, #e4c98f)` }}>
    <div style={{ position: "absolute", inset: 11, border: `4px solid ${BROWN}`, borderRadius: 8, opacity: 0.75 }} />
    <div style={{ position: "absolute", inset: 20, border: `2px solid ${BROWN}`, borderRadius: 5, opacity: 0.55 }} />
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => (
      <svg key={`${cx}${cy}`} width={52} height={52} viewBox="0 0 52 52" style={{ position: "absolute", [cx ? "right" : "left"]: 5, [cy ? "bottom" : "top"]: 5, transform: `scale(${cx ? -1 : 1}, ${cy ? -1 : 1})` }}>
        <path d="M4 48 V18 Q4 4 18 4 H48 M14 40 V24 Q14 14 24 14 H40 M24 32 V24 H32" fill="none" stroke={BROWN} strokeWidth={5} strokeLinecap="round" />
      </svg>
    ))}
    <div style={{ position: "absolute", left: "50%", top: -30, transform: "translateX(-50%)", ...body(33, fg), background: tone, border: `5px solid ${INK}`, borderRadius: 10, padding: "5px 26px", whiteSpace: "nowrap", letterSpacing: 1 }}>{label}</div>
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

const line: React.CSSProperties = { fontFamily: FONT_DISPLAY, fontWeight: 800, color: "#3b2413", textAlign: "center", lineHeight: 1.18, whiteSpace: "nowrap" };
const Popular: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ ...line, fontSize: size }}>
    <div>“Cầu Trường Tiền</div>
    <div>sáu vài, mười hai nhịp.”</div>
  </div>
);
/** card that turns over around its horizontal axis: 0 = edge-on, 1 = facing us */
const Flip: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => <div style={{ transform: `perspective(1600px) rotateX(${(1 - k) * 92}deg)`, transformOrigin: "50% 0%" }}>{children}</div>;

const Tick: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const t = useT(), k = pop(t, at, 11, 220);
  return (
    <div style={{ transform: `scale(${0.4 + 0.6 * k})`, opacity: Math.min(1, k * 2), display: "flex", alignItems: "center", gap: 12, ...box(GREEN, PAPER, "8px 24px 6px 16px") }}>
      <svg width={42} height={42} viewBox="0 0 42 42"><path d="M6 22 L17 33 L37 9" fill="none" stroke={PAPER} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${ramp(t, at + 0.08, 0.25)} 2`} /></svg>
      <span style={display(50, PAPER)}>{children}</span>
    </div>
  );
};

const Compare: React.FC = () => {
  const t = useT(), a = CH.c3.start - 0.05, b = B.c3_ts + 0.02;
  if (t < a || t >= b) return null;
  // the popular verse starts in the middle, then makes room for the variants above it
  const down = ramp(t, B.c3_ca_dao - 0.05, 0.55), leave = ramp(t, b - 0.3, 0.3);
  const y = 510 + 540 * down, x = W / 2 - 68 * down, s = (1 - 0.2 * down) * (0.8 + 0.2 * pop(t, a, 15, 150));
  const wrong = sayAt(DIBAN, "đếm nhầm"), ring = ramp(t, wrong - 0.05, 0.5) * (1 - ramp(t, B.c3_khong - 0.1, 0.2));
  const f1 = ramp(t, B.c3_ca_dao + 0.3, 0.5) * (1 - ramp(t, B.c3_cau2 - 0.12, 0.26)), f2 = ramp(t, B.c3_cau2 + 0.16, 0.42);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${-leave * W * 1.15}px) rotate(${-leave * 5}deg)` }}>
      <Put x={x} y={y + drift(t, 5, 3.2)} s={s} r={-1.5 + drift(t, 0.6, 3.7)} style={{ filter: `brightness(${1 - 0.1 * down})` }}>
        <OldCard w={900} label="BẢN PHỔ BIẾN" tone={RED}>
          <Popular size={76} />
          <svg width={812} height={190} viewBox="0 0 812 190" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: ring > 0 ? 1 : 0 }}>
            <path d="M 60 140 C 40 78 250 74 420 80 C 640 84 790 92 768 144 C 740 200 160 208 78 166 C 44 146 70 104 190 92" pathLength={1} strokeDasharray={`${ring} 2`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
        </OldCard>
      </Put>
      <Pill x={846} y={338} at={wrong} until={B.c3_khong - 0.02} size={50} bg={GOLD} fg={INK} r={7}>Đếm nhầm?</Pill>
      <Stamp x={W / 2} y={770} at={B.c3_khong} until={B.c3_ca_dao + 0.12} size={132} color={GREEN} r={-7}>KHÔNG ĐÂU!</Stamp>
      {f1 > 0.01 ? (
        <Put x={W / 2} y={318} ay={0} r={0.8 + drift(t, 0.5, 3.1)}>
          <Flip k={f1}>
            <OldCard w={880} label="DỊ BẢN 1 · ĐẾM ĐÚNG" tone={GREEN}>
              <Verse scene={DIBAN} size={66} lines={[["“Cầu Trường Tiền"], [["mười hai vài", B.c3_12vai], ",", ["sáu nhịp", B.c3_6nhip], "."], ["Anh qua không kịp,"], ["tội lắm em ơi.”"]]} />
            </OldCard>
          </Flip>
        </Put>
      ) : null}
      {f2 > 0.01 ? (
        <Put x={W / 2} y={318} ay={0} r={-0.8 + drift(t, 0.5, 3.1)}>
          <Flip k={f2}>
            <OldCard w={962} label="DỊ BẢN 2 · ĐẾM ĐÚNG" tone={GREEN}>
              <div style={{ ...line, fontSize: 58, lineHeight: 1.24, opacity: 0.62 }}>“Chợ Đông Ba đem ra góc thành</div>
              <Verse scene={DIBAN} from="Lại có câu" size={58} lines={[["Cầu Trường Tiền", ["sáu nhịp", sayAt(DIBAN, "sáu nhịp bến")], ","], ["bến đò Ghềnh bắc ngang.”"]]} />
            </OldCard>
          </Flip>
        </Put>
      ) : null}
      <Put x={W / 2} y={814} style={{ display: "flex", gap: 26 }} o={win(t, B.c3_12vai, B.c3_cau2, 0.05)}>
        <Tick at={B.c3_12vai + 0.3}>12 vài</Tick><Tick at={B.c3_6nhip + 0.3}>6 nhịp</Tick>
      </Put>
      <Put x={W / 2} y={724} o={win(t, B.c3_cau2a, b, 0.05)}><Tick at={sayAt(DIBAN, "sáu nhịp bến") + 0.3}>6 nhịp</Tick></Put>
    </div>
  );
};

/** the two numbers leave their cards, cross on two arcs and land swapped */
const Swap: React.FC = () => {
  const t = useT(), a = B.c3_ts, b = CH.c3.end + 0.02;
  if (t < a - 0.05 || t >= b) return null;
  const y = 640, xa = 292, xb = 788, k = ramp(t, B.c3_dao - 0.02, 0.62), biet = B.c3_biet - 0.1, wave = ramp(t, B.c3_tai - 0.1, 0.4);
  const arc = (from: number, to: number, up: number) => ({ x: from + (to - from) * k, y: y - 62 + up * 250 * Math.sin(Math.PI * k), r: up * 360 * k * 0.5 * Math.sin(Math.PI * k) });
  const N12 = arc(xa, xb, -1), N6 = arc(xb, xa, 1), land = (at: number) => 1 + 0.16 * Math.exp(-Math.max(0, t - at) / 0.12) * (t >= at ? 1 : 0);
  const cardAt = (x: number, unit: string, at: number, r: number) => (
    <Put x={x} y={y} s={pop(t, at, 14, 170)} r={r + drift(t, 0.7, 2.9, x)}>
      <OldCard w={452} label={k < 0.5 ? "đếm thật" : "hát lên"} tone={k < 0.5 ? GREEN : RED} pad="250px 30px 20px"><div style={{ ...display(112, "#3b2413"), textAlign: "center" }}>{unit}</div></OldCard>
    </Put>
  );
  return (
    <>
      <Put x={W / 2} y={332} o={win(t, a, b)} s={0.75 + 0.25 * pop(t, a)} r={-1 + drift(t, 0.5, 3)} style={{ ...box(PAPER, INK, "14px 34px 14px 22px"), display: "flex", alignItems: "center", gap: 22 }}>
        <svg width={86} height={86} viewBox="0 0 86 86"><circle cx={43} cy={43} r={39} fill={GOLD} stroke={INK} strokeWidth={6} /><path d="M16 30 Q30 22 43 32 Q56 22 70 30 V60 Q56 53 43 62 Q30 53 16 60 Z M43 32 V62" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M23 39 L36 41 M23 48 L36 50 M50 41 L63 39 M50 50 L63 48" stroke={INK} strokeWidth={3.5} /></svg>
        <div><div style={{ ...body(29, "#7a5a4a"), letterSpacing: 2 }}>NGHIÊN CỨU CỦA</div><div style={display(60)}>TS. Trần Đức Anh Sơn</div></div>
      </Put>
      {cardAt(xa, "VÀI", biet, -2.5)}
      {cardAt(xb, "NHỊP", biet + 0.14, 2.5)}
      {t >= biet ? (
        <>
          <Put x={N6.x} y={N6.y} s={pop(t, biet + 0.2) * land(B.c3_6vai + 0.18)} r={N6.r}><Ink size={262} color={GOLD}>6</Ink></Put>
          <Put x={N12.x} y={N12.y} s={pop(t, biet + 0.06) * land(B.c3_12nhip)} r={N12.r}><Ink size={262} color="#ff9cc4">12</Ink></Put>
        </>
      ) : null}
      {wave > 0 ? (
        <>
          <Svg o={wave}>
            {[0, 1, 2].map((i) => <path key={i} d={clampWave(74, 902, 1010, 46 - i * 13, 178 + i * 20, t * (9 + i * 2) + i, wave)} fill="none" stroke={i === 0 ? INK : i === 1 ? GOLD : "#ff9cc4"} strokeWidth={i === 0 ? 20 : 10} strokeLinecap="round" />)}
          </Svg>
          <Pill x={286} y={1130} at={B.c3_tai - 0.02} until={b} size={48} bg={GOLD} fg={INK} r={-3}>thuận tai</Pill>
          <Pill x={664} y={1130} at={B.c3_van - 0.02} until={b} size={48} bg="#ff9cc4" fg={INK} r={3}>dễ bắt vần</Pill>
        </>
      ) : null}
    </>
  );
};

export const Chapter3: React.FC = () => {
  const t = useT();
  if (t < CH.c3.start - 0.1 || t >= CH.c3.end + 0.1) return null;
  return <><Compare /><Swap /></>;
};

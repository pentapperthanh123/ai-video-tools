// EP02 · chương 2: xưởng đúc tiền năm 1776. Ba bước đúc, đồng tiền bốn chữ, rồi cái tên ở lại khi xưởng đã dỡ.
import React from "react";
import { coinPoint, MINT } from "../../three/sets/workshop";
import type { HanId } from "../../sheet/han";
import { body, box, CORAL, display, drift, GOLD, GREEN, Ink, PAPER, Pill, Pin, pj, pop, Put, ramp, RED, useT, W, win } from "../../sheet/kit";
import { clamp01 } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { NamePlate, Paper } from "./cards";
import { T_CHAR, T_COIN, T_STRINGS } from "./counts";
import { shotOf } from "./shots";
import { CH, sayAt } from "./ui";

const LO = "ep02-c2-lo-duc";

/** the year runs back from today to 1776 */
const Years: React.FC = () => {
  const t = useT(), a = CH.c2.start + 0.1, stop = B.c2_1776 + 0.35, end = B.c2_trinh - 0.05;
  if (t < a || t >= end) return null;
  const k = ramp(t, a, stop - a), y = Math.round(2026 - 250 * k), done = t >= stop;
  return (
    <>
      <Put x={W / 2} y={336} o={win(t, a, end)} style={{ ...body(44, PAPER), background: INK, borderRadius: 99, padding: "8px 34px" }}>{done ? "Phú Xuân, bờ bắc sông Hương" : "Quay ngược thời gian"}</Put>
      <Put x={W / 2} y={500} o={win(t, a, end, 0.08)} s={1 + 0.16 * (done ? Math.exp(-(t - stop) / 0.16) : 0)} r={-2 + drift(t, 0.5, 2.2)}><Ink size={262} color={GOLD}>{done ? 1776 : y}</Ink></Put>
    </>
  );
};

/** ĐẬP → NẤU → ĐÚC: three chips, the current one is lit */
const Steps: React.FC = () => {
  const t = useT(), at = [B.c2_dap, B.c2_nau, B.c2_duc], a = B.c2_dap - 0.72, end = T_COIN;
  if (t < a || t >= end) return null;
  const n = at.filter((x) => t >= x).length;
  return (
    <>
      <Put x={W / 2} y={340} o={win(t, a, end)} style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {["Đập", "Nấu", "Đúc"].map((w, i) => (
          <React.Fragment key={w}>
            {i ? <svg width={40} height={36} viewBox="0 0 40 36"><path d="M2 18H30M20 6L34 18L20 30" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
            <div style={{ ...display(54, n > i ? INK : "#8c7f86"), background: n === i + 1 ? GOLD : n > i ? "#ffe9ae" : PAPER, border: `6px solid ${INK}`, borderRadius: 18, padding: "12px 32px 2px", transform: `scale(${1 + 0.1 * (n === i + 1 ? pop(t, at[i]) : 0)})`, boxShadow: `6px 7px 0 ${INK}` }}>{i + 1}. {w}</div>
          </React.Fragment>
        ))}
      </Put>
      {(["ĐẬP RA!", "NẤU CHẢY!", "ĐÚC TIỀN!"] as const).map((w, i) => {
        const u = at[i + 1] ?? end;
        return t >= at[i] && t < u ? <Put key={w} x={W / 2} y={524} s={0.5 + 0.5 * pop(t, at[i], 10, 260)} r={(i % 2 ? 2 : -3) + drift(t, 0.7, 1.4)}><Ink size={176} color={[PAPER, CORAL, GOLD][i]}>{w}</Ink></Put> : null;
      })}
    </>
  );
};

const NAMES: readonly (readonly [HanId, string])[] = [["canh", "CẢNH"], ["hung", "HƯNG"], ["thuan", "THUẬN"], ["bao", "BẢO"]];
/** the four characters are read out: top, bottom, right, left */
const Coin: React.FC = () => {
  const t = useT(), s = shotOf("c2f"), a = T_COIN, end = B.c2_thang - 0.04;
  if (t < a || t >= end) return null;
  return (
    <>
      <Put x={W / 2} y={334} o={win(t, a + 0.1, end)} style={{ ...body(44, PAPER), background: INK, borderRadius: 99, padding: "8px 34px" }}>Đồng tiền đúc ở đây</Put>
      <Put x={W / 2} y={446} r={drift(t, 0.4, 2.6)} style={{ display: "flex", gap: 30 }}>
        {NAMES.map(([id, w], i) => { const k = pop(t, T_CHAR[i], 11, 240); return <div key={id} style={{ transform: `scale(${0.4 + 0.6 * k})`, opacity: Math.min(1, k * 2) }}><Ink size={82} color={GOLD}>{w}</Ink></div>; })}
      </Put>
      {NAMES.map(([id, w], i) => {
        const at = T_CHAR[i], p = pj(s, t, coinPoint(id)), dy = id === "canh" ? -118 : 112;
        return t < at ? null : <Put key={id} x={p.x} y={p.y + dy} s={0.5 + 0.5 * pop(t, at)} style={{ ...display(42, INK), background: PAPER, border: `5px solid ${INK}`, borderRadius: 14, padding: "8px 18px 0" }}>{w[0] + w.slice(1).toLowerCase()}</Put>;
      })}
    </>
  );
};

/** 22/2 → 30/6 (lunar) and the 30 000 strings */
const Output: React.FC = () => {
  const t = useT(), a = B.c2_thang - 0.04, end = B.c2_xuong - 0.05;
  if (t < a || t >= end) return null;
  const k = clamp01((t - T_STRINGS[0]) / (T_STRINGS[1] - T_STRINGS[0]));
  return (
    <>
      <Put x={W / 2} y={424} o={win(t, a, end)} s={0.8 + 0.2 * pop(t, a, 15, 170)} r={-1 + drift(t, 0.4, 3)}>
        <Paper w={900} label="XƯỞNG ĐÚC NĂM 1776" pad="46px 48px 28px">
          <div style={{ ...display(92, "#3b2413"), textAlign: "center" }}>HƠN 4 THÁNG</div>
          <div style={{ position: "relative", height: 26, border: `5px solid ${INK}`, borderRadius: 14, background: PAPER, overflow: "hidden" }}><div style={{ width: `${100 * k}%`, height: "100%", background: CORAL }} /></div>
          <div style={{ ...body(35, "#5a3a20"), display: "flex", justifyContent: "space-between", marginTop: 6 }}><span>22 tháng 2</span><span style={{ fontWeight: 700 }}>(âm lịch)</span><span>30 tháng 6</span></div>
        </Paper>
      </Put>
      <Put x={W / 2} y={690} o={win(t, B.c2_quan - 0.3, end)} s={0.5 + 0.5 * pop(t, B.c2_quan - 0.1, 10, 230)} r={-3 + drift(t, 0.7, 1.9)}><Ink size={134} color={GOLD}>≈ 3 VẠN QUAN</Ink></Put>
    </>
  );
};

/** the whole yard: what "trường" means, and where it stood */
const Yard: React.FC = () => {
  const s = shotOf("c2h"), a = B.c2_xuong - 0.05, end = B.c2_nghi - 0.05, t = useT();
  if (t < a || t >= end) return null;
  const k = pop(t, B.c2_truong, 11, 220);
  return (
    <>
      <Put x={W / 2} y={352} o={win(t, a, end)} s={0.7 + 0.3 * pop(t, a)} r={-1 + drift(t, 0.4, 2.8)}><Ink size={112}>XƯỞNG ĐÚC TIỀN</Ink></Put>
      {t >= B.c2_truong ? <Put x={W / 2} y={514} o={win(t, B.c2_truong, end)} s={0.5 + 0.5 * k} r={1.5 + drift(t, 0.5, 2.3)} style={{ ...box(GOLD, INK, "18px 44px 0"), ...display(136, INK) }}>= “TRƯỜNG”</Put> : null}
      <Pin shot={s} at={B.c2_bac} until={end} world={[128.6, 5, 10]} size={56} bg={PAPER} lift={64} dx={30}>BỜ BẮC</Pin>
      <Pin shot={s} at={B.c2_bac + 0.4} until={end} world={[121, 0.4, 20]} size={50} bg="#8fd3ff" lift={56} dx={84}>SÔNG HƯƠNG</Pin>
    </>
  );
};

/** xưởng → bến đò → cầu: the name stays while the thing it names changes */
const Stays: React.FC = () => {
  const t = useT(), a = B.c2_ten - 0.05, end = CH.c2.end + 0.02, nghi = B.c2_nghi - 0.05;
  if (t < nghi || t >= end) return null;
  const kind = t >= B.c2_cau - 0.12 ? "CẦU" : t >= B.c2_do - 0.08 ? "BẾN ĐÒ" : "Tên ở lại:", at = t >= B.c2_cau - 0.12 ? B.c2_cau - 0.12 : t >= B.c2_do - 0.08 ? B.c2_do - 0.08 : a;
  const p = pj(shotOf("c2i"), t, [MINT.LANDING[0] - 6, 4.4, 0]), landing = t < B.c2_cau - 0.12 && t >= B.c2_do - 0.08;
  return (
    <>
      <Pill x={W / 2} y={352} at={nghi} until={a} size={60} bg={RED} fg={PAPER} r={-2}>Xưởng nghỉ…</Pill>
      {t >= a ? <Put x={W / 2} y={430} o={win(t, a, end, 0.08, 0.05)} s={0.6 + 0.4 * pop(t, a, 12, 200)} r={-1.5 + drift(t, 0.4, 2.7)}><NamePlate kind={kind} at={at} bg={kind === "CẦU" ? "#dfe5ea" : GOLD} /></Put> : null}
      {landing ? <Put x={p.x} y={p.y - 20 - 14 * Math.abs(Math.sin(t * 5))} ay={1} s={pop(t, B.c2_do)}><svg width={86} height={104} viewBox="0 0 86 104"><path d="M43 98L8 52H28V6H58V52H78Z" fill={GREEN} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></svg></Put> : null}
    </>
  );
};

export const Chapter2: React.FC = () => {
  const t = useT();
  if (t < CH.c2.start - 0.05 || t >= CH.c2.end + 0.1) return null;
  return (
    <>
      <Years />
      <Pill x={W / 2} y={346} at={B.c2_trinh - 0.02} until={B.c2_sung - 0.04} size={54} bg={PAPER} fg={INK} r={-1}>Quân Trịnh đang giữ Phú Xuân</Pill>
      <Put x={W / 2} y={356} o={win(t, B.c2_sung, B.c2_dap - 0.72)} s={0.55 + 0.45 * pop(t, B.c2_sung, 11, 220)} r={-2 + drift(t, 0.5, 2.5)}><Ink size={122} color={GOLD}>SÚNG ĐỒNG HỎNG</Ink></Put>
      <Pill x={W / 2} y={478} at={sayAt(LO, "chúa Nguyễn") - 0.1} until={B.c2_dap - 0.74} size={50} r={1}>của chúa Nguyễn</Pill>
      <Steps />
      <Coin />
      <Output />
      <Yard />
      <Stays />
    </>
  );
};

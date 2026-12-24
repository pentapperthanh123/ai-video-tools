// EP02 · chương 5: tên đúng theo nhà nghiên cứu, cầu sơn lại năm 2026, và hai tấm biển vẫn còn.
import React from "react";
import { INK } from "../../tokens";
import { body, box, display, drift, GOLD, GREEN, Ink, PAPER, Pill, Pin, pop, Put, ramp, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { BEATS as B } from "./beats";
import { Mark, News, Paper } from "./cards";
import { T_COAT } from "./counts";
import { shotOf } from "./shots";
import { Boards, C_TRANG, C_TRUONG, CH, ConcreteText, SteelText } from "./ui";

const Scholar: React.FC = () => {
  const t = useT(), a = CH.c5.start + 0.06, end = B.c5_26 - 0.06;
  if (t < a || t >= end) return null;
  return (
    <>
      <Put x={W / 2} y={322} ay={0} o={win(t, a, end)} s={0.82 + 0.18 * pop(t, a, 15, 170)} r={-1 + drift(t, 0.4, 3.2)}>
        <Paper w={880} label="NHÀ NGHIÊN CỨU HUẾ" tone={GREEN} pad="42px 40px 26px">
          <div style={{ ...display(86, "#3b2413"), textAlign: "center" }}>PHAN THUẬN AN</div>
          <div style={{ ...body(40, "#6a4a2c"), textAlign: "center", opacity: ramp(t, B.c5_dung - 0.05, 0.2), marginTop: 4 }}>Tên đúng của cây cầu là:</div>
          <div style={{ height: 132 }} />
        </Paper>
      </Put>
      <Stamp x={W / 2} y={606} at={B.c5_truong - 0.04} until={end} size={112} color={GREEN} r={-4}>TRƯỜNG TIỀN</Stamp>
    </>
  );
};

const Repaint: React.FC = () => {
  const t = useT(), a = B.c5_26 - 0.02, end = B.c5_bao - 0.06, n = T_COAT.filter((x) => t >= x + 0.3).length;
  if (t < a || t >= end) return null;
  return (
    <>
      <Put x={W / 2} y={350} o={win(t, a, end)} s={0.55 + 0.45 * pop(t, a, 11, 220)} r={-2 + drift(t, 0.6, 2.2)}><Ink size={170} color={GOLD}>2026</Ink></Put>
      <Put x={W / 2} y={510} o={win(t, B.c5_son - 0.05, end)} s={0.55 + 0.45 * pop(t, B.c5_son - 0.05, 11, 220)} r={1 + drift(t, 0.5, 2.4)}><Ink size={104} color="#e6edf3">SƠN MÀU NHŨ BẠC</Ink></Put>
      <Put x={W / 2} y={620} o={win(t, B.c5_son, end)} style={{ display: "flex", gap: 12 }}>
        {T_COAT.map((x, i) => <div key={i} style={{ width: 96, height: 30, borderRadius: 10, border: `5px solid ${INK}`, background: n > i ? "#e6edf3" : "#7d828a", transform: `scale(${n > i ? 1 + 0.25 * Math.exp(-(t - x - 0.3) / 0.12) : 1})` }} />)}
      </Put>
    </>
  );
};

const Clipping: React.FC = () => {
  const t = useT(), a = B.c5_bao - 0.02, end = B.c5_ra - 0.06;
  if (t < a || t >= end) return null;
  const row = (at: number, ok: boolean, text: React.ReactNode) => (
    <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 20, opacity: ramp(t, at - 0.05, 0.15) }}><Mark at={ok ? at + 0.1 : B.c5_khong} ok={ok} size={62} /><span style={body(47, INK)}>{text}</span></div>
  );
  return (
    <>
      <Put x={W / 2} y={308} ay={0} o={win(t, a, end)} s={0.8 + 0.2 * pop(t, a, 14, 180)} r={-1.4 + drift(t, 0.4, 3.1)}>
        <News w={900} head="Theo báo Tuổi Trẻ" date="18/7/2026">
          <div style={{ ...body(35, "#6a5a60"), fontWeight: 700, marginTop: 14 }}>Danh mục sửa chữa cầu Trường Tiền</div>
          {row(a + 0.25, true, "Sơn lại cầu")}
          {row(B.c5_xoa, false, <>Xóa tên <span style={{ background: C_TRANG, padding: "0 12px", borderRadius: 10 }}>Tràng Tiền</span></>)}
        </News>
      </Put>
      <Stamp x={W / 2} y={792} at={B.c5_khong - 0.04} until={end} size={58} color={RED} r={-4}>KHÔNG CÓ TRONG DANH MỤC</Stamp>
    </>
  );
};

const Still: React.FC = () => {
  const t = useT(), a = B.c5_ra - 0.02, end = B.c5_t3 - 0.1, s = shotOf("c5d");
  if (t < a || t >= end) return null;
  return (
    <>
      <Put x={W / 2} y={344} o={win(t, a, end)} s={0.55 + 0.45 * pop(t, a, 11, 220)} r={-2 + drift(t, 0.6, 2.4)}><Ink size={128}>MỘT CÂY CẦU</Ink></Put>
      <Put x={W / 2} y={508} o={win(t, B.c5_hai - 0.3, end)} s={0.55 + 0.45 * pop(t, B.c5_hai - 0.3, 11, 220)} r={2 + drift(t, 0.6, 2.1)}><Ink size={168} color={GOLD}>VẪN 2 TÊN</Ink></Put>
      <Pin shot={s} at={B.c5_hai - 0.1} until={end} world={[-123.4, 12.4, 5.4]} size={46} bg={C_TRUONG} lift={64} dx={-70}>TRƯỜNG TIỀN</Pin>
      <Pin shot={s} at={B.c5_hai + 0.06} until={end} world={[-121.2, 13.1, -3.75]} size={46} bg={C_TRANG} lift={64} dx={64}>TRÀNG TIỀN</Pin>
    </>
  );
};

const Next: React.FC = () => {
  const t = useT(), a = B.c5_t3 - 0.06, end = CH.c5.end + 1.2, s = shotOf("c5e");
  if (t < a || t >= end) return null;
  return (
    <>
      <Put x={W / 2} y={322} ay={0} s={(1.4 - 0.4 * pop(t, a, 12, 200)) * (1 + drift(t, 0.01, 1.4))} o={win(t, a, end, 0.06)} r={-2 + drift(t, 0.5, 2.3)}>
        <div style={{ ...box(PAPER, INK, "24px 50px 22px"), borderWidth: 9, textAlign: "center", boxShadow: `14px 16px 0 ${INK}` }}>
          <Ink size={176} color={RED}>TẬP 03</Ink>
          <div style={{ ...display(60, INK), marginTop: 18, lineHeight: 1.14 }}>Sao lối đi bộ<br />nằm ngoài vòm thép?</div>
        </div>
      </Put>
      <Pin shot={s} at={B.c5_loi - 0.05} until={end} world={[-86, 8.5, 4.9]} size={52} bg={GOLD} lift={150} down dx={40}>LỐI ĐI BỘ</Pin>
    </>
  );
};

export const Chapter5: React.FC = () => {
  const t = useT();
  if (t < CH.c5.start - 0.05) return null;
  return (
    <>
      <ConcreteText shot={shotOf("c5a")} hot={B.c5_truong} />
      <Scholar />
      <Repaint />
      <Pill x={W / 2} y={712} at={B.c5_26 + 0.2} until={B.c5_son - 0.1} size={44} bg={PAPER} fg={INK}>Thợ làm ban đêm, 21 giờ đến 5 giờ</Pill>
      <SteelText shot={shotOf("c5c")} hot={{ name: B.c5_xoa }} />
      <Clipping />
      <Boards shot={shotOf("c5d")} />
      <Still />
      <Next />
    </>
  );
};

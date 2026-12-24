// EP02 · chương 3: tờ giấy ghi tên chính thức đổi ba lần, còn ngoài cầu người Huế vẫn gọi một tên.
import React from "react";
import { INK } from "../../tokens";
import { body, box, display, drift, GREEN, Ink, pop, Put, ramp, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { pj } from "../../sheet/kit";
import { BEATS as B } from "./beats";
import { Bubble, Paper } from "./cards";
import { T_CALL, T_LINE, T_STRIKE } from "./counts";
import { shotOf } from "./shots";
import { C_TRUONG, CH } from "./ui";

const ROWS = [
  { year: "1900", name: "THÀNH THÁI", note: "tên vua" },
  { year: "sau 1907", name: "CLÉMENCEAU", note: "tên Pháp đặt" },
  { year: "1945", name: "NGUYỄN HOÀNG", note: "" },
  { year: "sau 1975", name: "TRƯỜNG TIỀN", note: "" },
] as const;

const Row: React.FC<{ i: number }> = ({ i }) => {
  const t = useT(), at = T_LINE[i], cut = T_STRIKE[i], k = pop(t, at, 14, 200), x = cut === undefined ? 0 : ramp(t, cut, 0.3), last = i === 3, { year, name, note } = ROWS[i];
  return (
    <div style={{ position: "relative", height: 100, display: "flex", alignItems: "center", gap: 26, borderBottom: i < 3 ? "3px dashed rgba(122,74,40,0.45)" : undefined }}>
      <div style={{ ...body(38, t >= at ? "#7a4a28" : "rgba(122,74,40,0.35)"), width: 168, textAlign: "right", whiteSpace: "nowrap" }}>{year}</div>
      <div style={{ opacity: Math.min(1, k * 2), transform: `translateX(${(1 - k) * 60}px)`, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ ...display(72, last ? GREEN : "#3b2413"), opacity: 1 - 0.45 * x, paddingTop: 12 }}>{name}</span>
        {note ? <span style={{ ...body(29, "#8a6a4a"), fontWeight: 700, opacity: 1 - 0.45 * x, whiteSpace: "nowrap" }}>{note}</span> : null}
      </div>
      {x > 0 ? <svg width={600} height={40} viewBox="0 0 600 40" style={{ position: "absolute", left: 186, top: 32, overflow: "visible" }}><path d="M4 24C120 8 220 34 330 18S520 10 588 22" fill="none" stroke={RED} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={`${x} 2`} /></svg> : null}
    </div>
  );
};

const List: React.FC = () => {
  const t = useT(), a = B.c3_giay - 0.05, end = CH.c3.end + 0.05;
  if (t < a || t >= end) return null;
  const small = ramp(t, B.c3_hue - 0.12, 0.35) * (1 - ramp(t, B.c3_75 - 0.12, 0.35)), n = T_LINE.filter((x) => t >= x).length;
  return (
    <Put x={W / 2} y={318} ay={0} o={win(t, a, end, 0.08)} s={(0.8 + 0.2 * pop(t, a, 15, 170)) * (1 - 0.42 * small)} r={-1 + drift(t, 0.4, 3.1) - 2 * small}>
      <Paper w={920} label="TÊN CẦU TRÊN GIẤY TỜ" pad="36px 40px 16px">
        {ROWS.map((r, i) => <Row key={r.year} i={i} />)}
        {n === 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 150, ...display(86, "#7a4a28"), textAlign: "center", transform: `rotate(${-4 + drift(t, 1, 1.2)}deg)` }}>{t >= B.c3_doi ? "ĐỔI LIÊN TỤC!" : ""}</div> : null}
      </Paper>
    </Put>
  );
};

const CALLERS = [{ x: -126.2, z: -0.9, dy: -36, s: 58, tail: 0.72 }, { x: -127.2, z: 0.5, dy: -160, s: 74, tail: 0.5 }, { x: -126.0, z: 3.0, dy: -30, s: 58, tail: 0.7 }] as const;
const Calls: React.FC = () => {
  const t = useT(), s = shotOf("c3e"), end = s.b;
  if (t < s.a || t >= end) return null;
  return (
    <>
      <Put x={W / 2} y={734} o={win(t, B.c3_hue - 0.04, B.c3_goi - 0.12)} s={0.6 + 0.4 * pop(t, B.c3_hue - 0.04)} r={-2 + drift(t, 0.7, 2)}><Ink size={104}>CÒN NGƯỜI HUẾ?</Ink></Put>
      {CALLERS.map((c, i) => {
        if (t < T_CALL[i]) return null;
        const p = pj(s, t, [c.x, 10.4, c.z]);
        return <Put key={i} x={Math.max(196, Math.min(W - 196, p.x))} y={p.y + c.dy - 44} ay={1} s={0.4 + 0.6 * pop(t, T_CALL[i], 10, 240)} o={win(t, T_CALL[i], end, 0.05)}><Bubble size={c.s} tail={c.tail} bg={i === 1 ? C_TRUONG : undefined}>Trường Tiền!</Bubble></Put>;
      })}
    </>
  );
};

export const Chapter3: React.FC = () => {
  const t = useT();
  if (t < CH.c3.start - 0.05 || t >= CH.c3.end + 0.1) return null;
  return (
    <>
      <List />
      <Calls />
      <Stamp x={760} y={846} at={B.c3_chinh - 0.05} until={CH.c3.end + 0.05} size={78} color={GREEN} r={-7}>CHÍNH THỨC</Stamp>
      <Put x={330} y={846} o={win(t, B.c3_dan, B.c3_chinh + 9)} s={0.6 + 0.4 * pop(t, B.c3_dan)} r={2 + drift(t, 0.5, 2.6)} style={{ ...box(C_TRUONG, INK, "14px 26px 2px"), ...display(50, INK) }}>Tên dân gọi</Put>
    </>
  );
};

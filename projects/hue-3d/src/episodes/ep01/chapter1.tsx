// EP01 · chương 1: câu ca dao hiện theo từng tiếng đọc, đếm được 6 vòm, còn 6 ô trống để hỏi "12 ở đâu?".
import React from "react";
import { TT_ANCHOR } from "../../three/sets/truongTien";
import { INK } from "../../tokens";
import VO from "@projects/hue-3d/episodes/ep01/out/vo_timing.json";
import { BEATS as B } from "./beats";
import { T_ARCH } from "./counts";
import { SHOTS } from "./shots";
import { body, box, CH, drift, GOLD, Ink, PAPER, Pin, pop, Put, ramp, RED, Slots, Stamp, useT, W, win } from "./ui";

const PINK = "#ff9cc4";
/** the first eight displayed words are the verse itself: Cầu Trường Tiền | sáu vài, | mười hai nhịp. */
const said = (i: number) => VO.words[i].s - 0.02;

export const Chapter1: React.FC = () => {
  const t = useT(), end = CH.c1.end;
  if (t >= end + 0.25) return null;
  const up = ramp(t, B.c1_dem - 0.04, 0.45), o = win(t, -1, end + 0.05, 0.01, 0.16);
  const row = (y: number, r: number, size: number, color: string, words: readonly (readonly [string, number])[]) => (
    <Put x={W / 2} y={y} r={r + drift(t, 0.6, 2.6, y)} style={{ display: "flex", gap: size * 0.17 }}>
      {words.map(([w, i]) => {
        const k = pop(t, said(i), 11, 230);
        return <div key={i} style={{ opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 60}px) scale(${0.5 + 0.5 * k})` }}><Ink size={size} color={color}>{w}</Ink></div>;
      })}
    </Put>
  );
  const found = (n: number) => (n <= 6 ? { k: pop(t, T_ARCH[n - 1], 12, 220), color: GOLD } : null);
  const ask = (n: number) => (n > 6 ? ramp(t, B.c1_rua - 0.05 + (n - 7) * 0.06, 0.25) * (0.75 + 0.25 * Math.sin(t * 9 + n)) : 0);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${W / 2}px 246px`, transform: `scale(${1 - 0.56 * up})` }}>
        {row(330, -2, 104, PAPER, [["“Cầu", 0], ["Trường", 1], ["Tiền", 2]])}
        {row(484, -3, 206, GOLD, [["SÁU", 3], ["VÀI,", 4]])}
        {row(652, 1.5, 118, PINK, [["MƯỜI", 5], ["HAI", 6], ["NHỊP”", 7]])}
      </div>
      <Put x={W / 2} y={500} s={0.7 + 0.3 * pop(t, B.c1_dem + 0.05)} o={win(t, B.c1_dem + 0.05, end + 1)} r={-1 + drift(t, 0.5, 2.9)} style={{ ...box(PAPER, INK, "12px 22px 14px"), display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ ...body(32), display: "flex", justifyContent: "space-between" }}>
          <span>Thấy <b style={{ color: "#b77a00" }}>{T_ARCH.filter((x) => t >= x).length}</b> vòm thép</span>
          <span style={{ color: RED, opacity: ramp(t, B.c1_rua - 0.1, 0.2) }}>Ca dao nói tới 12</span>
        </div>
        <Slots filled={found} hint={ask} cell={98} />
      </Put>
      {T_ARCH.map((x, i) => (
        <React.Fragment key={i}>
          {["c1b", "c1c"].map((id) => <Pin key={id} shot={SHOTS.find((s) => s.id === id)!} at={x} until={end + 0.05} world={TT_ANCHOR.spanTop(i + 1)} size={Math.max(34, 58 - i * 5)} lift={26}>{i + 1}</Pin>)}
        </React.Fragment>
      ))}
      <Stamp x={600} y={1140} at={B.c1_rua + 0.25} until={end + 0.05} size={122} r={-5}>12 Ở ĐÂU?</Stamp>
    </div>
  );
};

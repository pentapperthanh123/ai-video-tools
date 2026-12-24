// EP02: chapter lookup, spoken words and the lettering of the two real name boards.
import React from "react";
import VO from "@projects/hue-3d/episodes/ep02/out/vo_timing.json";
import { display, GOLD, OnBoard, ramp, useT } from "../../sheet/kit";
import { narration } from "../../sheet/words";
import type { ShotSpec } from "../../three/spec";
import { FONT_BODY, INK } from "../../tokens";
import { CHAPTERS } from "./beats";
import { CONCRETE, FACE, STEEL } from "./set";

export const SPOKEN = VO.spoken;
export const { sayAt } = narration("ep02", VO.words);
type ChId = "c1" | "c2" | "c3" | "c4" | "c5";
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChId, (typeof CHAPTERS)[number]>;

/** colours that stand for the two names in the whole episode */
export const C_TRUONG = GOLD, C_TRANG = "#ff9cc4";

// ---------------------------------------------------------------- lettering of the two boards
const U = 200; // text pixels per metre of board
const mid: React.CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" };

/** concrete board on the right: yellow letters on grey */
export const ConcreteText: React.FC<{ readonly shot: ShotSpec; readonly side?: 1 | -1; readonly hot?: number }> = ({ shot, side = 1, hot }) => {
  const t = useT(), k = hot === undefined || t < hot ? 0 : Math.exp(-(t - hot) / 0.6), on = hot !== undefined ? ramp(t, hot - 0.04, 0.14) : 0;
  const edge = `4px 5px 0 rgba(36,23,38,0.85)`, line = (size: number): React.CSSProperties => ({ ...display(size, "#ffd63f"), lineHeight: 1.02, textShadow: edge });
  return (
    <OnBoard shot={shot} face={FACE.concrete(side)} w={(CONCRETE.w - 0.5) * U} h={(CONCRETE.h - 0.5) * U} style={mid}>
      <div style={{ ...line(84), letterSpacing: 14 }}>CẦU</div>
      <div style={{ ...line(99), marginTop: -6, color: on > 0.5 ? "#fff0a0" : "#ffd63f", textShadow: `${edge}, 0 0 ${60 * k}px rgba(255,220,90,${k})` }}>TRƯỜNG TIỀN</div>
      <div style={{ ...line(47), marginTop: 12 }}>KHÔI PHỤC 1991 - 1995</div>
      <div style={{ ...line(47) }}>DÀI 402,60 M</div>
    </OnBoard>
  );
};

export type SteelLine = "name" | "firm" | "years";
/** steel plate on the left: raised letters in the paint of the bridge */
export const SteelText: React.FC<{ readonly shot: ShotSpec; readonly side?: 1 | -1; readonly hot?: Partial<Record<SteelLine, number>> }> = ({ shot, side = 1, hot = {} }) => {
  const t = useT();
  const st = (id: SteelLine, size: number): React.CSSProperties => {
    const at = hot[id], on = at !== undefined && t >= at, k = on ? Math.exp(-(t - at) / 0.6) : 0;
    return { fontFamily: FONT_BODY, fontWeight: 800, fontSize: size, lineHeight: 1.16, whiteSpace: "nowrap", color: on ? "#ffe27a" : "#f7fafc", textShadow: `2px 3px 0 rgba(36,23,38,0.9), 0 0 ${40 * k}px rgba(255,220,90,${k})` };
  };
  return (
    <OnBoard shot={shot} face={FACE.steel(side)} w={STEEL.w * U} h={STEEL.h * U} style={{ ...mid, justifyContent: "flex-start", paddingTop: 34 }}>
      <div style={st("name", 40)}>CẦU</div>
      <div style={st("name", 43)}>TRÀNG TIỀN</div>
      <div style={{ ...st("firm", 32), marginTop: 14 }}>C.TY CẦU 1</div>
      <div style={st("firm", 32)}>THĂNG LONG</div>
      <div style={{ width: 92, height: 5, background: "#f7fafc", boxShadow: `2px 3px 0 ${INK}`, margin: "16px 0 12px" }} />
      <div style={{ ...st("years", 27), fontWeight: 700 }}>Khôi phục:</div>
      <div style={st("years", 36)}>1991-1995</div>
      <svg width={96} height={44} viewBox="0 0 96 44" style={{ marginTop: 10 }}>
        <g fill="none" stroke={INK} strokeWidth={7} transform="translate(2 3)"><path d="M48 40C36 28 36 14 48 4C60 14 60 28 48 40ZM44 38C28 38 18 28 14 14C28 16 38 24 44 38ZM52 38C68 38 78 28 82 14C68 16 58 24 52 38Z" /></g>
        <g fill="#f7fafc" stroke="#8b98a5" strokeWidth={2}><path d="M48 40C36 28 36 14 48 4C60 14 60 28 48 40ZM44 38C28 38 18 28 14 14C28 16 38 24 44 38ZM52 38C68 38 78 28 82 14C68 16 58 24 52 38Z" /></g>
      </svg>
    </OnBoard>
  );
};

/** both boards in one shot */
export const Boards: React.FC<{ readonly shot: ShotSpec; readonly truong?: number; readonly trang?: number }> = ({ shot, truong, trang }) => (
  <><ConcreteText shot={shot} hot={truong} /><SteelText shot={shot} hot={trang === undefined ? {} : { name: trang }} /></>
);

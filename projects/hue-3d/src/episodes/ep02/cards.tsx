// EP02: paper things of the chapter graphics (record sheet, name plate, news card, enamel street sign, check marks).
import React from "react";
import { HAN_BOX, HanId, hanPath } from "../../sheet/han";
import { body, box, BROWN, display, drift, GOLD, GREEN, OLD, PAPER, pop, ramp, RED, useT } from "../../sheet/kit";
import { FONT_BODY, INK } from "../../tokens";

/** aged sheet: double brown frame, ribbon label */
export const Paper: React.FC<{ readonly w: number; readonly label: string; readonly tone?: string; readonly pad?: string; readonly children: React.ReactNode }> = ({ w, label, tone = BROWN, pad = "54px 44px 30px", children }) => (
  <div style={{ position: "relative", width: w, boxSizing: "border-box", padding: pad, borderRadius: 16, border: `6px solid ${INK}`, boxShadow: `10px 12px 0 ${INK}`, background: `radial-gradient(110% 90% at 46% 36%, #fdf3d9, ${OLD} 58%, #e4c98f)` }}>
    <div style={{ position: "absolute", inset: 11, border: `4px solid ${BROWN}`, borderRadius: 8, opacity: 0.7 }} />
    <div style={{ position: "absolute", left: "50%", top: -30, transform: "translateX(-50%)", ...body(33, PAPER), background: tone, border: `5px solid ${INK}`, borderRadius: 10, padding: "5px 26px", whiteSpace: "nowrap", letterSpacing: 1 }}>{label}</div>
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

/** hand-drawn check or cross that is written at `at` */
export const Mark: React.FC<{ readonly at: number; readonly ok: boolean; readonly size?: number; readonly color?: string }> = ({ at, ok, size = 58, color }) => {
  const t = useT(), c = color ?? (ok ? GREEN : RED), k = ramp(t, at, 0.2), k2 = ramp(t, at + 0.12, 0.18);
  const line = { fill: "none", stroke: c, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ flex: "none", overflow: "visible", transform: `scale(${0.6 + 0.4 * pop(t, at)})` }}>
      {ok ? <path d="M7 26L19 38L42 9" {...line} strokeDasharray={`${k} 2`} /> : <><path d="M9 9L39 39" {...line} strokeDasharray={`${k} 2`} /><path d="M39 9L9 39" {...line} strokeDasharray={`${k2} 2`} /></>}
    </svg>
  );
};

/** one Chinese character written stroke by stroke between two instants */
export const Han: React.FC<{ readonly id: HanId; readonly size: number; readonly from: number; readonly to: number; readonly color?: string }> = ({ id, size, from, to, color = "#2a1a1e" }) => {
  const t = useT(), strokes = hanPath(id).split("M").filter(Boolean);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${HAN_BOX} ${HAN_BOX}`} style={{ position: "relative", overflow: "visible" }}>
      {strokes.map((d, i) => {
        const k = ramp(t, from + ((to - from) * i) / strokes.length, 0.12);
        return k <= 0 ? null : <path key={i} d={`M${d}`} fill={color} stroke={color} strokeWidth={3} opacity={k} transform={`translate(0 ${(1 - k) * -14})`} />;
      })}
    </svg>
  );
};

/** newspaper clipping: rules, dateline, rows */
export const News: React.FC<{ readonly w: number; readonly head: string; readonly date: string; readonly children: React.ReactNode }> = ({ w, head, date, children }) => (
  <div style={{ ...box("#fbf7ee", INK, "20px 34px 26px"), width: w, borderRadius: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `6px double ${INK}`, paddingBottom: 6 }}>
      <span style={display(46, INK)}>{head}</span><span style={{ ...body(29, "#6a5a60"), fontWeight: 700 }}>{date}</span>
    </div>
    {children}
  </div>
);

/** blue enamel street sign (illustration, not a copy of a real one) */
export const StreetSign: React.FC<{ readonly small: string; readonly name: string; readonly foot: string }> = ({ small, name, foot }) => (
  <div style={{ background: "#1c4fa3", border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `10px 12px 0 ${INK}`, padding: 12 }}>
    <div style={{ border: `6px solid ${PAPER}`, borderRadius: 12, padding: "10px 46px 8px", textAlign: "center", color: PAPER }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 40, letterSpacing: 8, lineHeight: 1.2 }}>{small}</div>
      <div style={{ ...display(112, PAPER), lineHeight: 1 }}>{name}</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 34, letterSpacing: 4, lineHeight: 1.25, color: "#ffe27a" }}>{foot}</div>
    </div>
  </div>
);

/** speech bubble with a tail pointing down */
export const Bubble: React.FC<{ readonly size: number; readonly tail?: number; readonly bg?: string; readonly children: React.ReactNode }> = ({ size, tail = 0.5, bg = PAPER, children }) => {
  const t = useT();
  return (
    <div style={{ position: "relative", ...display(size, INK), background: bg, border: `6px solid ${INK}`, borderRadius: 34, padding: `${size * 0.22}px ${size * 0.5}px ${size * 0.04}px`, transform: `rotate(${drift(t, 1.1, 1.7, size)}deg)` }}>
      {children}
      <svg width={54} height={44} viewBox="0 0 54 44" style={{ position: "absolute", left: `calc(${tail * 100}% - 27px)`, top: "calc(100% - 3px)" }}><path d="M4 0L22 38L46 0" fill={bg} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M7 -4H43V3H7Z" fill={bg} /></svg>
    </div>
  );
};

/** plate with a changing first word: the name stays, the thing it names changes */
export const NamePlate: React.FC<{ readonly kind: string; readonly at: number; readonly bg?: string }> = ({ kind, at, bg = GOLD }) => {
  const t = useT(), k = pop(t, at, 12, 210);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ ...display(62, PAPER), background: INK, borderRadius: "20px 20px 0 0", padding: "12px 40px 0", transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: "50% 100%" }}>{kind}</div>
      <div style={{ ...box(bg, INK, "16px 40px 0"), ...display(132, INK) }}>TRƯỜNG TIỀN</div>
    </div>
  );
};

// Shared pieces of the HTML layer that lies over the 3D stage (episode 02 onwards; EP01 keeps its own locked copy).
// Everything is laid out in reference pixels on a REF_W-wide sheet, timed in body seconds and driven by the frame only.
import React, { createContext, useContext } from "react";
import { spring } from "remotion";
import { clamp01, project, ramp, ShotSpec, V3 } from "../three/spec";
import { FONT_BODY, FONT_DISPLAY, INK, REF_W } from "../tokens";

export const W = REF_W;
export const H = (REF_W * 16) / 9;
export const FPS = 30;
export const ASPECT = W / H;

export const PAPER = "#fff6e6", GOLD = "#f6c445", RED = "#e0533f", TEAL = "#17a2a2", VIOLET = "#7b4fd0", GREEN = "#2f8a4f";
export const BLUE = "#174a9c", LINE = "#dff0ff", OLD = "#f4e3bf", BROWN = "#7a4a28", CORAL = "#ff7a59";

// ---------------------------------------------------------------- clock
const Clock = createContext(0);
export const ClockProvider = Clock.Provider;
/** body time in seconds */
export const useT = () => useContext(Clock);

/** 0 before `at`, springs to 1 (small overshoot) */
export const pop = (t: number, at: number, damping = 13, stiffness = 190, mass = 0.7) =>
  t < at ? 0 : spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness, mass } });
/** visibility window with short fades */
export const win = (t: number, a: number, b: number, fadeIn = 0.12, fadeOut = 0.18) => clamp01((t - a) / fadeIn) * clamp01((b - t) / fadeOut);
/** gentle endless motion so that nothing on screen ever stands still */
export const drift = (t: number, amp: number, period: number, phase = 0) => amp * Math.sin((2 * Math.PI * t) / period + phase);
/** number of beats already reached */
export const count = (t: number, beats: readonly number[]) => beats.reduce((n, b) => n + (t >= b ? 1 : 0), 0);
export const steps = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / Math.max(1, n - 1));

/** world point -> sheet pixels with the camera of `shot` at t */
export const pj = (shot: ShotSpec, t: number, p: V3) => {
  const s = project(shot, t, p, ASPECT);
  return { x: s.x * W, y: s.y * H, on: s.visible };
};

// ---------------------------------------------------------------- layout primitives
/** the font set here reaches every text of a chapter that names none itself, SVG <text> included */
export const Sheet: React.FC<{ readonly u: number; readonly children: React.ReactNode }> = ({ u, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${u})`, transformOrigin: "0 0", overflow: "hidden", fontFamily: FONT_BODY }}>{children}</div>
);

type PutProps = {
  readonly x: number; readonly y: number; readonly o?: number; readonly s?: number; readonly r?: number;
  readonly ax?: number; readonly ay?: number; readonly w?: number; readonly style?: React.CSSProperties; readonly children?: React.ReactNode;
};
/** element pinned by its (ax, ay) anchor to (x, y); disappears when opacity or scale is 0 */
export const Put: React.FC<PutProps> = ({ x, y, o = 1, s = 1, r = 0, ax = 0.5, ay = 0.5, w, style, children }) =>
  o <= 0.004 || s <= 0.004 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w ?? "max-content", opacity: o, transformOrigin: `${ax * 100}% ${ay * 100}%`,
      transform: `translate(${-ax * 100}%, ${-ay * 100}%) rotate(${r}deg) scale(${s})`, ...style }}>{children}</div>
  );

export const box = (bg: string = PAPER, fg: string = INK, pad = "16px 28px", edge: string = INK): React.CSSProperties => ({
  background: bg, color: fg, border: `6px solid ${edge}`, borderRadius: 24, padding: pad, boxShadow: `9px 10px 0 ${INK}`, boxSizing: "border-box",
});
export const display = (size: number, color?: string): React.CSSProperties => ({ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.04, whiteSpace: "nowrap", ...(color ? { color } : {}) });
export const body = (size: number, color?: string): React.CSSProperties => ({ fontFamily: FONT_BODY, fontWeight: 800, fontSize: size, lineHeight: 1.28, ...(color ? { color } : {}) });

/** poster lettering: flat colour, thick ink outline, hard shadow */
export const Ink: React.FC<{ readonly size: number; readonly color?: string; readonly stroke?: number; readonly children: React.ReactNode }> = ({ size, color = PAPER, stroke, children }) => {
  const k = stroke ?? Math.max(8, size * 0.085);
  return <div style={{ ...display(size, color), lineHeight: 0.98, WebkitTextStroke: `${k}px ${INK}`, paintOrder: "stroke fill", textShadow: `${k * 0.7}px ${k * 0.85}px 0 ${INK}` }}>{children}</div>;
};

export const Stamp: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly until: number; readonly size?: number; readonly color?: string; readonly r?: number; readonly maxW?: number; readonly children: React.ReactNode }> = ({ x, y, at, until, size = 96, color = RED, r = -6, maxW = 940, children }) => {
  const t = useT(), s = pop(t, at, 12, 210);
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.06)} s={(1.75 - 0.75 * s) * (1 + drift(t, 0.012, 1.3))} r={r + drift(t, 0.7, 2.1)}
      style={{ ...display(size, color), background: PAPER, border: `9px solid ${color}`, outline: `5px solid ${INK}`, borderRadius: 20, padding: "14px 30px 10px", boxShadow: `9px 10px 0 ${INK}`, maxWidth: maxW, textAlign: "center", whiteSpace: "normal" }}>{children}</Put>
  );
};

export const Pill: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly until: number; readonly size?: number; readonly bg?: string; readonly fg?: string; readonly r?: number; readonly ax?: number; readonly maxW?: number; readonly children: React.ReactNode }> = ({ x, y, at, until, size = 38, bg = INK, fg = PAPER, r = 0, ax = 0.5, maxW = 940, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} ax={ax} o={win(t, at, until)} s={0.55 + 0.45 * pop(t, at)} r={r}
      style={{ ...body(size, fg), background: bg, border: `5px solid ${INK}`, borderRadius: 999, padding: "9px 26px", boxShadow: `6px 7px 0 ${INK}`, whiteSpace: "normal", textAlign: "center", maxWidth: maxW }}>{children}</Put>
  );
};

/** 3D-projected dimension line between two world points with arrowheads and optional dashed extension leaders. */
export const Dim: React.FC<{
  readonly shot: ShotSpec;
  readonly a: V3;
  readonly b: V3;
  readonly at?: number;
  readonly until?: number;
  readonly from?: readonly [V3, V3];
  readonly k?: number;
  readonly color?: string;
  readonly width?: number;
}> = ({ shot, a, b, at = shot.a, until = shot.b, from, k, color = LINE, width = 6 }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const o = win(t, at, until, 0.08, 0.14);
  const kk = k ?? ramp(t, at, 0.55);
  if (o <= 0 || kk <= 0.01) return null;
  const A = pj(shot, t, a), E = pj(shot, t, b);
  if (!A.on || !E.on) return null;
  const Bx = A.x + (E.x - A.x) * kk, By = A.y + (E.y - A.y) * kk;
  const len = Math.hypot(E.x - A.x, E.y - A.y) || 1, ux = (E.x - A.x) / len, uy = (E.y - A.y) / len, q = 22;
  const head = (x: number, y: number, s: number) => `M ${x} ${y} L ${x + s * (ux * q) - uy * q * 0.42} ${y + s * (uy * q) + ux * q * 0.42} L ${x + s * (ux * q) + uy * q * 0.42} ${y + s * (uy * q) - ux * q * 0.42} Z`;
  const tick = (x: number, y: number) => <line x1={x - uy * 20} y1={y + ux * 20} x2={x + uy * 20} y2={y - ux * 20} stroke={color} strokeWidth={width} />;
  return (
    <Svg o={o}>
      {from ? from.map((p, i) => {
        const s = pj(shot, t, p), e = i ? E : A;
        return !s.on || (i && kk < 0.98) ? null : <line key={i} x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke={color} strokeWidth={3} strokeDasharray="10 9" opacity={0.85} />;
      }) : null}
      <line x1={A.x} y1={A.y} x2={Bx} y2={By} stroke={INK} strokeWidth={width + 6} strokeLinecap="round" opacity={0.55} />
      <line x1={A.x} y1={A.y} x2={Bx} y2={By} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={head(A.x, A.y, 1)} fill={color} />{tick(A.x, A.y)}
      <path d={head(Bx, By, -1)} fill={color} />{kk > 0.98 ? tick(E.x, E.y) : null}
    </Svg>
  );
};

/** label pinned to a world point, with a stem */
export const Pin: React.FC<{ readonly shot: ShotSpec; readonly at: number; readonly until: number; readonly world: V3; readonly size?: number; readonly bg?: string; readonly fg?: string; readonly lift?: number; readonly down?: boolean; readonly dx?: number; readonly ax?: number; readonly children: React.ReactNode }> = ({ shot, at, until, world, size = 44, bg = GOLD, fg = INK, lift = 30, down = false, dx = 0, ax = 0.5, children }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const p = pj(shot, t, world);
  if (!p.on) return null;
  const d = down ? 1 : -1, o = win(t, at, until, 0.08, 0.14), s = 0.4 + 0.6 * pop(t, at);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
        <line x1={p.x} y1={p.y} x2={p.x + dx} y2={p.y + d * lift} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={p.x} cy={p.y} r={7} fill={bg} stroke={INK} strokeWidth={4} />
      </svg>
      <Put x={p.x + dx} y={p.y + d * lift} ax={ax} ay={down ? 0 : 1} o={o} s={s} style={{ ...display(size, fg), background: bg, border: `5px solid ${INK}`, borderRadius: 16, padding: "9px 18px 2px", boxShadow: `5px 6px 0 ${INK}` }}>{children}</Put>
    </>
  );
};

export const Svg: React.FC<{ readonly o?: number; readonly children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>{children}</svg>
);

/** travelling sine with soft ends, as an SVG path (sound wave under a line of verse) */
export const clampWave = (x0: number, x1: number, y: number, amp: number, len: number, phase: number, k: number) => {
  const xe = x0 + (x1 - x0) * k, pts: string[] = [];
  for (let x = x0; x <= xe; x += 9) {
    const u = (x - x0) / (x1 - x0), env = Math.min(1, u * 5, (1 - u) * 5);
    pts.push(`${pts.length ? "L" : "M"} ${x.toFixed(1)} ${(y + amp * env * Math.sin((2 * Math.PI * x) / len - phase)).toFixed(1)}`);
  }
  return pts.join(" ");
};

/** CSS matrix that carries a w x h box onto four sheet points (top-left, top-right, bottom-right, bottom-left) */
export const quadMatrix = (w: number, h: number, p: readonly { x: number; y: number }[]): string | null => {
  const [p0, p1, p2, p3] = p;
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x, dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  if (det > -1) return null; // edge-on or seen from behind (y points down, so a board facing us has a negative determinant)
  const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [(p1.x - p0.x + g * p1.x) / w, (p1.y - p0.y + g * p1.y) / w, 0, g / w, (p3.x - p0.x + k * p3.x) / h, (p3.y - p0.y + k * p3.y) / h, 0, k / h, 0, 0, 1, 0, p0.x, p0.y, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(9)).join(",")})`;
};

/** flat HTML box (w x h pixels) laid on a board of the 3D world; `face` = its corners as read: top-left, top-right, bottom-right, bottom-left */
export const OnBoard: React.FC<{ readonly shot: ShotSpec; readonly face: readonly V3[]; readonly w: number; readonly h: number; readonly style?: React.CSSProperties; readonly children: React.ReactNode }> = ({ shot, face, w, h, style, children }) => {
  const t = useT();
  if (t < shot.a || t >= shot.b) return null;
  const p = face.map((q) => pj(shot, t, q));
  if (p.some((q) => q.x < -W * 4 || q.x > W * 5 || q.y < -H * 3 || q.y > H * 4)) return null;
  const m = quadMatrix(w, h, p);
  return m ? <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: m, boxSizing: "border-box", ...style }}>{children}</div> : null;
};

/** repeatable 0..1 value from an index: frames render out of order on several threads, so nothing may be random */
export const h1 = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

/** Aged archival document sheet (double brown frame, ribbon header). */
export const Paper: React.FC<{ readonly w?: number; readonly label: string; readonly tone?: string; readonly pad?: string; readonly children: React.ReactNode }> = ({ w = 860, label, tone = BROWN, pad = "52px 42px 28px", children }) => (
  <div style={{ position: "relative", width: w, boxSizing: "border-box", padding: pad, borderRadius: 16, border: `6px solid ${INK}`, boxShadow: `10px 12px 0 ${INK}`, background: `radial-gradient(110% 90% at 46% 36%, #fdf3d9, ${OLD} 58%, #e4c98f)` }}>
    <div style={{ position: "absolute", inset: 11, border: `4px solid ${BROWN}`, borderRadius: 8, opacity: 0.7 }} />
    <div style={{ position: "absolute", left: "50%", top: -30, transform: "translateX(-50%)", ...body(32, PAPER), background: tone, border: `5px solid ${INK}`, borderRadius: 10, padding: "5px 24px", whiteSpace: "nowrap", letterSpacing: 1 }}>{label}</div>
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

/** Newspaper clipping card with double masthead rule & dateline. */
export const News: React.FC<{ readonly w?: number; readonly head: string; readonly date: string; readonly children: React.ReactNode }> = ({ w = 860, head, date, children }) => (
  <div style={{ ...box("#fbf7ee", INK, "20px 32px 24px"), width: w, borderRadius: 12 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `6px double ${INK}`, paddingBottom: 6, marginBottom: 10 }}>
      <span style={display(44, INK)}>{head}</span>
      <span style={{ ...body(28, "#6a5a60"), fontWeight: 700 }}>{date}</span>
    </div>
    {children}
  </div>
);

export { ramp };

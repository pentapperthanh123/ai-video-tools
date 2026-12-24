// EP01: shared pieces of the HTML layer. Everything is laid out in reference pixels (1080-wide sheet) inside <Sheet>,
// timed in body seconds, and driven by the frame only.
// The top bar sits in a fixed place inside the TikTok safe area; camera moves, shakes and flashes only touch the stage
// underneath it.
import React, { createContext, useContext } from "react";
import { spring } from "remotion";
import { clamp01, project, ramp, ShotSpec, V3 } from "../../three/spec";
import { FONT_BODY, FONT_DISPLAY, INK, REF_W } from "../../tokens";
import VO from "@projects/hue-3d/episodes/ep01/out/vo_timing.json";
import { CHAPTERS } from "./beats";

/** the words as they are read: Mèo Mệ's lips follow them */
export const SPOKEN = VO.spoken;

export const W = REF_W;
export const H = (REF_W * 16) / 9;
export const FPS = 30;
export const ASPECT = W / H;

export const PAPER = "#fff6e6", GOLD = "#f6c445", RED = "#e0533f", TEAL = "#17a2a2", VIOLET = "#7b4fd0", GREEN = "#2f8a4f";
export const BLUE = "#174a9c", LINE = "#dff0ff", OLD = "#f4e3bf", BROWN = "#7a4a28", CORAL = "#ff7a59";

type ChapterId = (typeof CHAPTERS)[number]["id"];
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChapterId, (typeof CHAPTERS)[number]>;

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
export const Sheet: React.FC<{ readonly u: number; readonly children: React.ReactNode }> = ({ u, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${u})`, transformOrigin: "0 0", overflow: "hidden" }}>{children}</div>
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

export const Stamp: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly until: number; readonly size?: number; readonly color?: string; readonly r?: number; readonly children: React.ReactNode }> = ({ x, y, at, until, size = 96, color = RED, r = -6, children }) => {
  const t = useT(), s = pop(t, at, 12, 210);
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.06)} s={(1.75 - 0.75 * s) * (1 + drift(t, 0.012, 1.3))} r={r + drift(t, 0.7, 2.1)}
      style={{ ...display(size, color), background: PAPER, border: `9px solid ${color}`, outline: `5px solid ${INK}`, borderRadius: 20, padding: "14px 30px 4px", boxShadow: `9px 10px 0 ${INK}` }}>{children}</Put>
  );
};

export const Pill: React.FC<{ readonly x: number; readonly y: number; readonly at: number; readonly until: number; readonly size?: number; readonly bg?: string; readonly fg?: string; readonly r?: number; readonly ax?: number; readonly children: React.ReactNode }> = ({ x, y, at, until, size = 38, bg = INK, fg = PAPER, r = 0, ax = 0.5, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} ax={ax} o={win(t, at, until)} s={0.55 + 0.45 * pop(t, at)} r={r}
      style={{ ...body(size, fg), background: bg, border: `5px solid ${INK}`, borderRadius: 999, padding: "9px 26px", boxShadow: `6px 7px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</Put>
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

/** 12 little arches in two rows: the empty second row asks the question in chapter 1 and is filled in chapter 2 */
export const Slots: React.FC<{ readonly filled: (n: number) => { k: number; color: string } | null; readonly hint: (n: number) => number; readonly cell?: number }> = ({ filled, hint, cell = 122 }) => {
  const h = cell * 0.62;
  return (
    <svg width={cell * 6} height={h * 2 + 26} viewBox={`0 0 ${cell * 6} ${h * 2 + 26}`} style={{ display: "block" }}>
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1, col = i % 6, row = Math.floor(i / 6), f = filled(n), q = hint(n);
        const x = col * cell + 9, y = row * (h + 26), w = cell - 18, k = f ? f.k : 0;
        const arch = `M ${x} ${y + h - 6} Q ${x + w / 2} ${y - h * 0.62} ${x + w} ${y + h - 6}`;
        const yAt = (v: number) => { const a = 1 - v; return a * a * (y + h - 6) + 2 * a * v * (y - h * 0.62) + v * v * (y + h - 6); };
        return (
          <g key={n}>
            {q > 0 ? (
              <g opacity={q * (1 - Math.min(1, k * 1.4))}>
                <path d={arch} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="11 10" opacity={0.55} />
                <line x1={x} y1={y + h - 6} x2={x + w} y2={y + h - 6} stroke={INK} strokeWidth={5} strokeDasharray="11 10" opacity={0.55} />
                <text x={x + w / 2} y={y + h - 14} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={h * 0.62} fill={RED}>?</text>
              </g>
            ) : null}
            {f && k > 0.01 ? (
              <g transform={`translate(${x + w / 2} ${y + h}) scale(${0.5 + 0.5 * k}) translate(${-(x + w / 2)} ${-(y + h)})`} opacity={Math.min(1, k * 1.6)}>
                <path d={arch} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
                {[0.2, 0.35, 0.5, 0.65, 0.8].map((v) => <line key={v} x1={x + w * v} y1={yAt(v)} x2={x + w * v} y2={y + h - 6} stroke={INK} strokeWidth={5} />)}
                <line x1={x - 3} y1={y + h - 6} x2={x + w + 3} y2={y + h - 6} stroke={INK} strokeWidth={13} strokeLinecap="round" />
                <path d={arch} fill="none" stroke={f.color} strokeWidth={8} strokeLinecap="round" />
                <line x1={x} y1={y + h - 6} x2={x + w} y2={y + h - 6} stroke={f.color} strokeWidth={5} strokeLinecap="round" />
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- chrome: top bar
const BAR_X = 40, BAR_W = W - 80;
export const TopBar: React.FC = () => {
  const t = useT();
  const i = Math.max(0, CHAPTERS.findIndex((c) => t < c.end)), idx = t >= CHAPTERS[CHAPTERS.length - 1].end ? CHAPTERS.length - 1 : i;
  const cur = CHAPTERS[idx], k = idx === 0 ? 1 : pop(t, cur.start, 16, 170), gap = 10, seg = (BAR_W - gap * (CHAPTERS.length - 1)) / CHAPTERS.length;
  return (
    <>
      <div style={{ position: "absolute", left: BAR_X, top: 142, display: "flex", gap: 14, alignItems: "stretch" }}>
        <div style={{ ...body(31, INK), background: GOLD, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 18px", letterSpacing: 1 }}>TẬP 01</div>
        <div style={{ ...body(31, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 20px", overflow: "hidden", whiteSpace: "nowrap" }}>
          <div style={{ transform: `translateY(${(1 - k) * 110}%)`, opacity: Math.min(1, k * 1.5) }}>
            <span style={{ color: GOLD }}>{idx + 1}/{CHAPTERS.length}</span>&nbsp;&nbsp;{cur.title}
          </div>
        </div>
      </div>
      {CHAPTERS.map((c, n) => (
        <div key={c.id} style={{ position: "absolute", left: BAR_X + n * (seg + gap), top: 212, width: seg, height: 14, boxSizing: "border-box", borderRadius: 8, background: "rgba(255,246,230,0.55)", border: `3px solid ${INK}`, overflow: "hidden" }}>
          <div style={{ width: `${100 * clamp01((t - c.start) / (c.end - c.start))}%`, height: "100%", background: GOLD }} />
        </div>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- chrome: captions (karaoke on the word being read)
type Word = { readonly s: number; readonly e: number; readonly w: string };
const CUES = (() => {
  let k = 0;
  return VO.cues.map((c) => {
    const n = c.text.split(" ").length, words: Word[] = VO.words.slice(k, k + n).map(({ s, e, w }) => ({ s, e, w }));
    k += n;
    return { start: c.start, end: c.end, words };
  });
})();
export const CAP = { x: 296, y: 1416, w: 616 };
export const Captions: React.FC = () => {
  const t = useT();
  const cue = CUES.find((c) => t >= c.start - 0.04 && t < c.end - 0.04);
  if (!cue) return null;
  const k = pop(t, cue.start - 0.04, 20, 260);
  return (
    <Put x={CAP.x} y={CAP.y} ax={0} w={CAP.w} s={0.97 + 0.03 * k} >
      <div style={{ ...body(43, PAPER), lineHeight: 1.24, minHeight: 138, boxSizing: "border-box", display: "flex", alignItems: "center", background: INK, border: `4px solid ${PAPER}`, borderRadius: 22, padding: "11px 24px 13px", boxShadow: "0 8px 0 rgba(20,10,24,0.45)" }}>
        <div style={{ textWrap: "balance" }}>{cue.words.map((w, i) => {
          const on = t >= w.s - 0.03 && (i === cue.words.length - 1 || t < cue.words[i + 1].s - 0.03), done = t >= w.s - 0.03;
          return <React.Fragment key={i}><span style={{ color: on ? GOLD : PAPER, opacity: done ? 1 : 0.6 }}>{w.w}</span>{i < cue.words.length - 1 ? " " : ""}</React.Fragment>;
        })}</div>
      </div>
    </Put>
  );
};

// ---------------------------------------------------------------- words of the narration
const bare = (w: string) => w.toLowerCase().replace(/[“”".,:;?!]/g, "");
const sceneWords = (scene: string) => VO.words.filter((w) => w.scene === scene);
const indexOf = (scene: string, phrase: string, start = 0) => {
  const have = sceneWords(scene).map((w) => bare(w.w)), want = phrase.split(" ").map(bare);
  for (let i = start; i + want.length <= have.length; i++) if (want.every((x, k) => have[i + k] === x)) return i;
  throw new Error(`ep01: "${phrase}" is not spoken in ${scene} (vo.json changed?)`);
};
/** body time at which a displayed phrase starts being read */
export const sayAt = (scene: string, phrase: string) => sceneWords(scene)[indexOf(scene, phrase)].s;

type Piece = string | readonly [phrase: string, at: number];
/** verse whose words brighten as they are read; [phrase, at] pieces also get a marker stroke */
export const Verse: React.FC<{ readonly scene: string; readonly from?: string; readonly size: number; readonly lines: readonly (readonly Piece[])[] }> = ({ scene, from, size, lines }) => {
  const t = useT(), all = sceneWords(scene);
  let k = indexOf(scene, lines[0].map((x) => (typeof x === "string" ? x : x[0])).filter((x) => bare(x) !== "").join(" "), from ? indexOf(scene, from) : 0);
  return (
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, color: "#3b2413", textAlign: "center", lineHeight: 1.24, whiteSpace: "nowrap" }}>
      {lines.map((ln, i) => (
        <div key={i}>
          {ln.map((piece, j) => {
            const txt = typeof piece === "string" ? piece : piece[0], mark = typeof piece === "string" ? 0 : ramp(t, piece[1], 0.35), glue = bare(txt) === "";
            const words = txt.split(" ").map((w) => (bare(w) === "" ? { w, s: 0 } : { w, s: all[k++].s }));
            return (
              <React.Fragment key={j}>
                {j > 0 && !glue ? " " : ""}
                <span style={typeof piece === "string" ? undefined : { background: `linear-gradient(90deg, ${GOLD} ${mark * 100}%, transparent ${mark * 100}%)`, borderRadius: 10, padding: "0 6px", margin: "0 -6px", boxDecorationBreak: "clone" }}>
                  {words.map((w, n) => <React.Fragment key={n}>{n ? " " : ""}<span style={{ opacity: 0.34 + 0.66 * ramp(t, w.s - 0.05, 0.14) }}>{w.w}</span></React.Fragment>)}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** travelling sine with soft ends, as an SVG path (sound wave under a line of verse) */
export const clampWave = (x0: number, x1: number, y: number, amp: number, len: number, phase: number, k: number) => {
  const xe = x0 + (x1 - x0) * k, pts: string[] = [];
  for (let x = x0; x <= xe; x += 9) {
    const u = (x - x0) / (x1 - x0), env = Math.min(1, u * 5, (1 - u) * 5);
    pts.push(`${pts.length ? "L" : "M"} ${x.toFixed(1)} ${(y + amp * env * Math.sin((2 * Math.PI * x) / len - phase)).toFixed(1)}`);
  }
  return pts.join(" ");
};

export { ramp };

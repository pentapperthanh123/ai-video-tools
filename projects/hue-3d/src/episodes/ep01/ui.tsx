// EP01: shared pieces of the HTML layer. Everything is laid out in reference pixels (1080-wide sheet) inside <Sheet>,
// timed in body seconds, and driven by the frame only.
// Chrome (top bar, framed mascot, captions, source line) sits in fixed places inside the TikTok safe area; camera
// moves, shakes and flashes only touch the stage underneath it.
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { cancelRender, continueRender, delayRender, spring } from "remotion";
import { loadMascots } from "../../three/cast";
import { Puppet } from "../../three/puppet";
import { clamp01, MascotPose, project, ramp, ShotSpec, V3 } from "../../three/spec";
import { FONT_BODY, FONT_DISPLAY, INK, REF_W } from "../../tokens";
import VO from "@projects/hue-3d/episodes/ep01/out/vo_timing.json";
import { BEATS as B, CHAPTERS } from "./beats";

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
  const cur = CHAPTERS[idx], k = pop(t, cur.start, 16, 170), gap = 10, seg = (BAR_W - gap * (CHAPTERS.length - 1)) / CHAPTERS.length;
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

// ---------------------------------------------------------------- chrome: source line
const SOURCES: readonly { a: number; b: number; text: string }[] = [
  { a: B.c2_dai - 0.2, b: B.c2_ngo, text: "Nguồn: Tuổi Trẻ 2018 và 2021 · VnExpress 2017" },
  { a: B.c2_ngo, b: CH.c2.end, text: "Nguồn: TS. Trần Đức Anh Sơn, visithue.vn" },
  { a: B.c3_cau1, b: B.c3_cau2, text: "Dị bản: Lê Văn Chưởng ghi lại, NXB Trẻ, 2010" },
  { a: B.c3_cau2, b: CH.c3.end, text: "Nguồn: TS. Trần Đức Anh Sơn, visithue.vn" },
  { a: B.c4_ngay, b: B.c4_ke, text: "Nguồn: Tuổi Trẻ, 6/8/2021 · VnExpress, 28/10/2017" },
  { a: B.c4_ke, b: CH.c4.end, text: "Ca dao: TS. Trần Đức Anh Sơn · cadao.me" },
];
export const SourceLine: React.FC = () => {
  const t = useT(), s = SOURCES.find((x) => t >= x.a && t < x.b);
  if (!s) return null;
  return (
    <Put x={40} y={1554} ax={0} ay={0} o={win(t, s.a, s.b, 0.25)} style={{ ...body(25, PAPER), fontWeight: 700, background: "rgba(36,23,38,0.72)", borderRadius: 10, padding: "4px 14px", whiteSpace: "nowrap" }}>{s.text}</Put>
  );
};

// ---------------------------------------------------------------- chrome: framed mascot
type Prop = "ruler" | "rain" | "quill" | "none";
type Act = { readonly t: number; readonly pose: MascotPose; readonly bg: string; readonly x?: number; readonly prop?: Prop; readonly nod?: boolean };
const ACTS: readonly Act[] = [
  { t: 0, pose: "surprised", bg: "#ff8fb8", x: 168 },
  { t: B.c1_dem, pose: "pointing", bg: "#8fd3ff", x: 250 },
  { t: B.c1_rua, pose: "shrug_question", bg: GOLD, x: 180 },
  { t: CH.c2.start, pose: "pointing", bg: "#8fd3ff", x: 210, prop: "ruler" },
  { t: B.c2_hop_dong, pose: "reading_archive", bg: "#8fd3ff", x: 390 },
  { t: B.c2_gac, pose: "pointing", bg: GOLD, x: 580 },
  { t: B.c2_moi_nhip, pose: "pointing", bg: "#8fd3ff", x: 690, prop: "ruler" },
  { t: B.c2_ngo, pose: "magnifying_glass", bg: "#a8e6b0", x: 520 },
  { t: B.c2_vay, pose: "neutral", bg: GOLD, x: 330, nod: true },
  { t: B.c2_nhan, pose: "pointing", bg: "#a8e6b0", x: 180 },
  { t: B.c2_12, pose: "surprised", bg: GOLD, x: 360 },
  { t: CH.c3.start, pose: "shrug_question", bg: "#ffb08f", x: 200 },
  { t: B.c3_khong, pose: "neutral", bg: "#a8e6b0", x: 360, nod: true },
  { t: B.c3_ca_dao, pose: "reading_archive", bg: "#f4d9a0", x: 560 },
  { t: B.c3_ts, pose: "magnifying_glass", bg: "#f4d9a0", x: 680 },
  { t: B.c3_biet, pose: "neutral", bg: "#f4d9a0", x: 520, nod: true },
  { t: B.c3_dao, pose: "surprised", bg: GOLD, x: 320 },
  { t: B.c3_tai, pose: "neutral", bg: GOLD, x: 190, nod: true },
  { t: CH.c4.start, pose: "reading_archive", bg: "#9fb4c4", x: 260 },
  { t: B.c4_bao, pose: "surprised", bg: "#7f95a8", x: 440, prop: "rain" },
  { t: B.c4_sua, pose: "pointing", bg: "#8fd3ff", x: 640 },
  { t: B.c4_moi_la, pose: "magnifying_glass", bg: "#d9d5ca", x: 500 },
  { t: B.c4_ke, pose: "reading_archive", bg: "#f4d9a0", x: 310 },
  { t: B.c4_xi_mang, pose: "pointing", bg: GOLD, x: 185 },
  { t: CH.c5.start, pose: "neutral", bg: "#b9a4ff", x: 270 },
  { t: B.c5_hai_bien, pose: "surprised", bg: "#b9a4ff", x: 480 },
  { t: B.c5_ten, pose: "shrug_question", bg: GOLD, x: 660 },
  { t: B.c5_tap2, pose: "pointing", bg: "#ff8fb8", x: 540 },
];
// bust crop of the 480 x 640 pose picture: centre x, centre y, side
const CROP: Record<MascotPose, readonly [number, number, number]> = {
  neutral: [236, 214, 410], surprised: [240, 212, 448], pointing: [272, 214, 420],
  magnifying_glass: [250, 238, 430], shrug_question: [248, 220, 440], reading_archive: [240, 286, 530],
};
const TALK = VO.spoken.map(({ s, e, w }) => ({ s, e, w }));

export const useMascots = () => {
  const [tex, setTex] = useState<Record<MascotPose, THREE.Texture> | null>(null);
  const [handle] = useState(() => delayRender("ep01 framed mascot"));
  useEffect(() => { loadMascots().then((m) => { setTex(m); continueRender(handle); }, (err) => cancelRender(err)); }, [handle]);
  return tex;
};

export const PIP = { x: 158, y: 1402, d: 232 };
const glideEase = (u: number) => { const c = clamp01(u); return 0.5 - 0.5 * Math.cos(Math.PI * c); };

/** Mèo Mệ moves smoothly along the lower band instead of jumping upward on pose changes */
export const MascotFrame: React.FC<{ readonly act?: Act; readonly x?: number; readonly y?: number; readonly d?: number; readonly talk?: boolean }> = ({ act, x = PIP.x, y = PIP.y, d = PIP.d, talk = true }) => {
  const t = useT(), tex = useMascots(), ref = useRef<HTMLCanvasElement>(null), puppet = useMemo(() => new Puppet(), []);
  let actIdx = 0;
  for (let i = 0; i < ACTS.length; i++) if (t >= ACTS[i].t) actIdx = i;
  const a = act ?? ACTS[actIdx];
  const prev = act ? a : ACTS[Math.max(0, actIdx - 1)];
  const since = Math.max(0, t - a.t), res = 2;
  const moveDur = Math.max(0.45, Math.min(1.1, (a.t - prev.t) * 0.55 || 0.55));
  const moveU = act ? 1 : glideEase(since / moveDur);
  const fromX = prev.x ?? x, toX = a.x ?? x;
  const posX = act ? x : fromX + (toX - fromX) * moveU;
  const moving = !act && Math.abs(toX - fromX) > 2 && moveU > 0.02 && moveU < 0.98;
  const dir = toX >= fromX ? 1 : -1;
  // subtle horizontal step/lean while gliding (zero vertical hop)
  const slideIn = act ? 0 : (1 - glideEase(since / 0.24)) * -14 * dir;
  const walkLean = moving ? Math.sin(t * 7.5) * 2.2 * dir : 0;
  const walkShiftX = moving ? Math.sin(t * 7.5) * 4 : 0;
  const [cx, cy, side] = CROP[a.pose];
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c || !tex) return;
    puppet.draw(a.pose, tex[a.pose].image as CanvasImageSource, t, talk ? TALK : undefined);
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = "high";
    const f = c.width / side;
    g.drawImage(puppet.canvas, -(cx - side / 2) * f, -(cy - side / 2) * f, 480 * f, 640 * f);
  });
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <div style={{ position: "absolute", left: posX - d / 2, top: y - d / 2, width: d, height: d, transform: `rotate(${drift(t, 0.9, 3.4) + walkLean}deg)` }}>
      <div style={{ position: "absolute", inset: -9, borderRadius: "50%", background: PAPER, border: `6px solid ${INK}`, boxShadow: `9px 11px 0 ${INK}` }} />
      <div style={{ position: "absolute", inset: 4, borderRadius: "50%", overflow: "hidden", background: a.bg, border: `5px solid ${INK}`, boxSizing: "border-box" }}>
        <svg viewBox="-100 -100 200 200" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `rotate(${t * 9}deg)` }}>
          {rays.map((r) => <path key={r} d="M0 0 L-13 -150 L13 -150 Z" fill="#ffffff" opacity={0.28} transform={`rotate(${r})`} />)}
        </svg>
        <canvas ref={ref} width={d * res} height={d * res} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `translateX(${slideIn + walkShiftX}px)` }} />
        {a.prop === "ruler" ? (
          <svg viewBox="0 0 232 232" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `translateX(${(1 - glideEase(since / 0.28)) * -70}px) rotate(${-8 + drift(t, 3, 1.6)}deg)` }}>
            <rect x={-6} y={168} width={250} height={34} fill={GOLD} stroke={INK} strokeWidth={6} />
            {Array.from({ length: 15 }, (_, i) => <line key={i} x1={6 + i * 16} y1={168} x2={6 + i * 16} y2={i % 5 === 0 ? 189 : 180} stroke={INK} strokeWidth={4} />)}
          </svg>
        ) : null}
        {a.prop === "rain" ? (
          <svg viewBox="0 0 232 232" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            {Array.from({ length: 16 }, (_, i) => {
              const px = (i * 61) % 260, py = ((i * 97 + t * 760) % 300) - 40;
              return <line key={i} x1={px} y1={py} x2={px - 14} y2={py + 34} stroke="#e8f4ff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />;
            })}
          </svg>
        ) : null}
      </div>
    </div>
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

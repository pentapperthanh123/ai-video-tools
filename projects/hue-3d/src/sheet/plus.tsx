// Pieces of the text layer shared by ep05 and later (ep01-ep04 keep their own). Same rules as kit.tsx: reference pixels on a
// 1080 x 1920 sheet, body seconds from useT(), nothing on screen before the word that names it.
import React from "react";
import { INK } from "../tokens";
import { clamp01, ramp, ShotSpec, V3 } from "../three/spec";
import { body, box, display, GOLD, GREEN, H, Ink, PAPER, pj, pop, Put, RED, Svg, useT, W, win } from "./kit";

type Span = { readonly at: number; readonly until: number };

/** poster line in the sky: big flat letters with an ink outline */
export const Big: React.FC<Span & { readonly x?: number; readonly y: number; readonly size: number; readonly color?: string; readonly r?: number; readonly children: React.ReactNode }> = ({ at, until, x = W / 2, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={x} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r}><Ink size={size} color={color}>{children}</Ink></Put>;
};

const chars = (n: React.ReactNode): number => (typeof n === "string" || typeof n === "number" ? String(n).length : Array.isArray(n) ? n.reduce<number>((a, q) => a + chars(q), 0) : 10);
/** half width of a one-line label in the display font (rounded up a little) */
const half = (n: React.ReactNode, size: number) => (chars(n) * size * 0.58) / 2 + 26;

/** label tied to a world point. Unlike Pin it never leaves the frame or the right rail: the plate slides, the stem still points at
 *  the thing. dir: where the plate sits from the point; far: stem length in px; dx: sideways shift of the plate */
export const Tag: React.FC<Span & { readonly shot: ShotSpec; readonly world: V3 | ((t: number) => V3); readonly size?: number; readonly bg?: string; readonly fg?: string; readonly dir?: "up" | "down"; readonly far?: number; readonly dx?: number; readonly children: React.ReactNode }> = ({ shot, at, until, world, size = 40, bg = GOLD, fg = INK, dir = "up", far = 90, dx = 0, children }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const p = pj(shot, t, typeof world === "function" ? world(t) : world);
  if (!p.on) return null;
  const d = dir === "down" ? 1 : -1, hw = half(children, size), hh = size * 0.62 + 12;
  const y = Math.min(1560, Math.max(262 + hh, p.y + d * (far + hh))), right = y > 830 && y < 1640 ? 906 : W - 26;
  const x = Math.min(right - hw, Math.max(26 + hw, p.x + dx)), o = win(t, at, until, 0.08, 0.14), k = pop(t, at);
  return (
    <>
      <Svg o={o}>
        <line x1={p.x} y1={p.y} x2={p.x + (x - p.x) * k} y2={p.y + (y - p.y) * k} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <circle cx={p.x} cy={p.y} r={9} fill={bg} stroke={INK} strokeWidth={5} />
      </Svg>
      <Put x={x} y={y} o={o} s={0.4 + 0.6 * k} style={{ ...display(size, fg), background: bg, border: `5px solid ${INK}`, borderRadius: 16, padding: "9px 20px 3px", boxShadow: `5px 6px 0 ${INK}` }}>{children}</Put>
    </>
  );
};

/** paper card with an optional heading band; the content decides its own timing */
export const Card: React.FC<Span & { readonly x?: number; readonly y: number; readonly w?: number; readonly title?: React.ReactNode; readonly tone?: string; readonly r?: number; readonly children: React.ReactNode }> = ({ at, until, x = W / 2, y, w = 880, title, tone = INK, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.1, 0.16)} s={0.74 + 0.26 * pop(t, at, 12, 200)} r={r} style={{ ...box(PAPER, INK, "0"), width: w, overflow: "hidden" }}>
      {title ? <div style={{ ...body(33, PAPER), background: tone, padding: "9px 22px 10px", textAlign: "center", letterSpacing: 0.5 }}>{title}</div> : null}
      <div style={{ padding: "16px 24px 18px" }}>{children}</div>
    </Put>
  );
};

export type Name = { readonly at: number; readonly text: React.ReactNode; readonly sub?: React.ReactNode; readonly bg?: string; readonly fg?: string };
/** street-sign name board that turns over to the next name on its word: one thing, several names */
export const NameBoard: React.FC<{ readonly names: readonly Name[]; readonly until: number; readonly x?: number; readonly y: number; readonly w?: number; readonly size?: number; readonly r?: number }> = ({ names, until, x = W / 2, y, w = 760, size = 84, r = 0 }) => {
  const t = useT();
  if (t < names[0].at || t >= until) return null;
  size = Math.min(size, (w - 74) / (0.64 * Math.max(...names.map((q) => chars(q.text))))); // the longest name still fits the board
  const i = names.reduce((n, q, k) => (t >= q.at ? k : n), 0), cur = names[i], u = i === 0 ? 1 : clamp01((t - cur.at) / 0.3), turn = i === 0 ? 1 : Math.abs(Math.cos(Math.PI * u)), face = i > 0 && u < 0.5 ? names[i - 1] : cur;
  return (
    <Put x={x} y={y} o={win(t, names[0].at, until, 0.08, 0.16)} s={0.6 + 0.4 * pop(t, names[0].at, 12, 200)} r={r}>
      <div style={{ transform: `scaleY(${Math.max(0.04, turn)})`, width: w, background: face.bg ?? "#174a9c", color: face.fg ?? PAPER, border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `10px 12px 0 ${INK}`, padding: "10px 18px 12px", textAlign: "center", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", inset: 8, border: `4px solid ${face.fg ?? PAPER}`, borderRadius: 13, opacity: 0.75 }} />
        {face.sub ? <div style={{ ...body(29, face.fg ?? PAPER), opacity: 0.92, position: "relative" }}>{face.sub}</div> : null}
        <div style={{ ...display(size, face.fg ?? PAPER), position: "relative", paddingTop: 6 }}>{face.text}</div>
      </div>
    </Put>
  );
};

/** lengths side by side at one scale; each bar grows on its own word */
export const Bars: React.FC<{ readonly rows: ReadonlyArray<{ readonly at: number; readonly label: string; readonly value: number; readonly text: string; readonly color: string }>; readonly w?: number; readonly max?: number; readonly size?: number }> = ({ rows, w = 820, max, size = 30 }) => {
  const t = useT(), top = max ?? Math.max(...rows.map((q) => q.value));
  return (
    <div style={{ width: w }}>
      {rows.map((q) => {
        const k = ramp(t, q.at, 0.45), len = (q.value / top) * w;
        return (
          <div key={q.label} style={{ marginBottom: 10, opacity: clamp01((t - q.at + 0.05) / 0.12) }}>
            <div style={{ ...body(size, INK), lineHeight: 1.2 }}>{q.label}</div>
            <div style={{ position: "relative", height: 52 }}>
              <div style={{ position: "absolute", left: 0, top: 2, height: 44, width: Math.max(8, len * k), background: q.color, border: `5px solid ${INK}`, borderRadius: 10, boxSizing: "border-box" }} />
              <div style={{ ...display(38, INK), position: "absolute", top: 8, ...(len > w * 0.42 ? { left: 0, width: len, textAlign: "center" } : { left: len * k + 14 }), opacity: k }}>{q.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** thick hand-drawn stroke that crosses something out, drawn from left to right in 0.22 s */
export const Strike: React.FC<Span & { readonly x: number; readonly y: number; readonly w: number; readonly r?: number; readonly color?: string; readonly th?: number }> = ({ at, until, x, y, w, r = -5, color = RED, th = 20 }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const k = clamp01((t - at) / 0.22), a = (r * Math.PI) / 180, x0 = x - (w / 2) * Math.cos(a), y0 = y - (w / 2) * Math.sin(a), at2 = (u: number) => [x0 + w * u * Math.cos(a), y0 + w * u * Math.sin(a) + 7 * Math.sin(u * 7)] as const;
  const d = Array.from({ length: 13 }, (_, i) => at2((i / 12) * k)).map(([px, py], i) => `${i ? "L" : "M"} ${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  return <Svg o={win(t, at, until, 0.02, 0.14)}><path d={d} fill="none" stroke={INK} strokeWidth={th + 10} strokeLinecap="round" /><path d={d} fill="none" stroke={color} strokeWidth={th} strokeLinecap="round" /></Svg>;
};

/** tick or cross in a round badge */
export const Mark: React.FC<Span & { readonly x: number; readonly y: number; readonly ok: boolean; readonly size?: number }> = ({ at, until, x, y, ok, size = 92 }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={x} y={y} o={win(t, at, until, 0.05, 0.14)} s={0.4 + 0.6 * pop(t, at, 10, 240)} r={(1 - pop(t, at, 10, 240)) * -30}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}>
        <circle cx={53} cy={55} r={44} fill={INK} /><circle cx={50} cy={50} r={44} fill={ok ? GREEN : RED} stroke={INK} strokeWidth={7} />
        <path d={ok ? "M 28 52 L 44 68 L 73 34" : "M 33 33 L 67 67 M 67 33 L 33 67"} fill="none" stroke={PAPER} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Put>
  );
};

/** curved arrow drawn on in 0.35 s, from (x0, y0) to (x1, y1); bend: sideways bulge in px */
export const Arrow: React.FC<Span & { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly bend?: number; readonly color?: string; readonly th?: number }> = ({ at, until, x0, y0, x1, y1, bend = 60, color = GOLD, th = 14 }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2 - ((y1 - y0) / L) * bend, my = (y0 + y1) / 2 + ((x1 - x0) / L) * bend, k = ramp(t, at, 0.35);
  const q = (u: number) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1] as const;
  const pts = Array.from({ length: 17 }, (_, i) => q((i / 16) * k)), [ex, ey] = pts[16], [bx, by] = pts[13], al = Math.hypot(ex - bx, ey - by) || 1, ux = (ex - bx) / al, uy = (ey - by) / al, h = th * 2.5;
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"} ${px.toFixed(1)} ${py.toFixed(1)}`).join(" "), head = `M ${ex + ux * h * 0.6} ${ey + uy * h * 0.6} L ${ex - ux * h * 0.5 - uy * h * 0.62} ${ey - uy * h * 0.5 + ux * h * 0.62} L ${ex - ux * h * 0.5 + uy * h * 0.62} ${ey - uy * h * 0.5 - ux * h * 0.62} Z`;
  return <Svg o={win(t, at, until, 0.04, 0.14)}><path d={d} fill="none" stroke={INK} strokeWidth={th + 11} strokeLinecap="round" /><path d={head} fill={INK} stroke={INK} strokeWidth={12} strokeLinejoin="round" /><path d={d} fill="none" stroke={color} strokeWidth={th} strokeLinecap="round" /><path d={head} fill={color} /></Svg>;
};

type Say = Span & { readonly shot: ShotSpec; readonly mouth: V3 | ((t: number) => V3); readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly bg?: string; readonly fg?: string; readonly size?: number; readonly gap?: number; readonly maxTail?: number; readonly children: React.ReactNode };
/** px a tail stands out of its bubble at least */
const TAIL_MIN = 50;
/** speech bubble (think: thought bubble) centred on (x, y); its tail follows the head of whoever speaks */
export const Bubble: React.FC<Say & { readonly think?: boolean }> = ({ shot, at, until, mouth, x, y, w, h, bg = PAPER, fg = INK, size = 46, think = false, gap = 34, maxTail, children }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const m = pj(shot, t, typeof mouth === "function" ? mouth(t) : mouth), k = pop(t, at, 12, 210), o = win(t, at, until, 0.06, 0.14), s = 0.55 + 0.45 * k, dx = m.x - x, dy = m.y - y;
  const L = Math.hypot(dx, dy) || 1, reach = Math.max(0, L - gap), side = Math.abs(dy) > Math.abs(dx) * 0.8;
  const bx = side ? Math.max(x - w * 0.34, Math.min(x + w * 0.34, x + dx * 0.45)) : x + Math.sign(dx) * (w / 2 - 6), by = side ? y + Math.sign(dy) * (h / 2 - 6) : Math.max(y - h * 0.3, Math.min(y + h * 0.3, y + dy * 0.4));
  let ex = x + (dx * reach) / L, ey = y + (dy * reach) / L;
  if (maxTail !== undefined) {
    const tdx = ex - bx, tdy = ey - by, tl = Math.hypot(tdx, tdy) || 1;
    if (tl > maxTail) { ex = bx + (tdx * maxTail) / tl; ey = by + (tdy * maxTail) / tl; }
  }
  const inner: React.CSSProperties = { width: w, height: h, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "6px 20px", ...body(size, fg), lineHeight: 1.16 };
  if (think) return (
    <>
      <Svg o={o}>{[0.2, 0.5, 0.78].map((u, i) => <circle key={u} cx={bx + (ex - bx) * u} cy={by + (ey - by) * u} r={(25 - i * 7) * k} fill={bg} stroke={INK} strokeWidth={6} />)}</Svg>
      <Put x={x} y={y} o={o} s={s} r={0} style={{ ...inner, background: bg, border: `7px solid ${INK}`, borderRadius: h / 2, boxShadow: `7px 8px 0 ${INK}` }}><div>{children}</div></Put>
    </>
  );
  // box and tail are ONE outline (drawn round the origin), so no border runs between them; the tail stands out at least TAIL_MIN
  const q = 30, X = w / 2 - 3.5, Y = h / 2 - 3.5, R = 32, sx = Math.sign(dx) || 1, sy = Math.sign(dy) || 1;
  const c = side ? Math.max(-X + R + q, Math.min(X - R - q, bx - x)) : Math.max(-Y + R + q, Math.min(Y - R - q, by - y));
  const tx = side ? ex - x : sx * Math.max(X + TAIL_MIN, sx * (ex - x)), ty = side ? sy * Math.max(Y + TAIL_MIN, sy * (ey - y)) : ey - y;
  const on = (d: "t" | "r" | "b" | "l") => (side ? d === (sy > 0 ? "b" : "t") : d === (sx > 0 ? "r" : "l"));
  const arc = (px: number, py: number) => `A ${R} ${R} 0 0 1 ${px} ${py}`, tip = `L ${tx} ${ty}`;
  const d = [
    `M ${-X + R} ${-Y}`, on("t") ? `L ${c - q} ${-Y} ${tip} L ${c + q} ${-Y}` : "", `L ${X - R} ${-Y}`, arc(X, -Y + R),
    on("r") ? `L ${X} ${c - q} ${tip} L ${X} ${c + q}` : "", `L ${X} ${Y - R}`, arc(X - R, Y),
    on("b") ? `L ${c + q} ${Y} ${tip} L ${c - q} ${Y}` : "", `L ${-X + R} ${Y}`, arc(-X, Y - R),
    on("l") ? `L ${-X} ${c + q} ${tip} L ${-X} ${c - q}` : "", `L ${-X} ${-Y + R}`, arc(-X + R, -Y), "Z",
  ].join(" ");
  return (
    <>
      <Svg o={o}>
        <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round"><path d={d} fill={INK} transform="translate(7 8)" /><path d={d} fill={bg} /></g>
      </Svg>
      <Put x={x} y={y} o={o} s={s} r={0} style={inner}><div>{children}</div></Put>
    </>
  );
};

/** way to walk, laid on the ground of the 3D picture: a thick stroke through world points with an arrow head, drawn on over `dur` */
export const Way: React.FC<Span & { readonly shot: ShotSpec; readonly pts: readonly V3[]; readonly dur?: number; readonly color?: string; readonly th?: number }> = ({ shot, at, until, pts, dur = 0.9, color = GOLD, th = 0.42 }) => {
  const t = useT();
  if (t < at || t >= until || t < shot.a || t >= shot.b) return null;
  const n = 40, k = ramp(t, at, dur), on = (u: number): V3 => { const q = Math.min(0.99999, u) * (pts.length - 1), i = Math.floor(q), f = q - i, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  const rim = (w: number, side: number) => Array.from({ length: n + 1 }, (_, i) => { // the band keeps its width on the ground, so it narrows with distance
    const u = (i / n) * k, p = on(u), q = on(Math.min(1, u + 0.01)), dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1; return pj(shot, t, [p[0] - (dz / l) * w * side, p[1], p[2] + (dx / l) * w * side]);
  });
  const band = (w: number) => [...rim(w, 1), ...rim(w, -1).reverse()].filter((q) => q.x > -W && q.x < 2 * W && q.y > -H && q.y < 2 * H).map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");
  const e = on(k), f = on(Math.max(0, k - 0.03)), l = Math.hypot(e[0] - f[0], e[2] - f[2]) || 1, ux = (e[0] - f[0]) / l, uz = (e[2] - f[2]) / l, tip = (w: number, len: number) => [[e[0] + ux * len, e[1], e[2] + uz * len], [e[0] - uz * w, e[1], e[2] + ux * w], [e[0] + uz * w, e[1], e[2] - ux * w]].map((q) => pj(shot, t, q as unknown as V3)).map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");
  return <Svg o={win(t, at, until, 0.06, 0.14)}><polygon points={band(th * 0.5)} fill={color} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><polygon points={tip(th * 1.5, th * 2.8)} fill={color} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><polygon points={band(th * 0.5)} fill={color} /></Svg>;
};

/** whole number that rolls up to `to` and lands on its word */
export const rollTo = (t: number, at: number, to: number, dur = 0.6, from = 0) => Math.round(from + (to - from) * ramp(t, at - dur, dur));
/** Vietnamese grouping: 3285 -> 3.285 */
export const dots = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** soft dark veil behind text over a busy picture (whole sheet or a band) */
export const Veil: React.FC<Span & { readonly y0?: number; readonly y1?: number; readonly k?: number }> = ({ at, until, y0 = 0, y1 = H, k = 0.45 }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <div style={{ position: "absolute", left: 0, top: y0, width: W, height: y1 - y0, background: `linear-gradient(rgba(36,23,38,0), rgba(36,23,38,${k}) 18%, rgba(36,23,38,${k}) 82%, rgba(36,23,38,0))`, opacity: win(t, at, until, 0.2, 0.2) }} />;
};

/** finds the second at which some words are read: sayer(VO.spoken)("càng lên cao"). Throws when the script no longer has them, so
 *  a picture can never wait for a word that is gone. For marks that only the picture needs; sounds use beats.map.json. */
export const sayer = (spoken: ReadonlyArray<{ readonly s: number; readonly e: number; readonly w: string }>) => {
  const n = (x: string) => x.toLowerCase().replace(/[.,?!:;“”"]/g, ""), W0 = spoken.map((q) => n(q.w));
  return (words: string, nth = 0): number => {
    const q = words.split(" ").map(n), hits = W0.flatMap((_, i) => (q.every((w, k) => W0[i + k] === w) ? [spoken[i].s] : []));
    if (hits[nth] === undefined) throw new Error(`không có lời đọc "${words}"`);
    return hits[nth];
  };
};

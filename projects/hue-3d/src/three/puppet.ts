// Cut-out puppet for the Mèo Mệ PNG poses: the locked series art is split ONCE per pose into layers (body, head,
// free arms), then re-composited every frame on a canvas with small rotations, so the mascot talks and gestures
// instead of standing like a statue. Pure function of (pose, t, talk words): render-safe (no clocks, no state).
//
// Rig coordinates are source pixels of the 480 x 640 PNGs (feet ~4 % above the bottom edge). Only arms that stand
// OUT of the silhouette (pointing arm, shrug arms) are rotated, around the shoulder, because whatever sits behind a
// moved part is not in the PNG. The head tilts around the chin (≤ 1.6°) and dips (≤ 2.6 px) over the original head.
import * as THREE from "three";
import type { MascotPose } from "./spec";

export type TalkWord = { readonly s: number; readonly e: number; readonly w: string };

const W = 480, H = 640;
type P = readonly [number, number];
type Limb = { poly: readonly P[]; pivot: P; side: -1 | 1 };

const HEAD_PIVOT: P = [240, 312];
const HAT: readonly P[] = [[56, 200], [228, 24], [432, 150], [424, 176], [348, 192]];
const FACE = { cx: 240, cy: 246, rx: 107, ry: 69 };
const WHISKERS = { x0: 98, y0: 222, x1: 384, y1: 266 };
const SKIN = "#fff1dc", INK = "#1d1b22", MOUTH_FILL = "#9b2c22", TONGUE = "#e8857a";

// patch that hides the drawn mouth before an open mouth is painted (null = keep the pose's own mouth)
const COVER: Record<MascotPose, readonly [number, number, number, number] | null> = {
  neutral: [240, 261, 31, 13],
  magnifying_glass: [240, 261, 31, 13],
  reading_archive: [240, 261, 31, 13],
  pointing: [240, 268, 34, 13],
  shrug_question: [243, 272, 35, 14],
  surprised: null,
};
const MOUTH_Y: Record<MascotPose, number> = { neutral: 262, magnifying_glass: 262, reading_archive: 262, pointing: 266, shrug_question: 268, surprised: 276 };

const LIMBS: Partial<Record<MascotPose, readonly Limb[]>> = {
  // right arm raised to the upper right (pointer stick in hand)
  pointing: [{ poly: [[268, 330], [300, 304], [420, 230], [468, 200], [480, 206], [480, 262], [452, 288], [332, 362], [300, 376], [276, 370]], pivot: [292, 350], side: 1 }],
  shrug_question: [
    { poly: [[40, 288], [112, 282], [150, 318], [214, 322], [228, 350], [204, 378], [128, 378], [78, 348], [42, 338]], pivot: [210, 352], side: -1 },
    { poly: [[252, 322], [330, 318], [368, 288], [426, 286], [432, 336], [394, 358], [330, 378], [258, 376]], pivot: [262, 352], side: 1 },
  ],
};

type Layers = { base: HTMLCanvasElement; head: HTMLCanvasElement; limbs: { c: HTMLCanvasElement; l: Limb }[] };
const cache = new Map<string, Layers>();

const cv = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
const poly = (g: CanvasRenderingContext2D, pts: readonly P[]) => { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); };
const headPath = (g: CanvasRenderingContext2D) => {
  g.beginPath(); poly(g, HAT);
  g.moveTo(FACE.cx + FACE.rx, FACE.cy); g.ellipse(FACE.cx, FACE.cy, FACE.rx, FACE.ry, 0, 0, Math.PI * 2);
  g.rect(WHISKERS.x0, WHISKERS.y0, WHISKERS.x1 - WHISKERS.x0, WHISKERS.y1 - WHISKERS.y0);
};
const limbPath = (g: CanvasRenderingContext2D, l: Limb) => { g.beginPath(); poly(g, l.poly); };

const layersFor = (pose: MascotPose, img: CanvasImageSource): Layers => {
  const hit = cache.get(pose);
  if (hit) return hit;
  const limbs = LIMBS[pose] ?? [];
  const base = cv(), head = cv(), bg = base.getContext("2d")!, hg = head.getContext("2d")!;
  bg.drawImage(img, 0, 0, W, H);
  hg.save(); headPath(hg); hg.clip("nonzero"); hg.drawImage(img, 0, 0, W, H); hg.restore();
  const out: Layers = { base, head, limbs: [] };
  for (const l of limbs) {
    const c = cv(), g = c.getContext("2d")!;
    g.save(); limbPath(g, l); g.clip(); g.drawImage(img, 0, 0, W, H); g.restore();
    out.limbs.push({ c, l });
    // limbs win over the head where they overlap; cut them out of head and base
    hg.save(); hg.globalCompositeOperation = "destination-out"; limbPath(hg, l); hg.fill(); hg.restore();
    bg.save(); bg.globalCompositeOperation = "destination-out"; limbPath(bg, l); bg.fill(); bg.restore();
  }
  // the original head stays in the base under the moving head: a ≤ 1.6° tilt then only thickens the ink outline
  // instead of opening a light seam at the face edge
  cache.set(pose, out);
  return out;
};

type Shape = "wide" | "round" | "flat";
const shapeOf = (w: string): Shape => {
  const s = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z]/g, "");
  const v = s.replace(/[^aeiouy]/g, "");
  if (/[ou]/.test(v) && !/a/.test(v)) return "round";
  if (/^[iy]+$/.test(v)) return "flat";
  return "wide";
};

/** what the face/body does at time t: mouth open 0..1 + shape, and how "in speech" the mascot is (0..1) */
export const talkState = (t: number, words: readonly TalkWord[] | undefined) => {
  if (!words || !words.length) return { open: 0, shape: "wide" as Shape, env: 0, beat: 0 };
  let open = 0, shape: Shape = "wide", env = 0, beat = 0;
  for (const w of words) {
    if (t < w.s - 0.6) break;
    if (t > w.e + 0.6) continue;
    env = Math.max(env, t >= w.s && t <= w.e ? 1 : 1 - Math.min(1, Math.min(Math.abs(t - w.s), Math.abs(t - w.e)) / 0.6));
    if (t >= w.s && t <= w.e) {
      const k = (t - w.s) / Math.max(0.05, w.e - w.s);
      const amp = w.e - w.s > 0.24 ? 1 : 0.75;
      open = amp * Math.pow(Math.sin(Math.PI * k), 0.7);
      shape = shapeOf(w.w);
      beat = Math.exp(-((t - w.s) / 0.12));
    }
  }
  return { open, shape, env, beat };
};

const drawMouth = (g: CanvasRenderingContext2D, pose: MascotPose, open: number, shape: Shape) => {
  const cover = COVER[pose];
  if (!cover || open < 0.18) return; // closed: the pose's own drawn mouth
  const [cx, cy, rx, ry] = cover;
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  const lvl = open < 0.55 ? 1 : 2, my = MOUTH_Y[pose];
  g.lineWidth = 4.5; g.strokeStyle = INK; g.lineJoin = "round";
  g.beginPath();
  if (shape === "round") g.ellipse(240, my + 2, 7 + 2 * lvl, 6 + 4 * lvl, 0, 0, Math.PI * 2);
  else if (shape === "flat") g.ellipse(240, my, 14 + 2 * lvl, 2.5 + 2.5 * lvl, 0, 0, Math.PI * 2);
  else { const r = 12 + 5 * lvl, h = 5 + 5 * lvl; g.moveTo(240 - r, my - 3); g.lineTo(240 + r, my - 3); g.ellipse(240, my - 3, r, h, 0, 0, Math.PI); g.closePath(); }
  g.fillStyle = MOUTH_FILL; g.fill();
  if (lvl === 2 && shape !== "flat") { g.save(); g.clip(); g.fillStyle = TONGUE; g.beginPath(); g.ellipse(240, my + (shape === "round" ? 12 : 9), 11, 6, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.stroke();
};

const BLINK_PERIOD = 2.1;
const BLINK_DUR = 0.13;
const isBlinking = (t: number) => {
  const ph = ((t + 0.45) % BLINK_PERIOD + BLINK_PERIOD) % BLINK_PERIOD;
  return ph < BLINK_DUR;
};
const drawBlink = (g: CanvasRenderingContext2D) => {
  g.strokeStyle = INK; g.lineWidth = 4.5; g.lineCap = "round";
  for (const ex of [205, 275]) {
    g.fillStyle = SKIN;
    g.beginPath(); g.ellipse(ex, 226, 17, 13, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(ex, 228, 12, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
  }
};

const deg = Math.PI / 180;
/** one canvas texture per on-screen mascot; draw() recomposes it for (pose, t) */
export class Puppet {
  readonly canvas = cv();
  readonly tex: THREE.CanvasTexture;
  private key = "";
  constructor() {
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
  }
  /** returns the body motion (lean, squash, sway) for the card mesh */
  draw(pose: MascotPose, img: CanvasImageSource, t: number, words?: readonly TalkWord[]) {
    const L = layersFor(pose, img);
    const s = talkState(t, words);
    const blink = pose !== "surprised" && isBlinking(t);
    const idle = Math.sin((2 * Math.PI * t) / 2.8);
    const tilt = (1.5 * Math.sin(2 * Math.PI * 0.55 * t + 0.6) * s.env + 0.45 * idle) * deg;
    const dip = 1.8 * s.open + 0.8 * s.beat;
    const limbA = L.limbs.map(({ l }) => {
      if (pose === "pointing") return -(2.5 * s.open + 2.2 * Math.sin(2 * Math.PI * 0.8 * t) * s.env + 1.0 * idle) * deg; // jab up/down
      const lift = (0.5 + 0.5 * Math.sin(2 * Math.PI * 1.2 * t)) * s.env * 7 + 1.5 * idle;           // shrug bounce
      return -l.side * lift * deg;
    });
    const key = `${pose}|${Math.round(tilt * 2000)}|${Math.round(dip * 4)}|${limbA.map((a) => Math.round(a * 2000)).join(",")}|${Math.round(s.open * 20)}|${s.shape}|${blink ? 1 : 0}`;
    if (key !== this.key) {
      this.key = key;
      const g = this.canvas.getContext("2d")!;
      g.clearRect(0, 0, W, H);
      g.drawImage(L.base, 0, 0);
      L.limbs.forEach(({ c, l }, i) => {
        g.save(); g.translate(l.pivot[0], l.pivot[1]); g.rotate(limbA[i]); g.translate(-l.pivot[0], -l.pivot[1]); g.drawImage(c, 0, 0); g.restore();
      });
      g.save();
      g.translate(HEAD_PIVOT[0], HEAD_PIVOT[1] + dip); g.rotate(tilt); g.translate(-HEAD_PIVOT[0], -HEAD_PIVOT[1]);
      g.drawImage(L.head, 0, 0);
      if (blink) drawBlink(g);
      drawMouth(g, pose, s.open, s.shape);
      g.restore();
      this.tex.needsUpdate = true;
    }
    return {
      limbs: limbA, // rotation of each free arm (rad) around its pivot
      lean: (1.4 * Math.sin(2 * Math.PI * 0.32 * t) * s.env + 0.4 * idle) * deg, // whole-body lean around the feet
      squash: 1 + 0.018 * s.open + 0.006 * idle,                                  // y scale (x gets the inverse half)
      sway: 0.012 * Math.sin(2 * Math.PI * 0.3 * t) * (0.4 + s.env),               // weight shift, × card height
    };
  }
}

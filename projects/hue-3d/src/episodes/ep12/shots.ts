// EP12 v6 (~2 min): 6 chapters — hook paradox (Chùa Hà vs Thiên Mụ + wedding inside), old river legend,
// Hồ Vĩnh + Lễ hằng thuận, Phan Thuận An + pine-grove caution, psychology (confirmation bias & nocebo),
// 1710 vs 1815 bells + 108 afflictions + King Thiệu Trị poem + warm sunset hand-in-hand ending.
import { meoWith, nguoi } from "../../three/actors";
import { THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { CamKey, clamp01, lerp, ramp, SetParams, ShotSpec, smoother, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_STROKE } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5, C6] = CHAPTERS, S = THIEN_MU.id, GY = TM.HILL_Y + 0.07, QUAY = 2.26, BF = TM.HILL_Y + 2.05;
const P = (p: ThienMuParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C6.end + 1;

// Key cut times aligned cleanly to spoken beats
const K_C1B = say("chính tại ngôi chùa") - 0.12;
const K_C2B = say("hẹn ra") - 0.14;
// the river story is told without the act itself: two backs at the edge, a hat adrift, the rescue, the forced wedding
const K_C2B2 = say("quyên sinh") - 0.05;
const K_C2B3 = say("cô gái") - 0.12;
const K_C2B4 = say("bị ép") - 0.1;
const K_C2C = say("Từ đó") - 0.14;
const K_C3B = say("Bằng chứng rõ nhất") - 0.14;
const K_C4B = say("Còn theo lời") - 0.14;
const K_C4C = say("Người xưa mới") - 0.14;
const K_C5B = say("Hàng vạn đôi") - 0.14;
const K_C6B = B.c6_sang - 1.1;
const K_C6C = B.c6_108 - 0.45;
const K_C6D = B.c6_thieutri - 0.14;
const K_C6E = say("Nên hai bạn") - 0.14;

/** on the big stairs: a person's feet at depth z (the steps rise 6.8 m over 26 m) */
const step = (x: number, z: number): V3 => [x, 2.46 + 0.2615 * (42 - z), z];
/** the log: drawn back, let go, bounces off */
const log = (t: number) => {
  let k = 0.55;
  for (const s of T_STROKE) {
    if (t >= s - 0.95 && t < s - 0.2) k = lerp(0.55, 1, smoother((t - s + 0.95) / 0.75));
    else if (t >= s - 0.2 && t < s) k = 1 - ((t - s + 0.2) / 0.2) ** 2;
    else if (t >= s && t < s + 0.6) k = 0.55 * smoother((t - s) / 0.6);
  }
  return k;
};
const bell15 = (t: number): ThienMuParams => ({ log: log(t), strokes: T_STROKE, car: false });
const pair = (from: number, to: number, a: V3, b: V3, o: { l?: number; r?: number; walkA?: V3; walkB?: V3; yaw?: number; scale?: number; expr?: "neutral" | "grin" } = {}) => {
  const facingCam = Math.cos(o.yaw ?? 0) > 0;
  return [
    nguoi(o.l ?? 119, from, to, a, { mode: facingCam ? "holdR" : "holdL", walkTo: o.walkA, yaw: o.yaw, scale: o.scale, expr: o.expr ?? "grin" }),
    nguoi(o.r ?? 120, from, to, b, { mode: facingCam ? "holdL" : "holdR", walkTo: o.walkB, yaw: o.yaw, scale: o.scale, expr: o.expr ?? "grin" }),
  ];
};

/** the ferry comes in to the landing: its people stand on the bow deck, left of the mat roof */
const ferryX = (t: number) => 3.1 + 1.3 * (1 - smoother(clamp01((t - K_C2B3 + 0.5) / (K_C2B4 - K_C2B3 + 0.5))));
/** Mèo Mệ or a couple on the terrace with the whole tower behind: feet stay above the buttons of the app (y < 0.83) */
const terrace = (from: number, to: number, x0 = 0.3, x1 = 0.1): readonly CamKey[] => [
  { t: from, pos: [x0, 10.8, 27.6], look: [0, 18.6, -8], fov: 60 },
  { t: to, pos: [x1, 10.75, 26.4], look: [0, 18.4, -8], fov: 59 },
];
const K_TAN = say("chỉ vài") - 0.1, K_XA = say("chia tay xong") - 0.1; // c5b: the couple falls out, then steps apart

export const SHOTS: readonly ShotSpec[] = [
  // ---- C1: Hook nghịch lý (Chùa Hà cầu duyên vs Thiên Mụ chia tay -> Đám cưới ngay trong chùa!)
  {
    id: "c1a", a: 0, b: K_C1B, set: S, light: "day", sunAz: -140, sunEl: 28,
    params: () => P({ era: "now" }),
    cast: pair(0, K_C1B, step(-0.45, 38.5), step(0.45, 38.5), { walkA: step(-0.45, 33.5), walkB: step(0.45, 33.5), yaw: Math.PI, scale: 1.25 }),
    kicks: [{ at: B.c1_chiatay, amp: 0.9, frames: 7 }],
    cam: [{ t: 0, pos: [1.0, 5.2, 48.6], look: [0, 12.8, 8], fov: 58 }, { t: K_C1B, pos: [0.6, 5.8, 45.8], look: [0, 13.0, 8], fov: 57 }],
  },
  {
    id: "c1b", a: K_C1B, b: C1.end, set: S, light: "day", sunAz: -146, sunEl: 28,
    params: () => P({ era: "now", wedding: true, altar: true }),
    cast: [
      nguoi(114, K_C1B, C1.end, [-0.78, GY + 0.20, -60.1], { mode: "pray", yaw: Math.PI - 0.18, scale: 1.15, expr: "relief" }),
      nguoi(115, K_C1B, C1.end, [0.78, GY + 0.20, -60.1], { mode: "pray", yaw: Math.PI + 0.18, scale: 1.15, expr: "relief" }),
      nguoi(116, K_C1B, C1.end, [0, GY + 0.18, -65.4], { mode: "pray", yaw: 0, scale: 1.25, expr: "relief" }),
      meo(K_C1B, C1.end, [-1.66, GY + 0.1, -58.4], [[0, "shrug_question"], [B.c1_hangthuan - 0.15, "surprised"]], { turn: 0.3, h: 1.9 }),
    ],
    fx: [{ kind: "stars", at: B.c1_hangthuan, pos: [0, 14.5, -62.4], size: 3.6 }],
    kicks: [{ at: B.c1_hangthuan, amp: 0.85, frames: 6 }],
    cam: [{ t: K_C1B, pos: [0.0, 11.4, -47.4], look: [0, 13.4, -68], fov: 53 }, { t: C1.end, pos: [0.0, 11.25, -48.5], look: [0, 13.2, -68], fov: 52 }],
  },

  // ---- C2: Tích cũ bên bến sông Hương
  {
    id: "c2a", a: C2.start, b: K_C2B, set: S, light: "day", sunAz: 142, sunEl: 26,
    params: () => P({ era: "1844" }),
    cast: [
      ...pair(C2.start, B.c2_cam - 0.05, [-0.45, QUAY, 47.4], [0.45, QUAY, 47.4], { l: 118, r: 117, yaw: 0, scale: 1.25 }),
      nguoi(118, B.c2_cam - 0.05, K_C2B, [-0.45, QUAY, 47.4], { walkTo: [-1.25, QUAY, 47.6], yaw: 0.45, scale: 1.25, expr: "shock" }),
      nguoi(117, B.c2_cam - 0.05, K_C2B, [0.45, QUAY, 47.4], { walkTo: [1.25, QUAY, 47.6], yaw: -0.45, scale: 1.25, expr: "shock" }),
      nguoi(3, B.c2_cam - 0.7, K_C2B, [-3.6, QUAY, 46.6], { walkTo: [-2.15, QUAY, 46.9], yaw: 0.7, scale: 1.3, expr: "stern" }),
      nguoi(2, B.c2_cam - 0.7, K_C2B, [3.6, QUAY, 46.6], { walkTo: [2.15, QUAY, 46.9], yaw: -0.7, scale: 1.3, expr: "stern" }),
    ],
    kicks: [{ at: B.c2_cam, amp: 0.7, frames: 6 }],
    cam: [{ t: C2.start, pos: [0.4, 4.6, 60.6], look: [0, 7.2, 44], fov: 46 }, { t: K_C2B, pos: [0, 4.5, 59.4], look: [0, 7.1, 44], fov: 46 }],
  },
  {
    id: "c2b", a: K_C2B, b: K_C2B2, set: S, light: "golden", sunAz: 150, sunEl: 14,
    params: () => P({ era: "1844", boats: false, hat: { pos: [0.42, QUAY + 1.42, 48.02], rot: [-1.75, 0, 0.08], s: 0.95 } }),
    cast: pair(K_C2B, K_C2B2, [-0.45, QUAY, 48.3], [0.45, QUAY, 48.3], { l: 118, r: 117, yaw: 0, scale: 1.25, expr: "neutral" }),
    cam: [{ t: K_C2B, pos: [0.5, 4.3, 41.2], look: [0, 4.35, 60], fov: 44 }, { t: K_C2B2, pos: [0.25, 4.2, 42.2], look: [0, 4.3, 60], fov: 43 }],
  },
  {
    id: "c2b2", a: K_C2B2, b: K_C2B3, set: S, light: "golden", sunAz: 150, sunEl: 14, focus: [0, 0.2, 54.6],
    params: (t) => P({ era: "1844", boats: false, hat: { pos: [0.1 + 0.16 * (t - K_C2B2), 0.17 + 0.025 * Math.sin(2.6 * t), 54.6], rot: [0.16 + 0.05 * Math.sin(2.1 * t), 0.35 * (t - K_C2B2), 0.1 + 0.05 * Math.sin(2.6 * t + 1)], s: 1.35 } }),
    fx: [
      { kind: "ring", at: K_C2B2 - 0.5, pos: [0.1, 0.06, 54.6], size: 3.4, dur: 1.5 },
      { kind: "ring", at: K_C2B2 + 0.25, pos: [0.2, 0.07, 54.6], size: 3.4, dur: 1.5 },
    ],
    cam: [{ t: K_C2B2, pos: [0.7, 1.85, 60.0], look: [0.15, 0.35, 46], fov: 52 }, { t: K_C2B3, pos: [0.45, 1.8, 59.5], look: [0.15, 0.3, 46], fov: 51 }],
  },
  {
    id: "c2b3", a: K_C2B3, b: K_C2B4, set: S, light: "golden", sunAz: 142, sunEl: 18,
    params: (t) => P({ era: "1844", boats: false, fleet: [{ x: ferryX(t), z: 52.4, yaw: -Math.PI / 2 }] }),
    cast: [
      nguoi(118, K_C2B3, K_C2B4, [0, 0.5, 52.6], { path: (t) => [ferryX(t) - 2.75, 0.5, 52.6], yaw: 0.2, scale: 1.25, expr: "nervous", carried: true }),
      nguoi(123, K_C2B3, K_C2B4, [0, 0.5, 52.6], { path: (t) => [ferryX(t) - 3.72, 0.5, 52.6], mode: "holdL", yaw: 0.25, scale: 1.3, expr: "nervous", carried: true }),
      nguoi(3, K_C2B3, K_C2B4, [-2.0, QUAY, 48.6], { yaw: 0.25, scale: 1.25, expr: "shock" }),
      nguoi(2, K_C2B3, K_C2B4, [1.15, QUAY, 48.3], { yaw: -0.1, scale: 1.25, expr: "stern" }),
    ],
    cam: [{ t: K_C2B3, pos: [0.75, 3.4, 63.4], look: [0.25, 3.0, 48], fov: 45 }, { t: K_C2B4, pos: [0.45, 3.3, 62.6], look: [0.2, 3.0, 48], fov: 44 }],
  },
  {
    id: "c2b4", a: K_C2B4, b: K_C2C, set: S, light: "golden", sunAz: 142, sunEl: 20,
    params: () => P({ era: "1844", boats: false }),
    cast: [
      nguoi(115, K_C2B4, K_C2C, [0, QUAY, 47.0], { yaw: 0.1, scale: 1.3, expr: "nervous" }),
      nguoi(2, K_C2B4, K_C2C, [-1.15, QUAY, 46.6], { yaw: 0.3, scale: 1.3, expr: "stern" }),
      nguoi(3, K_C2B4, K_C2C, [1.15, QUAY, 46.6], { yaw: -0.3, scale: 1.3, expr: "stern" }),
    ],
    cam: [{ t: K_C2B4, pos: [0.4, 3.9, 57.2], look: [0, 5.0, 44], fov: 44 }, { t: K_C2C, pos: [0.1, 3.8, 56.6], look: [0, 5.0, 44], fov: 43 }],
  },
  {
    id: "c2c", a: K_C2C, b: C2.end, set: S, light: "night", sunAz: 140, sunEl: 34, focus: [0, GY + 1.4, 10.2],
    params: () => P({ era: "now", towerLit: 0 }),
    cast: [
      nguoi(124, K_C2C, C2.end, [2.35, GY + 3.7, 10.6], { path: (t) => [2.35 - 0.1 * (t - K_C2C), GY + 3.7 + 0.12 * Math.sin(1.6 * t), 10.6], yaw: -0.45, scale: 1.5, expr: "stern" }),
      ...pair(K_C2C, B.c2_chiare, [-0.41, GY, 10.2], [0.41, GY, 10.2], { yaw: 0, scale: 1.15 }),
      nguoi(119, B.c2_chiare, C2.end, [-0.45, GY, 10.2], { walkTo: [-1.9, GY, 10.6], yaw: -0.75, scale: 1.15, expr: "shock" }),
      nguoi(120, B.c2_chiare, C2.end, [0.45, GY, 10.2], { walkTo: [1.9, GY, 10.6], yaw: 0.75, scale: 1.15, expr: "shock" }),
    ],
    kicks: [{ at: B.c2_chiare, amp: 0.8, frames: 6 }],
    cam: [{ t: K_C2C, pos: [-0.6, 10.9, 20.6], look: [0, 15.8, -4], fov: 58 }, { t: C2.end, pos: [0, 10.8, 19.0], look: [0, 15.5, -4], fov: 57 }],
  },

  // ---- C3: Hồ Vĩnh bác bỏ & Lễ hằng thuận trong chùa
  {
    id: "c3a", a: C3.start, b: K_C3B, set: S, light: "day", sunAz: -142, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(C3.start, K_C3B, [-1.5, GY, 13.2], [[0, "reading_archive"], [B.c3_khongthat, "surprised"]], { turn: 0.25, h: 2.8 })],
    cam: terrace(C3.start, K_C3B),
  },
  {
    id: "c3b", a: K_C3B, b: C3.end, set: S, light: "day", sunAz: -146, sunEl: 28,
    params: () => P({ era: "now", wedding: true, altar: true }),
    cast: [
      nguoi(114, K_C3B, C3.end, [-0.78, GY + 0.20, -60.1], { mode: "pray", yaw: Math.PI - 0.16, scale: 1.15, expr: "relief" }),
      nguoi(115, K_C3B, C3.end, [0.78, GY + 0.20, -60.1], { mode: "pray", yaw: Math.PI + 0.16, scale: 1.15, expr: "relief" }),
      nguoi(116, K_C3B, C3.end, [0, GY + 0.18, -65.4], { mode: "pray", yaw: 0, scale: 1.25, expr: "relief" }),
      nguoi(1, K_C3B, C3.end, [-2.05, GY, -62.2], { mode: "pray", yaw: 0.9, scale: 1.1, expr: "relief" }),
      nguoi(4, K_C3B, C3.end, [2.05, GY, -62.2], { mode: "pray", yaw: -0.9, scale: 1.1, expr: "relief" }),
    ],
    fx: [{ kind: "stars", at: B.c3_hangthuan, pos: [0, 14.6, -62.5], size: 3.6 }],
    cam: [{ t: K_C3B, pos: [0.35, 12.2, -49.8], look: [0, 13.8, -68], fov: 53 }, { t: C3.end, pos: [-0.35, 12.0, -51.8], look: [0, 13.6, -68], fov: 52 }],
  },

  // ---- C4: Phan Thuận An & "lời đồn để cảnh giác" chốn cây rậm xưa
  {
    id: "c4a", a: C4.start, b: K_C4B, set: S, light: "day", sunAz: -142, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(C4.start, K_C4B, [-1.6, GY, 13.2], [[0, "shrug_question"], [B.c4_phanthuanan - 0.1, "pointing"]], { turn: 0.25, h: 2.8 })],
    cam: terrace(C4.start, K_C4B, 0.4, 0.2),
  },
  {
    id: "c4b", a: K_C4B, b: K_C4C, set: S, light: "golden", sunAz: -135, sunEl: 20,
    params: () => P({ era: "1844", pines: true }),
    cast: pair(K_C4B, K_C4C, [-19.2, GY, -12.0], [-18.35, GY, -12.3], { walkA: [-18.4, GY, -9.8], walkB: [-17.55, GY, -10.1], yaw: 0.33, scale: 1.25 }),
    cam: [{ t: K_C4B, pos: [-12.4, 12.6, 1.2], look: [-18.0, 12.9, -16.0], fov: 54 }, { t: K_C4C, pos: [-13.1, 12.5, 0.4], look: [-18.2, 12.8, -16.0], fov: 53 }],
  },
  {
    id: "c4c", a: K_C4C, b: C4.end, set: S, light: "day", sunAz: -144, sunEl: 26,
    params: () => P({ era: "now", altar: true, lanterns: 1 }),
    cast: [
      nguoi(116, K_C4C, C4.end, [0, GY + 0.18, -65.4], { mode: "pray", yaw: 0, scale: 1.22, expr: "relief" }),
      nguoi(120, K_C4C, C4.end, [-0.65, GY, -60.9], { mode: "pray", yaw: 2.85, scale: 1.15, expr: "relief" }),
      nguoi(119, K_C4C, C4.end, [0.55, GY, -60.5], { mode: "incense", yaw: -2.95, scale: 1.15, expr: "relief" }),
    ],
    cam: [{ t: K_C4C, pos: [5.9, 11.8, -55.2], look: [-0.05, 11.2, -62.8], fov: 52 }, { t: C4.end, pos: [5.3, 11.7, -56.0], look: [-0.05, 11.15, -62.8], fov: 51 }],
  },

  // ---- C5: Tâm lý học — Thiên kiến xác nhận & Tự ám thị
  {
    id: "c5a", a: C5.start, b: K_C5B, set: S, light: "day", sunAz: -140, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(C5.start, K_C5B, [-1.5, GY, 13.2], [[0, "shrug_question"], [B.c5_thienkien - 0.1, "pointing"]], { turn: 0.25, h: 2.8 })],
    cam: terrace(C5.start, K_C5B, 0.2, -0.2),
  },
  {
    id: "c5b", a: K_C5B, b: C5.end, set: S, light: "golden", sunAz: 138, sunEl: 18,
    params: () => P({ era: "now" }),
    cast: [
      ...pair(K_C5B, K_TAN, [0.35, GY, 13.0], [1.25, GY, 13.0], { yaw: 0, scale: 1.25 }),
      nguoi(119, K_TAN, K_XA, [0.3, GY, 13.0], { yaw: -0.6, scale: 1.25, expr: "stern" }),
      nguoi(120, K_TAN, K_XA, [1.3, GY, 13.0], { yaw: 0.6, scale: 1.25, expr: "nervous" }),
      nguoi(119, K_XA, K_XA + 0.9, [0.3, GY, 13.0], { walkTo: [-0.35, GY, 13.2], yaw: -0.7, scale: 1.25, expr: "stern" }),
      nguoi(120, K_XA, K_XA + 0.9, [1.3, GY, 13.0], { walkTo: [2.0, GY, 13.2], yaw: 0.7, scale: 1.25, expr: "nervous" }),
      nguoi(119, K_XA + 0.9, C5.end, [-0.35, GY, 13.2], { yaw: -0.7, scale: 1.25, expr: "stern" }),
      nguoi(120, K_XA + 0.9, C5.end, [2.0, GY, 13.2], { yaw: 0.7, scale: 1.25, expr: "nervous" }),
      meo(K_C5B, C5.end, [-2.3, GY, 13.6], "shrug_question", { turn: 0.3, h: 2.6 }),
    ],
    kicks: [{ at: B.c5_dochochua, amp: 0.75, frames: 6 }],
    cam: terrace(K_C5B, C5.end, 0.3, -0.2),
  },

  // ---- C6: 2 quả chuông 1710/1815, phép toán 108 phiền não, thơ vua Thiệu Trị & kết nắm tay
  {
    id: "c6a", a: C6.start, b: K_C6B, set: S, light: "day", sunAz: -148, sunEl: 22, focus: [18, 11.6, -26.6],
    params: () => P({ era: "now" }),
    cam: [{ t: C6.start, pos: [18.8, 11.8, -17.6], look: [18, 13.0, -27], fov: 48 }, { t: K_C6B, pos: [18.2, 11.6, -19.2], look: [18, 12.8, -27], fov: 47 }],
  },
  {
    id: "c6b", a: K_C6B, b: K_C6C, set: S, light: "golden", sunAz: -140, sunEl: 18, focus: [-16.2, 12.4, -53.6],
    params: (t) => P({ era: "now", ...bell15(t) }),
    cast: [
      nguoi(116, K_C6B, K_C6C, [-14.22, BF, -54.0], { bell: log, yaw: -Math.PI / 2, scale: 1.08, expr: "relief" }),
      meo(K_C6B, K_C6C, [-17.8, BF, -51.4], [[0, "pointing"], [B.c6_1815, "surprised"]], { turn: 0.25, h: 1.45 }),
    ],
    kicks: [{ at: B.c6_1815, amp: 0.65, frames: 6 }],
    cam: [{ t: K_C6B, pos: [-14.6, 12.8, -41.6], look: [-16.4, 14.0, -54], fov: 54 }, { t: K_C6C, pos: [-15.2, 12.7, -42.8], look: [-16.45, 13.8, -54], fov: 53 }],
  },
  {
    id: "c6c", a: K_C6C, b: K_C6D, set: S, light: "night", sunAz: -140, sunEl: 26, focus: [-16.2, 12.4, -53.6],
    params: (t) => P({ era: "now", ...bell15(t), lanterns: 1 }),
    cast: [nguoi(116, K_C6C, K_C6D, [-14.22, BF, -54.0], { bell: log, yaw: -Math.PI / 2, scale: 1.08, expr: "relief" })],
    kicks: [1, 2].map((i) => ({ at: T_STROKE[i], amp: 0.45, frames: 6 })),
    cam: [{ t: K_C6C, pos: [-14.2, 12.8, -41.4], look: [-16.1, 14.3, -54], fov: 54 }, { t: K_C6D, pos: [-14.8, 12.7, -42.6], look: [-16.1, 14.2, -54], fov: 53 }],
  },
  {
    id: "c6d", a: K_C6D, b: K_C6E, set: S, light: "golden", sunAz: 142, sunEl: 16,
    params: () => P({ era: "now", towerLit: 7, lanterns: 1 }),
    cam: [{ t: K_C6D, pos: [-2.4, 14.0, 28.5], look: [0, 24.8, -8], fov: 55 }, { t: K_C6E, pos: [1.4, 14.6, 26.8], look: [0, 24.8, -8], fov: 54 }],
  },
  {
    id: "c6e", a: K_C6E, b: END, set: S, light: "golden", sunAz: 142, sunEl: 20,
    params: (t) => P({ era: "now", towerLit: 7 * ramp(t, K_C6E + 0.2, 0.8) }),
    cast: [
      ...pair(K_C6E, END, [0.7, GY, 13.0], [1.68, GY, 13.0], { yaw: -0.1, scale: 1.36 }),
      meo(K_C6E, END, [-1.75, GY, 13.4], [[0, "pointing"], [B.c6_nguoi, "neutral"], [B.c6_cuoiluon - 0.15, "shrug_question"]], { turn: 0.25, h: 2.7 }),
    ],
    fx: [{ kind: "stars", at: B.c6_nguoi, pos: [1.2, 12.6, 12.8], size: 2.4 }],
    cam: terrace(K_C6E, END, -0.5, -0.2),
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "golden", sunAz: 142, sunEl: 20,
  params: () => P({ era: "now", towerLit: 7 }),
  cast: [
    nguoi(119, 0, 9, [0.48, GY, 12.6], { mode: "holdR", yaw: -0.05, scale: 1.55, expr: "shock" }),
    nguoi(120, 0, 9, [1.58, GY, 12.6], { mode: "holdL", yaw: -0.15, scale: 1.55, expr: "shock" }),
    meo(0, 9, [-2.1, GY, 13.2], "shrug_question", { turn: 0.2, h: 2.9 }),
  ],
  cam: [{ t: 0, pos: [-0.5, 10.8, 25.5], look: [-0.9, 19.0, 0], fov: 64 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

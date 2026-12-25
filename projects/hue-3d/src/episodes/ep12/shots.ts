// EP12: the rumour and the bell. The story of the two lovers is told in clothes of old times and never shows a death: he turns
// pale and transparent. The bell that is struck is the one of 1815 in its own tower, left of the gate.
import { meoWith, nguoi } from "../../three/actors";
import { THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { lerp, ramp, SetParams, ShotSpec, smoother, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_STROKE } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, GY = TM.HILL_Y + 0.07, QUAY = 2.26, BF = TM.HILL_Y + 2.05;
const P = (p: ThienMuParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;

const K1 = say("Câu này") - 0.14, K2 = say("Chàng trai mất") - 0.13, K3 = say("Từ đó") - 0.13, K4 = say("Nhà nghiên cứu Phan") - 0.13, K5 = say("Thực tế") - 0.13, K6 = say("Gió đưa") - 0.12, K7 = say("Quả chuông vẫn") - 0.13, K8 = say("mà là quả") - 0.1, K9 = say("Vậy nên") - 0.13, K10 = say("Nghe hết") - 0.13;
/** on the big stairs: a person's feet at depth z (the steps rise 6.8 m over 26 m) */
const step = (x: number, z: number): V3 => [x, 2.46 + 0.2615 * (42 - z), z];
/** the log: drawn back, let go, bounces off */
const log = (t: number) => { let k = 0.55; for (const s of T_STROKE) { if (t >= s - 0.95 && t < s - 0.2) k = lerp(0.55, 1, smoother((t - s + 0.95) / 0.75)); else if (t >= s - 0.2 && t < s) k = 1 - ((t - s + 0.2) / 0.2) ** 2; else if (t >= s && t < s + 0.6) k = 0.55 * smoother((t - s) / 0.6); } return k; };
const bell15 = (t: number): ThienMuParams => ({ log: log(t), strokes: T_STROKE });
const RING: V3 = [-17.9, BF + 1.4, -53.2];
const pair = (from: number, to: number, a: V3, b: V3, o: { l?: number; r?: number; walkA?: V3; walkB?: V3; yaw?: number; scale?: number } = {}) => [
  nguoi(o.l ?? 119, from, to, a, { mode: "holdL", walkTo: o.walkA, yaw: o.yaw, scale: o.scale, expr: "grin" }),
  nguoi(o.r ?? 120, from, to, b, { mode: "holdR", walkTo: o.walkB, yaw: o.yaw, scale: o.scale, expr: "grin" }),
];

export const SHOTS: readonly ShotSpec[] = [
  { // 1. a couple on the way up
    id: "c1a", a: 0, b: K1, set: S, light: "day", sunAz: -140, sunEl: 28,
    params: () => P({ era: "now" }),
    cast: pair(0, K1, step(-0.45, 38.5), step(0.45, 38.5), { walkA: step(-0.45, 34), walkB: step(0.45, 34), yaw: Math.PI, scale: 1.25 }),
    kicks: [{ at: B.c1_chiatay, amp: 0.9, frames: 7 }],
    cam: [{ t: 0, pos: [1.0, 5.2, 48.6], look: [0, 12.6, 8], fov: 58 }, { t: K1, pos: [0.7, 5.6, 46.2], look: [0, 12.8, 8], fov: 57 }],
  },
  { // 2. everybody has heard that one
    id: "c1b", a: K1, b: C1.end, set: S, light: "day", sunAz: -140, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(K1, C1.end, [-1.5, QUAY, 48.0], "shrug_question", { turn: 0.25, h: 3.0 })],
    cam: [{ t: K1, pos: [0.3, 4.3, 60.6], look: [-0.1, 14.6, 0], fov: 47 }, { t: C1.end, pos: [0.2, 4.3, 59.4], look: [-0.1, 14.5, 0], fov: 46 }],
  },
  { // 3. long ago: two young people by the river, two families that say no
    id: "c2a", a: C2.start, b: K2, set: S, light: "day", sunAz: 142, sunEl: 26,
    params: () => P({ era: "1844" }),
    cast: [
      ...pair(C2.start, B.c2_cam - 0.05, [-0.45, QUAY, 47.4], [0.45, QUAY, 47.4], { l: 118, r: 117, yaw: 0, scale: 1.25 }),
      nguoi(118, B.c2_cam - 0.05, K2, [-0.45, QUAY, 47.4], { walkTo: [-1.25, QUAY, 47.6], yaw: 0.5, scale: 1.25, expr: "shock" }), nguoi(117, B.c2_cam - 0.05, K2, [0.45, QUAY, 47.4], { walkTo: [1.25, QUAY, 47.6], yaw: -0.5, scale: 1.25, expr: "shock" }),
      nguoi(3, B.c2_cam - 0.7, K2, [-3.6, QUAY, 46.6], { walkTo: [-2.15, QUAY, 46.9], yaw: 1.1, scale: 1.3, expr: "stern" }), nguoi(2, B.c2_cam - 0.7, K2, [3.6, QUAY, 46.6], { walkTo: [2.15, QUAY, 46.9], yaw: -1.1, scale: 1.3, expr: "stern" }),
    ],
    kicks: [{ at: B.c2_cam, amp: 0.7, frames: 6 }],
    cam: [{ t: C2.start, pos: [0.4, 4.6, 60.6], look: [0, 7.0, 44], fov: 46 }, { t: K2, pos: [0, 4.5, 59.6], look: [0, 6.9, 44], fov: 46 }],
  },
  { // 4. he is gone, she is led away
    id: "c2b", a: K2, b: K3, set: S, light: "golden", sunAz: 70, sunEl: 12,
    params: () => P({ era: "1844" }),
    cast: [nguoi(117, K2, B.c2_mat + 0.35, [-1.5, QUAY, 47.6], { scale: 1.3, yaw: 0.5, expr: "nervous" }), nguoi(124, B.c2_mat + 0.35, K3, [-1.5, QUAY, 47.6], { scale: 1.3, yaw: 0.9, expr: "nervous" }), nguoi(115, K2, K3, [0.3, QUAY, 47.4], { walkTo: [0.95, QUAY, 44.9], yaw: 2.5, scale: 1.25, expr: "nervous" }), nguoi(114, K2, K3, [1.35, QUAY, 47.0], { walkTo: [1.95, QUAY, 44.5], yaw: 2.5, scale: 1.25 })],
    cam: [{ t: K2, pos: [0.2, 4.5, 57.4], look: [0, 6.6, 44], fov: 46 }, { t: K3, pos: [-0.2, 4.4, 56.2], look: [0, 6.5, 44], fov: 46 }],
  },
  { // 5. the spirit that parts the couples of today
    id: "c2c", a: K3, b: C2.end, set: S, light: "night", sunAz: 140, sunEl: 34,
    params: () => P({ era: "now", towerLit: 7 }),
    cast: [
      nguoi(124, K3, C2.end, [0, GY + 1.6, 6.6], { scale: 1.9, expr: "stern" }),
      ...pair(K3, B.c2_chiare, [-0.45, GY, 10.2], [0.45, GY, 10.2], { yaw: 0, scale: 1.15 }),
      nguoi(119, B.c2_chiare, C2.end, [-0.45, GY, 10.2], { walkTo: [-1.9, GY, 10.6], scale: 1.15, expr: "shock" }), nguoi(120, B.c2_chiare, C2.end, [0.45, GY, 10.2], { walkTo: [1.9, GY, 10.6], scale: 1.15, expr: "shock" }),
    ],
    kicks: [{ at: B.c2_chiare, amp: 0.8, frames: 6 }],
    cam: [{ t: K3, pos: [-0.6, 10.9, 20.4], look: [0, 15.6, -4], fov: 58 }, { t: C2.end, pos: [0, 10.8, 18.8], look: [0, 15.2, -4], fov: 57 }],
  },
  { // 6. what the researchers say
    id: "c3a", a: C3.start, b: K4, set: S, light: "day", sunAz: -142, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(C3.start, K4, [-1.15, GY, 11.2], [[0, "neutral"], [B.c3_hovinh - 0.3, "reading_archive"], [B.c3_khongthat, "surprised"]], { turn: 0.2, h: 2.5 })],
    cam: [{ t: C3.start, pos: [0.2, 11.2, 21.6], look: [0.2, 15.4, -8], fov: 56 }, { t: K4, pos: [0.1, 11.1, 20.2], look: [0.1, 15.2, -8], fov: 55 }],
  },
  { // 7. a reminder to behave in a quiet place
    id: "c3b", a: K4, b: K5, set: S, light: "day", sunAz: -144, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [nguoi(116, K4, K5, [1.5, GY, -58.4], { mode: "pray", yaw: -0.35, scale: 1.25, expr: "relief" }), nguoi(119, K4, K5, [-1.7, GY, -57.2], { mode: "pray", yaw: 0.7, scale: 1.15 }), nguoi(120, K4, K5, [-0.75, GY, -57.6], { mode: "pray", yaw: 0.6, scale: 1.15 })],
    cam: [{ t: K4, pos: [0.4, 11.1, -46.2], look: [0, 13.4, -72], fov: 52 }, { t: K5, pos: [0.2, 11.0, -48.0], look: [0, 13.2, -72], fov: 51 }],
  },
  { // 8. weddings are held here
    id: "c3c", a: K5, b: C3.end, set: S, light: "day", sunAz: -146, sunEl: 28,
    params: () => P({ era: "now", wedding: true }),
    cast: [nguoi(114, K5, C3.end, [-0.42, GY + 0.1, -60.6], { mode: "holdL", yaw: 0, scale: 1.15, expr: "grin" }), nguoi(115, K5, C3.end, [0.42, GY + 0.1, -60.6], { mode: "holdR", yaw: 0, scale: 1.15, expr: "grin" }), nguoi(116, K5, C3.end, [0, GY + 0.1, -63.6], { mode: "pray", yaw: 0, scale: 1.25, expr: "relief" }), nguoi(1, K5, C3.end, [-3.3, GY, -58.6], { mode: "cheer", yaw: 1.0, expr: "laugh" }), nguoi(4, K5, C3.end, [3.3, GY, -58.8], { mode: "cheer", yaw: -1.0, expr: "laugh" })],
    fx: [{ kind: "stars", at: B.c3_hangthuan, pos: [0, 14.6, -61.5], size: 4 }],
    cam: [{ t: K5, pos: [0.6, 11.7, -47.4], look: [0, 13.6, -70], fov: 54 }, { t: C3.end, pos: [0, 11.3, -50.4], look: [0, 13.2, -70], fov: 53 }],
  },
  { // 9. the sound worth remembering
    id: "c4a", a: C4.start, b: K6, set: S, light: "day", sunAz: -140, sunEl: 24, focus: [-17.6, 12.4, -53.6],
    params: (t) => P({ era: "now", ...bell15(t) }),
    cast: [nguoi(116, C4.start, K6, [-14.7, BF, -53.7], { mode: "row", yaw: -1.5, scale: 1.05 })],
    fx: [{ kind: "ring", at: T_STROKE[0], pos: RING, size: 3.6 }],
    cam: [{ t: C4.start, pos: [-12.6, 12.7, -44.6], look: [-16.4, 13.4, -54], fov: 51 }, { t: K6, pos: [-13.3, 12.6, -45.2], look: [-16.4, 13.3, -54], fov: 51 }],
  },
  { // 10. the old verse: bamboo, water, the tower at dawn
    id: "c4b", a: K6, b: K7, set: S, light: "golden", sunAz: -118, sunEl: 13, focus: [-6, 12, 10],
    params: () => P({ era: "1844", bamboo: true, boats: false }),
    cam: [{ t: K6, pos: [-19.8, 3.6, 64.5], look: [-15.6, 17.4, 0], fov: 61 }, { t: K7, pos: [-18.2, 3.6, 65], look: [-14.6, 17.2, 0], fov: 61 }],
  },
  { // 11. not this one
    id: "c4c", a: K7, b: K8, set: S, light: "day", sunAz: -148, sunEl: 20, focus: [18, 11.4, -26.6],
    params: () => P({ era: "now" }),
    cam: [{ t: K7, pos: [18.6, 11.5, -18.2], look: [18, 12.4, -27], fov: 47 }, { t: K8, pos: [18.3, 11.4, -19.2], look: [18, 12.3, -27], fov: 47 }],
  },
  { // 12. but this one
    id: "c4d", a: K8, b: C4.end, set: S, light: "day", sunAz: -140, sunEl: 24, focus: [-17.8, 12.4, -53.6],
    params: () => P({ era: "now", log: 0.55 }),
    cast: [meo(K8, C4.end, [-18.35, BF, -50.7], [[0, "pointing"], [B.c4_1815, "surprised"]], { turn: 0.2, h: 1.5 })],
    kicks: [{ at: B.c4_1815, amp: 0.7, frames: 6 }],
    cam: [{ t: K8, pos: [-15.9, 12.7, -43.9], look: [-17.9, 13.6, -54], fov: 46 }, { t: C4.end, pos: [-16.6, 12.6, -45.2], look: [-18.0, 13.5, -54], fov: 46 }],
  },
  { // 13. before dawn and after dusk: 108 strokes
    id: "c5a", a: C5.start, b: K9, set: S, light: "night", sunAz: -140, sunEl: 26, focus: [-17.4, 12.4, -53.6],
    params: (t) => P({ era: "now", ...bell15(t), lanterns: 1 }),
    cast: [nguoi(116, C5.start, K9, [-14.7, BF, -53.7], { mode: "row", yaw: -1.5, scale: 1.05 })],
    fx: T_STROKE.slice(1).map((at) => ({ kind: "ring" as const, at, pos: RING, size: 3.4 })),
    cam: [{ t: C5.start, pos: [-12.0, 12.8, -43.2], look: [-16.7, 14.3, -54], fov: 53 }, { t: K9, pos: [-13.0, 12.7, -44.6], look: [-16.7, 14.2, -54], fov: 52 }],
  },
  { // 14. so hold hands on the way up
    id: "c5b", a: K9, b: K10, set: S, light: "golden", sunAz: 146, sunEl: 20,
    params: () => P({ era: "now" }),
    cast: pair(K9, K10, step(-0.45, 25), step(0.45, 25), { walkA: step(-0.45, 20.4), walkB: step(0.45, 20.4), yaw: Math.PI, scale: 1.2 }),
    cam: [{ t: K9, pos: [1.7, 9.2, 33.5], look: [0, 15.2, 2], fov: 56 }, { t: K10, pos: [1.2, 9.6, 31.0], look: [0, 15.4, 2], fov: 56 }],
  },
  { // 15. listen to the end
    id: "c5c", a: K10, b: END, set: S, light: "golden", sunAz: 142, sunEl: 20,
    params: (t) => P({ era: "now", towerLit: 7 * ramp(t, K10 + 0.2, 0.8) }),
    cast: [...pair(K10, END, [0.75, GY, 9.4], [1.65, GY, 9.4], { yaw: -0.1, scale: 1.2 }), meo(K10, END, [-1.75, GY, 10.2], [[0, "pointing"], [B.c5_nguoi, "neutral"]], { turn: 0.25, h: 2.2 })],
    fx: [{ kind: "stars", at: B.c5_nguoi, pos: [1.2, 12.9, 9.2], size: 2.6 }],
    cam: [{ t: K10, pos: [-0.4, 11.0, 21.0], look: [0, 15.6, -6], fov: 58 }, { t: END, pos: [-0.2, 10.9, 19.4], look: [0, 15.3, -6], fov: 57 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "golden", sunAz: 142, sunEl: 20,
  params: () => P({ era: "now", towerLit: 7 }),
  cast: [nguoi(119, 0, 9, [0.5, GY, 12.6], { mode: "holdL", yaw: -0.05, scale: 1.55, expr: "shock" }), nguoi(120, 0, 9, [1.62, GY, 12.6], { mode: "holdR", yaw: -0.15, scale: 1.55, expr: "shock" }), meo(0, 9, [-2.1, GY, 13.2], "shrug_question", { turn: 0.2, h: 2.9 })],
  cam: [{ t: 0, pos: [-0.5, 10.8, 25.5], look: [-0.9, 19.0, 0], fov: 64 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

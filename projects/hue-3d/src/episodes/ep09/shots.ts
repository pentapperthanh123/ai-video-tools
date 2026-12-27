// EP09 v6: the story is told from the name. Era rules: before 1601 only a small thatched temple stands on the hill; the timber
// temple rises in 1601; tower and gate are there from 1844 on, so 1862 has them and today has them.
import { meoWith, nguoi } from "../../three/actors";
import { ARCHIVE, type ArchiveParams } from "../../three/sets/archive";
import { BOAT_Y, hillY, THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { clamp01, flyRound, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_BOOK, T_SONS, T_TEMPLE } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, A = ARCHIVE.id, GY = TM.HILL_Y + 0.07, QUAY = 2.26;
const P = (p: ThienMuParams): SetParams => p, Q = (p: ArchiveParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;
const on = (x: number, z: number) => [x, hillY(x, z) + 0.02, z] as const;

const K1 = say("Chỉ vì") - 0.14, K2 = B.c2_thien - 0.14, K3 = B.c2_1869 - 0.16, K4 = say("Còn chuyện") - 0.14, K5 = say("Lạ là") - 0.12, K6 = B.c3_balao - 0.12, K7 = say("Năm một nghìn sáu trăm linh một") - 0.12;
const K8 = B.c3_thienmu - 0.16, K9 = B.c4_sach - 0.16, K10 = say("Sách tả") - 0.12, K11 = say("Lúc ấy") - 0.12, K12 = say("Nghĩa là trước") - 0.12, K13 = say("Chỉ biết") - 0.12, K14 = say("Còn bạn") - 0.12;

/** the temple of the book of 1555, on the hill top. The legend (chapter 3) leaves it out, so that it comes as the turn in chapter 4 */
const SHRINE = { x: 0, z: 0, s: 1.7 } as const;

/** the hook: once round the tower from the air */
const TURN = { a: 0, b: K1, spin: { at: [0, 26.6, 0], from: { d: 66, az: -42, el: 2.5, fov: 46 }, to: { d: 57, az: -5, el: -1.5, fov: 46 } } } as const;

export const SHOTS: readonly ShotSpec[] = [
  { // 1. the pagoda everybody knows; the lens turns round it while its name is struck out
    id: "c1a", ...TURN, cam: [], set: S, light: "day", sunAz: -138, sunEl: 27, blur: 0,
    params: () => P({ era: "now" }),
    cast: [flyRound(TURN, { at: [250, 1560], px: 430, turn: 0.4, talk: SPOKEN, pose: [{ t: 0, pose: "pointing" }, { t: B.c1_khong, pose: "surprised" }] })],
    kicks: [{ at: B.c1_khong + 0.05, amp: 0.9, frames: 7 }],
  },
  { // 2. the king who wants a child
    id: "c1b", a: K1, b: C1.end, set: S, light: "golden", sunAz: 142, sunEl: 26, blur: 2.4,
    params: () => P({ era: "1844" }),
    cast: [nguoi(112, K1, C1.end, [-0.6, GY, -64.4], { scale: 1.35, expr: "nervous", yaw: 0.18 })],
    cam: [{ t: K1, pos: [0.4, 11.0, -57.8], look: [0.1, 11.35, -66], fov: 46 }, { t: C1.end, pos: [0.25, 10.9, -58.8], look: [0.1, 11.3, -66], fov: 45 }],
  },
  { // 3. 1862: he prays with three lit incense sticks
    id: "c2a", a: C2.start, b: K2, set: S, light: "day", sunAz: 150, sunEl: 36,
    params: () => P({ era: "1844", altar: true }),
    cast: [nguoi(112, C2.start, K2, [0, GY, -61.2], { mode: "incense", yaw: Math.PI, scale: 1.3, expr: "nervous" }), nguoi(113, C2.start, K2, [-1.9, GY, -58.9], { mode: "pray", yaw: Math.PI, scale: 1.2 }), nguoi(113, C2.start, K2, [1.9, GY, -58.7], { mode: "pray", yaw: Math.PI, scale: 1.2 })],
    cam: [{ t: C2.start, pos: [-2.6, 11.3, -69.6], look: [0, 12.4, -58], fov: 52 }, { t: K2, pos: [-1.2, 11.1, -67.6], look: [0, 12.3, -58], fov: 49 }],
  },
  { // 4. before the gate: one word of the name is changed
    id: "c2b", a: K2, b: K3, set: S, light: "day", sunAz: -140, sunEl: 38,
    params: () => P({ era: "1844" }),
    cast: [nguoi(112, K2, K3, [-1.95, GY, -30.6], { mode: "order", scale: 1.3, yaw: 0.45, expr: "stern" }), nguoi(113, K2, K3, [1.15, GY, -31.2], { scale: 1.2, yaw: -0.4 }), nguoi(100, K2, K3, [3.0, GY, -33.4], { mode: "work", scale: 1.15 })],
    kicks: [{ at: B.c2_linhmu, amp: 0.7, frames: 6 }], fx: [{ kind: "stars", at: B.c2_linhmu, pos: [0, 19, -38.5], size: 3.6 }],
    cam: [{ t: K2, pos: [-3.2, 10.9, -18.8], look: [-0.2, 15.4, -42], fov: 52 }, { t: K3, pos: [-1.8, 10.8, -21.2], look: [-0.2, 15.2, -42], fov: 50 }],
  },
  { // 5. seven years go by, the wheel on the roof turns
    id: "c2c", a: K3, b: K4, set: S, light: "golden", sunAz: 138, sunEl: 18, blur: 2.0,
    params: () => P({ era: "1844", wheel: 0.4 }),
    cast: [nguoi(1, K3, K4, [3.6, GY, 14.9], { walkTo: [-4.4, GY, 15.0], mode: "cheer", scale: 1.15 }), nguoi(4, K3, K4, [-7.8, GY, 14.4], { walkTo: [1.2, GY, 14.2], mode: "cheer", scale: 1.15 })],
    cam: [{ t: K3, pos: [8.8, 11.4, 27.5], look: [-0.6, 17.8, 0], fov: 58 }, { t: K4, pos: [7.2, 11.2, 25.6], look: [-0.6, 17.4, 0], fov: 57 }],
  },
  { // 6. no child of his own: three nephews step up
    id: "c2d", a: K4, b: K5, set: S, light: "day", sunAz: 146, sunEl: 36, blur: 1.6,
    params: () => P({ era: "1844" }),
    cast: [nguoi(112, K4, K5, [-1.3, GY, -65.2], { scale: 1.35, yaw: 0.3, expr: "neutral" }), nguoi(125, T_SONS[0], K5, [0.08, GY, -65.0], { scale: 1.18, yaw: -0.1, expr: "grin" }), nguoi(126, T_SONS[1], K5, [1.2, GY, -64.7], { scale: 0.96, yaw: -0.15, expr: "grin" }), nguoi(127, T_SONS[2], K5, [2.1, GY, -64.4], { scale: 0.78, yaw: -0.2, expr: "grin" })],
    fx: [{ kind: "puff", at: T_SONS[0], pos: [0.05, 10.2, -64.4], size: 2.4 }, { kind: "puff", at: T_SONS[1], pos: [1.2, 10.0, -64.1], size: 2.1 }, { kind: "puff", at: T_SONS[2], pos: [2.1, 9.8, -63.8], size: 1.8 }],
    cam: [{ t: K4, pos: [-0.6, 11.4, -52.8], look: [0.1, 12.2, -68], fov: 47 }, { t: K5, pos: [0.5, 11.2, -53.8], look: [0.42, 12.1, -68], fov: 46.5 }],
  },
  { // 7. all three became kings
    id: "c2e", a: K5, b: C2.end, set: S, light: "golden", sunAz: 142, sunEl: 30, blur: 1.6,
    params: () => P({ era: "1844" }),
    cast: ([125, 126, 127] as const).flatMap((v, i) => { const pos = [-1.45 + 1.45 * i, GY, -65] as const, o = { scale: 1.28, yaw: 0.16 - 0.16 * i, expr: "grin" } as const; return [nguoi(v, K5, B.c2_vuahet, pos, o), nguoi(112, B.c2_vuahet, C2.end, pos, { ...o, expr: i === 0 ? "nervous" : "grin" })]; }),
    fx: [0, 1, 2].map((i) => ({ kind: "stars" as const, at: B.c2_vuahet, pos: [-1.45 + 1.45 * i, 11.2, -64.2] as const, size: 2.4 })),
    kicks: [{ at: B.c2_vuahet, amp: 0.6, frames: 6 }],
    cam: [{ t: K5, pos: [0.8, 10.6, -53.8], look: [0.02, 12.9, -68], fov: 48 }, { t: C2.end, pos: [-0.5, 10.5, -54.9], look: [0, 12.9, -68], fov: 47 }],
  },
  { // 8. who is she, then? the hill before any chronicle of it
    id: "c3a", a: C3.start, b: K6, set: S, light: "golden", sunAz: 146, sunEl: 20, blur: 1.5,
    params: () => P({ era: "hill", shrine: false }),
    cast: [meo(C3.start, K6, on(-1.45, 31), [[0, "shrug_question"], [say("Chuyện kể"), "pointing"]], { turn: 0.5, h: 2.7 })],
    cam: [{ t: C3.start, pos: [1.6, 6.3, 47.5], look: [0.2, 10.2, 12], fov: 46 }, { t: K6, pos: [0.6, 6.9, 44.6], look: [0.2, 10.2, 12], fov: 45 }],
  },
  { // 9. the old lady in red
    id: "c3b", a: K6, b: K7, set: S, light: "golden", sunAz: 146, sunEl: 22, blur: 2.0,
    params: () => P({ era: "hill", shrine: false }),
    cast: [nguoi(110, B.c3_balao - 0.08, K7, on(0.25, 12.6), { mode: "tell", scale: 1.42, expr: "grin", yaw: -0.62 }), nguoi(1, K6, K7, on(-1.55, 8.4), { yaw: 0.45, expr: "shock" }), nguoi(2, K6, K7, on(2.2, 8.0), { yaw: -0.45, expr: "shock" })],
    fx: [{ kind: "stars", at: B.c3_balao, pos: [0.25, 12.2, 11.4], size: 2.2 }],
    cam: [{ t: K6, pos: [-2.1, 10.9, 21.8], look: [0.2, 11.4, 10], fov: 45 }, { t: B.c3_aodo, pos: [-1.4, 10.8, 20.4], look: [0.2, 11.3, 10], fov: 43 }, { t: K7, pos: [-0.6, 10.8, 19.2], look: [0.2, 11.4, 10], fov: 43 }],
  },
  { // 10. 1601: the lord has a proper temple put up in place of the old one
    id: "c3c", a: K7, b: K8, set: S, light: "day", sunAz: -142, sunEl: 24,
    params: (t) => P({ era: "old", shrine: false, temple: clamp01((t - T_TEMPLE[0]) / 0.7) }),
    cast: [nguoi(111, K7, K8, on(-3.3, 13.2), { yaw: 2.6, scale: 1.3, expr: "stern" }), nguoi(113, K7, K8, on(-4.7, 10.6), { yaw: 2.4, scale: 1.25 }), nguoi(102, K7, K8, on(3.4, 3.4), { mode: "work", scale: 1.15 }), nguoi(103, K7, K8, on(5.2, 4.6), { mode: "work", scale: 1.15 })],
    fx: [{ kind: "puff", at: T_TEMPLE[0] + 0.3, pos: [-7, 10, -4], size: 5 }, { kind: "puff", at: T_TEMPLE[0] + 0.36, pos: [6, 10, -4], size: 5.5 }],
    kicks: [{ at: T_TEMPLE[0] + 0.45, amp: 0.9, frames: 7 }],
    cam: [{ t: K7, pos: [-4.6, 11.6, 25.5], look: [0, 12.9, -8], fov: 54 }, { t: K8, pos: [-3.4, 11.3, 23.8], look: [0, 12.9, -8], fov: 52 }],
  },
  { // 11. it gets its name
    id: "c3d", a: K8, b: C3.end, set: S, light: "day", sunAz: 142, sunEl: 34,
    params: () => P({ era: "old" }),
    cast: [nguoi(111, K8, C3.end, on(-1.5, 3.2), { scale: 1.3, expr: "grin", yaw: -0.2 }), nguoi(113, K8, C3.end, on(0.9, 2.6), { scale: 1.2 }), nguoi(1, K8, C3.end, on(-4.0, 0.8), { scale: 1.15 }), nguoi(2, K8, C3.end, on(3.2, 0.9), { scale: 1.15 })],
    fx: [{ kind: "stars", at: B.c3_thienmu, pos: [0, 17.6, -8], size: 4.5 }],
    cam: [{ t: K8, pos: [-4.4, 10.8, 14.6], look: [0, 13.4, -8], fov: 54 }, { t: C3.end, pos: [-2.6, 10.6, 12.8], look: [0, 13.4, -8], fov: 52 }],
  },
  { // 12. something does not fit: an old book on a scholar's desk, still shut
    id: "c4a", a: C4.start, b: K9, set: A, light: "day", sunAz: 142, sunEl: 34, blur: 3.0,
    params: () => Q({ open: 0 }),
    cast: [meo(C4.start, K9, [-2.62, 1, 0.75], [[0, "magnifying_glass"], [B.c4_khong - 0.1, "surprised"]], { turn: 0.25, h: 1.72 })],
    fx: [{ kind: "stars", at: B.c4_khong, pos: [-0.85, 3.4, 0.4], size: 1.7 }], kicks: [{ at: B.c4_khong, amp: 0.4, frames: 6 }],
    cam: [{ t: C4.start, pos: [-1.0, 3.3, 8.3], look: [-1.45, 2.6, -0.4], fov: 52 }, { t: K9, pos: [-1.2, 3.2, 7.5], look: [-1.5, 2.55, -0.4], fov: 50 }],
  },
  { // 13. it opens: title and year, then the entry; the lens comes up to the page
    id: "c4b", a: K9, b: K10, set: A, light: "day", sunAz: 142, sunEl: 34, focus: [0, 2.4, 0],
    params: (t) => Q({ open: clamp01((t - T_BOOK[0]) / 0.75), leaf: clamp01((t - T_BOOK[1]) / 0.65) }),
    cam: [{ t: K9, pos: [0.5, 3.5, 6.9], look: [0, 2.2, -0.4], fov: 56 }, { t: B.c4_1555 + 0.3, pos: [0.1, 3.4, 6.1], look: [0, 2.15, -0.4], fov: 56 }, { t: B.c4_tuc + 0.35, pos: [0.62, 3.3, 4.7], look: [0.52, 2.12, -0.4], fov: 53 }, { t: K10, pos: [0.66, 3.3, 4.5], look: [0.55, 2.12, -0.4], fov: 53 }],
  },
  { // 14. what the book saw: a temple on the hill top, the river below
    id: "c4c", a: K10, b: K11, set: S, light: "day", sunAz: 140, sunEl: 38,
    params: () => P({ era: "hill", shrine: SHRINE, boats: false }),
    cast: [nguoi(2, K10, K11, on(1.6, 30), { walkTo: on(0.6, 24), scale: 1.5 }), nguoi(1, K10, K11, on(-0.9, 27.4), { walkTo: on(-1.6, 21.6), scale: 1.5 })],
    cam: [{ t: K10, pos: [15, 11.5, 92], look: [0.4, 9.5, 8], fov: 40 }, { t: K11, pos: [9.5, 10, 85], look: [0.2, 9.3, 8], fov: 39 }],
  },
  { // 15. under the map (chapters.tsx covers the whole picture here)
    id: "c4d", a: K11, b: K12, set: S, light: "day", sunAz: 140, sunEl: 38,
    params: () => P({ era: "hill", shrine: SHRINE, boats: false }), cam: [{ t: K11, pos: [-6.4, 9.6, 62.5], look: [-0.2, 9.2, 14], fov: 46 }],
  },
  { // 16. 46 years: the thatched temple is already there
    id: "c4e", a: K12, b: C4.end, set: S, light: "day", sunAz: 142, sunEl: 32, blur: 1.4,
    params: () => P({ era: "hill", shrine: SHRINE }),
    cast: [meo(K12, C4.end, on(-2.0, 13.2), [[0, "pointing"], [B.c4_roi, "neutral"]], { turn: 0.45, h: 2.7 })],
    fx: [{ kind: "stars", at: B.c4_roi, pos: [0.4, 14.4, 5.5], size: 3.4 }],
    cam: [{ t: K12, pos: [-2.6, 11.0, 25.5], look: [0.2, 13.0, 0], fov: 47 }, { t: C4.end, pos: [-1.2, 10.9, 23.2], look: [0.2, 12.9, 0], fov: 46 }],
  },
  { // 17. who built it? nobody wrote it down
    id: "c5a", a: C5.start, b: K13, set: S, light: "night", sunAz: 140, sunEl: 34, blur: 1.4,
    params: () => P({ era: "hill", shrine: SHRINE, lanterns: 1 }),
    cast: [meo(C5.start, K13, on(-1.1, 13.6), [[0, "magnifying_glass"], [B.c5_khong - 0.1, "shrug_question"], [say("Có tài liệu"), "reading_archive"]], { turn: 0.3, h: 2.7 })],
    cam: [{ t: C5.start, pos: [3.0, 11.2, 26.6], look: [-0.2, 13.0, 0], fov: 47 }, { t: K13, pos: [0.4, 10.9, 23.6], look: [-0.2, 12.9, 0], fov: 46 }],
  },
  { // 18. people keep both names
    id: "c5b", a: K13, b: K14, set: S, light: "day", sunAz: -140, sunEl: 38, blur: 1.5,
    params: () => P({ era: "now" }),
    cast: [nguoi(120, K13, K14, [-1.35, QUAY, 47.2], { scale: 1.25, yaw: 0.6, expr: "grin" }), nguoi(119, K13, K14, [1.35, QUAY, 47.0], { scale: 1.25, yaw: -0.6, expr: "grin" })],
    cam: [{ t: K13, pos: [-0.5, 4.7, 61.5], look: [0, 9.2, 34], fov: 50 }, { t: K14, pos: [0.2, 4.6, 59.8], look: [0, 9.0, 34], fov: 49 }],
  },
  { // 19. today, on the river: the question for the viewer
    id: "c5c", a: K14, b: END, set: S, light: "golden", sunAz: -128, sunEl: 20, blur: 1.5,
    params: (t) => P({ era: "now", towerLit: 7 * ramp(t, B.c5_lm + 0.3, 0.9), fleet: [{ x: -6.3, z: 64.2, yaw: 1.05 }] }),
    cast: [meo(K14, END, [-3.3, BOAT_Y, 65.9], [[0, "neutral"], [B.c5_lm + 0.35, "shrug_question"]], { turn: 0.25, h: 3.0 })],
    cam: [{ t: K14, pos: [-2.4, 3.6, 83], look: [-1.4, 17.0, 0], fov: 50 }, { t: END, pos: [-1.6, 3.5, 80.8], look: [-1.2, 16.8, 0], fov: 49.5 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "golden", sunAz: -132, sunEl: 24,
  params: () => P({ era: "now", towerLit: 7 }),
  cast: [meo(0, 9, [-4.2, GY, 14.8], "surprised", { turn: 0.15, h: 4.4 })],
  cam: [{ t: 0, pos: [-1, 10.5, 30], look: [-2.4, 23.4, 0], fov: 70 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

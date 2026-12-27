// EP09: older than 1601. Era rules: before 1601 only a small thatched temple stands on the hill; the timber temple rises in
// 1601; tower and gate are there from 1844 on, so 1862 has them and today has them.
import { meoWith, nguoi } from "../../three/actors";
import { ARCHIVE, type ArchiveParams } from "../../three/sets/archive";
import { BOAT_Y, hillY, THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { camEase, clamp01, lerp, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_BOOK, T_TEMPLE } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, A = ARCHIVE.id, GY = TM.HILL_Y + 0.07, QUAY = 2.26;
const P = (p: ThienMuParams): SetParams => p, Q = (p: ArchiveParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;
const on = (x: number, z: number) => [x, hillY(x, z) + 0.02, z] as const;

const K1 = B.c1_sach - 0.42, K2 = say("Lúc sách ra đời") - 0.14, K3 = say("Chuyện kể") + 0.5, K4 = say("Nghe tin") - 0.12, K5 = say("sợ chữ") - 0.12, K6 = say("Suốt bảy năm") - 0.12, K7 = say("Vì vậy") - 0.12;
/** 1558: the party comes upriver and lands as the sentence ends */
const sail = (t: number) => camEase(clamp01((t - K2) / (C2.end - K2)));
export const LORD = (t: number) => [lerp(17.2, 1.4, sail(t)), BOAT_Y + 0.34, lerp(62, 56.5, sail(t))] as const;

export const SHOTS: readonly ShotSpec[] = [
  { // 1. from the landing: the pagoda everybody knows, between the four pillars
    id: "c1a", a: 0, b: K1, set: S, light: "day", sunAz: -138, sunEl: 27, blur: 1.5,
    params: () => P({ era: "now" }),
    cast: [meo(0, K1, [-1.95, QUAY, 48.3], [[0, "pointing"], [B.c1_khong, "shrug_question"]], { turn: 0.3, h: 2.9 })],
    kicks: [{ at: B.c1_khong, amp: 0.7, frames: 6 }],
    cam: [{ t: 0, pos: [0.5, 4.2, 63.5], look: [-0.5, 15.6, 0], fov: 50 }, { t: K1, pos: [0.3, 4.3, 60.5], look: [-0.4, 15.4, 0], fov: 49 }],
  },
  { // 2. an old book on a scholar's desk, still shut
    id: "c1b", a: K1, b: C1.end, set: A, light: "day", sunAz: 142, sunEl: 34, blur: 3.0,
    params: () => Q({ open: 0 }),
    cast: [meo(K1, C1.end, [-2.62, 1, 0.75], [[0, "magnifying_glass"], [B.c1_nua, "surprised"]], { turn: 0.25, h: 1.72 })],
    fx: [{ kind: "stars", at: B.c1_sach + 0.05, pos: [-0.85, 3.4, 0.4], size: 1.7 }],
    cam: [{ t: K1, pos: [-1.0, 3.3, 8.3], look: [-1.45, 2.6, -0.4], fov: 52 }, { t: C1.end, pos: [-1.2, 3.2, 7.5], look: [-1.5, 2.55, -0.4], fov: 50 }],
  },
  { // 3. it opens: title, year, the land it describes
    id: "c2a", a: C2.start, b: K2, set: A, light: "day", sunAz: 142, sunEl: 34, focus: [0, 2.4, 0],
    params: (t) => Q({ open: clamp01((t - T_BOOK[0]) / 0.75), leaf: clamp01((t - T_BOOK[1]) / 0.65) }),
    cam: [{ t: C2.start, pos: [0.5, 3.5, 6.9], look: [0, 2.2, -0.4], fov: 56 }, { t: K2, pos: [0, 3.3, 5.9], look: [0, 2.15, -0.4], fov: 56 }],
  },
  { // 4. 1558: Nguyễn Hoàng comes by water; only the thatched temple is on the hill
    id: "c2b", a: K2, b: C2.end, set: S, light: "day", sunAz: 140, sunEl: 38,
    params: (t) => { const k = sail(t); return P({ era: "hill", pennants: true, fleet: [{ x: lerp(18.4, 2.6, k), z: lerp(62, 56.5, k), yaw: -Math.PI / 2 - 0.06 }, { x: lerp(36, 18.6, k), z: lerp(67, 63, k), yaw: -Math.PI / 2 }, { x: lerp(50, 33, k), z: lerp(60, 56, k), yaw: -Math.PI / 2 }] }); },
    cast: [nguoi(111, K2, C2.end, [17.2, BOAT_Y + 0.34, 62], { walkTo: [1.4, BOAT_Y + 0.34, 56.5], yaw: -0.5, scale: 1.4 }), nguoi(103, K2, C2.end, [23.0, BOAT_Y + 0.25, 62.2], { walkTo: [7.2, BOAT_Y + 0.25, 56.7], yaw: -1.4, mode: "row", scale: 1.3 }), nguoi(100, K2, C2.end, [33.4, BOAT_Y + 0.25, 67], { walkTo: [16, BOAT_Y + 0.25, 63], yaw: -0.9, scale: 1.3 }), nguoi(101, K2, C2.end, [39.4, BOAT_Y + 0.25, 67.2], { walkTo: [22, BOAT_Y + 0.25, 63.2], yaw: -1.4, mode: "row", scale: 1.3 }), nguoi(1, K2, C2.end, on(2.2, 42.3), { yaw: 0.9, scale: 1.4 }), nguoi(2, K2, C2.end, on(0.6, 41.8), { yaw: 1.0, scale: 1.4 })],
    cam: [{ t: K2, pos: [10.4, 6.2, 76.5], look: [8.4, 4.8, 55], fov: 46 }, { t: C2.end, pos: [5.4, 4.6, 68.5], look: [1.8, 5.4, 48], fov: 47 }],
  },
  { // 5. 1601: a proper temple in place of the old one
    id: "c3a", a: C3.start, b: K3, set: S, light: "day", sunAz: -142, sunEl: 24,
    params: (t) => P({ era: "old", temple: clamp01((t - T_TEMPLE[0]) / 0.7) }),
    cast: [nguoi(111, C3.start, K3, on(-3.3, 13.2), { yaw: 2.6, scale: 1.3, expr: "stern" }), nguoi(113, C3.start, K3, on(-4.7, 10.6), { yaw: 2.4, scale: 1.25 }), nguoi(102, C3.start, K3, on(3.4, 3.4), { mode: "work", scale: 1.15 }), nguoi(103, C3.start, K3, on(5.2, 4.6), { mode: "work", scale: 1.15 })],
    fx: [{ kind: "puff", at: T_TEMPLE[0] + 0.32, pos: [-7, 10, -4], size: 5 }, { kind: "puff", at: T_TEMPLE[0] + 0.4, pos: [6, 10, -4], size: 5.5 }, { kind: "stars", at: T_TEMPLE[0] + 0.55, pos: [0, 17.5, -10], size: 4 }],
    kicks: [{ at: T_TEMPLE[0] + 0.5, amp: 0.9, frames: 7 }],
    cam: [{ t: C3.start, pos: [-4.6, 11.6, 25.5], look: [0, 12.9, -8], fov: 54 }, { t: K3, pos: [-3.4, 11.3, 23.8], look: [0, 12.9, -8], fov: 52 }],
  },
  { // 6. the legend: the old lady in red on the hill
    id: "c3b", a: K3, b: K4, set: S, light: "golden", sunAz: 146, sunEl: 22, blur: 2.0,
    params: () => P({ era: "hill" }),
    cast: [nguoi(110, B.c3_balao - 0.08, K4, on(0.25, 12.6), { scale: 1.42, expr: "grin", yaw: -0.1 }), nguoi(1, K3, K4, on(-2.0, 9.6), { yaw: 0.7, expr: "shock" }), nguoi(2, K3, K4, on(2.5, 9.2), { yaw: -0.7, expr: "shock" })],
    fx: [{ kind: "puff", at: B.c3_balao - 0.1, pos: [0.25, 10.4, 13], size: 2.6, color: "#fff0c0" }, { kind: "stars", at: B.c3_balao, pos: [0.25, 11.5, 11.6], size: 3.6 }],
    cam: [{ t: K3, pos: [-2.1, 10.9, 21.8], look: [0.2, 11.4, 10], fov: 45 }, { t: B.c3_aodo, pos: [-1.4, 10.8, 20.4], look: [0.2, 11.3, 10], fov: 43 }, { t: K4, pos: [-0.6, 10.8, 19.2], look: [0.2, 11.4, 10], fov: 43 }],
  },
  { // 7. the lord hears it, the temple gets its name
    id: "c3c", a: K4, b: C3.end, set: S, light: "day", sunAz: -142, sunEl: 22,
    params: () => P({ era: "old" }),
    cast: [nguoi(111, K4, C3.end, on(-1.5, 3.2), { scale: 1.3, expr: "grin", yaw: -0.2 }), nguoi(113, K4, C3.end, on(0.9, 2.6), { scale: 1.2 }), nguoi(1, K4, C3.end, on(-4.0, 0.8), { scale: 1.15 }), nguoi(2, K4, C3.end, on(3.2, 0.9), { scale: 1.15 })],
    fx: [{ kind: "stars", at: B.c3_thienmu, pos: [0, 17.6, -8], size: 4.5 }],
    cam: [{ t: K4, pos: [-4.4, 10.8, 14.6], look: [0, 13.4, -8], fov: 54 }, { t: C3.end, pos: [-2.6, 10.6, 12.8], look: [0, 13.4, -8], fov: 52 }],
  },
  { // 8. 1862: the king prays for a son with 3 lit incense sticks
    id: "c4a", a: C4.start, b: K5, set: S, light: "day", sunAz: 150, sunEl: 36,
    params: () => P({ era: "1844", altar: true }),
    cast: [nguoi(112, C4.start, K5, [0, GY, -61.2], { mode: "incense", yaw: Math.PI, scale: 1.3, expr: "nervous" }), nguoi(113, C4.start, K5, [-1.9, GY, -58.9], { mode: "pray", yaw: Math.PI, scale: 1.2 }), nguoi(113, C4.start, K5, [1.9, GY, -58.7], { mode: "pray", yaw: Math.PI, scale: 1.2 })],
    cam: [{ t: C4.start, pos: [-2.6, 11.3, -69.6], look: [0, 12.4, -58], fov: 52 }, { t: K5, pos: [-1.5, 11.1, -68.2], look: [0, 12.4, -58], fov: 50 }],
  },
  { // 9. before the gate: one word of the name is changed
    id: "c4b", a: K5, b: K6, set: S, light: "day", sunAz: -140, sunEl: 38,
    params: () => P({ era: "1844" }),
    cast: [nguoi(112, K5, K6, [-1.95, GY, -30.6], { scale: 1.3, yaw: 0.45, expr: "stern" }), nguoi(113, K5, K6, [1.15, GY, -31.2], { scale: 1.2, yaw: -0.4 }), nguoi(100, K5, K6, [3.0, GY, -33.4], { mode: "work", scale: 1.15 })],
    kicks: [{ at: B.c4_linhmu, amp: 0.7, frames: 6 }], fx: [{ kind: "stars", at: B.c4_linhmu, pos: [0, 19, -38.5], size: 3.6 }],
    cam: [{ t: K5, pos: [-3.2, 10.9, -18.8], look: [-0.2, 15.4, -42], fov: 52 }, { t: K6, pos: [-2.0, 10.8, -20.8], look: [-0.2, 15.2, -42], fov: 50 }],
  },
  { // 10. seven years go by
    id: "c4c", a: K6, b: C4.end, set: S, light: "golden", sunAz: 138, sunEl: 18, blur: 2.0,
    params: () => P({ era: "1844", wheel: 0.4 }),
    cast: [nguoi(1, K6, C4.end, [3.6, GY, 14.9], { walkTo: [-4.4, GY, 15.0], mode: "cheer", scale: 1.15 }), nguoi(4, K6, C4.end, [-7.8, GY, 14.4], { walkTo: [1.2, GY, 14.2], mode: "cheer", scale: 1.15 })],
    cam: [{ t: K6, pos: [8.8, 11.4, 27.5], look: [-0.6, 17.8, 0], fov: 58 }, { t: C4.end, pos: [7.4, 11.2, 25.8], look: [-0.6, 17.4, 0], fov: 57 }],
  },
  { // 11. people keep both names
    id: "c5a", a: C5.start, b: K7, set: S, light: "day", sunAz: -140, sunEl: 38, blur: 1.5,
    params: () => P({ era: "1844" }),
    cast: [nguoi(3, C5.start, K7, [-1.35, QUAY, 47.2], { scale: 1.25, yaw: 0.6, expr: "grin" }), nguoi(1, C5.start, K7, [1.35, QUAY, 47.0], { scale: 1.25, yaw: -0.6, expr: "grin" })],
    cam: [{ t: C5.start, pos: [-0.5, 4.7, 61.5], look: [0, 9.2, 34], fov: 50 }, { t: K7, pos: [0.2, 4.6, 59.8], look: [0, 9.0, 34], fov: 49 }],
  },
  { // 12. today, on the river: both are right
    id: "c5b", a: K7, b: END, set: S, light: "golden", sunAz: -128, sunEl: 20, blur: 1.5,
    params: (t) => P({ era: "now", towerLit: 7 * ramp(t, B.c5_dung, 0.4), fleet: [{ x: -6.3, z: 64.2, yaw: 1.05 }] }),
    cast: [meo(K7, END, [-3.3, BOAT_Y, 65.9], [[0, "pointing"], [B.c5_dung + 0.1, "neutral"]], { turn: 0.25, h: 3.0 })],
    cam: [{ t: K7, pos: [-2.4, 3.6, 83], look: [-1.4, 17.0, 0], fov: 50 }, { t: END, pos: [-1.6, 3.5, 80.8], look: [-1.2, 16.8, 0], fov: 49.5 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "golden", sunAz: -132, sunEl: 24,
  params: () => P({ era: "now", towerLit: 7 }),
  cast: [meo(0, 9, [-4.2, GY, 14.8], "reading_archive", { turn: 0.15, h: 4.4 })],
  cam: [{ t: 0, pos: [-1, 10.5, 30], look: [-2.4, 23.4, 0], fov: 70 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

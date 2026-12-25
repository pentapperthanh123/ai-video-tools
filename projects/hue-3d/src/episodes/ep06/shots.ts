// EP06: who swapped names with whom? Three bridges at the islet of Dã Viên, 21 shots.
// Axes of the set: +x = north, +z = downstream. The railway bridge crosses at z -44, the road bridge at z 28 and the little
// Kẻ Vạn bridge stands at x 186, z -104.
import { BH, BachHoParams, KV, RAIL, ROAD } from "../../three/sets/bachHo";
import { woodY } from "../../three/sets/bachHoKeVan";
import { ActorSpec, clamp01, lerp, ramp, SetParams, ShotSpec, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_BREAK, T_OPEN, T_SAG, T_SPAN } from "./counts";
import { SPOKEN } from "./ui";

export const SET_ID = "bachHo";
const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: BachHoParams): SetParams => p;
type Meo = Extract<ActorSpec, { kind: "mascot" }>;
/** Mèo Mệ, 3 m tall, talking */
const meo = (a: number, b: number, pos: V3, o: Partial<Meo> = {}): ActorSpec => ({ kind: "mascot", pose: "neutral", h: 3, talk: SPOKEN, ...o, pos, from: a, to: b });
const linear = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

// ---------------------------------------------------------------- the old bridge over the Kẻ Vạn: walkers with shoulder poles
const X = KV.X, walker = (v: number, x: number, z0: number, z1: number, a: number, b: number): ActorSpec =>
  ({ kind: "folk", v, pos: [x, woodY(z0), z0], walkTo: [x, woodY(z1), z1], yaw: "walk", mode: "cheer", from: a, to: b });
const WALK_B = [walker(3, X + 0.7, -100, -104.6, 22.3, 25.1), walker(118, X - 0.8, -110.5, -106.2, 22.3, 25.1), walker(7, X + 0.4, -94, -98.2, 22.3, 25.1)];
const WALK_C = [walker(5, X + 0.8, -112, -108, 25.1, 27.5), walker(3, X - 0.7, -96.5, -100.6, 25.1, 27.5)];

/** building state of the road bridge: spans land at T_SPAN */
const built = (t: number) => {
  const n = T_SPAN.length; let k = 0;
  for (let i = 0; i < n; i++) k = Math.max(k, t >= T_SPAN[i] ? 0.285 + 0.125 * i : i === 0 || t > T_SPAN[i - 1] ? lerp(i ? 0.16 + 0.125 * i : 0, 0.285 + 0.125 * i, linear(t, i ? T_SPAN[i - 1] : C4.start, T_SPAN[i])) : 0);
  return t > T_SPAN[n - 1] ? lerp(0.785, 1, linear(t, T_SPAN[n - 1], T_SPAN[n - 1] + 0.42)) : k;
};

export const SHOTS: readonly ShotSpec[] = [
  // ---------------------------------------------------------------- 1. three bridges, two names
  { // from the hill: the little bridge below, the railway, the road bridge
    id: "c1a", a: 0, b: 2.05, set: SET_ID, light: "day", sunAz: 118, sunEl: 44, blur: 0,
    params: () => P({ hill: true, train: { kind: "diesel", x0: 150, t0: 0, v: -12 } }),
    cast: [meo(0, 2.05, [229.6, 45.74, -189.4], { pose: "pointing", turn: -0.35 })],
    cam: [{ t: 0, pos: [242, 54.2, -204], look: [133, 12.4, -52], fov: 46 }, { t: 2.2, pos: [238, 52.7, -198.9], look: [131, 11.2, -51], fov: 46 }],
    kicks: [{ at: B.c1_trao, amp: 0.8 }],
  },
  { // on a pier of the railway bridge, the train comes
    id: "c1b", a: 2.05, b: 5.0, set: SET_ID, light: "day", sunAz: 150, sunEl: 40, blur: 1.5,
    params: () => P({ train: { kind: "diesel", x0: 104, t0: 2.05, v: -13 } }),
    cast: [meo(2.05, 5.0, [55.5, RAIL.CAP, -37.6], { turn: 0.35 })],
    cam: [{ t: 2.05, pos: [43.4, 8.7, -27.2], look: [62, 10.7, -41], fov: 46 }, { t: 5.0, pos: [45.8, 9.3, -28.6], look: [63.4, 10.5, -41], fov: 46 }],
  },
  { // on the pavement of the road bridge, beside a watch pavilion
    id: "c1c", a: 5.0, b: C1.end, set: SET_ID, light: "day", sunAz: 135, sunEl: 42, blur: 1.5,
    params: () => P({ oneWay: -1 }),
    cast: [meo(5.0, C1.end, [-10, ROAD.WALK, 34.5], { turn: 0.3 })],
    cam: [{ t: 5.0, pos: [-26, 12.8, 30.2], look: [0, 14.4, 38.6], fov: 46 }, { t: C1.end, pos: [-24.4, 12.2, 31.4], look: [0, 14.4, 38.6], fov: 46 }],
  },
  // ---------------------------------------------------------------- 2. the railway bridge of 1908
  { // the first train leaves the bridge
    id: "c2a", a: C2.start, b: 11.1, set: SET_ID, light: "day", sunAz: 128, sunEl: 38, blur: 1.2,
    params: () => P({ era: "1908", train: { kind: "steam", x0: -146, t0: 8.2, v: -8.4 } }),
    cast: [meo(C2.start, 11.1, [-160.5, RAIL.TERRACE, -37.4], { turn: 0.35 }),
      { kind: "folk", v: 117, pos: [-154.6, RAIL.TERRACE, -36.9], mode: "cheer", expr: "laugh", yaw: -2.0, from: C2.start, to: 11.1, scale: 1.05 },
      { kind: "folk", v: 118, pos: [-152.6, RAIL.TERRACE, -37.6], mode: "cheer", expr: "grin", yaw: -1.9, from: C2.start, to: 11.1, scale: 1.05 }],
    cam: [{ t: C2.start, pos: [-172.6, 10.9, -36], look: [-146, 11.7, -43], fov: 46 }, { t: 11.1, pos: [-171, 10.3, -34.6], look: [-146, 11.4, -42.6], fov: 46 }],
    kicks: [{ at: B.c2_1908, amp: 0.5 }],
  },
  { // down to the upstream tip of the islet: the bridge crosses it
    id: "c2b", a: 11.1, b: 14.6, set: SET_ID, light: "day", sunAz: 125, sunEl: 42, blur: 1,
    params: () => P({ era: "1908", train: { kind: "steam", x0: -92, t0: 11.1, v: 15 } }),
    cast: [meo(11.1, 14.6, [-67.4, BH.ISLET, -96.6], { turn: -0.25, pose: [{ t: 11.1, pose: "neutral" }, { t: B.c2_ten, pose: "pointing" }] })],
    cam: [{ t: 11.1, pos: [-76, 48, -192], look: [-62, 1, -56], fov: 46 }, { t: 14.1, pos: [-67, 10, -113.8], look: [-62, 5.9, -50], fov: 46 }],
  },
  { // the only shot of the chapter without Mèo Mệ: the islet cuts the bridge in two
    id: "c2c", a: 14.6, b: C2.end, set: SET_ID, light: "day", sunAz: 115, sunEl: 46, blur: 0,
    params: (t) => P({ era: "1908", south: ["#e8703a", ramp(t, B.c2_chia, 0.3)], north: ["#2f86c8", ramp(t, B.c2_chia, 0.3)], train: { kind: "steam", x0: -175, t0: 14.6, v: 22 } }),
    cam: [{ t: 14.6, pos: [-246, 168, -20], look: [-22, 0, -42], fov: 46 }, { t: C2.end, pos: [-222, 178, -58], look: [-14, 0, -45], fov: 46 }],
  },
  // ---------------------------------------------------------------- 3. the wooden bridge
  { // where does "Bạch Hổ" come from?
    id: "c3a", a: C3.start, b: 22.35, set: SET_ID, light: "day", sunAz: 140, sunEl: 40, blur: 4,
    params: () => P({ train: { kind: "diesel", x0: 60, t0: C3.start, v: 9 } }),
    cast: [meo(C3.start, 22.35, [156.8, RAIL.TERRACE, -38.6], { pose: "shrug_question" })],
    cam: [{ t: C3.start, pos: [164.4, 11.2, -34.6], look: [154.5, 11.0, -39.8], fov: 46 }, { t: 22.35, pos: [163.2, 10.9, -35.2], look: [154.4, 10.8, -39.6], fov: 46 }],
  },
  { // the wooden bridge in the time of Gia Long, seen from the east bank
    id: "c3b", a: 22.35, b: 25.1, set: SET_ID, light: "day", sunAz: 120, sunEl: 40, blur: 0.8,
    params: (t) => P({ era: "old", carriers: WALK_B, boats: [{ p: [lerp(166, 176, linear(t, 22.35, 25.1)), 0, -100.6], yaw: Math.PI / 2 }] }),
    cast: [meo(22.35, 25.1, [172.5, BH.BANK, -87.3], { turn: 0.5 }), ...WALK_B,
      { kind: "folk", v: 123, pos: [163.4, 0.42, -100.6], walkTo: [173.4, 0.42, -100.6], mode: "row", yaw: "walk", from: 22.35, to: 25.1 }],
    cam: [{ t: 22.35, pos: [165.2, 9.2, -76.6], look: [186.2, 5.4, -103], fov: 46 }, { t: 25.1, pos: [167, 8.4, -78.3], look: [186.6, 5.7, -103], fov: 46 }],
  },
  { // on a sampan that comes out from under the bridge
    id: "c3c", a: 25.1, b: 27.5, set: SET_ID, light: "day", sunAz: 130, sunEl: 40, blur: 1.2,
    params: (t) => P({ era: "old", carriers: WALK_C, boats: [{ p: [lerp(187.4, 193.6, linear(t, 25.1, 27.5)), 0, -100.5], yaw: Math.PI / 2 }] }),
    cast: [meo(25.1, 27.5, [188.2, 0.42, -100.5], { path: (t) => [lerp(188.2, 194.4, linear(t, 25.1, 27.5)), 0.42, -100.5] }), ...WALK_C],
    cam: [{ t: 25.1, pos: [205, 3.6, -97.6], look: [186, 4.9, -102], fov: 46 }, { t: 27.5, pos: [205.6, 3.2, -98.4], look: [186, 4.9, -101.6], fov: 46 }],
  },
  { // 1990: too much on it
    id: "c3d", a: 27.5, b: 30.4, set: SET_ID, light: "day", sunAz: 118, sunEl: 34, blur: 0,
    params: (t) => P({ era: "1990", wood: { sag: ramp(t, T_SAG, T_BREAK - T_SAG), tau: t - T_BREAK, load: true } }),
    cast: [meo(27.5, 30.4, [176.6, BH.BANK, -86.2], { turn: -0.5, pose: [{ t: 27.5, pose: "neutral" }, { t: T_SAG + 0.35, pose: "surprised" }] })],
    cam: [{ t: 27.5, pos: [167.8, 9.0, -76.4], look: [187, 4.8, -103], fov: 46 }, { t: 30.4, pos: [169.6, 8.0, -78.8], look: [187.4, 4.6, -103], fov: 46 }],
    kicks: [{ at: T_BREAK, amp: 1.2, frames: 9 }, { at: T_BREAK + 0.64, amp: 0.8 }],
    fx: [{ kind: "puff", at: T_BREAK, pos: [X, 4.4, -104], size: 2.6, dur: 0.6, color: "#d8c3a0" }, { kind: "splash", at: T_BREAK + 0.62, pos: [X, 0.1, -104], size: 3.4, dur: 0.8 }, { kind: "splash", at: T_BREAK + 0.8, pos: [X + 1, 0.1, -99.6], size: 2.2, dur: 0.7 }],
  },
  { // concrete takes the place of the wood
    id: "c3e", a: 30.4, b: 32.75, set: SET_ID, light: "day", sunAz: -126, sunEl: 42, blur: 0.6,
    params: (t) => P({ era: "1990", wood: null, kl: linear(t, 30.3, 31.75) }),
    cast: [meo(30.4, 32.75, [198.4, BH.BANK, -119.1], { turn: -0.4 })],
    cam: [{ t: 30.4, pos: [204.4, 9.6, -128.4], look: [186, 3.8, -103], fov: 46 }, { t: 32.75, pos: [203, 8.8, -127.4], look: [186, 4.0, -103], fov: 46 }],
    kicks: [{ at: 31.3, amp: 0.5 }, { at: 31.66, amp: 0.6 }],
  },
  { // the name stays with the steel
    id: "c3f", a: 32.75, b: C3.end, set: SET_ID, light: "day", sunAz: 145, sunEl: 40, blur: 1.2,
    params: () => P({ train: { kind: "diesel", x0: 116, t0: 32.75, v: 10 } }),
    cast: [meo(32.75, C3.end, [153.4, RAIL.TERRACE, -51.7], { turn: 0.4 })],
    cam: [{ t: 32.75, pos: [171, 15.4, -59.4], look: [104, 9.4, -42.6], fov: 46 }, { t: C3.end, pos: [167.8, 14, -57.4], look: [104, 9.6, -43], fov: 46 }],
  },
  // ---------------------------------------------------------------- 4. the road bridge of 2012
  { // the wide shot of the chapter: a second bridge grows beside the first
    id: "c4a", a: C4.start, b: 38.1, set: SET_ID, light: "day", sunAz: 110, sunEl: 44, blur: 0,
    params: (t) => P({ road: built(t), drive: null, train: { kind: "diesel", x0: 120, t0: C4.start, v: -16 } }),
    cam: [{ t: C4.start, pos: [262, 150, -20], look: [12, 0, -8], fov: 46 }, { t: 38.1, pos: [240, 132, 4], look: [16, 0, -8], fov: 46 }],
  },
  { // on the unfinished deck with the workers
    id: "c4b", a: 38.1, b: 40.86, set: SET_ID, light: "day", sunAz: 130, sunEl: 40, blur: 1,
    params: (t) => P({ road: lerp(0.462, 0.535, linear(t, 38.1, 40.5)), ropes: true, drive: null }),
    kicks: [{ at: 40.5, amp: 0.5 }],
    cast: [meo(38.1, 40.86, [-42.7, ROAD.TOP, 28.3], { turn: 0.3 }),
      { kind: "folk", v: 102, pos: [-33.8, ROAD.TOP, 28.9], mode: "cheer", yaw: 1.7, from: 38.1, to: 40.86, scale: 1.1 }, { kind: "folk", v: 100, pos: [-33, ROAD.TOP, 31.4], mode: "cheer", yaw: 1.5, from: 38.1, to: 40.86, scale: 1.1 }, { kind: "folk", v: 101, pos: [-36.6, ROAD.TOP, 32.4], mode: "stand", yaw: 1.4, from: 38.1, to: 40.86, scale: 1.1 }],
    cam: [{ t: 38.1, pos: [-54.4, 14, 33.4], look: [-28, 10.8, 26], fov: 46 }, { t: 40.86, pos: [-53, 13.3, 32.4], look: [-28, 10.6, 26], fov: 46 }],
  },
  { // opening day: the ribbon falls, the cars go
    id: "c4c", a: 40.86, b: 43.8, set: SET_ID, light: "day", sunAz: 135, sunEl: 40, blur: 0.8,
    params: (t) => P({ open: { x: -22, d0: 9, at: T_OPEN }, drive: 9 + Math.max(0, t - T_OPEN) * (1 + 0.5 * linear(t, T_OPEN, T_OPEN + 0.5)) }),
    cast: [meo(40.86, 43.8, [0.4, ROAD.WALK, 34.35], { turn: 0.25, pose: [{ t: 40.86, pose: "neutral" }, { t: T_OPEN, pose: "pointing" }] })],
    cam: [{ t: 40.86, pos: [14.8, 12.5, 33.6], look: [-12, 10.2, 31.9], fov: 46 }, { t: 43.8, pos: [13.2, 11.7, 33.5], look: [-12, 10.4, 31.9], fov: 46 }],
  },
  { // the council settles on Dã Viên
    id: "c4d", a: 43.8, b: 46.62, set: SET_ID, light: "day", sunAz: 140, sunEl: 42, blur: 2,
    params: () => P({ drive: null, train: { kind: "diesel", x0: 60, t0: 43.8, v: 10 } }),
    cast: [meo(43.8, 46.62, [89, ROAD.WALK, 21.5], { turn: -0.25, pose: [{ t: 43.8, pose: "reading_archive" }, { t: B.c4_chot, pose: "neutral" }] })],
    cam: [{ t: 43.8, pos: [79.6, 12.6, 37], look: [90.5, 14.8, 14], fov: 46 }, { t: 46.62, pos: [81.4, 12, 35], look: [90.5, 14.5, 14], fov: 46 }],
  },
  { // more than 77 % of the votes
    id: "c4e", a: 46.62, b: 48.5, set: SET_ID, light: "day", sunAz: 150, sunEl: 44, blur: 2.5,
    params: () => P({ drive: null }),
    cast: [meo(46.62, 48.5, [-3.9, ROAD.TOP, 30.05], { turn: 0.3 }),
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i): ActorSpec => {
        const back = i >= 5, k = back ? i - 5 : i, no = i === 3 || i === 6;
        return { kind: "folk", v: [2, 11, 5, 17, 8, 23, 14, 31, 26][i], pos: [back ? 2.4 : 0.6, ROAD.TOP, 24.9 + (back ? 0.6 : 0) + k * 1.2], yaw: "camera", mode: no ? "stand" : "cheer", expr: no ? "neutral" : "grin", from: 46.62, to: 48.5, scale: 1.08 };
      })],
    cam: [{ t: 46.62, pos: [-15.8, 12.5, 28.2], look: [0, 11.2, 28.2], fov: 46 }, { t: 48.5, pos: [-14.6, 12.1, 28.2], look: [0, 11.1, 28.2], fov: 46 }],
  },
  { // the old name of the railway bridge has a new owner
    id: "c4f", a: 48.5, b: C4.end, set: SET_ID, light: "golden", sunAz: 118, sunEl: 52, blur: 1,
    params: () => P({ drive: null, train: { kind: "diesel", x0: 96, t0: 48.5, v: -12 } }),
    cast: [meo(48.5, C4.end, [-2, ROAD.TOP, 29], { turn: -0.3 })],
    cam: [{ t: 48.5, pos: [-12, 12.9, 40.4], look: [6, 14.2, 14], fov: 46 }, { t: C4.end, pos: [-11.4, 12.4, 39.2], look: [5.4, 14, 14], fov: 46 }],
  },
  // ---------------------------------------------------------------- 5. to remember
  {
    id: "c5a", a: C5.start, b: 53.8, set: SET_ID, light: "golden", sunAz: -120, sunEl: 26, blur: 1,
    params: () => P({ train: { kind: "diesel", x0: 146, t0: 51.2, v: 11 } }),
    cast: [meo(C5.start, 53.8, [160.2, RAIL.TERRACE, -37.6], { turn: 0.3 })],
    cam: [{ t: C5.start, pos: [173, 12, -35], look: [147, 11.8, -43], fov: 46 }, { t: 53.8, pos: [171.6, 11.4, -35.4], look: [147, 11.7, -43.2], fov: 46 }],
  },
  {
    id: "c5b", a: 53.8, b: 55.65, set: SET_ID, light: "golden", sunAz: 130, sunEl: 34, blur: 0,
    params: () => P({ drive: null }),
    cast: [meo(53.8, 55.65, [-133.6, ROAD.TOP, 28], { pose: "pointing" })],
    cam: [{ t: 53.8, pos: [-150.4, 14.6, 28], look: [-90, 11.8, 28], fov: 46 }, { t: 55.65, pos: [-148.8, 14.0, 28], look: [-90, 11.7, 28], fov: 46 }],
  },
  {
    id: "c5c", a: 55.65, b: C5.end + 1, set: SET_ID, light: "golden", sunAz: -126, sunEl: 28, blur: 0.4,
    params: () => P({ train: { kind: "diesel", x0: 30, t0: 55.65, v: 14 } }),
    cast: [meo(55.65, C5.end + 1, [204.4, BH.BANK, -123], { turn: -0.35 })],
    cam: [{ t: 55.65, pos: [211, 8.6, -134.6], look: [186, 8.2, -103], fov: 46 }, { t: C5.end + 1, pos: [213.6, 12, -138.6], look: [186, 8.6, -103], fov: 46 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "day", sunAz: 130, sunEl: 42, blur: 0.8,
  params: () => P({ train: { kind: "diesel", x0: 84, t0: 0, v: 0 } }),
  cast: [{ kind: "mascot", pos: [55.5, RAIL.CAP, -37.6], pose: "shrug_question", h: 3 }],
  cam: [{ t: 0, pos: [49.5, 9.0, -28.6], look: [57.9, 11.4, -41], fov: 46 }],
};
export const shotOf = (id: string): ShotSpec => { const s = SHOTS.find((x) => x.id === id); if (!s) throw new Error(`ep06: no shot ${id}`); return s; };

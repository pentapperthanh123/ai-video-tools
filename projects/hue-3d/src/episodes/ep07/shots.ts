// EP07: the bridge that also guards the river. 21 shots around the Thảo Long dam.
// Axes of the set: +x along the road (west to east), -z = the river (fresh), +z = the Tam Giang lagoon (salt). Bays are numbered
// from the west; a pier has a platform on its seaward half (y 2.6), where Mèo Mệ stands.
import { pierX } from "../../three/sets/thaoLongDam";
import { BARGE, ThaoLongParams, TL } from "../../three/sets/thaoLong";
import { ActorSpec, clamp01, lerp, ramp, SetParams, ShotSpec, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_BUILD, T_DOWN1, T_DOWN2, T_FIX, T_NEW, T_UP1, T_UP2 } from "./counts";
import { SPOKEN } from "./ui";

export const SET_ID = "thaoLong";
const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: ThaoLongParams): SetParams => p;
type Meo = Extract<ActorSpec, { kind: "mascot" }>;
/** Mèo Mệ, 3 m tall, talking */
const meo = (a: number, b: number, pos: V3, o: Partial<Meo> = {}): ActorSpec => ({ kind: "mascot", pose: "neutral", h: 3, talk: SPOKEN, ...o, pos, from: a, to: b });
const crew = (a: number, b: number, v: number, pos: V3, mode: "work" | "cheer" | "stand", yaw: number): ActorSpec => ({ kind: "folk", v, pos, mode, yaw, from: a, to: b, scale: 1.1 });
const linear = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const up = () => 1;
/** half of the crew is repairing a bay while the rest of the dam stands guard */
const guard = (i: number) => (i === 5 ? 0 : 1);

/** the scooter of shot c5b; the camera keeps its pace, so it gets one key per frame (no easing between them) */
export const bikeX = (t: number) => -1.5 + 9 * (t - 51.9);
const RIDE = Array.from({ length: 117 }, (_, n) => {
  const t = 51.9 + n / 30, x = bikeX(t), K = [[51.9, -6.2, 7.9, 5.6, 1, 6.8, 3], [54.3, -5.0, 7.0, 5.4, 0.4, 6.7, 3.2], [54.9, -5.6, 8.8, 9.6, 0.6, 5.4, 4], [55.6, -9, 1.6, 20, 3, 3.4, 5]] as const;
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = ramp(t, a[0], b[0] - a[0]), v = [1, 2, 3, 4, 5, 6].map((q) => lerp(a[q], b[q], u));
  return { t, pos: [x + v[0], v[1], v[2]] as V3, look: [x + v[3], v[4], v[5]] as V3, fov: 46 };
});

/** the sampan of 1999 drifts past the drowned houses, bow half toward the camera */
const FLOOD_YAW = 0.6;
const floodBoat = (t: number): V3 => [-270.6, 5.0, lerp(-86.6, -83.4, linear(t, 17, 20.4))];
const foredeck = (t: number): V3 => { const [x, y, z] = floodBoat(t), d = 1.45; return [x + d * Math.sin(FLOOD_YAW), y + 0.42, z + d * Math.cos(FLOOD_YAW)]; };

export const SHOTS: readonly ShotSpec[] = [
  // ---------------------------------------------------------------- 1. fifteen steel doors
  { // the doors come up out of the water, one after the other
    id: "c1a", a: 0, b: 2.2, set: SET_ID, light: "day", sunAz: 125, sunEl: 40, blur: 0.8,
    params: () => P({ gate: (i, t) => ramp(t, T_UP1 + 0.14 * Math.max(0, i - 8), 0.7) }),
    cast: [meo(0, 2.2, [pierX(8), TL.PLAT, 11.6], { turn: 0.35 })],
    cam: [{ t: 0, pos: [2.6, 7, 20.4], look: [40, 2.4, 2.6], fov: 46 }, { t: 2.2, pos: [4.6, 5.8, 19], look: [40, 2.8, 3.4], fov: 46 }],
  },
  { // how wide is one of them
    id: "c1b", a: 2.2, b: 3.98, set: SET_ID, light: "day", sunAz: 130, sunEl: 40, blur: 0,
    params: () => P({ gate: up }),
    cast: [meo(2.2, 3.98, [pierX(7), TL.PLAT, 13], { turn: 0.45, pose: "pointing" })],
    cam: [{ t: 2.2, pos: [-36.6, 7.6, 25.3], look: [0.5, 2.4, 10], fov: 50 }, { t: 3.98, pos: [-36, 7.2, 25], look: [1.1, 2.4, 10], fov: 50 }],
  },
  { // the model: open means lying on the river bed
    id: "c1c", a: 3.98, b: 6.3, set: SET_ID, light: "day", sunAz: 150, sunEl: 44, blur: 0.6,
    params: (t) => P({ cut: { k: 1 - ramp(t, T_DOWN1, 0.62) } }),
    cast: [meo(3.98, 6.3, [-299.6, TL.BANK, 25.4], { turn: 0.3, pose: "pointing" })],
    cam: [{ t: 3.98, pos: [-313, 8.4, 27], look: [-289, 6.7, 27], fov: 46 }, { t: 6.3, pos: [-311.6, 8.0, 27], look: [-289, 6.8, 27], fov: 46 }],
  },
  { // the whole dam and its name
    id: "c1d", a: 6.3, b: 7.8, set: SET_ID, light: "day", sunAz: 118, sunEl: 40, blur: 0.4,
    params: () => P({}),
    cast: [meo(6.3, 7.8, [-276.6, TL.BANK, 34.8], { turn: 0.35 })],
    cam: [{ t: 6.3, pos: [-292, 8.6, 44], look: [-210, 5.8, 6], fov: 46 }, { t: 7.8, pos: [-291, 8.0, 43.4], look: [-210, 6.2, 6], fov: 46 }],
  },
  { // cars above, a door below
    id: "c1e", a: 7.8, b: C1.end, set: SET_ID, light: "day", sunAz: 130, sunEl: 38, blur: 0,
    params: () => P({ gate: (i, t) => ramp(t, B.c1_gac - 0.1 + 0.05 * Math.abs(i - 6), 0.6) }),
    cast: [meo(7.8, C1.end, [pierX(6), TL.PLAT, 12], { turn: 0.4 })],
    cam: [{ t: 7.8, pos: [-64, 4.6, 22.2], look: [-39, 4.8, 5.6], fov: 46 }, { t: C1.end, pos: [-63, 4.2, 21.6], look: [-39, 4.8, 5.8], fov: 46 }],
  },
  // ---------------------------------------------------------------- 2. seen from above, seen from below
  { // from the pavement up into the sky: 571 m, two lanes
    id: "c2a", a: C2.start, b: 13.75, set: SET_ID, light: "day", sunAz: 116, sunEl: 44, blur: 0,
    params: () => P({}),
    cast: [meo(C2.start, 10.5, [-262, TL.WALK, 5], { turn: 0.2 })],
    cam: [{ t: C2.start, pos: [-276, 9.6, 8.4], look: [-236, 6.4, 1], fov: 46 }, { t: 10.0, pos: [-277, 10.6, 9], look: [-236, 6.4, 1], fov: 46 }, { t: 11.5, pos: [-372, 92, 66], look: [-96, 0, 0], fov: 46 }, { t: 13.75, pos: [-368, 98, 58], look: [-100, 0, 0], fov: 46 }],
  },
  { // down to the bays, then up again to count them
    id: "c2b", a: 13.75, b: 15.72, set: SET_ID, light: "day", sunAz: 122, sunEl: 44, blur: 0,
    params: () => P({}),
    cam: [{ t: 13.75, pos: [-262, 6, 27], look: [-215, 1.6, 4], fov: 46 }, { t: 14.05, pos: [-262, 6.4, 28], look: [-215, 1.6, 4], fov: 46 }, { t: 14.95, pos: [-430, 260, 110], look: [-70, 0, 0], fov: 46 }, { t: 15.72, pos: [-426, 262, 106], look: [-70, 0, 0], fov: 46 }],
  },
  { // one flap for every bay
    id: "c2b2", a: 15.72, b: 17.0, set: SET_ID, light: "day", sunAz: 130, sunEl: 42, blur: 0,
    params: () => P({ gate: (i, t) => ramp(t, 15.86 + 0.09 * Math.max(0, i - 11), 0.6) }),
    cast: [meo(15.72, 17, [pierX(11), TL.PLAT, 11.8], { turn: 0.35, pose: "pointing" })],
    cam: [{ t: 15.72, pos: [pierX(11) - 13.4, 7.6, 21], look: [pierX(11) + 22, 2.6, 2.6], fov: 46 }, { t: 17.0, pos: [pierX(11) - 12.6, 7.0, 20], look: [pierX(11) + 22, 2.8, 2.6], fov: 46 }],
  },
  { // the flood of 1999, no dam yet: Mèo Mệ stands on the open foredeck, the mat roof is behind
    id: "c2c", a: 17.0, b: 20.4, set: SET_ID, light: "storm", sunAz: 130, sunEl: 40, blur: 0.4,
    params: (t) => P({ era: "1999", level: 5.0, flood: { k: 1, reach: 900, v: 10 }, boats: [{ p: floodBoat(t), yaw: FLOOD_YAW }] }),
    cast: [meo(17, 20.4, foredeck(17), { path: foredeck, pose: [{ t: 17, pose: "neutral" }, { t: B.c2_1999, pose: "surprised" }] })],
    cam: [{ t: 17.0, pos: [-252.6, 9.6, -80.6], look: [-291, 8.6, -91], fov: 46 }, { t: 20.4, pos: [-253.6, 9.0, -79.4], look: [-291, 8.6, -89], fov: 46 }],
  },
  { // 2008: the dam grows from bank to bank
    id: "c2d", a: 20.4, b: 22.5, set: SET_ID, light: "day", sunAz: -120, sunEl: 42, blur: 0.3,
    params: (t) => P({ build: linear(t, T_BUILD[0], T_BUILD[1]), drive: t < T_BUILD[1] ? null : t }),
    cast: [meo(20.4, 22.5, [289.4, TL.BANK, 34], { turn: -0.3, pose: [{ t: 20.4, pose: "pointing" }, { t: 21.9, pose: "neutral" }] })],
    cam: [{ t: 20.4, pos: [305, 8.8, 44], look: [224, 5.8, 4], fov: 46 }, { t: 22.5, pos: [304, 8.2, 43.4], look: [224, 6.2, 4], fov: 46 }],
  },
  { // boats have a gate of their own
    id: "c2e", a: 22.5, b: C2.end, set: SET_ID, light: "day", sunAz: 140, sunEl: 46, blur: 0.4,
    params: (t) => P({ lock: { river: 0, sea: 1 }, boats: [{ p: [TL.LOCK - 0.6, 0, lerp(8.5, 18.5, linear(t, 22.5, C2.end))], yaw: 0 }, { p: [TL.LOCK + 0.4, 0, lerp(-13, -3, linear(t, 22.5, C2.end))], yaw: 0 }] }),
    cast: [meo(22.5, C2.end, [267.9, 2.4, 29.4], { turn: -0.4, pose: "pointing" }),
      { kind: "folk", v: 123, pos: [TL.LOCK - 0.6, 0.42, 6.2], walkTo: [TL.LOCK - 0.6, 0.42, 16.2], mode: "row", yaw: "walk", from: 22.5, to: C2.end }],
    cam: [{ t: 22.5, pos: [266.8, 9.8, 44.6], look: [264.6, 2.2, 12], fov: 46 }, { t: C2.end, pos: [266.8, 9.2, 43.6], look: [264.6, 2.4, 12], fov: 46 }],
  },
  // ---------------------------------------------------------------- 3. salt in the dry season, floods in the rains
  { // salt water creeps up the river through the open bays
    id: "c3a", a: C3.start, b: 28.0, set: SET_ID, light: "day", sunAz: 120, sunEl: 46, blur: 0,
    params: (t) => P({ tint: { on: 1, front: lerp(118, -175, linear(t, 25.4, 28.1)), rag: 1 } }),
    cam: [{ t: C3.start, pos: [-96, 118, -262], look: [6, 0, 14], fov: 46 }, { t: 28.0, pos: [-70, 108, -246], look: [10, 0, 4], fov: 46 }],
  },
  { // the cylinder pushes the flap upright
    id: "c3b", a: 28.0, b: 29.75, set: SET_ID, light: "day", sunAz: 150, sunEl: 44, blur: 0,
    params: (t) => P({ cut: { k: ramp(t, T_UP2, 0.62), salt: lerp(7.4, 5.0, linear(t, 28, 29.2)) } }),
    cam: [{ t: 28.0, pos: [-304.6, 8.0, 26.6], look: [-289, 6.6, 28.9], fov: 46 }, { t: 29.75, pos: [-303.2, 7.8, 26.4], look: [-289, 6.7, 28.6], fov: 46 }],
  },
  { // salt stays out, fresh water stays in for fields and houses
    id: "c3c", a: 29.75, b: C3.end - 3.245, set: SET_ID, light: "day", sunAz: -125, sunEl: 44, blur: 0,
    params: () => P({ gate: up, tint: { on: 1, front: TL.HINGE, rag: 0 } }),
    cast: [meo(29.75, 30.8, [pierX(2), TL.PLAT, 11.8], { turn: -0.35 })],
    cam: [{ t: 29.75, pos: [-177.6, 8.2, 21], look: [-204, 3.6, 0], fov: 46 }, { t: 30.5, pos: [-177.2, 9, 21.6], look: [-206, 3.6, -2], fov: 46 }, { t: 32.4, pos: [-186, 56, 58], look: [-318, 0, -96], fov: 46 }, { t: 32.95, pos: [-188, 57, 56], look: [-319, 0, -98], fov: 46 }],
  },
  { // the rains: brown water, every flap goes down
    id: "c3d", a: C3.end - 3.245, b: 34.85, set: SET_ID, light: "storm", sunAz: 125, sunEl: 40, blur: 0,
    params: () => P({ gate: (i, t) => 1 - ramp(t, T_DOWN2 + 0.05 * Math.abs(i - 9), 0.6), flood: { k: 1, reach: 40, v: 11 }, tint: { on: 1, front: 60, rag: 1 }, drive: 33 }),
    cast: [meo(32.915, 34.85, [pierX(9), TL.PLAT, 11.8], { turn: 0.35 })],
    cam: [{ t: 32.915, pos: [39, 9, 21.4], look: [72, 1.6, 2.4], fov: 46 }, { t: 34.85, pos: [39.6, 8.4, 20.8], look: [72, 1.8, 2.6], fov: 46 }],
  },
  { // the water runs out to the sea
    id: "c3e", a: 34.85, b: C3.end, set: SET_ID, light: "day", sunAz: 120, sunEl: 46, blur: 0,
    params: (t) => P({ flood: { k: 1, reach: lerp(30, 230, linear(t, 34.7, 36.3)), v: 30 }, tint: { on: 1, front: 20, rag: 1 } }),
    cam: [{ t: 34.85, pos: [-74, 104, -236], look: [10, 0, 20], fov: 46 }, { t: C3.end, pos: [-66, 100, -226], look: [10, 0, 30], fov: 46 }],
  },
  // ---------------------------------------------------------------- 4. the overhaul
  { // a rusty flap on the hook
    id: "c4a", a: C4.start, b: 38.75, set: SET_ID, light: "day", sunAz: 135, sunEl: 42, blur: 0,
    params: (t) => P({ drive: null, barge: { lift: lerp(8.4, 13.2, ramp(t, C4.start - 0.4, 2.2)), yaw: 0.1, gone: 5 } }),
    cast: [meo(C4.start, 38.75, [-73.4, TL.WALK, 5], { turn: 0.3, pose: [{ t: C4.start, pose: "pointing" }, { t: B.c4_gi, pose: "surprised" }] })],
    cam: [{ t: C4.start, pos: [-77, 9.4, -9], look: [-69.6, 9.6, 19], fov: 46 }, { t: 38.75, pos: [-76, 9.0, -8], look: [-69.6, 10.2, 19], fov: 46 }],
  },
  { // the crane barge beside the dam
    id: "c4b", a: 38.75, b: 41.2, set: SET_ID, light: "day", sunAz: 128, sunEl: 42, blur: 0,
    params: (t) => P({ gate: guard, barge: { lift: lerp(13, 15, linear(t, 38.75, 41.2)), yaw: 1.05, gone: 5 } }),
    cast: [meo(38.75, 41.2, [pierX(4), TL.PLAT, 12.6], { turn: 0.3 })],
    cam: [{ t: 38.75, pos: [-139, 7.2, 15.6], look: [-90, 10.2, 13.4], fov: 46 }, { t: 41.2, pos: [-137, 6.8, 15.2], look: [-90, 10.4, 13.6], fov: 46 }],
  },
  { // welders on the barge
    id: "c4c", a: 41.2, b: 43.32, set: SET_ID, light: "day", sunAz: 140, sunEl: 42, blur: 0.6,
    params: () => P({ gate: guard, barge: { lift: 6.2, yaw: 0, gone: 5, fresh: true }, weld: [[-77.2, 2.9, 27.2], [-67, 2.9, 27.2]] }),
    cast: [meo(41.2, 43.32, [-75.6, BARGE.DECK, 31], { turn: 0.3 }), crew(41.2, 43.32, 101, [-78, BARGE.DECK, 27.8], "work", 2.2), crew(41.2, 43.32, 103, [-67.8, BARGE.DECK, 27.8], "work", 2.2), crew(41.2, 43.32, 104, [-70.4, BARGE.DECK, 27.6], "stand", 0.4)],
    cam: [{ t: 41.2, pos: [-84.6, 7, 43.6], look: [-70.4, 5.2, 21], fov: 46 }, { t: 43.32, pos: [-83.8, 6.4, 42.6], look: [-70.4, 5.4, 21], fov: 46 }],
  },
  { // fifteen plates: six new ones, nine repaired ones
    id: "c4d", a: 43.32, b: 45.24, set: SET_ID, light: "day", sunAz: 150, sunEl: 44, blur: 0.6,
    params: (t) => P({ drive: t, rack: (i) => (i < 6 ? ramp(t, T_NEW[i], 0.34) : ramp(t, T_FIX[i - 6], 0.34)) }),
    cast: [meo(43.32, 45.24, [-299.6, TL.BANK, 28.9], { turn: -0.25 })],
    cam: [{ t: 43.32, pos: [-313, 8.4, 27], look: [-289, 7.0, 27], fov: 46 }, { t: 45.24, pos: [-311.8, 8.1, 27], look: [-289, 7.1, 27], fov: 46 }],
  },
  { // repair, salt and floods at the same time, and the traffic goes on
    id: "c4e", a: 45.24, b: C4.end, set: SET_ID, light: "day", sunAz: 128, sunEl: 40, blur: 0,
    params: () => P({ gate: (i, t) => ramp(t, B.c4_man - 0.05 + 0.04 * Math.abs(i - 5), 0.5) * (1 - ramp(t, B.c4_lu + 0.04 * Math.abs(i - 5), 0.5)), barge: { lift: 9.4, yaw: -2.09, gone: 4, fresh: true }, weld: [[pierX(6) - 1, 3.3, 12.8]] }),
    cast: [meo(45.24, C4.end, [pierX(5), TL.PLAT, 12.4], { turn: 0.3, pose: [{ t: 45.24, pose: "shrug_question" }, { t: B.c4_nghi + 0.5, pose: "neutral" }] }), crew(45.24, C4.end, 102, [pierX(6), TL.PLAT, 12.4], "work", -1.4)],
    cam: [{ t: 45.24, pos: [-104.6, 6.4, 19.2], look: [-72, 7.2, 12.4], fov: 46 }, { t: C4.end, pos: [-103, 5.8, 18.6], look: [-72, 7.4, 12.6], fov: 46 }],
  },
  // ---------------------------------------------------------------- 5. until the end of 2027
  {
    id: "c5a", a: C5.start, b: 51.9, set: SET_ID, light: "golden", sunAz: -122, sunEl: 28, blur: 0.5,
    params: () => P({ gate: guard }),
    cast: [meo(C5.start, 51.9, [-120, TL.WALK, 5.0], { turn: -0.2 })],
    cam: [{ t: C5.start, pos: [-133, 10.2, 7.8], look: [-98, 7.4, 1.6], fov: 46 }, { t: 51.9, pos: [-132, 9.6, 7.4], look: [-98, 7.6, 1.6], fov: 46 }],
  },
  { // beside a scooter, then from its wheels down to the water
    id: "c5b", a: 51.9, b: 55.75, set: SET_ID, light: "golden", sunAz: 140, sunEl: 40, blur: 0,
    params: (t) => P({ gate: up, bike: bikeX(t), drive: null }),
    focus: (t) => [bikeX(t), 6.6, 3.25],
    cam: RIDE,
  },
  {
    id: "c5c", a: 55.75, b: C5.end + 1, set: SET_ID, light: "golden", sunAz: 122, sunEl: 32, blur: 0,
    params: () => P({ gate: up }),
    cast: [meo(55.75, C5.end + 1, [pierX(8), TL.PLAT, 11.8], { turn: 0.3 })],
    cam: [{ t: 55.75, pos: [4.4, 5.8, 20.2], look: [42, 4.6, 1], fov: 46 }, { t: C5.end + 1, pos: [2.6, 7.8, 22], look: [42, 4.8, 1], fov: 46 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "day", sunAz: 125, sunEl: 40, blur: 0,
  params: () => P({ gate: up, tint: { on: 1, front: TL.HINGE, rag: 0 }, drive: 6 }),
  cast: [{ kind: "mascot", pos: [pierX(8), TL.PLAT, 11.6], pose: "pointing", h: 3, turn: 0.35 }],
  cam: [{ t: 0, pos: [4.2, 6.2, 19.2], look: [40, 5.6, 3], fov: 46 }],
};
export const shotOf = (id: string): ShotSpec => { const s = SHOTS.find((x) => x.id === id); if (!s) throw new Error(`ep07: no shot ${id}`); return s; };

// EP08 "Hai cây cầu mới": the parasol lamps of Nguyễn Hoàng bridge and the red towers of Cửa Thuận bridge. Mèo Mệ stands on the
// ground of every shot she is in (sidewalk, beach, boat); the wide shots without her are c2b and c4a only.
import { CT, ctDeck, SIGN, stageAt, ThuanAnParams, towerTop } from "../../three/sets/thuanAn";
import { NguyenHoangParams, NH, PAGODA } from "../../three/sets/nguyenHoang";
import { ActorSpec, camEase, CamKey, clamp01, lerp, lerp3, SetParams, ShotSpec, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_CLOTH, T_FIRST, T_LIGHT, T_OPEN, T_OPEN2, T_POP, T_SIX, T_VOTE } from "./counts";
import { Ep08MapParams, MAP, MAP_ID } from "./mapSet";
import { say, SPOKEN } from "./ui";

const [, C2, C3, C4, C5] = CHAPTERS;
/** cuts, each a breath before the word it follows */
const CUT = {
  row: say("Một cây đội") - 0.13, sea: say("Một cây băng") - 0.13,
  len: say("Cầu dài") - 0.16, arch: say("Vòm thép vàng") - 0.05, crane: say("như đàn hạc") - 0.02,
  low: say("Cây thấp") - 0.08, high: say("cây cao") - 0.02, arc: say("đứng nối nhau") - 0.02, night: B.c3_dem - 0.05,
  deck: say("thông xe kỹ thuật") - 0.06, top: say("Cầu dài", 1) - 0.12, tower: say("trụ tháp") - 0.08, ship: say("tàu năm nghìn") - 0.07,
  vote: say("Tên cầu do") - 0.16, count: B.c4_564 - 0.08, sign: say("Ngày bốn tháng mười") - 0.06,
  years: say("Chuyện ấy") - 0.1, now: say("Bây giờ") - 0.01,
} as const;
const NHS = "nguyenHoang", TAS = "thuanAn";
const nh = (p: NguyenHoangParams): SetParams => p;
const ta = (p: ThuanAnParams): SetParams => p;
/** small overshoot when something pops up */
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.42); return u <= 0 ? 0 : 1 + Math.pow(1 - u, 3) * -1 * Math.cos(u * 7.5); };
type Me = Omit<Extract<ActorSpec, { kind: "mascot" }>, "kind">;
const me = (m: Me): ActorSpec => ({ kind: "mascot", talk: SPOKEN, ...m });
const folk = (v: number, pos: V3, o: Partial<Extract<ActorSpec, { kind: "folk" }>> = {}): ActorSpec => ({ kind: "folk", v, pos, ...o });
const W = NH.WALK;
/** the two walkers of c3a stop and look round at the lamps */
const T_TURN = say("ngoái nhìn") + 0.02;

// ---- six cars that drive into their lanes one after the other (c2b); x of lane i at t
const SIX_X = -93;
export const sixX = (t: number) => T_SIX.map((t0, i) => { const d = i < 3 ? -1 : 1, u = clamp01((t - t0 + 0.5) / 0.7); return SIX_X - d * (1 - u) * (1 - u) * 34 + d * Math.max(0, t - t0 - 0.2) * 1.4; });

// ---- c5: the ferry crosses the sea mouth; the people on board use the easing of the boat (walkTo over the same span)
type FolkO = Partial<Extract<ActorSpec, { kind: "folk" }>>;
const BOW = -0.98; // course of the ferry, rad (0 = +z): toward the lens and to its right
const FER = { a: [-234.8, 0, 43.0] as V3, b: [-240.4, 0, 46.2] as V3 };
const T_NOW = CUT.now; // "Bây giờ": the bridge is there
/** the years go by in three quick changes of light over the same crossing */
const YEAR = (i: number) => lerp(CUT.years, T_NOW, i / 3);
const ferryAt = (t: number): V3 => lerp3(FER.a, FER.b, camEase((t - C5.start) / (C5.end + 1 - C5.start)));
/** a place on board: `al` metres toward the bow, `ac` metres to the left of the course; feet on the planks */
const onBoard = (o: V3, al: number, ac: number, y = 0.42): V3 => [o[0] + al * Math.sin(BOW) + ac * Math.cos(BOW), y, o[2] + al * Math.cos(BOW) - ac * Math.sin(BOW)];
/** a passenger who is seen from a to b: short steps along the crossing, so that the feet stay on the planks */
const aboard = (v: number, al: number, ac: number, a: number, b: number, o: FolkO = {}): ActorSpec[] => {
  const n = Math.max(1, Math.round((b - a) * 30)), at = (i: number) => a + ((b - a) * i) / n;
  return Array.from({ length: n }, (_, i) => folk(v, onBoard(ferryAt((at(i) + at(i + 1)) / 2), al, ac, al < -4 ? 0.85 : 0.42), { from: at(i), to: at(i + 1), ...o }));
};
/** who is on the ferry in the four parts of c5 before the bridge: [who, along, across] */
const RIDERS: ReadonlyArray<ReadonlyArray<readonly [number, number, number]>> = [[], [[118, 2.0, 0.5], [117, 2.9, -0.35]], [[116, 2.5, 0]], [[110, 1.9, 0.5], [6, 2.7, -0.4], [21, 3.6, 0.15]]];
const ferry = (t: number) => { const p = ferryAt(t); return { x: p[0], z: p[2], yaw: BOW }; };
const CAM5: readonly CamKey[] = [{ t: C5.start, pos: [-250.6, 3.9, 47.6], look: [-200, 6.0, 40.4], fov: 50, roll: -0.015 }, { t: T_NOW, pos: [-251.6, 3.3, 47.0], look: [-201, 6.6, 40.0], fov: 50, roll: 0.01 }];

export const SHOTS: readonly ShotSpec[] = [
  // ---------------------------------------------------------------- c1: two new bridges
  {
    id: "c1a", a: 0, b: CUT.row, set: MAP_ID, light: "day", blur: 0, sunAz: 128, sunEl: 46,
    kicks: [{ at: T_POP[0] + 0.12, amp: 0.35, frames: 6 }, { at: T_POP[1] + 0.12, amp: 0.3, frames: 6 }],
    params: (t): SetParams => ({ gold: pop(t, T_POP[0]), sea: pop(t, T_POP[1]) } satisfies Ep08MapParams),
    cast: [me({ pos: MAP.ME, h: 2.5, turn: 0.2, pose: [{ t: 0, pose: "neutral" }, { t: B.c1_hai - 0.1, pose: "surprised" }] })],
    fx: [{ kind: "puff", at: T_POP[0], pos: [MAP.GOLD[0] - 0.2, 0.9, MAP.GOLD[2] + 1.1], size: 3.4, dur: 0.55 }, { kind: "puff", at: T_POP[1], pos: [MAP.SEA[0], 1.4, MAP.SEA[2] + 2], size: 8, dur: 0.6 }],
    cam: [{ t: 0, pos: [0.9, 9.4, 21.4], look: [0.4, 1.0, -2], fov: 45, roll: -0.02 }, { t: CUT.row, pos: [0.2, 6.6, 17.4], look: [0.3, 1.7, -2], fov: 45, roll: 0.01 }],
  },
  {
    id: "c1b", a: CUT.row, b: CUT.sea, set: NHS, light: "day", blur: 0, sunAz: 118, sunEl: 40,
    params: () => nh({}),
    cast: [me({ pos: [-64.5, W, 14.9], turn: -0.1, pose: "neutral" })],
    cam: [{ t: CUT.row, pos: [-76.5, 12.2, 14.4], look: [-52, 17.6, 15.6], fov: 60, roll: -0.03 }, { t: CUT.sea, pos: [-73.6, 11.7, 14.2], look: [-50, 17.2, 15.4], fov: 60, roll: 0.02 }],
  },
  {
    id: "c1c", a: CUT.sea, b: T_FIRST, set: TAS, light: "day", blur: 0, sunAz: 122, sunEl: 40,
    params: () => ta({}),
    cast: [me({ pos: [-345.4, CT.SAND, 47.3], pose: "pointing", turn: 0.1 })],
    cam: [{ t: CUT.sea, pos: [-358.6, 7.2, 50.5], look: [-110, 26, 8], fov: 48, roll: 0.02 }, { t: T_FIRST, pos: [-356.2, 5.4, 50.2], look: [-110, 28, 6], fov: 45, roll: 0 }],
  },
  // ---------------------------------------------------------------- c2: Nguyễn Hoàng bridge
  {
    id: "c2a", a: T_FIRST, b: CUT.len, set: NHS, light: "day", blur: 0, sunAz: 110, sunEl: 42,
    params: (t) => nh({ open: t - T_OPEN }),
    cast: [me({ pos: [-109.4, NH.DECK + 0.22, 11], pose: [{ t: T_FIRST, pose: "neutral" }, { t: B.c2_ngay - 0.1, pose: "pointing" }, { t: B.c2_ngay + 1.3, pose: "neutral" }], turn: -0.12 })],
    cam: [{ t: T_FIRST, pos: [-124.5, 14.8, 9.4], look: [-60, 16.4, 9.0], fov: 52, roll: 0.015 }, { t: CUT.len, pos: [-120.2, 12.7, 10.0], look: [-60, 15.8, 9.0], fov: 52, roll: -0.01 }],
  },
  {
    id: "c2b", a: CUT.len, b: CUT.arch, set: NHS, light: "day", blur: 0, sunAz: 130, sunEl: 52,
    params: (t) => nh({ cars: false, six: sixX(t) }),
    cam: [{ t: CUT.len, pos: [-36, 312, 5], look: [-6, 10, 0], fov: 50, roll: 0.22 }, { t: B.c2_rong - 0.62, pos: [-40, 282, 3], look: [-8, 10, 0], fov: 50, roll: 0.17 }, { t: B.c2_rong + 0.2, pos: [-117, 109, 1], look: [-90, 10, 0], fov: 45, roll: 0 }, { t: CUT.arch, pos: [-118, 99, 0], look: [-92, 10, 0], fov: 45, roll: 0 }],
  },
  {
    id: "c2c", a: CUT.arch, b: CUT.crane, set: NHS, light: "day", blur: 0, sunAz: 122, sunEl: 38,
    params: () => nh({}),
    cast: [me({ pos: [-41, W, 14.9], pose: [{ t: CUT.arch, pose: "magnifying_glass" }, { t: B.c2_hac - 0.1, pose: "surprised" }], turn: -0.15 })],
    cam: [{ t: CUT.arch, pos: [-54, 11.9, 16.0], look: [-20, 20.5, 9.5], fov: 58, roll: 0.03 }, { t: CUT.crane, pos: [-51.4, 11.4, 15.6], look: [-20, 21.5, 9.5], fov: 58, roll: -0.02 }],
  },
  {
    id: "c2d", a: CUT.crane, b: C2.end, set: NHS, light: "day", blur: 0, sunAz: 128, sunEl: 34,
    params: (t) => { const k = (t - CUT.crane) / (C2.end - CUT.crane), d = 13 + 24 * k * k + 14 * k; return nh({ bikes: false, cranes: { lead: [82.8 + 0.19 * d, 17.9 + 0.11 * d, -4.4 - 0.98 * d], heading: Math.atan2(0.19, -0.98) } }); },
    cast: [me({ pos: [84.6, W, -15.1], pose: [{ t: CUT.crane, pose: "pointing" }, { t: say("ngôi chùa") - 0.1, pose: "neutral" }], turn: 0.2 })],
    cam: [{ t: CUT.crane, pos: [82.4, 13.4, -2.6], look: [PAGODA[0] - 26, 40, PAGODA[2]], fov: 54, roll: -0.02 }, { t: C2.end, pos: [83.2, 12.8, -4.2], look: [PAGODA[0] - 26, 34, PAGODA[2]], fov: 52, roll: 0.01 }],
  },
  // ---------------------------------------------------------------- c3: the parasol lamps
  {
    id: "c3a", a: C3.start, b: CUT.low, set: NHS, light: "day", blur: 5, sunAz: 128, sunEl: 40,
    params: () => nh({}),
    cast: [
      me({ pos: [-84.8, W, 16.0], pose: [{ t: C3.start, pose: "neutral" }, { t: B.c3_long - 0.25, pose: "pointing" }], turn: -0.1 }),
      folk(119, [-78.5, W, 14.55], { walkTo: [-83.9, W, 14.55], from: C3.start, to: T_TURN }), folk(119, [-83.9, W, 14.55], { yaw: 0.9, expr: "grin", from: T_TURN, to: CUT.low }),
      folk(120, [-76.6, W, 14.7], { walkTo: [-82.2, W, 14.7], from: C3.start, to: T_TURN + 0.12 }), folk(120, [-82.2, W, 14.7], { yaw: 0.7, expr: "shock", mode: "cheer", from: T_TURN + 0.12, to: CUT.low }),
    ],
    cam: [{ t: C3.start, pos: [-93.6, 12.3, 14.9], look: [-78, 12.9, 15.5], fov: 60, roll: 0.02 }, { t: CUT.low, pos: [-92.7, 11.7, 14.8], look: [-78, 15.9, 16.0], fov: 60, roll: -0.01 }],
  },
  {
    id: "c3b", a: CUT.low, b: CUT.high, set: NHS, light: "day", blur: 4, sunAz: 142, sunEl: 40,
    params: () => nh({ cars: false }),
    cast: [me({ pos: [-109.7, W, 15.4], pose: "neutral", turn: 0.1 }), folk(8, [-113.4, W, 16.1], { expr: "grin", yaw: 2.6 })],
    cam: [{ t: CUT.low, pos: [-112.9, 13.2, 3.6], look: [-111.3, 12.7, 16.5], fov: 50, roll: 0 }, { t: CUT.high, pos: [-111.7, 12.7, 4.8], look: [-111.1, 12.7, 16.5], fov: 50, roll: 0 }],
  },
  {
    id: "c3c", a: CUT.high, b: CUT.arc, set: NHS, light: "day", blur: 0, sunAz: 110, sunEl: 38,
    params: () => nh({ bikes: false }),
    cast: [me({ pos: [-8.2, W, 14.5], pose: "surprised", turn: 0.15 })],
    cam: [{ t: CUT.high, pos: [-16.6, 11.7, 15.5], look: [0, 15.4, 14.9], fov: 66, roll: 0.025 }, { t: CUT.arc, pos: [-16.0, 11.1, 15.5], look: [0, 16.5, 14.9], fov: 66, roll: 0 }],
  },
  {
    id: "c3d", a: CUT.arc, b: CUT.night, set: NHS, light: "day", blur: 0, sunAz: 105, sunEl: 40,
    params: () => nh({}),
    cast: [me({ pos: [-115.4, NH.DECK + 0.22, 11], pose: "neutral", turn: 0.1 })],
    cam: [{ t: CUT.arc, pos: [-125.4, 13.8, 9.6], look: [-60, 17.6, 20.0], fov: 52, roll: 0.02 }, { t: CUT.night, pos: [-128.8, 14.8, 8.9], look: [-60, 17.2, 19.6], fov: 52, roll: 0 }],
  },
  {
    id: "c3e", a: CUT.night, b: C3.end, set: NHS, light: "night", blur: 0, sunAz: 105, sunEl: 40,
    params: (t) => nh({ lit: (t - T_LIGHT[0]) / (T_LIGHT[1] - T_LIGHT[0]) }),
    cast: [me({ pos: [-115.4, NH.DECK + 0.22, 11], pose: [{ t: CUT.night, pose: "neutral" }, { t: B.c3_den - 0.1, pose: "surprised" }], turn: 0.1 })],
    cam: [{ t: CUT.night, pos: [-128.8, 14.8, 8.9], look: [-60, 17.2, 19.6], fov: 52, roll: 0 }, { t: C3.end, pos: [-125.6, 13.4, 9.7], look: [-60, 17.8, 20.2], fov: 52, roll: -0.01 }],
  },
  // ---------------------------------------------------------------- c4: Cửa Thuận bridge
  {
    id: "c4a", a: C4.start, b: CUT.deck, set: TAS, light: "day", blur: 0, sunAz: 118, sunEl: 44,
    params: () => ta({}),
    cam: [{ t: C4.start, pos: [-392, 150, 176], look: [6, 8, -4], fov: 50, roll: -0.03 }, { t: CUT.deck, pos: [-292, 98, 116], look: [10, 16, -6], fov: 50, roll: 0.01 }],
  },
  {
    id: "c4b", a: CUT.deck, b: CUT.top, set: TAS, light: "day", blur: 0, sunAz: 115, sunEl: 40,
    params: (t) => ta({ open: t - T_OPEN2 }),
    cast: [me({ pos: [-172.6, ctDeck(-172.6), CT.WALK_Z], pose: [{ t: CUT.deck, pose: "neutral" }, { t: B.c4_ngay - 0.1, pose: "pointing" }, { t: B.c4_ngay + 1.2, pose: "neutral" }], turn: -0.12 })],
    cam: [{ t: CUT.deck, pos: [-187, ctDeck(-187) + 4.6, 7.0], look: [-120, 32.5, 6.2], fov: 50, roll: 0.02 }, { t: CUT.top, pos: [-183.4, ctDeck(-183.4) + 3.0, 7.2], look: [-120, 31.4, 6.0], fov: 50, roll: -0.01 }],
  },
  {
    id: "c4c", a: CUT.top, b: CUT.tower, set: TAS, light: "day", blur: 0, sunAz: 132, sunEl: 40,
    params: () => ta({}),
    cast: [me({ pos: [towerTop()[0] + 0.3, towerTop()[1], 1.1], pose: "neutral", turn: 0.12 })],
    cam: [{ t: CUT.top, pos: [-93.5, 66.5, -1.6], look: [80, 32, -1], fov: 52, roll: 0.03 }, { t: CUT.tower, pos: [-87.4, 60.5, -0.8], look: [80, 36, -1], fov: 52, roll: -0.01 }],
  },
  {
    id: "c4d", a: CUT.tower, b: CUT.ship, set: TAS, light: "day", blur: 0, sunAz: 120, sunEl: 40,
    params: () => ta({ bikes: false }),
    cast: [me({ pos: [24, ctDeck(24), 7.7], pose: "pointing", turn: -0.2 })],
    cam: [{ t: CUT.tower, pos: [9.6, ctDeck(9) + 2.9, 7.6], look: [76, ctDeck(76) + 12.2, 1.4], fov: 45, roll: -0.03 }, { t: CUT.ship, pos: [12.6, ctDeck(12) + 2.2, 7.4], look: [76, ctDeck(76) + 13.2, 1.6], fov: 44, roll: 0 }],
  },
  {
    id: "c4e", a: CUT.ship, b: CUT.vote, set: TAS, light: "day", blur: 0, sunAz: 112, sunEl: 40,
    params: (t) => ta({ ship: { x: 6, z: lerp(-40, 14, (t - CUT.ship) / (CUT.vote - CUT.ship)) }, ferry: { x: -37.4, z: 90.2, yaw: 2.0 } }),
    cast: [me({ pos: [-34.5, 0.42, 88.9], pose: "surprised", turn: 0.15 })],
    cam: [{ t: CUT.ship, pos: [-40.6, 4.0, 100.4], look: [2, 21, 4], fov: 56, roll: 0.02 }, { t: CUT.vote, pos: [-39.8, 3.2, 99.2], look: [2, 22, 6], fov: 56, roll: -0.01 }],
  },
  {
    id: "c4f", a: CUT.vote, b: CUT.count, set: TAS, light: "day", blur: 3, sunAz: 132, sunEl: 42,
    params: (t) => ta({ vote: { k: clamp01((t - T_VOTE[0] - 0.4) / (T_VOTE[1] - T_VOTE[0] - 0.4)), from: T_VOTE[0], until: T_VOTE[1] } }),
    cast: [
      me({ pos: stageAt(0, 0.12, 2.4), pose: [{ t: CUT.vote, pose: "neutral" }, { t: say("tám nghìn") - 0.1, pose: "surprised" }] }),
      // people come up from behind the lens, vote and look on
      ...([[-2.5, 6.0, 7, -3.4, 9.4], [2.45, 6.2, 120, 3.1, 9.8], [-3.7, 4.6, 119, -4.6, 7.6], [3.8, 4.4, 12, 4.8, 7.4]] as const).flatMap(([x, z, v, x0, z0], i) => [
        folk(v, stageAt(x0, 0, z0), { walkTo: stageAt(x, 0, z), from: CUT.vote, to: T_VOTE[0] + 0.22 + i * 0.12 }), folk(v, stageAt(x, 0, z), { yaw: Math.PI / 2 + (x < 0 ? -0.25 : 0.25), mode: "cheer", expr: "grin", from: T_VOTE[0] + 0.22 + i * 0.12, to: CUT.count }),
      ]),
    ],
    cam: [{ t: CUT.vote, pos: stageAt(0.8, 5.8, 17.6), look: stageAt(0, 3.9, 0), fov: 50, roll: 0.01 }, { t: CUT.count, pos: stageAt(-0.6, 4.6, 15.2), look: stageAt(0, 3.9, 0), fov: 50, roll: 0 }],
  },
  {
    id: "c4g", a: CUT.count, b: CUT.sign, set: TAS, light: "day", blur: 3, sunAz: 136, sunEl: 42,
    params: () => ta({ vote: { k: 1, from: 0, until: 1 } }),
    cast: [me({ pos: stageAt(0.12, 0.12, 2.7), pose: [{ t: CUT.count, pose: "surprised" }, { t: B.c4_cuathuan - 0.1, pose: "neutral" }] }), ...([[-5.2, 0.6, 7], [-5.9, 2.2, 119], [5.1, 0.5, 120]] as const).map(([x, z, v]) => folk(v, stageAt(x, 0, z), { mode: "cheer", expr: "laugh" }))],
    cam: [{ t: CUT.count, pos: stageAt(-3.4, 3.2, 16.2), look: stageAt(-0.1, 3.7, 0), fov: 50, roll: -0.02 }, { t: CUT.sign, pos: stageAt(-0.9, 2.9, 15.3), look: stageAt(0.03, 3.7, 0), fov: 50, roll: 0 }],
  },
  {
    id: "c4h", a: CUT.sign, b: C4.end, set: TAS, light: "day", blur: 0, sunAz: 115, sunEl: 40,
    params: (t) => ta({ bikes: false, sign: clamp01((t - T_CLOTH[0]) / (T_CLOTH[1] - T_CLOTH[0])) }),
    cast: [me({ pos: [SIGN.X - 25, ctDeck(SIGN.X - 25), 6.7], pose: [{ t: CUT.sign, pose: "neutral" }, { t: T_CLOTH[0], pose: "surprised" }], turn: -0.12 })],
    cam: [{ t: CUT.sign, pos: [SIGN.X - 41, ctDeck(SIGN.X - 41) + 4.4, 6.6], look: [SIGN.X, ctDeck(SIGN.X) + 4.6, 1.2], fov: 50, roll: 0.02 }, { t: C4.end, pos: [SIGN.X - 37, ctDeck(SIGN.X - 37) + 3.2, 6.8], look: [SIGN.X, ctDeck(SIGN.X) + 5.4, 1.2], fov: 50, roll: 0 }],
  },
  // ---------------------------------------------------------------- c5: a hundred years of ferries, then a few minutes on wheels
  ...(([["c5a", C5.start, CUT.years, "golden"], ["c5b", CUT.years, YEAR(1), "day"], ["c5c", YEAR(1), YEAR(2), "night"], ["c5d", YEAR(2), T_NOW, "golden"]] as const).map(([id, a, b, light], i): ShotSpec => ({
    id, a, b, set: TAS, light, blur: 0, sunAz: 62, sunEl: 17,
    params: (t) => ta({ bridge: false, ferry: ferry(t) }),
    cast: [
      ...(i === 0 ? [me({ pos: onBoard(FER.a, 2.9, 0), path: (t) => onBoard(ferryAt(t), 2.9, 0.1), pose: "neutral" })] : []),
      ...aboard(123, -4.15, 0, a, b, { mode: "row", yaw: BOW, scale: 1.1 }),
      ...RIDERS[i].flatMap(([v, al, ac]) => aboard(v, al, ac, a, b)),
    ],
    cam: CAM5,
  }))),
  {
    id: "c5e", a: T_NOW, b: C5.end + 1, set: TAS, light: "golden", blur: 0, sunAz: 128, sunEl: 40,
    params: (t) => ta({ ferry: ferry(t) }),
    cast: [me({ pos: [-236, ctDeck(-236), CT.WALK_Z], pose: [{ t: T_NOW, pose: "neutral" }, { t: B.c5_phut, pose: "surprised" }, { t: B.c5_phut + 1, pose: "neutral" }], turn: -0.1 }), ...aboard(123, -4.15, 0, T_NOW, C5.end + 1, { mode: "row", yaw: BOW, scale: 1.1 })],
    cam: [{ t: T_NOW, pos: [-251.6, 3.3, 47.0], look: [-201, 6.6, 40.0], fov: 50, roll: 0.01 }, { t: T_NOW + 0.36, pos: [-251.6, 4.2, 46.2], look: [-201, 8.4, 38], fov: 50, roll: 0 }, { t: T_NOW + 1.3, pos: [-250, ctDeck(-250) + 4.4, 7.2], look: [-150, 30, 5.4], fov: 50, roll: 0 }, { t: C5.end + 1, pos: [-247, ctDeck(-247) + 2.9, 7.3], look: [-150, 29, 5.4], fov: 50, roll: -0.01 }],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep08: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: MAP_ID, light: "day", blur: 0, sunAz: 128, sunEl: 46,
  params: (): SetParams => ({ gold: 1, sea: 1 } satisfies Ep08MapParams),
  cast: [me({ pos: MAP.ME, h: 2.5, turn: 0.2, pose: "surprised", from: 0, to: 1, talk: undefined })],
  cam: [{ t: 0, pos: [-0.62, 4.0, 16.9], look: [-0.36, 3.6, -2], fov: 45, roll: -0.015 }],
};

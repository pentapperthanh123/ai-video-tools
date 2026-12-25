// EP02: the 3D camera stage, one shot list for the whole body. Every time is a VO beat (beats.ts), so the cut follows
// the narration when the voice or the tempo changes. Mèo Mệ is in every shot and always stands on something: beside the
// boards, in the yard of the mint, on the bank, on a sampan, or in a round window where the camera hangs high above (SEAT).
import { MINT, MintParams, COIN_YAW } from "../../three/sets/workshop";
import { TT } from "../../three/sets/truongTien";
import { ActorSpec, CamKey, clamp01, lerp, MascotPose, ramp, SetParams, ShotSpec, V3 } from "../../three/spec";
import { badgeWith, boatWith, staged, standAt } from "../ep01/presenter";
import { BEATS as B, CHAPTERS } from "./beats";
import { COAT_DUR, T_CHAR, T_COAT, T_COIN, T_CRACK, T_FERRY, T_GONE, T_HAMMER, T_POUR, T_SPAN, T_STRINGS } from "./counts";
import { BridgeParams, CONCRETE, SCAFFOLD, SET_ID, STEEL } from "./set";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
/** Y: the trodden earth of the yard lies 0.1 m over the bank; DY: top of the bridge deck */
const MINT_ID = "workshop", Y = MINT.Y + 0.1, DY = TT.DECK + 0.3;
const M = (p: MintParams): SetParams => p as SetParams;
const P = (p: BridgeParams & SetParams): SetParams => p;
/** progress between two instants */
const span = (t: number, [a, b]: readonly number[]) => clamp01((t - a) / (b - a));
/** the bridge as built in 1900: walkways inside the trusses, no balconies, no flag tower flag */
const OLD_LAYOUT = { walk: "inside", balconies: false, flag: "none" } as const;
/** sun behind the camera's shoulder, so that a board or a coin that faces us is lit */
const FRONT = { sunAz: 142, sunEl: 28 } as const;
const YARD = { sunAz: 118, sunEl: 40 } as const;
const concrete: V3 = [CONCRETE.x, CONCRETE.y, CONCRETE.z], steel: V3 = [STEEL.x, STEEL.y, STEEL.z];
/** camera on the axis in front of the big coin */
const coinCam = (d: number, up: number, side = 0): V3 => [
  MINT.COIN[0] + Math.sin(COIN_YAW) * d + Math.cos(COIN_YAW) * side, MINT.COIN[1] + up, MINT.COIN[2] + Math.cos(COIN_YAW) * d - Math.sin(COIN_YAW) * side,
];
const caster = (v: number, pos: V3, more: Partial<Extract<ActorSpec, { kind: "folk" }>> = {}): ActorSpec => ({ kind: "folk", v, pos, ...more });

/** what Mèo Mệ does while the words are read */
const POSES: ReadonlyArray<{ readonly t: number; readonly pose: MascotPose }> = [
  { t: 0, pose: "surprised" },
  { t: B.c1_phai - 0.06, pose: "pointing" },
  { t: B.c1_trai - 0.08, pose: "magnifying_glass" },
  { t: B.c1_hoi - 0.08, pose: "shrug_question" },
  { t: C2.start, pose: "reading_archive" },
  { t: B.c2_sung, pose: "pointing" },
  { t: B.c2_dap, pose: "surprised" },
  { t: B.c2_nau, pose: "neutral" },
  { t: B.c2_dong, pose: "magnifying_glass" },
  { t: B.c2_thang, pose: "reading_archive" },
  { t: B.c2_quan, pose: "surprised" },
  { t: B.c2_xuong, pose: "pointing" },
  { t: B.c2_nghi, pose: "neutral" },
  { t: B.c2_do, pose: "pointing" },
  { t: C3.start, pose: "reading_archive" },
  { t: B.c3_day, pose: "surprised" },
  { t: B.c3_45, pose: "reading_archive" },
  { t: B.c3_hue, pose: "neutral" },
  { t: B.c3_goi, pose: "pointing" },
  { t: B.c3_75, pose: "neutral" },
  { t: C4.start, pose: "shrug_question" },
  { t: B.c4_hai, pose: "reading_archive" },
  { t: B.c4_hanoi, pose: "pointing" },
  { t: B.c4_hue, pose: "magnifying_glass" },
  { t: B.c4_sao, pose: "shrug_question" },
  { t: C5.start, pose: "reading_archive" },
  { t: B.c5_dung, pose: "pointing" },
  { t: B.c5_26, pose: "surprised" },
  { t: B.c5_bao, pose: "reading_archive" },
  { t: B.c5_ra, pose: "neutral" },
];
/** Mèo Mệ on foot; turn = rad to the screen right, toward what is being shown */
const meo = (pos: V3, h = 2, turn = 0.2): ActorSpec => ({ kind: "mascot", pose: POSES, talk: SPOKEN, pos, h, turn });
/** where Mèo Mệ stands at the south end: beside the concrete board, beside the steel plate, on the approach road */
const BY_CONCRETE: V3 = [-126.2, TT.DECK + 0.02, 2.8], BY_STEEL: V3 = [-123.4, TT.DECK + 0.02, -5.5], ON_ROAD: V3 = [-136.6, 7.55, 0.1];

/** the people at the bridge end who call the name: outfit, x, z (their speech bubbles in chapter3.tsx hang over them) */
export const CROWD = [[2, -126.2, -0.3], [3, -127, 0.85], [4, -126.4, 1.95], [5, -126, 3.05]] as const;

type Seat = (cam: readonly CamKey[]) => ReturnType<typeof badgeWith>;
const LOOK = { pose: POSES, talk: SPOKEN } as const;
const badge = (px = 380, at?: readonly [number, number]): Seat => (cam) => badgeWith(cam, LOOK, { px, ...(at ? { at } : {}) });
const boat = (o: Parameters<typeof boatWith>[2]): Seat => (cam) => boatWith(cam, LOOK, o);
/** who carries Mèo Mệ in the shots without ground near the lens; places are chosen so that no card or label of the chapter
 *  files lies over Mèo Mệ */
const SEAT: Readonly<Record<string, Seat>> = {
  c2a: badge(), c2h: badge(), c2i: badge(380, [270, 1690]), c2j: badge(380, [270, 1690]) /* clear of the ferry and the landing */,
  c3a: boat({ d: 18, h: 2.9 }), c3d: boat({ d: 19, h: 2.9 }),
  c5b: badge(380, [260, 1690]), // clear of the scaffold
};
/** Mèo Mệ on level ground y, `d` metres ahead of the first camera key, at sheet column x */
const onGround = (key: Omit<CamKey, "t">, x: number, d: number, y: number, h: number, turn = 0.2): ActorSpec => meo(standAt([{ t: 0, ...key }], 0, x, d, y), h, turn);
/** paved walk on both banks of the bridge set */
const WALK = TT.BANK + 0.04;
/** moon and low evening sun over the shoulder of the camera: the face under the hat stays lit */
const MOON = { sunAz: 135, sunEl: 32 } as const;
const WARM = { sunAz: 138, sunEl: 24 } as const;

const STAGE: readonly ShotSpec[] = [
  // ---------------- 1 · Một cầu, hai biển ----------------
  {
    id: "c1a", a: 0, b: B.c1_phai - 0.06, set: SET_ID, light: "day", blur: 0, ...FRONT,
    kicks: [{ at: B.c1_bien, amp: 0.7, frames: 6 }],
    params: () => P({ boards: true }),
    cam: [
      { t: 0, pos: [-214, 34, 26], look: [-112, 12, 0], fov: 50, roll: -0.06 },
      { t: B.c1_bien + 0.05, pos: [-157, 12.2, 1.6], look: [-120, 11.6, 1.3], fov: 48, roll: 0 },
      { t: B.c1_phai - 0.06, pos: [-150.5, 11.3, 1.6], look: [-120, 11.4, 1.4], fov: 49, roll: 0.01 },
    ],
    cast: [meo(ON_ROAD, 2.3)],
  },
  {
    id: "c1b", a: B.c1_phai - 0.06, b: B.c1_trai - 0.08, set: SET_ID, light: "day", blur: 5, ...FRONT, focus: concrete,
    kicks: [{ at: B.c1_truong, amp: 0.45, frames: 6 }],
    params: () => P({ boards: true }),
    cam: [
      { t: B.c1_phai - 0.06, pos: [-143.5, 10.8, 2.6], look: [-123.4, 10.6, 4.4], fov: 42, roll: 0.05 },
      { t: B.c1_truong + 0.1, pos: [-139.6, 10.4, 3.8], look: [-123.4, 10.35, 4.6], fov: 41, roll: 0 },
      { t: B.c1_trai - 0.08, pos: [-139, 10.35, 3.9], look: [-123.4, 10.35, 4.65], fov: 41, roll: -0.01 },
    ],
    cast: [meo(BY_CONCRETE, 2.1)],
  },
  {
    id: "c1c", a: B.c1_trai - 0.08, b: B.c1_hoi - 0.08, set: SET_ID, light: "day", blur: 5, ...FRONT, focus: steel,
    kicks: [{ at: B.c1_trang, amp: 0.45, frames: 6 }],
    params: () => P({ boards: true }),
    cam: [
      { t: B.c1_trai - 0.08, pos: [-138, 11, -1], look: [-121, 10.6, -3.6], fov: 42, roll: -0.06 },
      { t: B.c1_trang + 0.1, pos: [-133.2, 10.3, -3.7], look: [-121, 10.2, -4.45], fov: 41, roll: 0 },
      { t: B.c1_hoi - 0.08, pos: [-132.6, 10.2, -3.8], look: [-121, 10.2, -4.5], fov: 41, roll: 0.01 },
    ],
    cast: [meo(BY_STEEL)],
  },
  {
    id: "c1d", a: B.c1_hoi - 0.08, b: C1.end, set: SET_ID, light: "day", blur: 0, ...FRONT,
    kicks: [{ at: B.c1_goc, amp: 1.2, frames: 8 }],
    params: () => P({ boards: true }),
    cam: [
      { t: B.c1_hoi - 0.08, pos: [-149.8, 11.2, 1.5], look: [-120, 11.7, 1.4], fov: 49, roll: 0.02 },
      { t: C1.end, pos: [-153.5, 12, 1.8], look: [-120, 12, 1.4], fov: 49, roll: -0.02 },
    ],
    cast: [meo(ON_ROAD, 2.3)],
  },

  // ---------------- 2 · Lò đúc tiền 1776 ----------------
  {
    id: "c2a", a: C2.start, b: B.c2_trinh - 0.05, set: MINT_ID, light: "day", blur: 0, ...YARD,
    params: () => M({ fire: 1, ferry: 0 }),
    cam: [
      { t: C2.start, pos: [4, 66, 104], look: [146, 6, -6], fov: 44, roll: -0.05 },
      { t: B.c2_trinh - 0.05, pos: [88, 32, 46], look: [150, 6, 0], fov: 45, roll: 0.01 },
    ],
    cast: [caster(100, [152, Y, 2]), caster(101, [144, Y, -4]), caster(102, [148, Y, -5]), caster(103, [143, Y, 12])],
  },
  {
    id: "c2b", a: B.c2_trinh - 0.05, b: B.c2_dap - 0.72, set: MINT_ID, light: "day", blur: 3, ...YARD, focus: [157, 6, 13],
    params: () => M({ fire: 1 }),
    cam: [
      { t: B.c2_trinh - 0.05, pos: [137.4, 10, 3.2], look: [154.6, 7.8, 12.2], fov: 46, roll: -0.04 },
      { t: B.c2_dap - 0.72, pos: [141, 8.6, 6], look: [155.4, 7.3, 12.4], fov: 45, roll: 0.01 },
    ],
    cast: [
      meo([151.3, Y, 8.85]),
      caster(103, standAt([{ t: 0, pos: [139.2, 9.3, 4.6], look: [155, 7.5, 12.3], fov: 45.5 }], 0, 300, 23, Y), { expr: "stern" }),
    ],
  },
  {
    id: "c2c", a: B.c2_dap - 0.72, b: B.c2_nau - 0.04, set: MINT_ID, light: "day", blur: 4, ...YARD, focus: [150.5, 6, 5.5],
    kicks: [{ at: T_HAMMER[0], amp: 0.5, frames: 5 }, { at: T_CRACK, amp: 1.8, frames: 9 }],
    flashAt: [T_CRACK],
    params: (t) => M({ fire: 1, crack: clamp01((t - T_CRACK) / 0.42) }),
    cam: [
      { t: B.c2_dap - 0.72, pos: [141.4, 8.4, 12.4], look: [149.5, 6.7, 4.6], fov: 46, roll: -0.03 },
      { t: B.c2_nau - 0.04, pos: [142.6, 8, 11.6], look: [149.6, 6.5, 4.6], fov: 44, roll: 0.03 },
    ],
    cast: [
      meo([146.75, Y, 5.95], 1.8),
      caster(100, [149.7, Y, 4.6], { hammer: T_HAMMER, expr: "stern" }),
      caster(101, [154.4, Y, 6.4], { expr: "neutral", to: T_CRACK }),
      caster(101, [154.4, Y, 6.4], { expr: "shock", from: T_CRACK }),
    ],
    fx: [
      { kind: "burst", at: T_HAMMER[0], pos: [150.1, 6.5, 5.6], size: 1.6, dur: 0.22 },
      { kind: "burst", at: T_CRACK, pos: [150.1, 6.5, 5.6], size: 3.6, dur: 0.3 },
      { kind: "puff", at: T_CRACK + 0.08, pos: [149.9, 5.7, 6.2], size: 3.4, dur: 0.55 },
    ],
  },
  {
    id: "c2d", a: B.c2_nau - 0.04, b: T_POUR[0], set: MINT_ID, light: "golden", blur: 3, sunAz: 112, sunEl: 30, focus: MINT.FURNACE,
    params: (t) => M({ fire: 0.9 + 0.5 * ramp(t, B.c2_nau - 0.04, 0.5) }),
    cam: [
      { t: B.c2_nau - 0.04, pos: [137.6, 9.2, 2.2], look: [150.4, 7.0, -8.6], fov: 45, roll: 0.03 },
      { t: T_POUR[0], pos: [141.4, 7.8, -1.4], look: [150.6, 7.0, -8.6], fov: 44, roll: -0.01 },
    ],
    cast: [
      meo([147.5, Y, -7.5], 1.95),
      caster(102, [150.4, Y, -4.9], { expr: "stern", mode: "work", yaw: Math.PI }),
    ],
  },
  {
    id: "c2e", a: T_POUR[0], b: T_COIN, set: MINT_ID, light: "golden", blur: 4, sunAz: 112, sunEl: 34, focus: [142, 6, -10.5],
    params: (t) => M({ fire: 1, pour: span(t, T_POUR), cool: ramp(t, T_POUR[1] - 0.1, 0.4) }),
    cam: [
      { t: T_POUR[0], pos: [134.6, 10.6, -4.2], look: [142.2, 6.4, -11.6], fov: 44, roll: 0.05 },
      { t: T_COIN, pos: [136, 10.2, -4.4], look: [142.2, 6.0, -11.4], fov: 43, roll: -0.03 },
    ],
    cast: [
      meo([144.3, Y, -12], 1.95, -0.2),
      caster(103, [142.4, Y, -17.4], { expr: "stern" }),
    ],
  },
  {
    id: "c2f", a: T_COIN, b: B.c2_thang - 0.04, set: MINT_ID, light: "golden", blur: 9, sunAz: -148, sunEl: 40, focus: MINT.COIN,
    kicks: T_CHAR.map((at) => ({ at, amp: 0.4, frames: 5 })),
    params: (t) => M({
      fire: 1,
      coin: { k: ramp(t, T_COIN, 0.42), turn: -Math.PI * 2 * (1 - ramp(t, T_COIN, 0.75)) + 0.16 * Math.sin((t - T_COIN) * 1.5), lit: { canh: ramp(t, T_CHAR[0] - 0.03, 0.12), hung: ramp(t, T_CHAR[1] - 0.03, 0.12), thuan: ramp(t, T_CHAR[2] - 0.03, 0.12), bao: ramp(t, T_CHAR[3] - 0.03, 0.12) } },
    }),
    cast: [onGround({ pos: coinCam(19, 1.1, -0.9), look: [146, 11.8, 0], fov: 41 }, 235, 22, Y, 2.6)],
    cam: [
      { t: T_COIN, pos: coinCam(20, 1.4, -2.4), look: [146, 11.6, 0], fov: 41, roll: 0.03 },
      { t: B.c2_thang - 0.04, pos: coinCam(18.4, 0.8, 0.6), look: [146, 12.0, 0], fov: 41, roll: -0.01 },
    ],
  },
  {
    id: "c2g", a: B.c2_thang - 0.04, b: B.c2_xuong - 0.05, set: MINT_ID, light: "day", blur: 3, ...YARD, focus: [142, 6.4, 10],
    params: (t) => M({ fire: 1, coins: span(t, T_STRINGS) }),
    cam: [
      { t: B.c2_thang - 0.04, pos: [129.6, 10.8, 3.2], look: [142.2, 7.2, 10.2], fov: 43, roll: -0.03 },
      { t: B.c2_xuong - 0.05, pos: [131.6, 10.4, 6.6], look: [142.4, 7.2, 11.6], fov: 43, roll: 0.02 },
    ],
    cast: [
      meo([140.6, Y, 9.6], 1.95),
      caster(101, [146.4, Y, 8.4], { expr: "grin" }), caster(102, [146.9, Y, 13.8]),
    ],
  },
  {
    id: "c2h", a: B.c2_xuong - 0.05, b: B.c2_nghi - 0.05, set: MINT_ID, light: "day", blur: 0, ...YARD,
    params: () => M({ fire: 1, coins: 1 }),
    cam: [
      { t: B.c2_xuong - 0.05, pos: [82, 34, 38], look: [148, 9, -1], fov: 45, roll: 0.03 },
      { t: B.c2_nghi - 0.05, pos: [70, 45, 54], look: [144, 9, 0], fov: 45, roll: -0.01 },
    ],
    cast: [caster(100, [152, Y, 2]), caster(101, [144, Y, 16]), caster(102, [148, Y, -5])],
  },
  {
    id: "c2i", a: B.c2_nghi - 0.05, b: B.c2_cau - 0.12, set: MINT_ID, light: "day", blur: 0, ...YARD,
    kicks: [{ at: T_GONE[1] - 0.1, amp: 0.8, frames: 7 }],
    params: (t) => M({ fire: 1 - ramp(t, B.c2_nghi - 0.05, 0.5), coins: 1, gone: span(t, T_GONE), ferry: span(t, T_FERRY) }),
    cam: [
      { t: B.c2_nghi - 0.05, pos: [84, 24, 44], look: [140, 8, 0], fov: 46, roll: 0.02 },
      { t: B.c2_cau - 0.12, pos: [80, 17, 38], look: [112, 8, 2], fov: 46, roll: 0 },
    ],
    fx: [[146, 7, -8], [160, 7, 4], [148, 7, 20], [150, 7, 6]].map(([x, y, z], i) => ({ kind: "puff" as const, at: T_GONE[0] + 0.5 + i * 0.09, pos: [x, y, z] as const, size: 13, dur: 0.7 })),
  },
  {
    id: "c2j", a: B.c2_cau - 0.12, b: C2.end, set: SET_ID, light: "day", blur: 0, xfade: 0.14, sunAz: 100, sunEl: 40,
    kicks: T_SPAN.map((x) => ({ at: x + 0.24, amp: 0.55, frames: 5 })),
    params: (t) => P({ ...OLD_LAYOUT, built: T_SPAN.reduce((n, x) => n + clamp01((t - x) / 0.26), 0) }),
    cam: [
      { t: B.c2_cau - 0.12, pos: [80, 17, 38], look: [112, 8, 2], fov: 46, roll: 0 },
      { t: C2.end, pos: [178, 58, 118], look: [16, 10, 0], fov: 46, roll: -0.03 },
    ],
  },

  // ---------------- 3 · Tên trên giấy tờ ----------------
  {
    id: "c3a", a: C3.start, b: B.c3_khanh - 0.05, set: SET_ID, light: "golden", blur: 7, ...WARM,
    params: () => P({ ...OLD_LAYOUT }),
    cam: [
      { t: C3.start, pos: [-96, 3.7, 58], look: [10, 11, -10], fov: 42, roll: 0.03 },
      { t: B.c3_khanh - 0.05, pos: [-74, 4.5, 50], look: [24, 11, -10], fov: 40, roll: -0.01 },
    ],
  },
  {
    id: "c3b", a: B.c3_khanh - 0.05, b: B.c3_day - 0.05, set: SET_ID, light: "day", blur: 2, sunAz: 130, sunEl: 34,
    params: () => P({ ...OLD_LAYOUT }),
    cam: [
      { t: B.c3_khanh - 0.05, pos: [-146.5, 8.1, 41], look: [-60, 12.5, -8], fov: 46, roll: -0.03 },
      { t: B.c3_day - 0.05, pos: [-147.3, 8, 40.2], look: [-60, 12.5, -6], fov: 45, roll: 0.01 },
    ],
    cast: [onGround({ pos: [-146.5, 8.1, 41], look: [-60, 12.5, -8], fov: 46 }, 300, 13, WALK, 2.4)],
  },
  {
    id: "c3c", a: B.c3_day - 0.05, b: B.c3_45 - 0.12, set: SET_ID, light: "storm", blur: 2,
    params: () => P({ ...OLD_LAYOUT }),
    sunAz: 130, sunEl: 34,
    cam: [
      { t: B.c3_day - 0.05, pos: [145, 8.1, 50], look: [62, 12.5, -4], fov: 45, roll: 0.03 },
      { t: B.c3_45 - 0.12, pos: [146, 8, 51.2], look: [62, 12.5, -7], fov: 45, roll: -0.01 },
    ],
    cast: [onGround({ pos: [145, 8.1, 50], look: [62, 12.5, -4], fov: 45 }, 300, 13, WALK, 2.4)],
  },
  {
    id: "c3d", a: B.c3_45 - 0.12, b: B.c3_hue - 0.05, set: SET_ID, light: "golden", blur: 3, ...WARM,
    params: () => P({ paint: "grey", flag: "none" }),
    cam: [
      { t: B.c3_45 - 0.12, pos: [-30, 4, -84], look: [-66, 14, 0], fov: 45, roll: -0.03 },
      { t: B.c3_hue - 0.05, pos: [-52, 4.8, -92], look: [-70, 14, 0], fov: 45, roll: 0.01 },
    ],
  },
  {
    id: "c3e", a: B.c3_hue - 0.05, b: B.c3_75 - 0.08, set: SET_ID, light: "day", blur: 5, ...FRONT, focus: [-126.6, DY + 1.2, 0],
    params: () => P({ paint: "grey", flag: "none" }),
    cam: [
      { t: B.c3_hue - 0.05, pos: [-145.5, 11, 3], look: [-124, 11.2, 0], fov: 47, roll: 0.03 },
      { t: B.c3_75 - 0.08, pos: [-142, 10.6, 1.2], look: [-124, 11.1, 0.1], fov: 47, roll: -0.01 },
    ],
    cast: [
      meo([-130.6, 8.1, -1.6], 1.95, 0.35),
      ...CROWD.flatMap(([v, x, z]): ActorSpec[] => [
        caster(v, [x, TT.DECK + 0.02, z], { expr: "neutral", to: B.c3_goi - 0.05 }),
        caster(v, [x, TT.DECK + 0.02, z], { expr: v % 2 ? "laugh" : "grin", mode: "cheer", from: B.c3_goi - 0.05 }),
      ]),
    ],
  },
  {
    id: "c3f", a: B.c3_75 - 0.08, b: C3.end, set: SET_ID, light: "day", blur: 2, sunAz: -132, sunEl: 34,
    kicks: [{ at: B.c3_chinh, amp: 1.2, frames: 8 }],
    params: () => P({ paint: "lamxam" }),
    cam: [
      { t: B.c3_75 - 0.08, pos: [-141, 8.2, -62], look: [-62, 12, -8], fov: 46, roll: 0.03 },
      { t: C3.end, pos: [-142.1, 8, -61.5], look: [-61.5, 12, -9.5], fov: 46, roll: -0.01 },
    ],
    cast: [onGround({ pos: [-141, 8.2, -62], look: [-62, 12, -8], fov: 46 }, 300, 12.5, WALK, 2.4)],
  },

  // ---------------- 4 · Trường hay Tràng? ----------------
  {
    id: "c4a", a: C4.start, b: B.c4_hai - 0.06, set: SET_ID, light: "night", ...MOON, blur: 5, focus: steel,
    params: () => P({ boards: true, boardGlow: 1, lights: true }),
    cam: [
      { t: C4.start, pos: [-140, 11.4, -0.4], look: [-121, 11.4, -3.6], fov: 44, roll: 0.06 },
      { t: B.c4_hai - 0.06, pos: [-134.6, 10.4, -3.4], look: [-121, 10.9, -4.5], fov: 42, roll: 0 },
    ],
    cast: [meo(BY_STEEL)],
  },
  {
    id: "c4b", a: B.c4_hai - 0.06, b: B.c4_hanoi - 0.06, set: MINT_ID, light: "golden", blur: 6, sunAz: 118, sunEl: 34,
    params: () => M({ fire: 1, coins: 1 }),
    cam: [
      { t: B.c4_hai - 0.06, pos: [130.2, 8.5, 6], look: [150.6, 8.7, -9.5], fov: 46, roll: -0.02 },
      { t: B.c4_hanoi - 0.06, pos: [131.6, 7.6, 3.4], look: [151, 8.6, -10.5], fov: 45, roll: 0.02 },
    ],
    cast: [meo([140.1, Y, -4.1], 2)],
  },
  {
    id: "c4c", a: B.c4_hanoi - 0.06, b: B.c4_hue - 0.06, set: MINT_ID, light: "day", blur: 2, sunAz: 130, sunEl: 36,
    params: () => M({ fire: 1, coins: 1 }),
    cam: [
      { t: B.c4_hanoi - 0.06, pos: [128, 9.4, 22], look: [150, 9, 2], fov: 46, roll: 0.03 },
      { t: B.c4_hue - 0.06, pos: [127, 9.8, 22.6], look: [150, 9.3, 2.2], fov: 46, roll: -0.01 },
    ],
    cast: [onGround({ pos: [128, 9.4, 22], look: [150, 9, 2], fov: 46 }, 300, 12.5, Y, 2.2), caster(100, [152, Y, 2]), caster(101, [144, Y, 4]), caster(103, [147, Y, -13]), caster(102, [148, Y, -5])],
  },
  {
    id: "c4d", a: B.c4_hue - 0.06, b: B.c4_sao - 0.08, set: SET_ID, light: "night", ...MOON, blur: 5, focus: steel,
    kicks: [{ at: B.c4_sat, amp: 0.5, frames: 6 }],
    params: () => P({ boards: true, boardGlow: 1, lights: true }),
    cam: [
      { t: B.c4_hue - 0.06, pos: [-134.4, 10.7, -2], look: [-121, 10.5, -4.1], fov: 42, roll: -0.05 },
      { t: B.c4_dv - 0.1, pos: [-133, 10.4, -3.6], look: [-121, 10.25, -4.5], fov: 41, roll: 0 },
      { t: B.c4_sao - 0.08, pos: [-132.3, 10.3, -3.8], look: [-121, 10.2, -4.55], fov: 41, roll: 0.01 },
    ],
    cast: [meo(BY_STEEL)],
  },
  {
    id: "c4e", a: B.c4_sao - 0.08, b: C4.end, set: SET_ID, light: "night", ...MOON, blur: 2,
    kicks: [{ at: B.c4_khong, amp: 0.7, frames: 7 }],
    params: () => P({ boards: true, boardGlow: 1, lights: "rainbow" }),
    cam: [
      { t: B.c4_sao - 0.08, pos: [-150.5, 11.4, 1.6], look: [-120, 12.7, 1.4], fov: 49, roll: 0.03 },
      { t: C4.end, pos: [-153.5, 12.2, 2.2], look: [-118, 12.9, 1.3], fov: 48, roll: -0.02 },
    ],
    cast: [meo(ON_ROAD, 2.3)],
  },

  // ---------------- 5 · Tên nào đúng? ----------------
  {
    id: "c5a", a: C5.start, b: B.c5_26 - 0.06, set: SET_ID, light: "day", blur: 5, ...FRONT, focus: concrete,
    kicks: [{ at: B.c5_truong, amp: 1.1, frames: 8 }],
    params: () => P({ boards: true }),
    cam: [
      { t: C5.start, pos: [-144.5, 10.9, 7.4], look: [-123.4, 11.5, 4.7], fov: 43, roll: 0.04 },
      { t: B.c5_26 - 0.06, pos: [-141.2, 10.6, 5], look: [-123.4, 11.7, 4.6], fov: 42, roll: -0.01 },
    ],
    cast: [meo(BY_CONCRETE, 2.1)],
  },
  {
    id: "c5b", a: B.c5_26 - 0.06, b: B.c5_bao - 0.06, set: SET_ID, light: "night", ...MOON, blur: 0,
    params: (t) => P({ boards: true, scaffold: true, coat: T_COAT.map((x) => ramp(t, x, COAT_DUR)) }),
    cam: [
      { t: B.c5_26 - 0.06, pos: [-107, 14.4, 21], look: [-91, 12.6, 3], fov: 45, roll: 0.03 },
      { t: B.c5_son + 0.1, pos: [-110, 16, 27], look: [-88, 13.4, 2], fov: 46, roll: 0 },
      { t: B.c5_bao - 0.06, pos: [-154, 26, 62], look: [-52, 17, 0], fov: 47, roll: -0.02 },
    ],
    cast: [
      caster(104, [lerp(SCAFFOLD.x0, SCAFFOLD.x1, 0.3), SCAFFOLD.y + 0.08, SCAFFOLD.z - 0.3], { expr: "grin", mode: "work", yaw: Math.PI * 0.8 }),
      caster(105, [lerp(SCAFFOLD.x0, SCAFFOLD.x1, 0.72), SCAFFOLD.y + 0.08, SCAFFOLD.z - 0.3], { mode: "work", yaw: Math.PI * 1.2 }),
    ],
    fx: [0, 1, 2, 3].map((i) => ({ kind: "puff" as const, at: B.c5_26 + 0.25 + i * 0.36, pos: [lerp(SCAFFOLD.x0, SCAFFOLD.x1, i % 2 ? 0.86 : 0.16), SCAFFOLD.y + 1.9, 3.7] as const, size: 2.6, dur: 0.6 })),
  },
  {
    id: "c5c", a: B.c5_bao - 0.06, b: B.c5_ra - 0.06, set: SET_ID, light: "day", blur: 4, ...FRONT, focus: steel,
    kicks: [{ at: B.c5_khong, amp: 0.8, frames: 7 }],
    params: () => P({ boards: true }),
    cam: [
      { t: B.c5_bao - 0.06, pos: [-138, 10.6, -1.6], look: [-121, 11, -4], fov: 44, roll: -0.04 },
      { t: B.c5_ra - 0.06, pos: [-135.6, 10.3, -3.2], look: [-121, 11, -4.4], fov: 43, roll: 0.01 },
    ],
    cast: [meo(BY_STEEL)],
  },
  {
    id: "c5d", a: B.c5_ra - 0.06, b: C5.end + 1, set: SET_ID, light: "day", blur: 0, ...FRONT,
    kicks: [{ at: B.c5_hai, amp: 1.2, frames: 8 }],
    params: () => P({ boards: true }),
    cam: [
      { t: B.c5_ra - 0.06, pos: [-149.8, 11.2, 1.6], look: [-120, 12, 1.4], fov: 49, roll: 0.02 },
      { t: C5.end, pos: [-153, 11.9, 1.8], look: [-120, 12, 1.4], fov: 49, roll: -0.01 },
    ],
    cast: [meo(ON_ROAD, 2.3)],
  },
];

export const SHOTS: readonly ShotSpec[] = STAGE.map((s) => { const seat = SEAT[s.id]; return seat ? staged(s, seat(s.cam)) : s; });

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep02: no shot "${id}"`);
  return s;
};

/** cover still: both boards at the bridge end, by day */
export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "day", blur: 0, ...FRONT,
  params: () => P({ boards: true }),
  cam: [{ t: 0, pos: [-149, 9.3, 1.9], look: [-120, 12.2, 1.85], fov: 49, roll: 0 }],
  cast: [{ kind: "mascot", pose: "shrug_question", pos: [-137, 7.51, 1.5], h: 2.3 }],
};

// Bonus "Ai xây cầu Trường Tiền?": the bridge of today, the tender room of 1897, a study of today, the overhaul of 1937-1939, the
// repair of 1953-1954. Nothing in the scenes of 1897, 1937 and 1953 is modern; people are types, not portraits.
import { DocPose, docMix, docRest, EiffelParams, ROOM } from "../../three/sets/eiffel";
import { EiffelNetParams } from "../../three/sets/eiffelNet";
import { TT } from "../../three/sets/truongTien";
import { ActorSpec, clamp01, lerp, SetParams, ShotSpec, smoother, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { BonusBridgeParams, BRIDGE_ID, PLANK_Y, PLANK_Z, ROAD, WALK_Y } from "./bridgeSet";
import { T_1937, T_1953, T_DOCS, T_FLIP, T_HEARTS, T_LAST, T_LEAF, T_PAINT, T_PHONES, T_RIVET, T_ROOM, T_SMITH, T_SPIN, T_STAMP, T_WALK } from "./counts";
import { say, SPOKEN } from "./ui";

const [, C2, C3, C4, C5] = CHAPTERS;
/** cuts, each a breath before the word it follows */
const CUT = {
  desk: say("Hãng này") - 0.1, slide: say("có năm hồ sơ") - 0.14, win: say("Phương án") - 0.1, cal: B.c2_ngay - 0.04, give: say("họ được giao") - 0.08,
  name: say("Lúc đó") - 0.1, screen: say("Trớ trêu") - 0.1, phones: say("Theo tiến sĩ") - 0.1, empty: say("Còn bản vẽ") - 0.1,
  board: say("Năm một nghìn chín trăm ba") - 0.1, work: say("rồi đại tu") - 0.08, walk: say("Hai lối đi") - 0.1, paint: say("phần thép") - 0.08, crew: say("Kỹ sư") - 0.1, forge: say("có cả thợ") - 0.08,
  again: say("Tới những năm") - 0.12, last: say("hãng còn quay lại") - 0.06, hands: say("Còn người") - 0.1,
} as const;
export const RM = "eiffel", NETS = "eiffelNet";
const rm = (p: EiffelParams): SetParams => p;
const net = (p: EiffelNetParams): SetParams => p;
const br = (p: BonusBridgeParams): SetParams => p;
type Me = Omit<Extract<ActorSpec, { kind: "mascot" }>, "kind">;
const me = (m: Me): ActorSpec => ({ kind: "mascot", talk: SPOKEN, ...m });
const folk = (v: number, pos: V3, o: Partial<Extract<ActorSpec, { kind: "folk" }>> = {}): ActorSpec => ({ kind: "folk", v, pos, ...o });
const ramp01 = (t: number, a: number, b: number) => smoother(clamp01((t - a) / (b - a)));
const FACE = -Math.PI / 2; // toward someone who stands at a smaller x and looks along the bridge

// ---- dossiers: one pose per second, used by the picture and by the lettering on the covers
const UP = 1.2; // tilt of a dossier that stands and shows its cover
/** c1b: the dossier of the hook stands on the table */
export const docHook = (t: number): DocPose => docMix({ pos: [0.75, 1.06, -0.3], tilt: 0.15, s: 1.7 }, { pos: [0.75, 2.2, 0.3], tilt: UP, yaw: -0.1, s: 1.7 }, ramp01(t, CUT.desk - 0.25, CUT.desk + 0.35));
/** c2b: dossier i slides in from the right and stops at its place */
export const docSlide = (i: number, t: number): DocPose | null => {
  const at = T_DOCS[i], r = docRest(i), u = clamp01((t - at + 0.32) / 0.42), k = (1 - u) ** 3;
  return u <= 0 ? null : { ...r, pos: [r.pos[0] + 4.6 * k, r.pos[1] + 0.012, r.pos[2]], yaw: (r.yaw ?? 0) - 0.9 * k };
};
/** c2c: the winner leaves the table and shows its cover */
export const docWin = (t: number): DocPose => docMix(docRest(1), { pos: [0.72, 2.45, 1.7], tilt: UP + 0.1, yaw: -0.05, s: 1.75 }, ramp01(t, CUT.win + 0.15, B.c2_thang - 0.2));
/** c3a, c3b: the losing dossiers lie on the crate; the red one comes up, then turns once */
const PILE = [2, 3, 4] as const;
const heap = (n: number): DocPose => ({ pos: [ROOM.CRATE[0] + [0.05, -0.06, 0.04][n], ROOM.CRATE[1] + 0.01 + n * 0.16, ROOM.CRATE[2] + [0.02, -0.03, 0.03][n]], yaw: [0.12, -0.16, 0.2][n] });
export const docFind = (t: number): DocPose => {
  const lie: DocPose = { pos: [ROOM.CRATE[0] - 0.02, ROOM.CRATE[1] + 0.5, ROOM.CRATE[2]], yaw: -0.1 }, up = docMix(lie, { pos: [0.72, 2.25, 3.35], tilt: UP + 0.1, yaw: 0, s: 1.6 }, ramp01(t, B.c3_dau - 0.3, CUT.name + 0.15));
  return { ...up, yaw: (up.yaw ?? 0) + 2 * Math.PI * ramp01(t, T_SPIN[0], T_SPIN[1]) };
};
/** the stamp comes down at `at`, rests a moment and goes up again */
const stampK = (t: number, at: number) => (t < at ? clamp01(1 - (at - t) / 0.16) ** 2 : 1 - ramp01(t, at + 0.1, at + 0.42));
const stamping = (on: DocPose, t: number, at: number, y: number): EiffelParams["stamp"] => (t > at - 0.16 && t < at + 0.42 ? { on, k: stampK(t, at), x: 0.02, y } : undefined);
/** height of the stamp mark on the cover, below the name plate */
export const MARK_Y = -0.18;

// ---- the last picture: a row of Vietnamese workers
const ROW: ReadonlyArray<readonly [number, number, number]> = [[100, -2.5, 0.3], [102, -1.35, 0.9], [122, 1.45, 0.9], [101, 2.55, 0.2], [103, -2.0, 2.2], [102, 2.05, 2.2], [101, 0.2, 2.6]];
const ROW_X = 6;

export const SHOTS: readonly ShotSpec[] = [
  // ---------------------------------------------------------------- c1: who built it?
  {
    id: "c1a", a: 0, b: CUT.desk, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 128, sunEl: 42,
    params: () => br({}),
    cast: [me({ pos: [-131.5, TT.BANK, 22.5], pose: [{ t: 0, pose: "shrug_question" }, { t: B.c1_khong - 0.05, pose: "surprised" }], turn: 0.1 })],
    cam: [{ t: 0, pos: [-139.9, 8.3, 26.4], look: [-88, 13.0, -4], fov: 50, roll: -0.03 }, { t: CUT.desk, pos: [-138.3, 7.4, 25.5], look: [-90, 12.6, -2], fov: 50, roll: 0.01 }],
  },
  {
    id: "c1b", a: CUT.desk, b: T_ROOM, set: RM, light: "day", blur: 0, sunAz: 138, sunEl: 44,
    kicks: [{ at: T_STAMP[0], amp: 0.5, frames: 7 }],
    params: (t) => rm({ docs: [docHook(t), null, null, null, null], stamp: stamping(docHook(t), t, T_STAMP[0], MARK_Y) }),
    cast: [me({ pos: [-1.2, 0, 2.6], pose: [{ t: CUT.desk, pose: "pointing" }, { t: T_STAMP[0] - 0.05, pose: "surprised" }], turn: 0.2 }), folk(113, [-0.6, 0, -2.4], { expr: "stern" })],
    cam: [{ t: CUT.desk, pos: [-0.6, 3.1, 12.4], look: [-0.3, 2.2, 0], fov: 46, roll: 0.02 }, { t: T_ROOM, pos: [-0.2, 2.9, 11.2], look: [-0.18, 2.2, 0], fov: 46, roll: -0.01 }],
  },
  // ---------------------------------------------------------------- c2: the tender of 1897
  {
    id: "c2a", a: T_ROOM, b: CUT.slide, set: RM, light: "day", blur: 0, sunAz: 122, sunEl: 42,
    params: () => rm({}),
    cast: [me({ pos: [0.62, 0, 3.8], pose: "neutral", turn: -0.15 }), folk(113, [-1.95, 0, 3.2], { yaw: 0.8 }), folk(121, [-0.95, 0, 3.0], { yaw: -0.7, expr: "grin" }), folk(117, [0.4, 0, -2.4], { yaw: -0.3 })],
    cam: [{ t: T_ROOM, pos: [-3.4, 3.2, 12.8], look: [-0.05, 2.75, 0], fov: 46, roll: 0.02 }, { t: CUT.slide, pos: [-1.8, 2.9, 11.6], look: [0.15, 2.75, 0], fov: 46, roll: 0 }],
  },
  {
    id: "c2b", a: CUT.slide, b: CUT.win, set: RM, light: "day", blur: 0, sunAz: 136, sunEl: 52,
    params: (t) => rm({ docs: [0, 1, 2, 3, 4].map((i) => docSlide(i, t)) }),
    cast: [me({ pos: [0, 0, -2.75], pose: [{ t: CUT.slide, pose: "neutral" }, { t: B.c2_5 + 0.3, pose: "surprised" }] }), folk(113, [-1.85, 0, -2.3], { expr: "stern" }), folk(121, [1.85, 0, -2.3])],
    cam: [{ t: CUT.slide, pos: [1.0, 6.6, 8.0], look: [0, 1.35, -0.6], fov: 48, roll: -0.03 }, { t: CUT.win, pos: [-0.5, 5.7, 7.6], look: [0, 1.45, -0.7], fov: 47, roll: 0.01 }],
  },
  {
    id: "c2c", a: CUT.win, b: CUT.cal, set: RM, light: "day", blur: 0, sunAz: 140, sunEl: 44,
    kicks: [{ at: T_STAMP[1], amp: 0.5, frames: 7 }],
    params: (t) => rm({ docs: [docRest(0), docWin(t), docRest(2), docRest(3), docRest(4)], stamp: stamping(docWin(t), t, T_STAMP[1], MARK_Y) }),
    cast: [me({ pos: [-1.2, 0, 3.0], pose: [{ t: CUT.win, pose: "pointing" }, { t: T_STAMP[1], pose: "surprised" }], turn: 0.15 }), folk(113, [-1.2, 0, -2.4]), folk(121, [1.6, 0, -2.3], { mode: "cheer", expr: "laugh", from: B.c2_thang }), folk(121, [1.6, 0, -2.3], { to: B.c2_thang })],
    cam: [{ t: CUT.win, pos: [-0.9, 4.9, 11.0], look: [-0.2, 1.9, 0], fov: 46, roll: 0.02 }, { t: CUT.cal, pos: [-0.3, 3.2, 11.2], look: [-0.12, 2.3, 0], fov: 46, roll: 0 }],
  },
  {
    id: "c2d", a: CUT.cal, b: CUT.give, set: RM, light: "day", blur: 0, sunAz: 142, sunEl: 40,
    params: (t) => rm({ table: false, leaves: T_LEAF.reduce((n, a) => n + clamp01((t - a) / 0.55), 0) }),
    cast: [me({ pos: [-1.05, 0, -4.1], pose: "pointing", turn: 0.25 })],
    cam: [{ t: CUT.cal, pos: [0.9, 2.7, 4.6], look: [0.05, 2.75, -6], fov: 44, roll: 0.02 }, { t: CUT.give, pos: [0.4, 2.7, 3.6], look: [0.0, 2.75, -6], fov: 44, roll: -0.01 }],
  },
  {
    id: "c2e", a: CUT.give, b: C2.end, set: RM, light: "day", blur: 0, sunAz: 120, sunEl: 42,
    params: (t) => rm({ docs: [null, docRest(1), null, null, null], scroll: [lerp(-0.75, 0.85, ramp01(t, CUT.give + 0.15, say("xây cầu", 0) + 0.1)), 1.2, 3.6] }),
    cast: [folk(113, [-1.2, 0, 3.3], { yaw: 1.2, mode: "work", expr: "grin" }), folk(121, [1.25, 0, 3.3], { yaw: -1.2, mode: "work", expr: "laugh" }), me({ pos: [0.05, 0, 2.2], pose: "neutral" }), folk(117, [2.6, 0, -2.2], { mode: "cheer", expr: "laugh" })],
    cam: [{ t: CUT.give, pos: [1.6, 4.2, 12.4], look: [0, 1.75, 2], fov: 44, roll: -0.02 }, { t: C2.end, pos: [0.5, 3.8, 11.4], look: [0, 1.7, 2], fov: 44, roll: 0.01 }],
  },
  // ---------------------------------------------------------------- c3: where was Eiffel?
  {
    id: "c3a", a: C3.start, b: CUT.name, set: RM, light: "day", blur: 0, sunAz: 130, sunEl: 42,
    params: (t) => rm({ crate: true, docs: [docFind(t), null, ...PILE.map((_, n) => heap(n))] }),
    cast: [me({ pos: [-1.15, 0, 3.6], pose: "magnifying_glass", turn: 0.2 })],
    cam: [{ t: C3.start, pos: [1.9, 4.2, 11.4], look: [-0.1, 1.7, 3], fov: 46, roll: 0.03 }, { t: CUT.name, pos: [0.9, 3.2, 11.2], look: [-0.1, 1.9, 3], fov: 46, roll: 0 }],
  },
  {
    id: "c3b", a: CUT.name, b: CUT.screen, set: RM, light: "day", blur: 0, sunAz: 138, sunEl: 44,
    kicks: [{ at: T_STAMP[2], amp: 0.5, frames: 7 }],
    params: (t) => rm({ crate: true, docs: [docFind(t), null, ...PILE.map((_, n) => heap(n))], stamp: stamping(docFind(t), t, T_STAMP[2], MARK_Y) }),
    cast: [me({ pos: [-1.15, 0, 3.6], pose: [{ t: CUT.name, pose: "pointing" }, { t: T_SPIN[0], pose: "surprised" }, { t: T_STAMP[2] + 0.4, pose: "neutral" }], turn: 0.2 })],
    cam: [{ t: CUT.name, pos: [0.1, 2.8, 12.2], look: [-0.1, 2.05, 3], fov: 46, roll: -0.01 }, { t: CUT.screen, pos: [0.3, 2.6, 11.4], look: [-0.08, 2.05, 3], fov: 46, roll: 0.015 }],
  },
  {
    id: "c3c", a: CUT.screen, b: CUT.phones, set: NETS, light: "day", blur: 0, sunAz: 132, sunEl: 42,
    params: (t) => net({ draw: ramp01(t, say("bản vẽ trượt") - 0.25, say("bản vẽ trượt") + 0.15), hearts: t - T_HEARTS }),
    cast: [me({ pos: [-1.2, 0, 1.5], pose: [{ t: CUT.screen, pose: "pointing" }, { t: B.c3_noitieng, pose: "surprised" }], turn: 0.2 })],
    cam: [{ t: CUT.screen, pos: [-1.7, 2.9, 10.6], look: [0.05, 2.4, -1], fov: 44, roll: 0.02 }, { t: CUT.phones, pos: [-0.5, 2.8, 9.4], look: [0.0, 2.55, -1], fov: 44, roll: 0 }],
  },
  {
    id: "c3d", a: CUT.phones, b: CUT.empty, set: NETS, light: "day", blur: 0, sunAz: 124, sunEl: 42,
    params: (t) => net({ phones: T_PHONES.map((a) => { const u = clamp01((t - a) / 0.34); return u <= 0 ? 0 : 1 - (1 - u) ** 3 * Math.cos(u * 7); }) }),
    cast: [me({ pos: [-0.72, 0, 1.6], pose: [{ t: CUT.phones, pose: "reading_archive" }, { t: B.c3_mang, pose: "surprised" }] }), folk(119, [-2.3, 0, -2.6], { expr: "grin" }), folk(120, [2.9, 0, -2.6], { expr: "laugh" })],
    cam: [{ t: CUT.phones, pos: [1.9, 2.9, 7.6], look: [0.1, 1.9, 0.5], fov: 46, roll: -0.02 }, { t: B.c3_mang - 0.1, pos: [1.0, 3.1, 8.4], look: [0.05, 1.9, 0.5], fov: 48, roll: 0 }, { t: CUT.empty, pos: [0.2, 3.5, 10.2], look: [0.05, 1.8, 0.5], fov: 48, roll: 0.01 }],
  },
  {
    id: "c3e", a: CUT.empty, b: T_1937, set: RM, light: "day", blur: 0, sunAz: 126, sunEl: 42,
    params: () => rm({ easel: true, table: false, docs: [null, { pos: [1.55, 0.62, 2.25], tilt: UP + 0.15, yaw: -0.2, s: 0.95 }, null, null, null] }),
    cast: [me({ pos: [-1.05, 0, 2.5], pose: [{ t: CUT.empty, pose: "magnifying_glass" }, { t: B.c3_chuaai - 0.1, pose: "shrug_question" }], turn: 0.15 })],
    cam: [{ t: CUT.empty, pos: [-1.9, 2.9, 12.2], look: [0.1, 2.2, 1.3], fov: 44, roll: 0.02 }, { t: T_1937, pos: [0.4, 2.6, 11.0], look: [0.1, 2.15, 1.3], fov: 44, roll: -0.01 }],
  },
  // ---------------------------------------------------------------- c4: the overhaul of 1937-1939
  {
    id: "c4a", a: T_1937, b: CUT.board, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 124, sunEl: 42,
    params: () => br({ paint: "old", walk: "inside", flag: "none" }),
    cast: [me({ pos: [-72, ROAD, 1.15], pose: "neutral", turn: -0.1 }), folk(121, [-66.4, ROAD, -1.5], { walkTo: [-69.8, ROAD, -1.6], from: T_1937, to: CUT.board, expr: "grin" }), folk(100, [-63.5, ROAD, 1.2], { walkTo: [-66.6, ROAD, 1.5], from: T_1937, to: CUT.board }), folk(102, [-62.0, ROAD, 0.1], { walkTo: [-65.0, ROAD, 0.2], from: T_1937, to: CUT.board })],
    cam: [{ t: T_1937, pos: [-82.5, ROAD + 4.6, -0.6], look: [-52, ROAD + 3.8, 0.1], fov: 52, roll: 0.03 }, { t: CUT.board, pos: [-79.6, ROAD + 2.3, -0.2], look: [-52, ROAD + 4.4, 0.05], fov: 52, roll: 0 }],
  },
  {
    id: "c4b", a: CUT.board, b: CUT.work, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 130, sunEl: 42,
    params: (t) => br({ paint: "old", walk: "inside", flag: "none", boards: { x: -50, one: true, turn: clamp01((t - T_FLIP[0]) / (T_FLIP[1] - T_FLIP[0])) } }),
    cast: [me({ pos: [-53.2, ROAD, -0.95], pose: [{ t: CUT.board, pose: "neutral" }, { t: T_FLIP[0], pose: "surprised" }], turn: 0.1 }), folk(121, [-51.6, ROAD, 1.55], { yaw: FACE, expr: "grin" })],
    cam: [{ t: CUT.board, pos: [-61.2, ROAD + 2.4, 0.5], look: [-50, ROAD + 2.9, 0], fov: 50, roll: -0.02 }, { t: CUT.work, pos: [-60.0, ROAD + 2.0, 0.2], look: [-50, ROAD + 3.0, 0], fov: 50, roll: 0.01 }],
  },
  {
    id: "c4c", a: CUT.work, b: CUT.walk, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 126, sunEl: 44,
    params: () => br({ paint: "old", walk: "inside", flag: "none", scaffold: true, girder: -33 }),
    cast: [me({ pos: [-37.6, ROAD, -0.75], pose: "neutral", turn: 0.1 }), folk(101, [-32.0, ROAD, 0.9], { yaw: FACE, hammer: T_RIVET }), folk(103, [-32.0, ROAD, -1.2], { yaw: FACE, hammer: T_RIVET.map((x) => x + 0.35) }), folk(100, [-27, PLANK_Y, PLANK_Z], { yaw: 0.2, mode: "work" }), folk(102, [-24, PLANK_Y, -PLANK_Z], { yaw: Math.PI, mode: "work" }), folk(101, [-17, PLANK_Y, PLANK_Z], { yaw: 0, mode: "work" })],
    fx: T_RIVET.map((x) => ({ kind: "stars" as const, at: x + 0.02, pos: [-33, ROAD + 1.5, 0.9] as V3, size: 0.9, dur: 0.28, color: "#ffd27a" })),
    cam: [{ t: CUT.work, pos: [-47.0, ROAD + 3.9, 0.9], look: [-28, ROAD + 3.7, 0], fov: 52, roll: 0.03 }, { t: CUT.walk, pos: [-44.8, ROAD + 2.3, 0.5], look: [-28, ROAD + 4.0, 0], fov: 52, roll: -0.01 }],
  },
  {
    id: "c4d", a: CUT.walk, b: CUT.paint, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 120, sunEl: 42,
    params: (t) => br({ paint: "old", flag: "none", slide: lerp(-80, 60, clamp01((t - T_WALK[0]) / (T_WALK[1] - T_WALK[0])) ** 2.2) }),
    cast: [me({ pos: [-83.4, WALK_Y, 4.75], pose: "pointing", turn: 0.1 }), folk(103, [-79.6, WALK_Y, 4.9], { yaw: FACE, mode: "cheer", expr: "laugh", from: T_WALK[1] - 0.3 })],
    cam: [{ t: CUT.walk, pos: [-95.0, WALK_Y + 5.6, 12.6], look: [-72, WALK_Y + 0.8, 1.1], fov: 50, roll: -0.03 }, { t: CUT.paint, pos: [-93.6, WALK_Y + 4.4, 11.4], look: [-72, WALK_Y + 1.2, 1.4], fov: 50, roll: 0.01 }],
  },
  {
    id: "c4e", a: CUT.paint, b: CUT.crew, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 128, sunEl: 44,
    params: (t) => br({ flag: "none", scaffold: "left", paint: lerp(-52, 60, clamp01((t - T_PAINT[0]) / (T_PAINT[1] - T_PAINT[0]))) }),
    cast: [me({ pos: [-41.6, ROAD, 0.95], pose: "surprised", turn: -0.1 }), folk(103, [-35.6, PLANK_Y, -PLANK_Z], { yaw: Math.PI, mode: "work" }), folk(101, [-31, PLANK_Y, -PLANK_Z], { yaw: Math.PI, mode: "work" }), folk(100, [-25, PLANK_Y, -PLANK_Z], { yaw: Math.PI, mode: "work" }), folk(101, [-34.2, ROAD, -1.1], { mode: "holdR", expr: "grin" })],
    cam: [{ t: CUT.paint, pos: [-50.6, ROAD + 1.7, -0.9], look: [-28, ROAD + 5.6, 0.2], fov: 56, roll: 0.03 }, { t: CUT.crew, pos: [-48.8, ROAD + 1.6, -0.5], look: [-28, ROAD + 5.6, 0.1], fov: 56, roll: 0 }],
  },
  {
    id: "c4f", a: CUT.crew, b: CUT.forge, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 132, sunEl: 42,
    params: () => br({ flag: "none", scaffold: true, plan: 7 }),
    cast: [folk(121, [8.3, ROAD, 1.35], { yaw: FACE - 0.2, mode: "holdR", expr: "neutral" }), me({ pos: [5.2, ROAD, -0.85], pose: "pointing", turn: 0.15 }), ...([[100, 8.9, -0.2], [101, 9.7, 0.6], [102, 10.6, -0.7], [103, 10.9, 1.7]] as const).map(([v, x, z]) => folk(v, [x, ROAD, z], { yaw: FACE, expr: "grin" }))],
    cam: [{ t: CUT.crew, pos: [-2.6, ROAD + 2.6, 0.9], look: [9, ROAD + 1.9, 0], fov: 46, roll: 0.02 }, { t: CUT.forge, pos: [-1.8, ROAD + 2.2, -0.5], look: [9, ROAD + 1.9, 0], fov: 46, roll: -0.01 }],
  },
  {
    id: "c4g", a: CUT.forge, b: CUT.again, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 126, sunEl: 42,
    params: () => br({ flag: "none", forge: 60 }),
    cast: [folk(122, [60.95, ROAD, 0.6], { yaw: FACE, hammer: T_SMITH, expr: "stern" }), folk(102, [62.6, ROAD, 2.2], { yaw: FACE, expr: "grin" }), me({ pos: [58.6, ROAD, -1.25], pose: "neutral", turn: 0.15 })],
    fx: T_SMITH.map((x) => ({ kind: "stars" as const, at: x + 0.02, pos: [59.8, ROAD + 1.35, 0.55] as V3, size: 1.1, dur: 0.3, color: "#ffb347" })),
    cam: [{ t: CUT.forge, pos: [50.6, ROAD + 3.2, 1.3], look: [60.6, ROAD + 1.9, -0.35], fov: 46, roll: -0.02 }, { t: CUT.again, pos: [51.8, ROAD + 2.6, 0.8], look: [60.6, ROAD + 1.9, -0.35], fov: 46, roll: 0.01 }],
  },
  {
    id: "c4h", a: CUT.again, b: CUT.last, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 116, sunEl: 40,
    params: () => br({ flag: "none", cradles: true }),
    cast: [me({ pos: [-131.6, TT.BANK, 23.5], pose: "neutral", turn: 0.15 }), ...([[-108.6, 100], [-97.2, 102], [-88.4, 101], [-72.6, 103], [-61.4, 100]] as const).map(([x, v]) => folk(v, [x, TT.DECK - 1.45, 6.4], { yaw: 0, mode: "work" })), folk(101, [-126.8, TT.BANK, 17.6], { walkTo: [-129.6, TT.BANK, 19.6], from: CUT.again, to: CUT.last }), folk(102, [-126.2, TT.BANK, 16.0], { walkTo: [-128.9, TT.BANK, 18.0], from: CUT.again, to: CUT.last })],
    cam: [{ t: CUT.again, pos: [-141.4, 7.8, 30.0], look: [-96, 12.2, 3], fov: 48, roll: 0.02 }, { t: CUT.last, pos: [-140.0, 7.2, 28.6], look: [-96, 12.8, 3], fov: 48, roll: 0 }],
  },
  {
    id: "c4i", a: CUT.last, b: C4.end, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 122, sunEl: 40,
    params: () => br({ flag: "none", girder: -83 }),
    cast: [me({ pos: [-79.2, ROAD, 1.1], yaw: Math.PI / 2, pose: "neutral", turn: 0.1 }), folk(103, [-84.1, ROAD, -0.8], { yaw: -FACE, hammer: T_1953, expr: "stern" }), folk(100, [-84.1, ROAD, 1.1], { yaw: -FACE, hammer: T_1953.map((x) => x + 0.34) }), folk(121, [-86.4, ROAD, 0.2], { yaw: -FACE })],
    fx: T_1953.map((x) => ({ kind: "stars" as const, at: x + 0.02, pos: [-83, ROAD + 1.5, -0.8] as V3, size: 0.9, dur: 0.28, color: "#ffd27a" })),
    cam: [{ t: CUT.last, pos: [-70.6, ROAD + 3.6, -0.7], look: [-86, ROAD + 2.7, 0], fov: 50, roll: -0.02 }, { t: C4.end, pos: [-71.8, ROAD + 2.4, -0.4], look: [-86, ROAD + 2.7, 0], fov: 50, roll: 0.01 }],
  },
  // ---------------------------------------------------------------- c5: who built, who repaired, who held the hammer
  {
    id: "c5a", a: C5.start, b: CUT.hands, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 130, sunEl: 42,
    params: () => br({ boards: { x: 24 } }),
    cast: [me({ pos: [20.6, ROAD, 0], pose: [{ t: C5.start, pose: "neutral" }, { t: B.c5_sua, pose: "pointing" }, { t: B.c5_sua + 0.8, pose: "neutral" }] })],
    cam: [{ t: C5.start, pos: [11.2, ROAD + 2.4, -1.0], look: [24, ROAD + 2.75, 0], fov: 50, roll: 0.02 }, { t: CUT.hands, pos: [12.4, ROAD + 2.1, 0.2], look: [24, ROAD + 2.85, 0], fov: 50, roll: -0.01 }],
  },
  {
    id: "c5b", a: CUT.hands, b: C5.end + 1, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 134, sunEl: 40,
    params: () => br({}),
    cast: [me({ pos: [ROW_X - 1.4, ROAD, 0.05], pose: [{ t: CUT.hands, pose: "neutral" }, { t: say("thợ Việt mình") - 0.1, pose: "surprised" }] }), ...ROW.map(([v, z, dx], i) => folk(v, [ROW_X + dx, ROAD, z], { yaw: FACE, expr: "laugh", hammer: i < 4 ? T_LAST.map((x) => x + 0.05 * i) : undefined, mode: "cheer" }))],
    cam: [{ t: CUT.hands, pos: [-3.4, ROAD + 1.9, -1.2], look: [6, ROAD + 1.9, 0], fov: 48, roll: 0.02 }, { t: B.c5_bua + 1, pos: [-3.9, ROAD + 2.2, 0], look: [6, ROAD + 2.2, 0], fov: 50, roll: 0 }, { t: C5.end + 1, pos: [-6.4, ROAD + 3.4, 0.3], look: [6, ROAD + 3.0, 0], fov: 52, roll: -0.01 }],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`bonus: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: BRIDGE_ID, light: "day", blur: 0, sunAz: 128, sunEl: 42,
  params: () => br({}),
  cast: [me({ pos: [-131.5, TT.BANK, 22.5], pose: "shrug_question", from: 0, to: 1, talk: undefined })],
  cam: [{ t: 0, pos: [-139.6, 7.8, 26.2], look: [-90, 14, -2], fov: 50, roll: 0 }],
};

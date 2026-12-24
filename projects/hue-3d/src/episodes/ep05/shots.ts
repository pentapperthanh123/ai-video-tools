// EP05: 10-shot 3D tour of Cầu Phú Xuân ("Cầu Mới", 1970) & 1968 pontoon bridge with 3D Mèo Mệ hosting on site.
import { PHU_XUAN, PhuXuanParams, PX } from "../../three/sets/phuXuan";
import { clamp01, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: PhuXuanParams & SetParams): SetParams => p;
export const SET_ID = PHU_XUAN.id;
const SIDEWALK_Z = PX.W / 2 + 0.65;
const DECK_Y = PX.DECK + 0.48;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: sweeping along Phú Xuân sidewalk with 3D Mèo Mệ pointing to the "Cầu Mới" deck
  {
    id: "c1a", a: 0, b: B.c1_1970 - 0.15, set: SET_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 32,
    kicks: [{ at: B.c1_moi, amp: 0.9, frames: 7 }],
    params: (t) => P({ bridge: 1, pontoon: 0, hl: ramp(t, B.c1_phuxuan - 0.1, 0.5) * 0.55 }),
    cast: [
      {
        kind: "mascot",
        pos: [-38, DECK_Y, SIDEWALK_Z],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: 0, pose: "surprised" }, { t: B.c1_phuxuan, pose: "pointing" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_1970 - 0.15,
      },
    ],
    cam: [
      { t: 0, pos: [-86, 17, 26], look: [-18, 10.5, 2], fov: 46, roll: -0.02 },
      { t: B.c1_1970 - 0.15, pos: [-74, 15, 20], look: [-14, 10.2, 2], fov: 45, roll: 0.01 },
    ],
  },
  // 2. Ch1 contrast: built in 1970 (> 50 years old) — why still "Cầu Mới"?
  {
    id: "c1b", a: B.c1_1970 - 0.15, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    kicks: [{ at: B.c1_1970, amp: 0.75, frames: 6 }],
    params: () => P({ bridge: 1, pontoon: 0, hl: 0.4 }),
    cast: [
      {
        kind: "mascot",
        pos: [-32, DECK_Y, SIDEWALK_Z],
        yaw: -0.3,
        h: 3.4,
        pose: [{ t: B.c1_1970 - 0.15, pose: "shrug_question" }],
        talk: SPOKEN,
        from: B.c1_1970 - 0.15,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_1970 - 0.15, pos: [-74, 17, 28], look: [-18, 10, 1], fov: 46, roll: 0.01 },
      { t: C1.end, pos: [-66, 20, 42], look: [-16, 10.2, 0], fov: 45, roll: -0.01 },
    ],
  },
  // 3. Ch2 Archival dossier: 374.65 m long x 17 m wide reinforced concrete bridge
  {
    id: "c2a", a: C2.start, b: B.c2_sosanh - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 105, sunEl: 40,
    params: (t) => P({ bridge: 1, pontoon: 0, hl: ramp(t, B.c2_dai, 0.45) * 0.75 }),
    cast: [
      {
        kind: "mascot",
        pos: [-22, DECK_Y, SIDEWALK_Z],
        yaw: -0.4,
        h: 3.3,
        pose: [{ t: C2.start, pose: "reading_archive" }, { t: B.c2_rong, pose: "pointing" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_sosanh - 0.15,
      },
    ],
    cam: [
      { t: C2.start, pos: [-62, 19, 34], look: [-8, 10, 1], fov: 46, roll: 0.02 },
      { t: B.c2_sosanh - 0.15, pos: [-54, 16, 26], look: [-4, 10, 1], fov: 45, roll: -0.01 },
    ],
  },
  // 4. Ch2 comparison shot looking across the 17 m four-lane roadway
  {
    id: "c2b", a: B.c2_sosanh - 0.15, b: C2.end, set: SET_ID, light: "day", blur: 0, sunAz: 112, sunEl: 38,
    kicks: [{ at: B.c2_sosanh, amp: 0.7, frames: 6 }],
    params: () => P({ bridge: 1, pontoon: 0, hl: 0.85 }),
    cast: [
      {
        kind: "mascot",
        pos: [-16, DECK_Y, SIDEWALK_Z],
        yaw: -0.45,
        h: 3.3,
        pose: [{ t: B.c2_sosanh - 0.15, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c2_sosanh - 0.15,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_sosanh - 0.15, pos: [-56, 16.5, 18], look: [6, 10, 1], fov: 45, roll: -0.01 },
      { t: C2.end, pos: [-48, 15.2, 14], look: [10, 10, 1], fov: 45, roll: 0.01 },
    ],
  },
  // 5. Ch3 1968 temporary floating pontoon bridge right on Hương River planks
  {
    id: "c3a", a: C3.start, b: B.c3_no - 0.15, set: SET_ID, light: "golden", blur: 0, sunAz: 88, sunEl: 28,
    kicks: [{ at: B.c3_phao, amp: 0.85, frames: 7 }],
    params: (t) => P({ bridge: 0, pontoon: ramp(t, C3.start + 0.15, 0.75) }),
    cast: [
      {
        kind: "mascot",
        pos: [-24, 1.55, 22.0],
        yaw: -0.25,
        h: 3.1,
        pose: [{ t: C3.start, pose: "surprised" }, { t: B.c3_phao, pose: "pointing" }],
        talk: SPOKEN,
        from: C3.start + 0.65,
        to: B.c3_no - 0.15,
      },
    ],
    cam: [
      { t: C3.start, pos: [-64, 9.0, 42], look: [-14, 3.0, 22], fov: 46, roll: -0.02 },
      { t: B.c3_no - 0.15, pos: [-56, 8.0, 36], look: [-12, 2.8, 22], fov: 45, roll: 0.01 },
    ],
  },
  // 6. Ch3 replacement: 1970 concrete Phú Xuân bridge rising above the temporary pontoon
  {
    id: "c3b", a: B.c3_no - 0.15, b: C3.end, set: SET_ID, light: "golden", blur: 0, sunAz: 95, sunEl: 30,
    kicks: [{ at: B.c3_no, amp: 0.9, frames: 7 }],
    params: (t) => P({ bridge: ramp(t, B.c3_no - 0.1, 0.65), pontoon: 1, hl: clamp01((t - B.c3_no) / 0.6) * 0.5 }),
    cast: [
      {
        kind: "mascot",
        pos: [-26, DECK_Y, SIDEWALK_Z],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: B.c3_no - 0.15, pose: "neutral" }],
        talk: SPOKEN,
        from: B.c3_no - 0.15,
        to: C3.end,
      },
    ],
    cam: [
      { t: B.c3_no - 0.15, pos: [-74, 17, 44], look: [-22, 8.5, 10], fov: 46, roll: 0.01 },
      { t: C3.end, pos: [-66, 19, 48], look: [-18, 8.8, 8], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch4 Contrast: "Mới" relative to old pontoon bridge & older Trường Tiền
  {
    id: "c4a", a: C4.start, b: B.c4_tt - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 112, sunEl: 38,
    kicks: [{ at: B.c4_so, amp: 0.75, frames: 6 }],
    params: () => P({ bridge: 1, pontoon: 1, hl: 0.6 }),
    cast: [
      {
        kind: "mascot",
        pos: [-28, DECK_Y, SIDEWALK_Z],
        yaw: -0.3,
        h: 3.4,
        pose: [{ t: C4.start, pose: "pointing" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_tt - 0.15,
      },
    ],
    cam: [
      { t: C4.start, pos: [-76, 20, 48], look: [-20, 8.2, 10], fov: 46, roll: 0.01 },
      { t: B.c4_tt - 0.15, pos: [-68, 19, 44], look: [-16, 8.4, 9], fov: 45, roll: -0.01 },
    ],
  },
  // 8. Ch4 Close-in beat acknowledging elder brother Trường Tiền
  {
    id: "c4b", a: B.c4_tt - 0.15, b: C4.end, set: SET_ID, light: "day", blur: 0, sunAz: 118, sunEl: 38,
    params: () => P({ bridge: 1, pontoon: 0, hl: 0.45 }),
    cast: [
      {
        kind: "mascot",
        pos: [-28, DECK_Y, SIDEWALK_Z],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: B.c4_tt - 0.15, pose: "neutral" }],
        talk: SPOKEN,
        from: B.c4_tt - 0.15,
        to: C4.end,
      },
    ],
    cam: [
      { t: B.c4_tt - 0.15, pos: [-68, 16, 28], look: [-14, 10, 2], fov: 45, roll: -0.01 },
      { t: C4.end, pos: [-62, 15, 24], look: [-12, 10, 2], fov: 44, roll: 0 },
    ],
  },
  // 9. Ch5 Warm sunset habit: local naming endures, though first coiner remains unverified
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 38, sunEl: 18,
    kicks: [{ at: B.c5_chua, amp: 0.8, frames: 6 }],
    params: () => P({ bridge: 1, pontoon: 0, lamps: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-32, DECK_Y, SIDEWALK_Z],
        yaw: -0.4,
        h: 3.4,
        pose: [{ t: C5.start, pose: "neutral" }, { t: B.c5_chua, pose: "shrug_question" }, { t: B.c5_quen, pose: "neutral" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    cam: [
      { t: C5.start, pos: [-76, 15.5, 24], look: [-14, 10.2, 2], fov: 45, roll: 0.01 },
      { t: C5.end + 1, pos: [-66, 14.8, 20], look: [-12, 10.0, 2], fov: 45, roll: -0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep05: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 32,
  params: () => P({ bridge: 1, pontoon: 1, hl: 0.45 }),
  cast: [{ kind: "mascot", pos: [-44, DECK_Y, SIDEWALK_Z], yaw: -0.35, h: 3.6, pose: [{ t: 0, pose: "shrug_question" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-78, 17, 28], look: [-24, 10.2, 3.5], fov: 46, roll: 0 }],
};

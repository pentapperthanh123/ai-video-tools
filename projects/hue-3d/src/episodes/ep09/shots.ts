// EP09: 10-shot tour alternating between Chùa Thiên Mụ (Đồi Hà Khê) and 1555 Archive room with 3D Mèo Mệ.
import { ARCHIVE } from "../../three/sets/archive";
import { THIEN_MU, ThienMuParams, TM } from "../../three/sets/thienMu";
import { ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: ThienMuParams & SetParams): SetParams => p;
export const TM_ID = THIEN_MU.id;
export const AR_ID = ARCHIVE.id;
const YARD_Y = TM.HILL_Y + 0.15;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: sunset plaza in front of Tháp Phước Duyên asking about 1601
  {
    id: "c1a", a: 0, b: B.c1_truoc - 0.15, set: TM_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 32,
    params: () => P({ pavilion: 1, lanterns: 0.6 }),
    cast: [
      {
        kind: "mascot",
        pos: [-13, YARD_Y, 7],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: 0, pose: "shrug_question" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_truoc - 0.15,
      },
    ],
    cam: [
      { t: 0, pos: [-34, 21, 34], look: [-3, 15, -4], fov: 46, roll: -0.02 },
      { t: B.c1_truoc - 0.15, pos: [-26, 17, 26], look: [-2, 15, -4], fov: 45, roll: 0.01 },
    ],
  },
  // 2. Ch1 reveal: "có mặt từ trước đó!"
  {
    id: "c1b", a: B.c1_truoc - 0.15, b: C1.end, set: TM_ID, light: "golden", blur: 0, sunAz: 114, sunEl: 32,
    kicks: [{ at: B.c1_truoc, amp: 0.85, frames: 7 }],
    params: () => P({ pavilion: 1, lanterns: 0.8 }),
    cast: [
      {
        kind: "mascot",
        pos: [-11, YARD_Y, 5],
        yaw: -0.3,
        h: 3.3,
        pose: [{ t: B.c1_truoc - 0.15, pose: "surprised" }],
        talk: SPOKEN,
        from: B.c1_truoc - 0.15,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_truoc - 0.15, pos: [-28, 17.5, 30], look: [-3, 14.5, -4], fov: 46, roll: 0.01 },
      { t: C1.end, pos: [-26, 19, 28], look: [-2, 14.0, -6], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Ch2 Archive desk inspection: Ô châu cận lục (1555)
  {
    id: "c2a", a: C2.start, b: B.c2_1558 - 1.5, set: AR_ID, light: "golden", blur: 2, sunAz: 115, sunEl: 36, focus: [0, 5, -2],
    params: (t) => ({ bookHl: ramp(t, B.c2_1555 - 0.2, 0.5) }),
    cast: [
      {
        kind: "mascot",
        pos: [4.8, 4.4, -1.2],
        yaw: -0.45,
        h: 2.2,
        pose: [{ t: C2.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_1558 - 1.5,
      },
    ],
    cam: [
      { t: C2.start, pos: [-7, 10.5, 14], look: [3.2, 5.2, -1.5], fov: 46, roll: 0.01 },
      { t: B.c2_1558 - 1.5, pos: [-5, 10, 12.8], look: [3.4, 5.0, -1.5], fov: 45, roll: -0.01 },
    ],
  },
  // 4. Ch2 close-up confirming presence before 1558
  {
    id: "c2b", a: B.c2_1558 - 1.5, b: C2.end, set: AR_ID, light: "golden", blur: 2, sunAz: 115, sunEl: 36, focus: [0, 5, -2],
    kicks: [{ at: B.c2_1558, amp: 0.7, frames: 6 }],
    params: () => ({ bookHl: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [4.6, 4.4, -1.0],
        yaw: -0.4,
        h: 2.2,
        pose: [{ t: B.c2_1558 - 1.5, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c2_1558 - 1.5,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_1558 - 1.5, pos: [-4.5, 9.8, 12.5], look: [3.2, 5.2, -1.2], fov: 46, roll: -0.01 },
      { t: C2.end, pos: [-3.0, 9.4, 11.8], look: [3.3, 5.0, -1.2], fov: 45, roll: 0.01 },
    ],
  },
  // 5. Ch3 Daylight Đồi Hà Khê courtyard — what happened in 1601?
  {
    id: "c3a", a: C3.start, b: B.c3_dunglai - 0.4, set: TM_ID, light: "day", blur: 0, sunAz: 112, sunEl: 40,
    params: () => P({ pavilion: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-14, YARD_Y, -2],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: C3.start, pose: "shrug_question" }],
        talk: SPOKEN,
        from: C3.start,
        to: B.c3_dunglai - 0.4,
      },
    ],
    cam: [
      { t: C3.start, pos: [-34, 19, 22], look: [-4, 13.5, -16], fov: 46, roll: -0.01 },
      { t: B.c3_dunglai - 0.4, pos: [-28, 17, 16], look: [-3, 13.5, -16], fov: 45, roll: 0.01 },
    ],
  },
  // 6. Ch3 Major 1601 rebuilding attached to Lord Nguyễn Hoàng
  {
    id: "c3b", a: B.c3_dunglai - 0.4, b: C3.end, set: TM_ID, light: "day", blur: 0, sunAz: 116, sunEl: 38,
    kicks: [{ at: B.c3_dunglai, amp: 0.85, frames: 7 }],
    params: () => P({ pavilion: 1, lanterns: 0.4 }),
    cast: [
      {
        kind: "mascot",
        pos: [-10, YARD_Y, -18],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: B.c3_dunglai - 0.4, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c3_dunglai - 0.4,
        to: C3.end,
      },
    ],
    cam: [
      { t: B.c3_dunglai - 0.4, pos: [-28, 18, 8], look: [-2, 13, -28], fov: 45, roll: 0.01 },
      { t: C3.end, pos: [-24, 16, 4], look: [-1, 13, -28], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch4 1862 King Tự Đức renamed it Linh Mụ
  {
    id: "c4a", a: C4.start, b: B.c4_hai - 0.4, set: TM_ID, light: "golden", blur: 0, sunAz: 98, sunEl: 28,
    params: () => P({ pavilion: 1, lanterns: 0.9 }),
    cast: [
      {
        kind: "mascot",
        pos: [-12, YARD_Y, 4],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: C4.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_hai - 0.4,
      },
    ],
    cam: [
      { t: C4.start, pos: [-32, 18, 26], look: [-3, 14, -8], fov: 46, roll: 0.01 },
      { t: B.c4_hai - 0.4, pos: [-26, 17, 22], look: [-2, 14, -8], fov: 45, roll: -0.01 },
    ],
  },
  // 8. Ch4 Both names Thiên Mụ & Linh Mụ coexist today
  {
    id: "c4b", a: B.c4_hai - 0.4, b: C4.end, set: TM_ID, light: "golden", blur: 0, sunAz: 92, sunEl: 26,
    kicks: [{ at: B.c4_hai, amp: 0.75, frames: 6 }],
    params: () => P({ pavilion: 1, towerLit: 0.45, lanterns: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-10, YARD_Y, 6],
        yaw: -0.3,
        h: 3.3,
        pose: [{ t: B.c4_hai - 0.4, pose: "neutral" }],
        talk: SPOKEN,
        from: B.c4_hai - 0.4,
        to: C4.end,
      },
    ],
    cam: [
      { t: B.c4_hai - 0.4, pos: [-28, 17, 29], look: [-3, 14.5, -6], fov: 46, roll: -0.01 },
      { t: C4.end, pos: [-25, 18.5, 32], look: [-2, 14.5, -8], fov: 46, roll: 0.01 },
    ],
  },
  // 9. Ch5 Timeline 1555 · 1601 · 1862 illuminated summary
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: TM_ID, light: "golden", blur: 0, sunAz: 44, sunEl: 22,
    params: () => P({ pavilion: 1, towerLit: 1, lanterns: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-12, YARD_Y, 8],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: C5.start, pose: "pointing" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    cam: [
      { t: C5.start, pos: [-32, 20, 32], look: [-3, 15, -6], fov: 46, roll: -0.01 },
      { t: C5.end + 1, pos: [-28, 18.5, 28], look: [-2, 15, -6], fov: 46, roll: 0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep09: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: TM_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 32,
  params: () => P({ pavilion: 1, lanterns: 0.9 }),
  cast: [{ kind: "mascot", pos: [-11, YARD_Y, 7], yaw: -0.35, h: 3.5, pose: [{ t: 0, pose: "shrug_question" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-28, 16.5, 28], look: [-3, 15.5, -6], fov: 46, roll: 0 }],
};

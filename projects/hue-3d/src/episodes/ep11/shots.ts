import { THIEN_MU, ThienMuParams, TM } from "../../three/sets/thienMu";
import { SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: ThienMuParams & SetParams): SetParams => p;
export const SET_ID = THIEN_MU.id;
const YARD_Y = TM.HILL_Y + 0.15;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Hook: quả chuông lớn ở Lầu Chuông — thật sự nặng 3.285 kg?
  {
    id: "c1a", a: 0, b: B.c1_sai - 0.1, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    params: () => P({ pavilion: 0, bellGlow: 1 }),
    cast: [{ kind: "mascot", pos: [23.0, YARD_Y, -16], yaw: 0.45, h: 3.1, pose: [{ t: 0, pose: "shrug_question" }], talk: SPOKEN, from: 0, to: B.c1_sai - 0.1 }],
    cam: [
      { t: 0, pos: [36, 17.5, 2], look: [18, TM.HILL_Y + 4.2, -28], fov: 46, roll: -0.02 },
      { t: B.c1_sai - 0.1, pos: [33, 17.5, 0], look: [18, TM.HILL_Y + 4.2, -28], fov: 46, roll: 0.01 },
    ],
  },
  // 2. Đính chính đơn vị: 3.285 cân xưa ≈ 1.985,8 kg
  {
    id: "c1b", a: B.c1_sai - 0.1, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    kicks: [{ at: B.c1_sai, amp: 1.0, frames: 7 }],
    params: () => P({ pavilion: 0, bellGlow: 1 }),
    cast: [{ kind: "mascot", pos: [21.5, YARD_Y, -17], yaw: 0.4, h: 3.0, pose: [{ t: B.c1_sai - 0.1, pose: "surprised" }, { t: B.c1_can, pose: "pointing" }], talk: SPOKEN, from: B.c1_sai - 0.1, to: C1.end }],
    cam: [
      { t: B.c1_sai - 0.1, pos: [32, 17.5, 0], look: [18, TM.HILL_Y + 4.2, -28], fov: 46, roll: 0.01 },
      { t: C1.end, pos: [29, 17.5, -2], look: [18, TM.HILL_Y + 4.2, -28], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Đại Hồng Chung 1710: cao 240 cm, miệng rộng 140 cm
  {
    id: "c2a", a: C2.start, b: B.c2_2013 - 0.3, set: SET_ID, light: "day", blur: 0, sunAz: 118, sunEl: 40,
    params: () => P({ pavilion: 0, bellGlow: 1 }),
    cast: [{ kind: "mascot", pos: [22.0, YARD_Y, -16], yaw: 0.35, h: 3.0, pose: [{ t: C2.start, pose: "magnifying_glass" }], talk: SPOKEN, from: C2.start, to: B.c2_2013 - 0.3 }],
    cam: [
      { t: C2.start, pos: [33, 17.5, 0], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: 0.02 },
      { t: B.c2_2013 - 0.3, pos: [29, 18.0, -1], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Bảo vật Quốc gia ngày 30/12/2013
  {
    id: "c2b", a: B.c2_2013 - 0.3, b: C2.end, set: SET_ID, light: "day", blur: 0, sunAz: 105, sunEl: 38,
    params: () => P({ pavilion: 0, bellGlow: 1 }),
    cast: [{ kind: "mascot", pos: [20.0, YARD_Y, -16], yaw: 0.25, h: 3.0, pose: [{ t: B.c2_2013 - 0.3, pose: "reading_archive" }], talk: SPOKEN, from: B.c2_2013 - 0.3, to: C2.end }],
    cam: [
      { t: B.c2_2013 - 0.3, pos: [28, 17.5, 1], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: -0.01 },
      { t: C2.end, pos: [25, 18.0, 0], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: 0.01 },
    ],
  },
  // 5. Bia Ngự kiến Thiên Mụ tự 1715 & rùa đá 2,24 m
  {
    id: "c3a", a: C3.start, b: B.c3_an - 0.5, set: SET_ID, light: "golden", blur: 0, sunAz: 98, sunEl: 32,
    params: () => P({ pavilion: 0, steleGlow: 1 }),
    cast: [{ kind: "mascot", pos: [-22.5, YARD_Y, -16], yaw: -0.45, h: 3.0, pose: [{ t: C3.start, pose: "magnifying_glass" }], talk: SPOKEN, from: C3.start, to: B.c3_an - 0.5 }],
    cam: [
      { t: C3.start, pos: [-35, 17.5, 2], look: [TM.STELE[0], TM.HILL_Y + 4.2, TM.STELE[2]], fov: 46, roll: -0.02 },
      { t: B.c3_an - 0.5, pos: [-31, 17.5, 0], look: [TM.STELE[0], TM.HILL_Y + 4.2, TM.STELE[2]], fov: 46, roll: 0.01 },
    ],
  },
  // 6. Cận bia khắc 1.250 chữ Hán, ấn 9 chữ & mốc 15/1/2020
  {
    id: "c3b", a: B.c3_an - 0.5, b: C3.end, set: SET_ID, light: "golden", blur: 0, sunAz: 92, sunEl: 30,
    kicks: [{ at: B.c3_an, amp: 0.9, frames: 7 }],
    params: () => P({ pavilion: 0, steleGlow: 1 }),
    cast: [{ kind: "mascot", pos: [-21.0, YARD_Y, -17], yaw: -0.4, h: 3.0, pose: [{ t: B.c3_an - 0.5, pose: "pointing" }], talk: SPOKEN, from: B.c3_an - 0.5, to: C3.end }],
    cam: [
      { t: B.c3_an - 0.5, pos: [-30, 17.5, 0], look: [TM.STELE[0], TM.HILL_Y + 4.2, TM.STELE[2]], fov: 46, roll: 0.01 },
      { t: C3.end, pos: [-27, 18.0, -2], look: [TM.STELE[0], TM.HILL_Y + 4.2, TM.STELE[2]], fov: 46, roll: -0.01 },
    ],
  },
  // 7. Ô tô cổ xanh nhạt Austin A95 Westminster ở sân trong
  {
    id: "c4a", a: C4.start, b: B.c4_dba - 0.3, set: SET_ID, light: "day", blur: 0, sunAz: 112, sunEl: 38,
    params: () => P({ pavilion: 0, showCar: 1 }),
    cast: [{ kind: "mascot", pos: [19.5, YARD_Y, -41], yaw: 0.55, h: 2.8, pose: [{ t: C4.start, pose: "pointing" }], talk: SPOKEN, from: C4.start, to: B.c4_dba - 0.3 }],
    cam: [
      { t: C4.start, pos: [34, 16.5, -28], look: [TM.CAR[0] + 1, TM.HILL_Y + 3.0, TM.CAR[2]], fov: 45, roll: 0.02 },
      { t: B.c4_dba - 0.3, pos: [30, 16.0, -30], look: [TM.CAR[0] + 1, TM.HILL_Y + 3.0, TM.CAR[2]], fov: 45, roll: -0.01 },
    ],
  },
  // 8. Biển số DBA 599 — sự kiện 1963 & đưa về Huế 1964
  {
    id: "c4b", a: B.c4_dba - 0.3, b: C4.end, set: SET_ID, light: "day", blur: 0, sunAz: 108, sunEl: 36,
    params: () => P({ pavilion: 0, showCar: 1 }),
    cast: [{ kind: "mascot", pos: [19.0, YARD_Y, -41], yaw: 0.5, h: 2.8, pose: [{ t: B.c4_dba - 0.3, pose: "reading_archive" }], talk: SPOKEN, from: B.c4_dba - 0.3, to: C4.end }],
    cam: [
      { t: B.c4_dba - 0.3, pos: [29, 15.8, -31], look: [TM.CAR[0] + 1, TM.HILL_Y + 2.8, TM.CAR[2]], fov: 45, roll: -0.01 },
      { t: C4.end, pos: [27, 15.5, -33], look: [TM.CAR[0] + 1, TM.HILL_Y + 2.8, TM.CAR[2]], fov: 45, roll: 0.01 },
    ],
  },
  // 9. Toàn cảnh khu di vật Thiên Mụ lúc hoàng hôn
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 48, sunEl: 24,
    params: () => P({ pavilion: 0, bellGlow: 1, steleGlow: 1, showCar: 1, lanterns: 1 }),
    cast: [{ kind: "mascot", pos: [-11.5, YARD_Y, 4], yaw: -0.4, h: 3.2, pose: [{ t: C5.start, pose: "neutral" }], talk: SPOKEN, from: C5.start, to: C5.end + 1 }],
    cam: [
      { t: C5.start, pos: [-32, 20, 26], look: [0, TM.HILL_Y + 6.5, -20], fov: 46, roll: -0.02 },
      { t: C5.end + 1, pos: [-26, 19, 24], look: [0, TM.HILL_Y + 6.5, -20], fov: 46, roll: 0.01 },
    ],
  },
];

export const shotOf = (id: string) => SHOTS.find((s) => s.id === id)!;

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
  params: () => P({ pavilion: 0, bellGlow: 1, steleGlow: 1, showCar: 1 }),
  cast: [{ kind: "mascot", pos: [22.0, YARD_Y, -16], yaw: 0.45, h: 3.1, pose: [{ t: 0, pose: "shrug_question" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [35, 18.0, 2], look: [16, TM.HILL_Y + 4.5, -28], fov: 46, roll: 0 }],
};

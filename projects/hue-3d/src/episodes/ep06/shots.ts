// EP06: 10-shot 3D tour across 3 Huế bridges (Bạch Hổ 1908, Kim Long / Lợi Tế 1990, Dã Viên 2012) with 3D Mèo Mệ on site.
import { BACH_HO, BachHoParams, BH } from "../../three/sets/bachHo";
import { ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: BachHoParams & SetParams): SetParams => p;
export const SET_ID = BACH_HO.id;
const ROAD_DECK_Y = BH.DECK + 0.35;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: standing on 2012 bridge overlooking the 1908 steel rail bridge upstream
  {
    id: "c1a", a: 0, b: B.c1_hoi - 0.15, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    kicks: [{ at: B.c1_dv, amp: 0.9, frames: 7 }],
    params: () => P({ focusPart: "rail", showRoad: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-104, ROAD_DECK_Y, BH.ROAD_Z + 5.8],
        yaw: -0.45,
        h: 3.4,
        pose: [{ t: 0, pose: "surprised" }, { t: B.c1_bh, pose: "pointing" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_hoi - 0.15,
      },
    ],
    cam: [
      { t: 0, pos: [-136, 20, 52], look: [-64, 9.5, 10], fov: 47, roll: -0.02 },
      { t: B.c1_hoi - 0.15, pos: [-126, 18, 48], look: [-58, 9.5, 12], fov: 46, roll: 0.01 },
    ],
  },
  // 2. Ch1 question: zooming slightly higher to frame both rail & road bridges over Cồn Dã Viên
  {
    id: "c1b", a: B.c1_hoi - 0.15, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 108, sunEl: 35,
    params: () => P({ focusPart: "none", showRoad: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-106, ROAD_DECK_Y, BH.ROAD_Z + 8.5],
        yaw: -0.25,
        h: 3.6,
        pose: [{ t: B.c1_hoi - 0.15, pose: "shrug_question" }],
        talk: SPOKEN,
        from: B.c1_hoi - 0.15,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_hoi - 0.15, pos: [-120, 26, 66], look: [-38, 9.5, 0], fov: 46, roll: 0.01 },
      { t: C1.end, pos: [-108, 28, 72], look: [-34, 9.5, 0], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Ch2 1908 Rail Bridge across Cồn Dã Viên (north 302.1 m vs south 102.7 m)
  {
    id: "c2a", a: C2.start, b: B.c2_ten - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 96, sunEl: 42,
    kicks: [{ at: B.c2_bac, amp: 0.7, frames: 6 }],
    params: () => P({ focusPart: "rail", showRoad: 0 }),
    cast: [
      {
        kind: "mascot",
        pos: [BH.ISLAND_X + 6, BH.BANK, BH.RAIL_Z + 14],
        yaw: -0.5,
        h: 3.3,
        pose: [{ t: C2.start, pose: "reading_archive" }, { t: B.c2_bac, pose: "pointing" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_ten - 0.15,
      },
    ],
    cam: [
      { t: C2.start, pos: [-106, 18, -8], look: [-24, 9.0, -40], fov: 47, roll: 0.01 },
      { t: B.c2_ten - 0.15, pos: [-92, 16, -12], look: [-18, 9.0, -42], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Ch2 island name swap reveal: Dã Viên islet -> later popularly called Bạch Hổ
  {
    id: "c2b", a: B.c2_ten - 0.15, b: C2.end, set: SET_ID, light: "day", blur: 0, sunAz: 102, sunEl: 40,
    params: () => P({ focusPart: "island", showRoad: 0 }),
    cast: [
      {
        kind: "mascot",
        pos: [BH.ISLAND_X + 2, BH.BANK, BH.RAIL_Z + 12],
        yaw: -0.45,
        h: 3.3,
        pose: [{ t: B.c2_ten - 0.15, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c2_ten - 0.15,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_ten - 0.15, pos: [-98, 17, -6], look: [-42, 8.2, -38], fov: 46, roll: -0.01 },
      { t: C2.end, pos: [-92, 15.5, -10], look: [-38, 8.2, -38], fov: 45, roll: 0.01 },
    ],
  },
  // 5. Ch3 Kẻ Vạn tributary: old wooden bridge Lợi Tế before 1990 collapse
  {
    id: "c3a", a: C3.start, b: B.c3_1990 - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 120, sunEl: 36,
    params: () => P({ focusPart: "none", kimLongRebuilt: 0 }),
    cast: [
      {
        kind: "mascot",
        pos: [BH.BANK_X + 20, BH.BANK, -95],
        yaw: 0.35,
        h: 3.1,
        pose: [{ t: C3.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C3.start,
        to: B.c3_1990 - 0.15,
      },
    ],
    cam: [
      { t: C3.start, pos: [146, 15, -66], look: [181, 6.2, -108], fov: 46, roll: -0.01 },
      { t: B.c3_1990 - 0.15, pos: [152, 14, -72], look: [181, 6.2, -108], fov: 45, roll: 0.01 },
    ],
  },
  // 6. Ch3 1990 wooden bridge collapse -> concrete Kim Long bridge
  {
    id: "c3b", a: B.c3_1990 - 0.15, b: C3.end, set: SET_ID, light: "day", blur: 0, sunAz: 124, sunEl: 36,
    kicks: [{ at: B.c3_kl, amp: 0.85, frames: 7 }],
    params: (t) => P({ focusPart: "none", kimLongRebuilt: t >= B.c3_kl ? 1 : 0.28 }),
    cast: [
      {
        kind: "mascot",
        pos: [BH.BANK_X + 21, BH.BANK, -95],
        yaw: 0.3,
        h: 3.1,
        pose: [{ t: B.c3_1990 - 0.15, pose: "surprised" }, { t: B.c3_kl, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c3_1990 - 0.15,
        to: C3.end,
      },
    ],
    cam: [
      { t: B.c3_1990 - 0.15, pos: [150, 14, -68], look: [182, 6.0, -108], fov: 45, roll: 0.01 },
      { t: C3.end, pos: [156, 13, -74], look: [183, 6.0, -108], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch4 2012 Dã Viên Road Bridge opening & >77% poll
  {
    id: "c4a", a: C4.start, b: B.c4_vong - 0.8, set: SET_ID, light: "golden", blur: 0, sunAz: 108, sunEl: 32,
    kicks: [{ at: B.c4_2012, amp: 0.75, frames: 6 }],
    params: () => P({ focusPart: "none", showRoad: 1, pavHl: 0.35 }),
    cast: [
      {
        kind: "mascot",
        pos: [-100, ROAD_DECK_Y, BH.ROAD_Z + 5.8],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: C4.start, pose: "pointing" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_vong - 0.8,
      },
    ],
    cam: [
      { t: C4.start, pos: [-134, 20, 54], look: [-64, 10.5, 24], fov: 46, roll: -0.01 },
      { t: B.c4_vong - 0.8, pos: [-124, 18.5, 48], look: [-60, 10.2, 24], fov: 45, roll: 0.01 },
    ],
  },
  // 8. Ch4 Royal Vọng Lâu pavilions close-up along the 5-span Dã Viên deck
  {
    id: "c4b", a: B.c4_vong - 0.8, b: C4.end, set: SET_ID, light: "golden", blur: 0, sunAz: 114, sunEl: 30,
    params: (t) => P({ focusPart: "none", showRoad: 1, pavHl: ramp(t, B.c4_vong - 0.4, 0.9) }),
    cast: [
      {
        kind: "mascot",
        pos: [-100, ROAD_DECK_Y, BH.ROAD_Z + 5.8],
        yaw: -0.3,
        h: 3.4,
        pose: [{ t: B.c4_vong - 0.8, pose: "neutral" }, { t: B.c4_vong, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c4_vong - 0.8,
        to: C4.end,
      },
    ],
    cam: [
      { t: B.c4_vong - 0.8, pos: [-130, 18.5, 48], look: [-68, 11.2, 26], fov: 46, roll: 0 },
      { t: C4.end, pos: [-122, 17.5, 44], look: [-64, 11.0, 26], fov: 45, roll: 0.01 },
    ],
  },
  // 9. Ch5 Recap of all 3 bridges in harmony
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 48, sunEl: 24,
    params: () => P({ focusPart: "none", showRoad: 1, kimLongRebuilt: 1, pavHl: 0.6 }),
    cast: [
      {
        kind: "mascot",
        pos: [-106, ROAD_DECK_Y, BH.ROAD_Z + 8.5],
        yaw: -0.25,
        h: 3.6,
        pose: [{ t: C5.start, pose: "neutral" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    cam: [
      { t: C5.start, pos: [-126, 28, 68], look: [-38, 8.8, 0], fov: 47, roll: 0.01 },
      { t: C5.end + 1, pos: [-118, 26, 62], look: [-32, 8.8, 0], fov: 46, roll: -0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep06: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "golden", blur: 0, sunAz: 108, sunEl: 34,
  params: () => P({ focusPart: "none", showRoad: 1, pavHl: 0.8 }),
  cast: [{ kind: "mascot", pos: [-102, ROAD_DECK_Y, BH.ROAD_Z + 5.8], yaw: -0.35, h: 3.6, pose: [{ t: 0, pose: "surprised" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-134, 19, 52], look: [-72, 11.5, 22], fov: 46, roll: 0 }],
};

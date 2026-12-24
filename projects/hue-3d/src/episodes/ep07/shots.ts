// EP07: 10-shot 3D showcase of Cầu – đập Thảo Long (571 m, 15 sluice gates) with 3D Mèo Mệ on deck & headland.
import { THAO_LONG, ThaoLongParams, TL } from "../../three/sets/thaoLong";
import { clamp01, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: ThaoLongParams & SetParams): SetParams => p;
export const SET_ID = THAO_LONG.id;
const DECK_Y = TL.DECK + 0.3;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: upper bridge deck ("vừa cõng xe chạy trên mặt đường...")
  {
    id: "c1a", a: 0, b: B.c1_cua - 0.15, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    kicks: [{ at: B.c1_hai, amp: 0.85, frames: 7 }],
    params: () => P({ gatesClosed: 0.25 }),
    cast: [
      {
        kind: "mascot",
        pos: [-64, DECK_Y, 2.8],
        yaw: -0.45,
        h: 3.3,
        pose: [{ t: 0, pose: "surprised" }, { t: B.c1_hai, pose: "pointing" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_cua - 0.15,
      },
    ],
    cam: [
      { t: 0, pos: [-104, 18, 22], look: [-48, 9.8, 2], fov: 46, roll: -0.02 },
      { t: B.c1_cua - 0.15, pos: [-96, 16, 19], look: [-44, 9.5, 2], fov: 45, roll: 0.01 },
    ],
  },
  // 2. Ch1 transition down to river bank revealing the row of giant gates underneath
  {
    id: "c1b", a: B.c1_cua - 0.15, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 108, sunEl: 32,
    params: () => P({ gatesClosed: 0.35 }),
    cast: [
      {
        kind: "mascot",
        pos: [-134, TL.BANK, 18],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: B.c1_cua - 0.15, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c1_cua - 0.15,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_cua - 0.15, pos: [-166, 14, 42], look: [-124, 6.2, 17], fov: 46, roll: 0.01 },
      { t: C1.end, pos: [-156, 12, 36], look: [-122, 6.0, 17], fov: 45, roll: -0.01 },
    ],
  },
  // 3. Ch2 Overview of 571 m length and 15 aligned sluice bays
  {
    id: "c2a", a: C2.start, b: B.c2_315 - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 100, sunEl: 42,
    kicks: [{ at: B.c2_15, amp: 0.7, frames: 6 }],
    params: () => P({ gatesClosed: 0.15 }),
    cast: [
      {
        kind: "mascot",
        pos: [-132, TL.BANK, 22],
        yaw: -0.3,
        h: 3.4,
        pose: [{ t: C2.start, pose: "reading_archive" }, { t: B.c2_15, pose: "pointing" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_315 - 0.15,
      },
    ],
    cam: [
      { t: C2.start, pos: [-168, 23, 60], look: [-122, 8, 20], fov: 47, roll: 0.01 },
      { t: B.c2_315 - 0.15, pos: [-158, 21, 52], look: [-118, 8, 20], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Ch2 Close-up between two hydraulic portals showing 31.5 m bay span
  {
    id: "c2b", a: B.c2_315 - 0.15, b: C2.end, set: SET_ID, light: "day", blur: 0, sunAz: 108, sunEl: 40,
    params: () => P({ gatesClosed: 0.1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-96, DECK_Y, 3.0],
        yaw: -0.4,
        h: 3.2,
        pose: [{ t: B.c2_315 - 0.15, pose: "magnifying_glass" }],
        talk: SPOKEN,
        from: B.c2_315 - 0.15,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_315 - 0.15, pos: [-126, 15.5, 24], look: [-88, 9.5, 2], fov: 45, roll: -0.01 },
      { t: C2.end, pos: [-120, 15, 21], look: [-86, 9.3, 2], fov: 44, roll: 0.01 },
    ],
  },
  // 5. Ch3 Saltwater surge pushing from coastal side (+z) during dry season
  {
    id: "c3a", a: C3.start, b: B.c3_dong - 2.1, set: SET_ID, light: "storm", blur: 0, sunAz: 82, sunEl: 26,
    params: (t) => P({ saltSurge: ramp(t, B.c3_man - 0.2, 0.7), gatesClosed: 0.12 }),
    cast: [
      {
        kind: "mascot",
        pos: [-134, TL.BANK, 20],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: C3.start, pose: "surprised" }],
        talk: SPOKEN,
        from: C3.start,
        to: B.c3_dong - 2.1,
      },
    ],
    cam: [
      { t: C3.start, pos: [-168, 15.5, 46], look: [-122, 6.5, 18], fov: 46, roll: -0.01 },
      { t: B.c3_dong - 2.1, pos: [-158, 14, 40], look: [-118, 6.2, 18], fov: 45, roll: 0.01 },
    ],
  },
  // 6. Ch3 All 15 giant steel gates slamming shut to hold freshwater upstream
  {
    id: "c3b", a: B.c3_dong - 2.1, b: C3.end, set: SET_ID, light: "storm", blur: 0, sunAz: 86, sunEl: 26,
    kicks: [{ at: B.c3_dong, amp: 1.15, frames: 8 }],
    params: (t) => P({ saltSurge: 1, gatesClosed: clamp01((t - B.c3_dong) / 0.85) }),
    cast: [
      {
        kind: "mascot",
        pos: [-132, TL.BANK, 20],
        yaw: -0.3,
        h: 3.3,
        pose: [{ t: B.c3_dong - 2.1, pose: "pointing" }, { t: B.c3_dong + 0.3, pose: "neutral" }],
        talk: SPOKEN,
        from: B.c3_dong - 2.1,
        to: C3.end,
      },
    ],
    cam: [
      { t: B.c3_dong - 2.1, pos: [-162, 14, 42], look: [-120, 6.0, 18], fov: 46, roll: 0 },
      { t: C3.end, pos: [-154, 16, 48], look: [-124, 6.5, 19], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch4 Corrosion & ~349 billion VND major rehabilitation launch
  {
    id: "c4a", a: C4.start, b: B.c4_6 - 0.3, set: SET_ID, light: "day", blur: 0, sunAz: 112, sunEl: 40,
    params: () => P({ gatesClosed: 0.85, saltSurge: 0.5 }),
    cast: [
      {
        kind: "mascot",
        pos: [-80, DECK_Y, 3.0],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: C4.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_6 - 0.3,
      },
    ],
    cam: [
      { t: C4.start, pos: [-116, 17.5, 32], look: [-72, 9.5, 2], fov: 46, roll: 0.01 },
      { t: B.c4_6 - 0.3, pos: [-110, 19, 36], look: [-68, 9.5, 2], fov: 45, roll: -0.01 },
    ],
  },
  // 8. Ch4 Gate highlight breakdown: 6 brand-new gold bays vs 9 overhauled teal bays
  {
    id: "c4b", a: B.c4_6 - 0.3, b: C4.end, set: SET_ID, light: "day", blur: 0, sunAz: 116, sunEl: 38,
    kicks: [{ at: B.c4_6, amp: 0.7, frames: 6 }],
    params: (t) => P({
      gatesClosed: 0.85,
      newGates: ramp(t, B.c4_6 - 0.1, 0.55),
      overhaulGates: ramp(t, B.c4_9 - 0.1, 0.7),
    }),
    cast: [
      {
        kind: "mascot",
        pos: [-134, TL.BANK, 24],
        yaw: -0.3,
        h: 3.5,
        pose: [{ t: B.c4_6 - 0.3, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c4_6 - 0.3,
        to: C4.end,
      },
    ],
    cam: [
      { t: B.c4_6 - 0.3, pos: [-168, 28, 72], look: [-120, 8.5, 20], fov: 47, roll: 0.01 },
      { t: C4.end, pos: [-160, 26, 66], look: [-116, 8.5, 20], fov: 46, roll: -0.01 },
    ],
  },
  // 9. Ch5 Golden sunset 31/12/2027 project target completion
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 95, sunEl: 26,
    params: () => P({ gatesClosed: 0.9, newGates: 1, overhaulGates: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-64, DECK_Y, 3.0],
        yaw: -0.25,
        h: 3.6,
        pose: [{ t: C5.start, pose: "neutral" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    cam: [
      { t: C5.start, pos: [-92, 15.2, 18], look: [-54, 10.2, 2.2], fov: 45, roll: 0.01 },
      { t: C5.end + 1, pos: [-86, 14.8, 16], look: [-52, 10.0, 2.2], fov: 45, roll: -0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep07: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
  params: () => P({ gatesClosed: 0.85, saltSurge: 0.8, newGates: 1, overhaulGates: 1 }),
  cast: [{ kind: "mascot", pos: [-134, TL.BANK, 20], yaw: -0.3, h: 3.5, pose: [{ t: 0, pose: "pointing" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-166, 17, 46], look: [-118, 7.5, 17], fov: 46, roll: 0 }],
};

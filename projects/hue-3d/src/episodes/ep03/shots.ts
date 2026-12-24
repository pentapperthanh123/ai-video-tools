// EP03: 11-shot dynamic 3D stage featuring 3D Mèo Mệ walking & hosting directly on Cầu Trường Tiền.
import { TT } from "../../three/sets/truongTien";
import { clamp01, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_SLIDE } from "./counts";
import { Ep03BridgeParams, SET_ID } from "./set";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
/** top of the 1900 inside walkways (set truongTien, walk "inside", kerb) */
const KERB = TT.DECK + 0.32 + TT.KERB;
const P = (p: Ep03BridgeParams & SetParams): SetParams => p;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: sweeping along outside cantilevered walkway with Mèo Mệ 3D walking beside water
  {
    id: "c1a", a: 0, b: B.c1_xe - 0.1, set: SET_ID, light: "golden", blur: 0, sunAz: 132, sunEl: 34,
    kicks: [{ at: B.c1_ngoai, amp: 0.7, frames: 6 }],
    params: () => P({ walkOut: 1, balconies: true, walkHl: 0.75 }),
    cast: [
      {
        kind: "mascot",
        pos: [-98, TT.DECK + 0.32, 4.9],
        walkTo: [-80, TT.DECK + 0.32, 4.9],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: 0, pose: "surprised" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_xe - 0.1,
      },
    ],
    cam: [
      { t: 0, pos: [-168, 22, 34], look: [-72, 11, 4.5], fov: 48, roll: -0.04 },
      { t: B.c1_ngoai, pos: [-116, 12.2, 12.8], look: [-74, 10.6, 4.8], fov: 46, roll: 0.01 },
      { t: B.c1_xe - 0.1, pos: [-110, 13.2, 16.5], look: [-68, 10.8, 4.2], fov: 46, roll: -0.01 },
    ],
  },
  // 2. Ch1 contrast: quick cut looking into the central traffic tunnel while Mèo Mệ asks why walkers hang outside
  {
    id: "c1b", a: B.c1_xe - 0.1, b: C1.end, set: SET_ID, light: "golden", blur: 2, sunAz: 122, sunEl: 36,
    kicks: [{ at: B.c1_hoi, amp: 0.9, frames: 7 }],
    params: (t) => P({ walkOut: 1, balconies: true, walkHl: 0.5, roadHl: 0.65 * ramp(t, B.c1_long, 0.35) }),
    cast: [
      {
        kind: "mascot",
        pos: [-92, TT.DECK + 0.32, 4.8],
        yaw: -0.6,
        h: 3.2,
        pose: [{ t: B.c1_xe - 0.1, pose: "shrug_question" }],
        talk: SPOKEN,
        from: B.c1_xe - 0.1,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_xe - 0.1, pos: [-134, 13.2, 3.6], look: [-40, 11.2, 1.5], fov: 45, roll: 0.02 },
      { t: C1.end, pos: [-122, 14.0, 9.5], look: [-56, 11.0, 2.5], fov: 45, roll: -0.01 },
    ],
  },
  // 3. Ch2 1900 blueprint reveal (6 m total inside trusses): Mèo Mệ reading archival plan
  {
    id: "c2a", a: C2.start, b: B.c2_long - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 112, sunEl: 42,
    params: () => P({ walkOut: 0, balconies: false, flag: "none", paint: "grey" }),
    cast: [
      {
        kind: "mascot",
        pos: [-108, KERB, 3.45],
        yaw: -1.35,
        h: 2.8,
        pose: [{ t: C2.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_long - 0.15,
      },
    ],
    cam: [
      { t: C2.start, pos: [-144, 13.6, 2.4], look: [-60, 10.6, 0.5], fov: 45, roll: 0.02 },
      { t: B.c2_long - 0.15, pos: [-128, 12.2, 1.8], look: [-52, 10.4, 0.6], fov: 44, roll: 0 },
    ],
  },
  // 4. Ch2 close-up inspecting cramped 0.75 m inside sidewalk vs 4.5 m road
  {
    id: "c2b", a: B.c2_long - 0.15, b: C2.end, set: SET_ID, light: "day", blur: 2, sunAz: 118, sunEl: 40,
    kicks: [{ at: B.c2_le, amp: 0.6, frames: 6 }],
    params: (t) => P({ walkOut: 0, balconies: false, flag: "none", paint: "grey", roadHl: ramp(t, B.c2_long - 0.1, 0.35) }),
    cast: [
      {
        kind: "mascot",
        pos: [-100, KERB, 3.55],
        walkTo: [-94, KERB, 3.55],
        yaw: -1.15,
        h: 2.8,
        pose: [{ t: B.c2_long - 0.15, pose: "magnifying_glass" }],
        talk: SPOKEN,
        from: B.c2_long - 0.15,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_long - 0.15, pos: [-122, 11.4, 2.0], look: [-55, 10.4, 1.8], fov: 45, roll: -0.01 },
      { t: C2.end, pos: [-112, 11.8, 1.6], look: [-48, 10.4, 2.1], fov: 44, roll: 0.01 },
    ],
  },
  // 5. Ch3 1937-1939 high diagonal planning shot before cantilever expansion
  {
    id: "c3a", a: C3.start, b: B.c3_doi - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 120, sunEl: 38,
    params: () => P({ walkOut: 0, balconies: false, flag: "none", paint: "grey" }),
    cast: [
      {
        kind: "mascot",
        pos: [-80, TT.DECK - 0.1, 5.4], // on the pier cap, in front of the truss
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: C3.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C3.start,
        to: B.c3_doi - 0.15,
      },
    ],
    cam: [
      { t: C3.start, pos: [-144, 23, 52], look: [-64, 11.2, 2.2], fov: 46, roll: -0.02 },
      { t: B.c3_doi - 0.15, pos: [-132, 18.0, 34], look: [-64, 11.0, 2.6], fov: 45, roll: 0.01 },
    ],
  },
  // 6. Ch3 transformation: walkways cantilevered OUTSIDE trusses (1.95 m), road opened to 5.6 m
  {
    id: "c3b", a: B.c3_doi - 0.15, b: B.c3_chot - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 130, sunEl: 36,
    kicks: [{ at: B.c3_doi, amp: 0.85, frames: 7 }],
    cast: [
      {
        kind: "mascot",
        pos: [-88, TT.DECK + 0.32, 4.9],
        yaw: -0.45,
        h: 3.3,
        pose: [{ t: B.c3_doi - 0.15, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c3_doi - 0.15,
        to: B.c3_chot - 0.15,
      },
    ],
    params: (t) => P({
      walkOut: t >= T_SLIDE[0] ? 1 : 0,
      balconies: false,
      flag: "none",
      paint: "silver",
      walkHl: clamp01((t - B.c3_doi) / 0.5),
      roadHl: ramp(t, B.c3_56, 0.35),
    }),
    cam: [
      { t: B.c3_doi - 0.15, pos: [-148, 17.5, 28], look: [-64, 10.5, 2.5], fov: 46, roll: 0.02 },
      { t: B.c3_chot - 0.15, pos: [-136, 14.5, 15], look: [-52, 10.8, 2.0], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch3 symmetric portal view highlighting "người đi ngoài, xe chạy trong"
  {
    id: "c3c", a: B.c3_chot - 0.15, b: C3.end, set: SET_ID, light: "day", blur: 0, sunAz: 136, sunEl: 38,
    kicks: [{ at: B.c3_chot, amp: 0.9, frames: 7 }],
    cast: [
      {
        kind: "mascot",
        pos: [-110, TT.DECK + 0.32, 4.8],
        yaw: -0.45,
        h: 3.2,
        pose: [{ t: B.c3_chot - 0.15, pose: "neutral" }],
        talk: SPOKEN,
        from: B.c3_chot - 0.15,
        to: C3.end,
      },
    ],
    params: (t) => P({ walkOut: 1, balconies: false, flag: "none", paint: "silver", walkHl: 0.85, roadHl: 0.75 * ramp(t, B.c3_xe, 0.3) }),
    cam: [
      { t: B.c3_chot - 0.15, pos: [-146, 13.8, 10.5], look: [-48, 10.8, 1.5], fov: 45, roll: 0.01 },
      { t: C3.end, pos: [-156, 18.0, 22.0], look: [-40, 11.4, 1.0], fov: 46, roll: 0 },
    ],
  },
  // 8. Ch4 10 balconies glowing sequentially over 5 piers
  {
    id: "c4a", a: C4.start, b: B.c4_1995 - 0.15, set: SET_ID, light: "day", blur: 0, sunAz: 105, sunEl: 38,
    cast: [
      {
        kind: "mascot",
        pos: [-33, TT.DECK + 0.32, 4.9],
        yaw: -0.55,
        h: 3.3,
        pose: [{ t: C4.start, pose: "pointing" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_1995 - 0.15,
      },
    ],
    params: (t) => P({
      walkOut: 1,
      balconies: t >= B.c4_muoi,
      paint: "silver",
      balHl: ramp(t, B.c4_muoi, 1.1),
    }),
    cam: [
      { t: C4.start, pos: [-122, 24, 56], look: [-24, TT.DECK + 2, 4.5], fov: 46, roll: -0.02 },
      { t: B.c4_1995 - 0.15, pos: [-66, 16.5, 29], look: [-26, TT.DECK + 1.5, 5.2], fov: 44, roll: 0.01 },
    ],
  },
  // 9. Ch4 1995 removal: paint turns lamxam & all 10 balconies vanish on B.c4_cat
  {
    id: "c4b", a: B.c4_1995 - 0.15, b: C4.end, set: SET_ID, light: "day", blur: 0, sunAz: 92, sunEl: 36,
    kicks: [{ at: B.c4_cat, amp: 1.0, frames: 8 }],
    flashAt: [B.c4_cat],
    cast: [
      {
        kind: "mascot",
        pos: [-26, TT.DECK + 0.32, 4.9],
        yaw: -0.45,
        h: 3.3,
        pose: [{ t: B.c4_1995 - 0.15, pose: "surprised" }, { t: B.c4_cat + 0.4, pose: "shrug_question" }],
        talk: SPOKEN,
        from: B.c4_1995 - 0.15,
        to: C4.end,
      },
    ],
    params: (t) => P({
      walkOut: 1,
      balconies: t < B.c4_cat,
      paint: "lamxam",
      balHl: 0,
    }),
    cam: [
      { t: B.c4_1995 - 0.15, pos: [-62, 16.2, 26], look: [-24, TT.DECK + 1.5, 5.2], fov: 44, roll: 0.01 },
      { t: C4.end, pos: [-54, 15.6, 22], look: [-22, TT.DECK + 1.2, 5.0], fov: 44, roll: -0.02 },
    ],
  },
  // 10. Ch5 August 2017 restoration close-up on half-hexagonal balcony (1.25 m)
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 42, sunEl: 18,
    kicks: [{ at: B.c5_hoi, amp: 0.7, frames: 7 }],
    cast: [
      {
        kind: "mascot",
        pos: [-35, TT.DECK + 0.32, 5.0],
        yaw: -0.55,
        h: 3.2,
        pose: [{ t: C5.start, pose: "magnifying_glass" }, { t: B.c5_baodai, pose: "neutral" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    params: (t) => P({
      walkOut: 1,
      balconies: t >= B.c5_hoi,
      paint: "silver",
      balHl: ramp(t, B.c5_luc - 0.1, 0.7),
    }),
    cam: [
      { t: C5.start, pos: [-58, 14.8, 22], look: [-36, TT.DECK + 1.2, 5.6], fov: 44, roll: 0.02 },
      { t: C5.end + 1, pos: [-52, 14.2, 19], look: [-36, TT.DECK + 1.2, 5.6], fov: 43, roll: -0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep03: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "golden", blur: 0, sunAz: 132, sunEl: 34,
  params: () => P({ walkOut: 1, balconies: true, walkHl: 0.85, balHl: 0.9 }),
  cast: [{ kind: "mascot", pos: [-80, TT.DECK + 0.32, 6.3], yaw: -0.5, h: 3.6, pose: [{ t: 0, pose: "pointing" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-102, 13.8, 17.5], look: [-72, 11.4, 4.4], fov: 46, roll: 0 }],
};

// EP08: 11-shot showcase of Cầu Nguyễn Hoàng (64 golden parasols) & Thuận An estuary bridge with 3D Mèo Mệ on site.
import { NGUYEN_HOANG, NguyenHoangParams, NH } from "../../three/sets/nguyenHoang";
import { THUAN_AN } from "../../three/sets/thuanAn";
import { ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: NguyenHoangParams & SetParams): SetParams => p;
export const NH_ID = NGUYEN_HOANG.id;
export const TA_ID = THUAN_AN.id;
const CURB_Y = NH.DECK + 0.52;
const CURB_Z = NH.W / 2 + 0.2;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: sweeping onto Cầu Nguyễn Hoàng beside golden arches
  {
    id: "c1a", a: 0, b: B.c1_long - 0.15, set: NH_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    params: () => P({ parasolHl: 0.45 }),
    cast: [
      {
        kind: "mascot",
        pos: [-45, CURB_Y, CURB_Z],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: 0, pose: "surprised" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_long - 0.15,
      },
    ],
    cam: [
      { t: 0, pos: [-78, 17, 26], look: [-22, 15, 4], fov: 46, roll: -0.02 },
      { t: B.c1_long - 0.15, pos: [-68, 15.5, 22], look: [-18, 15, 4], fov: 45, roll: 0.01 },
    ],
  },
  // 2. Ch1 "lọng vàng" focus cut
  {
    id: "c1b", a: B.c1_long - 0.15, b: B.c1_bien, set: NH_ID, light: "golden", blur: 0, sunAz: 116, sunEl: 32,
    kicks: [{ at: B.c1_long, amp: 0.75, frames: 6 }],
    params: () => P({ parasolHl: 0.9 }),
    cast: [
      {
        kind: "mascot",
        pos: [-45, CURB_Y, CURB_Z],
        yaw: -0.25,
        h: 3.4,
        pose: [{ t: B.c1_long - 0.15, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c1_long - 0.15,
        to: B.c1_bien,
      },
    ],
    cam: [
      { t: B.c1_long - 0.15, pos: [-72, 15.5, 22], look: [-20, 14.5, 6], fov: 45, roll: 0.01 },
      { t: B.c1_bien, pos: [-66, 14.5, 19], look: [-18, 14, 7], fov: 45, roll: -0.01 },
    ],
  },
  // 3. Ch1 flash-forward to Thuận An sea-estuary viaduct
  {
    id: "c1c", a: B.c1_bien, b: C1.end, set: TA_ID, light: "day", blur: 0, sunAz: 100, sunEl: 38,
    params: () => ({ deckHl: 0.5 }),
    cast: [
      {
        kind: "mascot",
        pos: [-152, 16.85, 5.2],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: B.c1_bien, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c1_bien,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_bien, pos: [-196, 25, 26], look: [-128, 22, 3], fov: 46, roll: 0.01 },
      { t: C1.end, pos: [-186, 23, 22], look: [-122, 22, 3], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Ch2 Nguyễn Hoàng technical showcase (26/3/2025, 380 m x 43 m)
  {
    id: "c2a", a: C2.start, b: B.c2_6lan - 0.9, set: NH_ID, light: "day", blur: 0, sunAz: 110, sunEl: 40,
    kicks: [{ at: B.c2_2025, amp: 0.7, frames: 6 }],
    params: () => P({ parasolHl: 0.25 }),
    cast: [
      {
        kind: "mascot",
        pos: [-45, CURB_Y, CURB_Z],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: C2.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_6lan - 0.9,
      },
    ],
    cam: [
      { t: C2.start, pos: [-76, 18, 28], look: [-24, 14, 3], fov: 46, roll: -0.01 },
      { t: B.c2_6lan - 0.9, pos: [-68, 21, 32], look: [-18, 13, 2], fov: 45, roll: 0.01 },
    ],
  },
  // 5. Ch2 Highlighting all 6 wide traffic lanes
  {
    id: "c2b", a: B.c2_6lan - 0.9, b: C2.end, set: NH_ID, light: "day", blur: 0, sunAz: 114, sunEl: 40,
    params: (t) => P({ laneHl: ramp(t, B.c2_6lan - 0.5, 0.7) }),
    cast: [
      {
        kind: "mascot",
        pos: [-39, CURB_Y, CURB_Z],
        yaw: -0.45,
        h: 3.4,
        pose: [{ t: B.c2_6lan - 0.9, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c2_6lan - 0.9,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_6lan - 0.9, pos: [-76, 22, 34], look: [-24, 12.5, 3], fov: 46, roll: 0.01 },
      { t: C2.end, pos: [-68, 24, 36], look: [-20, 12, 3], fov: 45, roll: -0.01 },
    ],
  },
  // 6. Ch3 Twin soaring arches — "Hạc chầu Thiên Mụ"
  {
    id: "c3a", a: C3.start, b: B.c3_64 - 0.7, set: NH_ID, light: "golden", blur: 0, sunAz: 120, sunEl: 30,
    params: () => P({ parasolHl: 0.3 }),
    cast: [
      {
        kind: "mascot",
        pos: [-45, CURB_Y, CURB_Z],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: C3.start, pose: "pointing" }],
        talk: SPOKEN,
        from: C3.start,
        to: B.c3_64 - 0.7,
      },
    ],
    cam: [
      { t: C3.start, pos: [-74, 15, 24], look: [-18, 17, 4], fov: 46, roll: 0.01 },
      { t: B.c3_64 - 0.7, pos: [-66, 14.5, 21], look: [-14, 17.5, 4], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch3 Wave illumination across all 64 golden parasols
  {
    id: "c3b", a: B.c3_64 - 0.7, b: C3.end, set: NH_ID, light: "golden", blur: 0, sunAz: 124, sunEl: 28,
    params: (t) => P({ parasolHl: ramp(t, B.c3_64 - 0.4, 1.3) }),
    cast: [
      {
        kind: "mascot",
        pos: [-37.5, CURB_Y, CURB_Z],
        yaw: -0.3,
        h: 3.4,
        pose: [{ t: B.c3_64 - 0.7, pose: "neutral" }, { t: B.c3_64, pose: "pointing" }],
        talk: SPOKEN,
        from: B.c3_64 - 0.7,
        to: C3.end,
      },
    ],
    cam: [
      { t: B.c3_64 - 0.7, pos: [-68, 15.5, 23], look: [-14, 14.5, 6], fov: 45, roll: 0 },
      { t: C3.end, pos: [-58, 14.5, 19], look: [-8, 14.5, 6], fov: 45, roll: 0.01 },
    ],
  },
  // 8. Ch4 Thuận An cable-stayed sea-estuary viaduct approach
  {
    id: "c4a", a: C4.start, b: B.c4_236 - 0.5, set: TA_ID, light: "golden", blur: 0, sunAz: 92, sunEl: 26,
    params: () => ({ deckHl: 0.25 }),
    cast: [
      {
        kind: "mascot",
        pos: [-152, 16.85, 5.2],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: C4.start, pose: "pointing" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_236 - 0.5,
      },
    ],
    cam: [
      { t: C4.start, pos: [-196, 25, 26], look: [-128, 22, 3], fov: 47, roll: -0.01 },
      { t: B.c4_236 - 0.5, pos: [-186, 26, 28], look: [-132, 22.5, 3], fov: 46, roll: 0.01 },
    ],
  },
  // 9. Ch4 2.36 km 4-lane deck highlight & 30/4/2026 technical opening milestone
  {
    id: "c4b", a: B.c4_236 - 0.5, b: C4.end, set: TA_ID, light: "golden", blur: 0, sunAz: 98, sunEl: 24,
    kicks: [{ at: B.c4_236, amp: 0.85, frames: 7 }],
    params: (t) => ({ deckHl: ramp(t, B.c4_236 - 0.2, 0.7) }),
    cast: [
      {
        kind: "mascot",
        pos: [-150, 16.85, 5.2],
        yaw: -0.3,
        h: 3.5,
        pose: [{ t: B.c4_236 - 0.5, pose: "neutral" }],
        talk: SPOKEN,
        from: B.c4_236 - 0.5,
        to: C4.end,
      },
    ],
    cam: [
      { t: B.c4_236 - 0.5, pos: [-194, 28, 34], look: [-128, 22, 4], fov: 47, roll: 0 },
      { t: C4.end, pos: [-188, 31, 40], look: [-134, 22, 4], fov: 47, roll: -0.01 },
    ],
  },
  // 10. Ch5 Golden sunset reflection: modern Huế infrastructure honoring heritage
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: NH_ID, light: "golden", blur: 0, sunAz: 42, sunEl: 22,
    kicks: [{ at: B.c5_chot, amp: 0.7, frames: 6 }],
    params: () => P({ parasolHl: 1 }),
    cast: [
      {
        kind: "mascot",
        pos: [-45, CURB_Y, CURB_Z],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: C5.start, pose: "neutral" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    cam: [
      { t: C5.start, pos: [-76, 17.5, 28], look: [-18, 15.5, 3], fov: 46, roll: 0.01 },
      { t: C5.end + 1, pos: [-70, 16.5, 25], look: [-14, 15.5, 3], fov: 45, roll: -0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep08: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: NH_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 32,
  params: () => P({ parasolHl: 1 }),
  cast: [{ kind: "mascot", pos: [-45, CURB_Y, CURB_Z], yaw: -0.35, h: 3.6, pose: [{ t: 0, pose: "pointing" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-78, 17, 28], look: [-18, 15.5, 4], fov: 46, roll: 0 }],
};

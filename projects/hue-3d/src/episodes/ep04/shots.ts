// EP04: 10-shot 3D drama of 3 north-bank collapses (1904, 1946, 1968) with 3D Mèo Mệ observing from south bank.
// World axes: +x = North (tả ngạn, spans 3..6), -x = South (spans 1..2).
import { TT } from "../../three/sets/truongTien";
import { clamp01, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { Ep04BridgeParams, SET_ID } from "./set";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: Ep04BridgeParams & SetParams): SetParams => p;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Ch1 Hook: high sweep across 6-span Trường Tiền bridge
  {
    id: "c1a", a: 0, b: B.c1_nam - 0.15, set: SET_ID, light: "golden", blur: 0, sunAz: 110, sunEl: 34,
    kicks: [{ at: B.c1_ba, amp: 0.85, frames: 7 }],
    params: (t) => P({ northBand: ramp(t, B.c1_bac - 0.1, 0.5), flag: "vn" }),
    cast: [
      {
        kind: "mascot",
        pos: [-22, TT.DECK + 0.32, 4.9],
        yaw: -0.35,
        h: 3.5,
        pose: [{ t: 0, pose: "surprised" }, { t: B.c1_bac, pose: "pointing" }],
        talk: SPOKEN,
        from: 0,
        to: B.c1_nam - 0.15,
      },
    ],
    cam: [
      { t: 0, pos: [-78, 30, 96], look: [-8, 11, 1], fov: 46, roll: -0.02 },
      { t: B.c1_nam - 0.15, pos: [-72, 20, 50], look: [-8, 10, 2], fov: 45, roll: 0.01 },
    ],
  },
  // 2. Ch1 contrast: south spans 1-2 intact vs 4 north-bank spans glowing red
  {
    id: "c1b", a: B.c1_nam - 0.15, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 102, sunEl: 36,
    kicks: [{ at: B.c1_hoi, amp: 0.75, frames: 6 }],
    params: () => P({ northBand: 1, hl: { 1: "#2f8a4f", 2: "#2f8a4f" }, flag: "vn" }),
    cast: [
      {
        kind: "mascot",
        pos: [-12, TT.DECK + 0.32, 4.9],
        yaw: -0.35,
        h: 3.5,
        pose: [{ t: B.c1_nam - 0.15, pose: "shrug_question" }],
        talk: SPOKEN,
        from: B.c1_nam - 0.15,
        to: C1.end,
      },
    ],
    cam: [
      { t: B.c1_nam - 0.15, pos: [-68, 20, 46], look: [10, 10, 1], fov: 46, roll: 0.02 },
      { t: C1.end, pos: [-44, 30, 86], look: [8, 10.5, 1], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Ch2 1904 Giáp Thìn Storm (1900 inside trusses): hurricane collapse of north spans 3..6
  {
    id: "c2a", a: C2.start, b: B.c2_minhhoa - 0.15, set: SET_ID, light: "storm", blur: 0, sunAz: 45, sunEl: 16,
    kicks: [{ at: B.c2_cuon, amp: 1.4, frames: 9 }],
    flashAt: [B.c2_cuon],
    params: (t) => P({
      walk: "inside", balconies: false, paint: "grey", flag: "none", rain: 1,
      collapse: t >= B.c2_cuon ? { spans: [3, 4, 5, 6], k: clamp01((t - B.c2_cuon) / 0.9) } : undefined,
      northBand: 0.35,
    }),
    cast: [
      {
        kind: "mascot",
        pos: [-42, TT.DECK + 0.32, 3.2],
        yaw: -0.45,
        h: 3.0,
        pose: [{ t: C2.start, pose: "pointing" }, { t: B.c2_cuon, pose: "surprised" }],
        talk: SPOKEN,
        from: C2.start,
        to: B.c2_minhhoa - 0.15,
      },
    ],
    cam: [
      { t: C2.start, pos: [-92, 21, 38], look: [-22, 9.5, 1], fov: 46, roll: 0.02 },
      { t: B.c2_minhhoa - 0.15, pos: [-82, 15.5, 28], look: [-20, 9, 1], fov: 45, roll: -0.02 },
    ],
  },
  // 4. Ch2 low water-level perspective showing north spans plunged into river (illustrative note)
  {
    id: "c2b", a: B.c2_minhhoa - 0.15, b: C2.end, set: SET_ID, light: "storm", blur: 1, sunAz: 55, sunEl: 18,
    params: () => P({
      walk: "inside", balconies: false, paint: "grey", flag: "none", rain: 0.85,
      collapse: { spans: [3, 4, 5, 6], k: 1 },
      northBand: 0.45,
    }),
    cast: [
      {
        kind: "mascot",
        pos: [-42, TT.DECK + 0.32, 3.2],
        yaw: -0.4,
        h: 3.0,
        pose: [{ t: B.c2_minhhoa - 0.15, pose: "magnifying_glass" }],
        talk: SPOKEN,
        from: B.c2_minhhoa - 0.15,
        to: C2.end,
      },
    ],
    cam: [
      { t: B.c2_minhhoa - 0.15, pos: [-86, 14, 36], look: [-22, 8.2, 0], fov: 45, roll: -0.02 },
      { t: C2.end, pos: [-80, 16, 48], look: [-26, 8.2, 0], fov: 45, roll: 0.01 },
    ],
  },
  // 5. Ch3 1946 wartime blast on north spans 4..5
  {
    id: "c3a", a: C3.start, b: B.c3_bac - 0.15, set: SET_ID, light: "storm", blur: 0, sunAz: 72, sunEl: 20,
    kicks: [{ at: B.c3_no, amp: 1.8, frames: 10 }],
    flashAt: [B.c3_no],
    params: (t) => P({
      paint: "silver", flag: "none",
      collapse: t >= B.c3_no ? { spans: [4, 5], k: clamp01((t - B.c3_no) / 0.75) } : undefined,
      northBand: 0.45,
    }),
    fx: [{ kind: "burst", at: B.c3_no, pos: [40, 12, 0], size: 12, dur: 0.45 }],
    cast: [
      {
        kind: "mascot",
        pos: [-18, TT.DECK + 0.32, 4.9],
        yaw: -0.35,
        h: 3.4,
        pose: [{ t: C3.start, pose: "pointing" }, { t: B.c3_no, pose: "surprised" }],
        talk: SPOKEN,
        from: C3.start,
        to: B.c3_bac - 0.15,
      },
    ],
    cam: [
      { t: C3.start, pos: [-68, 19, 44], look: [2, 10, 0], fov: 46, roll: -0.02 },
      { t: B.c3_bac - 0.15, pos: [-56, 16, 36], look: [4, 9.5, 0], fov: 44, roll: 0.01 },
    ],
  },
  // 6. Ch3 contrasting the 40-year recurring north-bank vulnerability
  {
    id: "c3b", a: B.c3_bac - 0.15, b: C3.end, set: SET_ID, light: "storm", blur: 0, sunAz: 82, sunEl: 22,
    params: () => P({ paint: "silver", flag: "none", collapse: { spans: [4, 5], k: 1 }, northBand: 0.75 }),
    cast: [
      {
        kind: "mascot",
        pos: [-16, TT.DECK + 0.32, 4.9],
        yaw: -0.3,
        h: 3.4,
        pose: [{ t: B.c3_bac - 0.15, pose: "shrug_question" }],
        talk: SPOKEN,
        from: B.c3_bac - 0.15,
        to: C3.end,
      },
    ],
    cam: [
      { t: B.c3_bac - 0.15, pos: [-78, 17, 38], look: [-10, 10, 2], fov: 45, roll: 0.02 },
      { t: C3.end, pos: [-64, 24, 62], look: [4, 10, 0], fov: 45, roll: -0.01 },
    ],
  },
  // 7. Ch4 Tết Mậu Thân 1968 night scene — citing VnExpress 7/2/1968 & archival review
  {
    id: "c4a", a: C4.start, b: B.c4_tuoitre - 0.15, set: SET_ID, light: "night", blur: 1,
    params: () => P({ paint: "grey", lights: true, northBand: 0.35 }),
    cast: [
      {
        kind: "mascot",
        pos: [-36, TT.DECK + 0.32, 4.9],
        yaw: -0.45,
        h: 3.3,
        pose: [{ t: C4.start, pose: "reading_archive" }],
        talk: SPOKEN,
        from: C4.start,
        to: B.c4_tuoitre - 0.15,
      },
    ],
    cam: [
      { t: C4.start, pos: [-76, 15.5, 24], look: [-28, 10, 2], fov: 45, roll: 0.02 },
      { t: B.c4_tuoitre - 0.15, pos: [-64, 14.2, 18], look: [-18, 9.8, 1.5], fov: 44, roll: 0 },
    ],
  },
  // 8. Ch4 23:00 Tuổi Trẻ witness account — illustrative pier #3 ring & span 4 collapse
  {
    id: "c4b", a: B.c4_tuoitre - 0.15, b: C4.end, set: SET_ID, light: "night", blur: 2,
    kicks: [{ at: B.c4_nhip4, amp: 1.5, frames: 9 }],
    flashAt: [B.c4_nhip4],
    params: (t) => P({
      paint: "grey", lights: true,
      pierRing: ramp(t, B.c4_tru3 - 0.1, 0.35),
      collapse: t >= B.c4_nhip4 ? { spans: [4], k: clamp01((t - B.c4_nhip4) / 0.7) } : undefined,
    }),
    cast: [
      {
        kind: "mascot",
        pos: [-20, TT.DECK + 0.32, 4.9],
        yaw: -0.35,
        h: 3.3,
        pose: [{ t: B.c4_tuoitre - 0.15, pose: "pointing" }, { t: B.c4_nhip4, pose: "surprised" }],
        talk: SPOKEN,
        from: B.c4_tuoitre - 0.15,
        to: C4.end,
      },
    ],
    cam: [
      { t: B.c4_tuoitre - 0.15, pos: [-62, 18.5, 44], look: [-2, 9.0, 0], fov: 45, roll: 0.01 },
      { t: C4.end, pos: [-54, 16, 36], look: [-4, 8.6, 0], fov: 44, roll: -0.02 },
    ],
  },
  // 9. Ch5 Open question & chronological recap (1904 · 1946 · 1968)
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 95, sunEl: 32,
    kicks: [{ at: B.c5_chua, amp: 0.8, frames: 6 }],
    params: () => P({ northBand: 0.6, paint: "silver", flag: "vn" }),
    cast: [
      {
        kind: "mascot",
        pos: [0, TT.DECK + 0.32, 6.2],
        yaw: -0.25,
        h: 3.4,
        pose: [{ t: C5.start, pose: "shrug_question" }],
        talk: SPOKEN,
        from: C5.start,
        to: C5.end + 1,
      },
    ],
    cam: [
      { t: C5.start, pos: [-54, 22, 62], look: [10, 11, 1], fov: 46, roll: 0.02 },
      { t: C5.end + 1, pos: [-38, 19, 48], look: [12, 10.5, 1], fov: 45, roll: -0.01 },
    ],
  },
];

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep04: no shot "${id}"`);
  return s;
};

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "storm", blur: 0, sunAz: 65, sunEl: 20,
  params: () => P({ northBand: 0.65, rain: 0.9, collapse: { spans: [4, 5], k: 0.85 } }),
  cast: [{ kind: "mascot", pos: [-46, TT.DECK + 0.32, 5.2], yaw: -0.25, h: 3.6, pose: [{ t: 0, pose: "shrug_question" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-82, 16.0, 27], look: [-22, 10.2, 2.2], fov: 47, roll: 0 }],
};

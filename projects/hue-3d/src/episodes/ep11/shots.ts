// EP11 v5: cutaway inside Tháp Phước Duyên — spiral stairs stop at tier 6, removable wooden ladder to tier 7, 3-party security.
import { meoWith } from "../../three/actors";
import { THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { clamp01, ramp, SetParams, ShotSpec, type V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_LADDER } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, GY = TM.HILL_Y + 0.07;
const P = (p: ThienMuParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;
/** Mèo Mệ stands left of the tower base, whole figure (hat to feet) inside the frame in every wide shot */
const CAT: V3 = [-4.6, GY, -1.6];

const K_CUT = B.c1_cut - 0.08;
const K_HOI = say("Xây cả") - 0.12;
const K_T7 = B.c3_tang7 - 0.15;
const K_LV = say("Cũng theo lời kể") - 0.12;
const K_CHOT = say("Không phải") - 0.1;

export const SHOTS: readonly ShotSpec[] = [
  { // 1. exterior hero establishing shot of Tháp Phước Duyên (spire clear below title)
    id: "c1a", a: 0, b: K_CUT, set: S, light: "day", sunAz: -142, sunEl: 26, blur: 0,
    params: () => P({ era: "now", dinh: false }),
    cast: [meo(0, K_CUT, CAT, [[0, "pointing"], [B.c1_bay - 0.1, "surprised"]], { turn: 0.25, h: 2.6 })],
    cam: [
      { t: 0, pos: [4.2, 16.0, 28.5], look: [0, 22.7, -8], fov: 50 },
      { t: K_CUT, pos: [2.8, 16.6, 27.5], look: [0, 22.4, -8], fov: 50 },
    ],
  },
  { // 2. cutaway reveal: spiral stairs climb 1→6 and stop, ladder drops in on beat
    id: "c1b", a: K_CUT, b: K_HOI, set: S, light: "day", sunAz: -146, sunEl: 24, blur: 0, focus: [0, 22.8, -8],
    params: (t) => P({
      era: "now",
      dinh: false,
      cut: true,
      cutStairGlow: ramp(t, B.c1_cut, 1.35),
      cutLadder: t < T_LADDER[0] ? 0 : clamp01((t - T_LADDER[0]) / 0.45),
      cutLit: 7,
      cutTopGlow: ramp(t, B.c1_thang, 0.5) * 0.45,
    }),
    kicks: [{ at: B.c1_sau, amp: 0.85, frames: 6 }, { at: B.c1_thang, amp: 0.9, frames: 6 }],
    cam: [
      { t: K_CUT, pos: [3.2, 20.5, 19.2], look: [0, 23.1, -8], fov: 48 },
      { t: B.c1_sau, pos: [2.6, 22.8, 15.6], look: [-0.3, 24.8, -8], fov: 46 },
      { t: K_HOI, pos: [2.2, 23.6, 13.2], look: [-0.3, 25.5, -8], fov: 46 },
    ],
  },
  { // 3. Mèo Mệ asks why tier 7 has no fixed staircase (21 m height line, entire tower clear below title!)
    id: "c1c", a: K_HOI, b: C1.end, set: S, light: "day", sunAz: -140, sunEl: 24, blur: 0,
    params: () => P({ era: "now", dinh: false, cut: true, cutLadder: 0, cutStairGlow: 1, cutLit: 7, cutTopGlow: 0.35 }),
    cast: [meo(K_HOI, C1.end, CAT, [[0, "neutral"], [B.c1_hoi - 0.12, "shrug_question"]], { turn: 0.2, h: 2.6 })],
    cam: [
      { t: K_HOI, pos: [2.4, 18.6, 30.8], look: [0, 23.9, -8], fov: 50 },
      { t: C1.end, pos: [3.0, 18.9, 30.2], look: [0, 23.9, -8], fov: 50 },
    ],
  },
  { // 4. 1844 Từ Nhân, later renamed Phước Duyên, orbiting the 8-sided exterior GLB tower (clean sky headroom)
    id: "c2a", a: C2.start, b: C2.end, set: S, light: "golden", sunAz: 132, sunEl: 22, blur: 0,
    params: (t) => P({ era: "now", dinh: false, towerLit: clamp01((t - B.c2_vesau) / 1.0) * 7 }),
    cam: [
      { t: C2.start, pos: [-17.2, 19.5, 21.5], look: [0, 25.4, -8], fov: 54 },
      { t: B.c2_phuocduyen, pos: [0.6, 20.5, 28.0], look: [0, 25.2, -8], fov: 54 },
      { t: B.c2_batgiac, pos: [16.0, 25.8, 19.5], look: [0, 26.3, -8], fov: 54 },
      { t: C2.end, pos: [18.8, 27.6, 15.5], look: [0, 26.6, -8], fov: 54 },
    ],
  },
  { // 5. cutaway tiers 1→7 lighting up one by one (Quá Khứ Thất Phật)
    id: "c3a", a: C3.start, b: K_T7, set: S, light: "golden", sunAz: -146, sunEl: 22, blur: 0, focus: [0, 20, -8],
    params: (t) => P({
      era: "now",
      dinh: false,
      cut: true,
      cutLadder: 0,
      cutStairGlow: 0,
      cutLit: clamp01((t - (B.c3_thatphat - 0.1)) / 1.65) * 7,
      cutTopGlow: 0,
    }),
    cam: [
      { t: C3.start, pos: [3.0, 17.8, 25.5], look: [0, 22.7, -8], fov: 48 },
      { t: B.c3_thatphat, pos: [2.6, 20.2, 25.8], look: [0, 25.4, -8], fov: 49 },
      { t: K_T7, pos: [2.0, 23.6, 22.4], look: [0, 27.3, -8], fov: 48 },
    ],
  },
  { // 6. tight heroic push-in on tier 7 (the golden statue of the legend — crown clear below title!)
    id: "c3b", a: K_T7, b: C3.end, set: S, light: "golden", sunAz: -148, sunEl: 20, blur: 0, focus: [0, 27.3, -8.8],
    params: (t) => P({
      era: "now",
      dinh: false,
      cut: true,
      cutLadder: 0,
      cutLit: 7,
      cutTopGlow: ramp(t, B.c3_tuong - 0.15, 0.9),
    }),
    cam: [
      { t: K_T7, pos: [1.8, 27.4, 9.2], look: [0, 29.2, -8.4], fov: 45 },
      { t: C3.end, pos: [1.0, 27.8, 7.2], look: [0, 29.3, -8.6], fov: 44 },
    ],
  },
  { // 7. wide cutaway diagram: 3-party security (Chánh tổng T1, Bộ Lễ T7, Bộ Công ladder 6→7)
    id: "c4a", a: C4.start, b: K_LV, set: S, light: "day", sunAz: -144, sunEl: 26, blur: 0,
    params: (t) => P({
      era: "now",
      dinh: false,
      cut: true,
      cutLit: 7,
      cutStairGlow: ramp(t, B.c4_giu, 0.9),
      cutLadder: t < T_LADDER[1] ? 0 : ramp(t, T_LADDER[1], 0.6) * 0.85,
      cutTopGlow: ramp(t, B.c4_bole, 0.5) * 0.45,
    }),
    kicks: [
      { at: B.c4_chanhtong, amp: 0.7, frames: 5 },
      { at: B.c4_bole, amp: 0.7, frames: 5 },
      { at: B.c4_bocong, amp: 0.85, frames: 6 },
    ],
    cam: [
      { t: C4.start, pos: [2.0, 21.8, 27.2], look: [0, 22.4, -8], fov: 50 },
      { t: B.c4_bocong, pos: [2.4, 22.4, 25.6], look: [0, 22.8, -8], fov: 50 },
      { t: K_LV, pos: [2.6, 22.8, 24.6], look: [0, 23.0, -8], fov: 50 },
    ],
  },
  { // 8. all three sides present: ladder locks cleanly into tier 6→7, golden sanctuary opens (spire clear below title!)
    id: "c4b", a: K_LV, b: C4.end, set: S, light: "golden", sunAz: -146, sunEl: 24, blur: 0, focus: [0, 26.2, -8.5],
    params: (t) => P({
      era: "now",
      dinh: false,
      cut: true,
      cutLit: 7,
      cutStairGlow: 0,
      cutLadder: clamp01((t - T_LADDER[2]) / 0.55),
      cutTopGlow: 0.25 + 0.75 * ramp(t, B.c4_mocua - 0.35, 0.7),
    }),
    kicks: [{ at: B.c4_mocua, amp: 0.85, frames: 7 }],
    cam: [
      { t: K_LV, pos: [2.2, 26.2, 16.8], look: [0, 28.4, -8.2], fov: 47 },
      { t: C4.end, pos: [1.2, 27.0, 14.0], look: [0, 28.8, -8.4], fov: 46 },
    ],
  },
  { // 9. closing shot part 1: outer shell closed again, looking up at tier 7
    id: "c5a", a: C5.start, b: K_CHOT, set: S, light: "day", sunAz: -140, sunEl: 28, blur: 0,
    params: () => P({ era: "now", dinh: false }),
    cam: [
      { t: C5.start, pos: [3.2, 14.6, 22.8], look: [0, 23.0, -8], fov: 50 },
      { t: K_CHOT, pos: [2.8, 16.2, 25.8], look: [0, 24.2, -8], fov: 49 },
    ],
  },
  { // 10. closing payoff: Mèo Mệ waves in front of the full tower (spire clear below text!)
    id: "c5b", a: K_CHOT, b: END, set: S, light: "day", sunAz: -140, sunEl: 26, blur: 0,
    params: () => P({ era: "now", dinh: false }),
    cast: [meo(K_CHOT, END, CAT, [[0, "pointing"], [B.c5_okhoa, "neutral"]], { turn: 0.25, h: 2.6 })],
    cam: [
      { t: K_CHOT, pos: [3.6, 17.6, 31.5], look: [0, 24.0, -8], fov: 50 },
      { t: END, pos: [4.2, 18.2, 33.0], look: [0, 24.0, -8], fov: 50 },
    ],
  },
];

export const COVER_SHOT: ShotSpec = { // whole tower under the title, Mèo Mệ in front; no glow disc or stair dots: on a still they read as stray blobs
  id: "cover", a: 0, b: 1, set: S, light: "day", sunAz: -146, sunEl: 24, blur: 0,
  params: () => P({ era: "now", dinh: false, cut: true, cutLadder: 1, cutStairGlow: 0, cutLit: 7, cutTopGlow: 0 }),
  cast: [meo(0, 9, [-5.4, GY, 9.0], "surprised", { turn: 0.25, h: 4.9 })],
  cam: [{ t: 0, pos: [-2.0, 12.6, 36.0], look: [-2.0, 27.4, -8], fov: 58 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

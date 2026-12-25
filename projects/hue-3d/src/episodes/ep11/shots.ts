// EP11: three relics behind the tower. The bell of 1710 (x = 18) and the turtle with its stele (x = -18) stand in the two
// six-sided pavilions; the Austin stands in its shelter near the back. The sentence about 1963 shows the car only.
import { meoWith, nguoi } from "../../three/actors";
import { hillY, THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { clamp01, ramp, SetParams, ShotSpec, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_CAR, T_CHARS, T_TOSS } from "./counts";
import { STREET, type StreetParams } from "./set";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, GY = TM.HILL_Y + 0.07, FY = TM.HILL_Y + TM.FLOOR;
const P = (p: ThienMuParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;

const K1 = say("Con số") - 0.13, K2 = say("Người ta kể") - 0.13, K3 = say("Chuông cao") - 0.12, K4 = say("Giờ chuông") - 0.12, K5 = say("trên lưng") - 0.1, K6 = say("Bia khắc") - 0.13, K7 = say("Cả chuông") - 0.13, K8 = say("Đó là chiếc") - 0.13, K9 = say("Năm một nghìn chín") - 0.13, K10 = say("Một năm sau") - 0.13, K11 = say("Nên chụp") - 0.13, K12 = say("bạn nhớ") - 0.1;
/** the crowd round the vat: the places from which the pieces of gold fly */
const ring = (i: number, R = 5.2): V3 => { const a = (i * 2.399) % 6.283; return [Math.sin(a) * R, hillY(Math.sin(a) * R, TM.VAT[2] + Math.cos(a) * R * 0.9) + 0.02, TM.VAT[2] + Math.cos(a) * R * 0.9]; };

export const SHOTS: readonly ShotSpec[] = [
  { // 1. the bell and a wrong number
    id: "c1a", a: 0, b: K1, set: S, light: "day", sunAz: -145, sunEl: 20,
    params: () => P({ era: "now" }),
    cast: [meo(0, K1, [16.65, FY, -24.7], [[0, "pointing"], [B.c1_sai - 0.1, "surprised"]], { turn: 0.3, h: 1.75 })],
    kicks: [{ at: B.c1_sai, amp: 1.0, frames: 7 }],
    cam: [{ t: 0, pos: [19.9, 11.6, -16.6], look: [17.1, 11.9, -27], fov: 46 }, { t: K1, pos: [19.3, 11.4, -17.8], look: [17.15, 11.8, -27], fov: 46 }],
  },
  { // 2. the number is cut in the bronze, in the old pound
    id: "c1b", a: K1, b: C1.end, set: S, light: "day", sunAz: -150, sunEl: 20, focus: [18, 11.3, -26.4],
    params: (t) => P({ era: "now", bellInk: ramp(t, B.c1_khac - 0.05, 0.35) }),
    cam: [{ t: K1, pos: [18.5, 11.5, -19.9], look: [18, 12.0, -27], fov: 44 }, { t: C1.end, pos: [18.1, 11.4, -21.2], look: [18, 11.95, -27], fov: 44 }],
  },
  { // 3. its pavilion and its name
    id: "c2a", a: C2.start, b: K2, set: S, light: "day", sunAz: -146, sunEl: 18,
    params: () => P({ era: "now" }),
    cast: [nguoi(1, C2.start, K2, [15.2, GY, -20.4], { yaw: 2.6 }), nguoi(4, C2.start, K2, [14.2, GY, -20.0], { yaw: 2.4 })],
    cam: [{ t: C2.start, pos: [22.6, 11.0, -10.4], look: [17.6, 13.6, -27], fov: 50 }, { t: K2, pos: [20.4, 11.1, -13.6], look: [17.8, 13.0, -27], fov: 48 }],
  },
  { // 4. the casting of 1710 as people tell it
    id: "c2b", a: K2, b: K3, set: S, light: "golden", sunAz: 130, sunEl: 24,
    params: () => P({ era: "old", vat: true, toss: T_TOSS }),
    cast: [...[1, 2, 3, 4, 5].map((i) => nguoi([0, 1, 100, 3, 102, 4][i], K2, K3, ring(i), { yaw: Math.atan2(-ring(i)[0], TM.VAT[2] - ring(i)[2]), mode: i % 2 ? "cheer" : "work", expr: "grin", scale: 1.1 }))],
    cam: [{ t: K2, pos: [2.4, 15.0, 23.5], look: [0, 11.9, 2.4], fov: 56 }, { t: K3, pos: [1.4, 14.4, 21.4], look: [0, 11.7, 2.6], fov: 55 }],
  },
  { // 5. how big: next to a grown man, and across the mouth
    id: "c2c", a: K3, b: K4, set: S, light: "day", sunAz: -150, sunEl: 20, focus: [18, 11.2, -26.6],
    params: () => P({ era: "now" }),
    cast: [nguoi(119, K3, K4, [16.6, FY, -26.1], { yaw: 0.35, expr: "grin" })],
    cam: [{ t: K3, pos: [18.2, 11.4, -18.0], look: [17.55, 11.7, -27], fov: 47 }, { t: K4, pos: [18.0, 11.3, -18.7], look: [17.55, 11.6, -27], fov: 47 }],
  },
  { // 6. kept, no longer struck
    id: "c2d", a: K4, b: C2.end, set: S, light: "day", sunAz: 146, sunEl: 20,
    params: () => P({ era: "now" }),
    cast: [meo(K4, C2.end, [16.5, FY, -25.0], [[0, "neutral"], [B.c2_khongdanh - 0.05, "shrug_question"]], { turn: 0.3, h: 1.75 })],
    cam: [{ t: K4, pos: [17.2, 11.5, -17.2], look: [17.5, 12.0, -27], fov: 46 }, { t: C2.end, pos: [17.4, 11.4, -18.0], look: [17.5, 11.9, -27], fov: 46 }],
  },
  { // 7. the stone turtle, seen from the side
    id: "c3a", a: C3.start, b: K5, set: S, light: "day", sunAz: 140, sunEl: 22, focus: [-17.4, 10.3, -27],
    params: () => P({ era: "now" }),
    cam: [{ t: C3.start, pos: [-10.4, 11.9, -22.4], look: [-17.7, 11.5, -27.3], fov: 46 }, { t: K5, pos: [-11.5, 11.5, -23.2], look: [-17.7, 11.3, -27.3], fov: 45 }],
  },
  { // 8. up from the head of the turtle to the stele on its back
    id: "c3b", a: K5, b: K6, set: S, light: "day", sunAz: -146, sunEl: 22, focus: [-18, 11.6, -27],
    params: () => P({ era: "now" }),
    cam: [{ t: K5, pos: [-15.9, 10.7, -20.4], look: [-18, 10.7, -26.8], fov: 46 }, { t: B.c3_bia + 0.35, pos: [-16.2, 11.5, -20.0], look: [-18, 12.4, -27.4], fov: 46 }, { t: K6, pos: [-16.5, 11.6, -20.2], look: [-18, 12.45, -27.4], fov: 46 }],
  },
  { // 9. twenty-five columns of fifty characters
    id: "c3c", a: K6, b: K7, set: S, light: "day", sunAz: -150, sunEl: 22, focus: [-18, 12.2, -27.4],
    params: (t) => P({ era: "now", chars: clamp01((t - T_CHARS[0]) / (T_CHARS[1] - T_CHARS[0])) }),
    cam: [{ t: K6, pos: [-17.3, 12.1, -20.8], look: [-18, 12.75, -27.5], fov: 44 }, { t: K7, pos: [-17.6, 12.1, -21.8], look: [-18, 12.7, -27.5], fov: 44 }],
  },
  { // 10. both pavilions, left and right behind the tower
    id: "c3d", a: K7, b: C3.end, set: S, light: "day", sunAz: 140, sunEl: 36,
    params: () => P({ era: "now" }),
    cam: [{ t: K7, pos: [16, 47, 74], look: [0, 15.5, -20], fov: 41 }, { t: C3.end, pos: [10, 45, 72], look: [0, 15.5, -20], fov: 40.5 }],
  },
  { // 11. what is a car doing in a pagoda
    id: "c4a", a: C4.start, b: K8, set: S, light: "day", sunAz: -152, sunEl: 30, focus: (t) => (t < T_CAR[0] + 0.2 ? [-20.9, 10.4, -86] : [-27, 10.2, -92]),
    params: () => P({ era: "now" }),
    cast: [meo(C4.start, K8, [-20.9, GY, -86.2], [[0, "neutral"], [B.c4_ngo - 0.08, "surprised"], [B.c4_oto, "pointing"]], { turn: 0.15, h: 1.9 })],
    fx: [{ kind: "stars", at: B.c4_oto, pos: [-27, 12.4, -91], size: 3 }],
    cam: [{ t: C4.start, pos: [-18.9, 10.9, -77.6], look: [-20.8, 10.9, -87], fov: 42 }, { t: T_CAR[0], pos: [-19.0, 10.9, -77.8], look: [-20.9, 10.9, -87], fov: 42 }, { t: B.c4_oto + 0.1, pos: [-19.3, 11.3, -76.0], look: [-23.9, 11.0, -91], fov: 54 }, { t: K8, pos: [-19.4, 11.3, -76.3], look: [-23.9, 11.0, -91], fov: 54 }],
  },
  { // 12. the Austin and its number plate
    id: "c4b", a: K8, b: K9, set: S, light: "day", sunAz: 146, sunEl: 24, focus: [-27, 10, -91.6],
    params: () => P({ era: "now" }),
    cam: [{ t: K8, pos: [-22.2, 10.8, -83.6], look: [-27, 10.35, -93], fov: 44 }, { t: B.c4_bien - 0.5, pos: [-22.9, 10.6, -84.4], look: [-27, 10.3, -92.8], fov: 43 }, { t: B.c4_bien + 0.25, pos: [-26.3, 9.95, -86.9], look: [-27, 9.85, -91.4], fov: 40 }, { t: K9, pos: [-26.4, 9.9, -87.3], look: [-27, 9.82, -91.4], fov: 39 }],
  },
  { // 13. 1963: the car alone on its way
    id: "c4c", a: K9, b: K10, set: STREET.id, light: "day", sunAz: 160, sunEl: 48, focus: [1.75, 1, -6], xfade: 0.35,
    params: (t) => ({ drive: (t - K9) / (K10 - K9) } satisfies StreetParams),
    cam: [{ t: K9, pos: [-1.0, 2.0, 13.5], look: [1.1, 2.7, -8], fov: 52 }, { t: K10, pos: [-0.6, 3.2, 10.5], look: [0.9, 5.2, -30], fov: 46 }],
  },
  { // 14. a year later it is back in Huế
    id: "c4d", a: K10, b: C4.end, set: S, light: "day", sunAz: 150, sunEl: 20, focus: [-27, 10, -92], xfade: 0.35,
    params: () => P({ era: "now" }),
    cam: [{ t: K10, pos: [-31.2, 11.2, -80.0], look: [-27, 11.0, -93], fov: 47 }, { t: C4.end, pos: [-29.6, 11.0, -81.2], look: [-27, 11.0, -93], fov: 46 }],
  },
  { // 15. from above: all three lie behind the tower
    id: "c5a", a: C5.start, b: K11, set: S, light: "day", sunAz: -145, sunEl: 40,
    params: () => P({ era: "now" }),
    cam: [{ t: C5.start, pos: [50, 70, 52], look: [-8, 12, -42], fov: 48 }, { t: K11, pos: [42, 71, 54], look: [-8, 12, -42], fov: 47 }],
  },
  { // 16. the usual photograph before the tower
    id: "c5b", a: K11, b: K12, set: S, light: "day", sunAz: -140, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [nguoi(119, K11, K12, [-0.55, GY, 8.6], { mode: "cheer", expr: "laugh", yaw: 0.05, scale: 1.1 }), nguoi(120, K11, K12, [0.5, GY, 8.7], { expr: "laugh", yaw: -0.1, scale: 1.1 })],
    fx: [{ kind: "ring", at: say("chụp hình"), pos: [0, 11.2, 9], size: 2.2 }], flashAt: [say("chụp hình") + 0.12],
    cam: [{ t: K11, pos: [-0.6, 10.7, 17.6], look: [-0.2, 16.0, -6], fov: 62 }, { t: K12, pos: [-0.4, 10.7, 16.6], look: [-0.2, 15.9, -6], fov: 62 }],
  },
  { // 17. go on past the tower
    id: "c5c", a: K12, b: END, set: S, light: "day", sunAz: -140, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(K12, END, [-11.6, GY, 1.5], "pointing", { walkTo: [-12.6, GY, -8.5], yaw: "camera", turn: 0.4, h: 2.5 })],
    cam: [{ t: K12, pos: [-11.6, 12.4, 15.5], look: [-7.4, 13.0, -20], fov: 58 }, { t: END, pos: [-12.0, 12.2, 5.0], look: [-9.4, 12.6, -28], fov: 57 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "day", sunAz: -148, sunEl: 18, focus: [17.4, 11, -25.5],
  params: () => P({ era: "now", bellInk: 1 }),
  cast: [meo(0, 9, [17.05, FY, -24.6], "surprised", { turn: 0.3, h: 1.6 })],
  cam: [{ t: 0, pos: [19.0, 10.9, -17.6], look: [17.45, 12.6, -27], fov: 49 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

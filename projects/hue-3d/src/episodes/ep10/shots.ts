// EP10: the đình whose floor still lies before the tower. Era rules: đình Hương Nguyện only from 1844 to the storm of 1904; today only its
// stone floor (`nen`) and an outline (ghost) may show there. +z = toward the river, tower at z = -8, floor of the đình at z = 8.6.
import { meoWith, nguoi } from "../../three/actors";
import { framePos, hillY, ROUTE, THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { TIERS } from "../../three/sets/thienMuParts";
import { clamp01, flyWith, lerp, ramp, SetParams, ShotSpec, smoother, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_BUILD, T_DROP, T_FALL, T_FRAME, T_JOINT, T_LEAN, T_PHOTO, T_RUIN } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, GY = TM.HILL_Y + 0.07, NY = TM.HILL_Y + 0.82, TZ = TM.TOWER[2];
const P = (p: ThienMuParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;

/** angle of the wheel: it barely moves, then the wind takes it at `at` */
const blow = (t: number, at: number, v: number) => { const u = Math.max(0, t - at); return 0.3 * t + v * (u - 0.5 * (1 - Math.exp(-u / 0.5))); };
const floorY = (i: number) => TM.HILL_Y + TIERS[i].y;

// cuts: a breath before the word that needs the new picture
const K1 = say("Trên nóc") - 0.12, K2 = say("Mừng thọ kiểu") - 0.1, K3 = B.c2_truoc - 0.16, K4 = say("Còn bánh xe") - 0.12, K5 = B.c3_60 - 0.16, K6 = say("Cả vùng") - 0.12, K7 = B.c4_thap - 0.16, K8 = say("Nhưng nhà gỗ") - 0.12, K9 = say("Ba năm sau") - 0.14, K10 = B.c5_suon - 0.14, K11 = say("để lại") - 0.1, K12 = say("bạn thử nhìn xuống") - 0.1, K13 = B.c5_quathap - 0.55, K14 = B.c5_bosuon - 0.16;

/** 0 = whole, 1 = taken apart */
export const jointK = (t: number) => ramp(t, T_JOINT[0], 0.42) * (1 - ramp(t, T_JOINT[1], 0.42));
const WHEEL_CAM = [{ t: K4, pos: [-5.6, 19.6, 21.6], look: [0.4, 19.3, 8.4], fov: 44 }, { t: K5, pos: [-3.6, 20.0, 20.8], look: [0.4, 19.4, 8.4], fov: 43 }] as const;
/** the line on the ground passes each building on the word that names it */
export const routeK = (t: number) => t < B.c5_quathap + 0.15 ? ROUTE.tower * ramp(t, K13 + 0.12, B.c5_quathap + 0.03 - K13) : t < B.c5_dien + 0.4 ? lerp(ROUTE.tower, ROUTE.hall, (t - B.c5_quathap - 0.15) / (B.c5_dien + 0.25 - B.c5_quathap)) : lerp(ROUTE.hall, 1, ramp(t, B.c5_dien + 0.4, B.c5_sau - B.c5_dien - 0.4));
const frameK = (t: number) => clamp01((t - T_FRAME[0]) / (T_FRAME[1] - T_FRAME[0]));

export const SHOTS: readonly ShotSpec[] = [
  { // today: a couple has its picture taken before the tower; the lens rises and shows what they stand on
    id: "c1a", a: 0, b: K1, set: S, light: "day", sunAz: -140, sunEl: 32, blur: 0,
    params: (t) => P({ era: "now", nen: true, nenGlow: ramp(t, B.c1_nen - 0.1, 0.35), ghost: ramp(t, B.c1_dinh - 0.05, 0.5) }),
    cast: [nguoi(119, 0, K1, [-0.75, NY, 9.9], { scale: 1.3, expr: "grin", yaw: 0.12 }), nguoi(120, 0, K1, [0.85, NY, 10.0], { scale: 1.24, expr: "grin", yaw: -0.1 })],
    flashAt: [T_PHOTO[0]],
    cam: [{ t: 0, pos: [-1.0, 11.3, 24.6], look: [0.1, 18.4, 0], fov: 63 }, { t: B.c1_dung - 0.25, pos: [-1.6, 12.0, 25.4], look: [0.1, 19.4, 0], fov: 64 }, { t: B.c1_dinh + 0.2, pos: [-5.4, 18.4, 29.4], look: [0.3, 14.9, 6], fov: 58 }, { t: K1, pos: [-5.8, 18.0, 30.0], look: [0.3, 15.3, 6], fov: 58 }],
  },
  { // the lost đình as an outline, its wheel in the wind; then it is gone
    id: "c1b", a: K1, b: C1.end, set: S, light: "day", sunAz: -140, sunEl: 28, blur: 0,
    params: (t) => P({ era: "now", nen: true, nenGlow: ramp(t, B.c1_dau - 0.2, 0.3), ghost: 1 - ramp(t, B.c1_dau - 0.25, 0.4), wheel: blow(t, B.c1_quay - 0.3, 5.0) }),
    cast: [meo(K1, C1.end, [-5.5, GY, 16.0], [[0, "pointing"], [say("Thế cả") - 0.05, "shrug_question"]], { turn: 0.35, h: 3.1 })],
    fx: [{ kind: "puff", at: B.c1_dau - 0.1, pos: [0, 14.5, 9.5], size: 7 }],
    cam: [{ t: K1, pos: [-5.2, 12.2, 32.6], look: [-0.5, 17.0, 2], fov: 57 }, { t: C1.end, pos: [-4.8, 12.0, 31.2], look: [-0.5, 16.8, 2], fov: 57 }],
  },
  { // 1844: the king and his grandmother
    id: "c2a", a: C2.start, b: K2, set: S, light: "golden", sunAz: 140, sunEl: 26, blur: 2.0,
    params: () => P({ era: "1844", tower: 0, dinh: false }),
    cast: [nguoi(112, C2.start, K2, [-1.25, GY, -64.6], { expr: "grin", yaw: 0.5, scale: 1.3, mode: "tell" }), nguoi(128, C2.start, K2, [0.75, GY, -64.4], { expr: "grin", yaw: -0.25, scale: 1.22 }), nguoi(113, C2.start, K2, [3.0, GY, -66.6], { yaw: -0.4, scale: 1.2, expr: "grin" })],
    cam: [{ t: C2.start, pos: [0.4, 11.3, -55.9], look: [0.0, 11.45, -66], fov: 46 }, { t: K2, pos: [0.0, 11.1, -57.2], look: [-0.1, 11.4, -66], fov: 45 }],
  },
  { // the seven storeys come down one by one
    id: "c2b", a: K2, b: K3, set: S, light: "day", sunAz: -138, sunEl: 38, blur: 0,
    params: (t) => P({ era: "1844", dinh: false, tower: T_DROP.reduce((k, d) => k + clamp01((t - d + 0.2) / 0.2), 0) / 7 }),
    cast: [nguoi(112, K2, K3, [-4.3, GY, 13.6], { expr: "grin", yaw: 2.6, scale: 1.35 }), nguoi(128, K2, K3, [-2.5, GY, 13.8], { expr: "grin", yaw: -2.6, scale: 1.25 })],
    fx: T_DROP.map((d, i) => ({ kind: "puff" as const, at: d, pos: [0, floorY(i) + 0.2, TZ + TIERS[i].r] as V3, size: 4.4 - i * 0.35 })),
    kicks: T_DROP.map((d) => ({ at: d, amp: 0.45, frames: 5 })),
    cam: [{ t: K2, pos: [-9.6, 11.4, 31], look: [0.2, 18.2, -4], fov: 62 }, { t: K3, pos: [-8.6, 11.2, 29.8], look: [0.6, 18.6, -4], fov: 61 }],
  },
  { // before the tower: empty floor until "đình gỗ", then posts and beams slide together, then the roof lands on "Hương Nguyện"
    id: "c2c", a: K3, b: C2.end, set: S, light: "day", sunAz: -140, sunEl: 36, blur: 0,
    params: (t) => (
      t < B.c2_go - 0.22
        ? P({ era: "1844", dinh: false, carry: undefined, nen: true, nenGlow: ramp(t, B.c2_truoc, 0.35), diaTang: 0 })
        : t < T_BUILD[1]
          ? P({ era: "1844", carry: 0, burst: 1 - ramp(t, B.c2_go - 0.22, T_BUILD[1] - B.c2_go + 0.14), nen: true, diaTang: 0 })
          : P({ era: "1844", wheel: 0.6 * t })
    ),
    cast: [nguoi(100, K3, C2.end, [-6.6, GY, 11.6], { mode: "work", scale: 1.3 }), nguoi(101, K3, C2.end, [6.4, GY, 12.6], { mode: "work", scale: 1.3 })],
    fx: [{ kind: "puff", at: T_BUILD[1], pos: [-3, 14.5, 13.2], size: 5 }, { kind: "puff", at: T_BUILD[1] + 0.04, pos: [3.2, 14.5, 13.2], size: 5 }],
    kicks: [{ at: T_BUILD[1], amp: 1.0, frames: 7 }],
    cam: [{ t: K3, pos: [-8.8, 14.6, 32.5], look: [0.3, 16.2, 6], fov: 57 }, { t: C2.end, pos: [-7.0, 12.8, 31], look: [0.3, 16.4, 6], fov: 56 }],
  },
  { // the king rests in the đình before he goes on to the temple
    id: "c3a", a: C3.start, b: K4, set: S, light: "golden", sunAz: 140, sunEl: 24, blur: 1.6,
    params: (t) => P({ era: "1844", wheel: 0.5 * t }),
    cast: [nguoi(112, C3.start, K4, [0.1, NY, 11.7], { expr: "relief", yaw: 0.1, scale: 1.3 }), nguoi(113, C3.start, K4, [-2.6, NY, 10.6], { yaw: 0.4, scale: 1.2 }), nguoi(113, C3.start, K4, [2.7, NY, 10.5], { yaw: -0.4, scale: 1.2 })],
    cam: [{ t: C3.start, pos: [-2.2, 11.4, 25.4], look: [0.1, 14.7, 9], fov: 50 }, { t: K4, pos: [-1.2, 11.2, 23.6], look: [0.1, 14.3, 9], fov: 50 }],
  },
  { // the wheel on the ridge turns with the wind
    id: "c3b", a: K4, b: K5, set: S, light: "day", sunAz: -60, sunEl: 40, blur: 0,
    params: (t) => P({ era: "1844", wheel: blow(t, B.c3_gio, 5.2) }),
    cast: flyWith(WHEEL_CAM, { at: [[290, 1500]], px: [430], h: 1.0, turn: 0.4, talk: SPOKEN, pose: [{ t: 0, pose: "pointing" }, { t: B.c3_xoay, pose: "surprised" }] }),
    cam: WHEEL_CAM,
  },
  { // sixty years in the wind: the lens turns round the đình
    id: "c3c", a: K5, b: C3.end, set: S, light: "golden", sunAz: -120, sunEl: 20, blur: 0, cam: [],
    spin: { at: [0, 19.6, 2], from: { d: 36, az: -42, el: -8, fov: 57 }, to: { d: 34, az: 6, el: -7, fov: 57 } },
    params: (t) => P({ era: "1844", wheel: 3.0 * t }),
  },
  { // 11 September 1904
    id: "c4a", a: C4.start, b: K6, set: S, light: "storm", sunAz: 50, sunEl: 24, blur: 0,
    params: (t) => P({ era: "1844", rain: 1, wheel: 7.5 * t, dinhFall: 0.2 * ramp(t, T_LEAN[0], 1.2) + 0.02 * Math.sin(t * 9) * ramp(t, T_LEAN[0], 0.6) }),
    cast: [meo(C4.start, K6, [-5.6, GY, 15.4], "surprised", { turn: 0.4, h: 2.8 })],
    kicks: [{ at: B.c4_bao, amp: 1.0, frames: 8 }], flashAt: [B.c4_bao + 0.05],
    cam: [{ t: C4.start, pos: [-10.2, 12.0, 32], look: [0.4, 18.6, 5], fov: 58, roll: 0.02 }, { t: K6, pos: [-9.2, 11.8, 30.4], look: [0.4, 18.4, 6], fov: 57, roll: -0.02 }],
  },
  { // the villages below the hill lose their roofs; the tower stays up behind them
    id: "c4b", a: K6, b: K7, set: S, light: "storm", sunAz: 60, sunEl: 26, blur: 0,
    params: (t) => P({ era: "1844", rain: 0.9, wheel: 7.5 * t, village: true, ruin: clamp01((t - T_RUIN[0]) / (T_RUIN[1] - T_RUIN[0])) }),
    kicks: [{ at: B.c4_22, amp: 0.7, frames: 8 }, { at: B.c4_pha, amp: 1.0, frames: 8 }],
    cam: [{ t: K6, pos: [236, 27, 34], look: [90, 13, -8], fov: 46, roll: 0.02 }, { t: K7, pos: [224, 24, 31], look: [88, 14, -8], fov: 45, roll: -0.02 }],
  },
  { // brick stands, timber falls
    id: "c4c", a: K7, b: C4.end, set: S, light: "storm", sunAz: 45, sunEl: 26, blur: 0,
    params: (t) => { const lean = 0.24 + 0.14 * ramp(t, B.c4_go - 0.1, 0.5) + 0.02 * Math.sin(t * 9), f0 = B.c4_sap - 0.32; return P({ era: "1844", rain: 1, wheel: 7.5 * t, dinhFall: t < f0 ? lean : lerp(lean, 1, clamp01((t - f0) / (T_FALL[0] - f0))) }); },
    fx: [{ kind: "puff", at: T_FALL[0], pos: [-3.5, 9.8, 12.6], size: 5 }, { kind: "puff", at: T_FALL[0] + 0.06, pos: [4.5, 9.8, 11.8], size: 5.5 }, { kind: "puff", at: T_FALL[0] + 0.12, pos: [1, 10.4, 13.6], size: 4 }],
    kicks: [{ at: T_FALL[0], amp: 1.6, frames: 10 }], flashAt: [T_FALL[0] - 0.25],
    cam: [{ t: K7, pos: [-7.4, 11.0, 30.5], look: [0.4, 20.4, 0], fov: 62 }, { t: B.c4_go - 0.35, pos: [-7.2, 11.0, 30], look: [0.4, 20.0, 0], fov: 62 }, { t: B.c4_sap - 0.3, pos: [-8.6, 12.2, 27.2], look: [0.6, 15.2, 5], fov: 56 }, { t: C4.end, pos: [-8.2, 12.2, 26.4], look: [0.6, 14.6, 6], fov: 55 }],
  },
  { // after the storm
    id: "c5a", a: C5.start, b: K8, set: S, light: "golden", sunAz: 138, sunEl: 22, blur: 0,
    params: () => P({ era: "1844", dinhFall: 1, wheel: 1.1 }),
    cast: [meo(C5.start, K8, [-4.9, GY, 15.6], "neutral", { turn: 0.7, h: 2.5 })],
    cam: [{ t: C5.start, pos: [-8.6, 11.6, 25.4], look: [0.2, 13.0, 6], fov: 53 }, { t: K8, pos: [-7.6, 11.4, 23.8], look: [0.2, 12.7, 7], fov: 52 }],
  },
  { // posts and beams hold by tenon and mortise: apart on "tháo ra", together on "ráp lại"
    id: "c5b", a: K8, b: K9, set: S, light: "day", sunAz: 130, sunEl: 40, blur: 0,
    params: (t) => P({ era: "1844", carry: 0, burst: jointK(t), nen: true, diaTang: 0 }),
    kicks: [{ at: T_JOINT[1] + 0.4, amp: 0.8, frames: 6 }], focus: [0, 14, 8.6],
    cam: [{ t: K8, pos: [-8.8, 15.6, 32.4], look: [0.2, 17.6, 7], fov: 56 }, { t: K9, pos: [-6.6, 15.0, 32.4], look: [0.2, 17.6, 7], fov: 56 }],
  },
  { // 1907: the king has the temple repaired
    id: "c5c", a: K9, b: K10, set: S, light: "day", sunAz: 142, sunEl: 32, blur: 1.4,
    params: () => P({ era: "1844", carry: 0, nen: true, diaTang: 0 }),
    cast: [nguoi(112, K9, K10, [-1.5, GY, 17.2], { yaw: 0.3, expr: "grin", mode: "order", scale: 1.32 }), nguoi(113, K9, K10, [0.9, GY, 16.6], { yaw: -0.4, scale: 1.22 }), nguoi(102, K9, K10, [-4.6, GY, 13.6], { mode: "work", scale: 1.2 }), nguoi(100, K9, K10, [4.4, GY, 14.2], { mode: "work", scale: 1.2 })],
    cam: [{ t: K9, pos: [-1.0, 11.6, 30.6], look: [0.1, 14.9, 8], fov: 50 }, { t: K10, pos: [-0.7, 11.4, 29.4], look: [0.1, 14.7, 8], fov: 50 }],
  },
  { // the frame travels from the front, past the tower and over the gate, to the back; the new roof closes over it
    id: "c5d", a: K10, b: K11, set: S, light: "day", sunAz: 120, sunEl: 42, blur: 0,
    params: (t) => P({ era: "1844", carry: frameK(t), nen: true, diaTang: clamp01((t - T_FRAME[1] - 0.1) / 0.32) }),
    fx: [{ kind: "puff", at: T_FRAME[0], pos: [0, 9.6, 13], size: 5 }, { kind: "puff", at: T_FRAME[1], pos: [6, 9.8, -110], size: 6 }, { kind: "puff", at: T_FRAME[2] + 0.1, pos: [5, 11, -107], size: 7 }],
    kicks: [{ at: T_FRAME[1], amp: 1.0, frames: 7 }], focus: (t) => framePos(frameK(t)),
    cam: [{ t: K10, pos: [50, 31, 46], look: [5, 15, 4], fov: 46 }, { t: T_FRAME[0], pos: [52, 32, 44], look: [6, 16, 4], fov: 46 }, { t: T_FRAME[1] - 0.1, pos: [44, 30, -74], look: [6, 17, -112], fov: 46 }, { t: K11, pos: [10, 17, -86], look: [0, 15.6, -113], fov: 48 }],
  },
  { // what stayed behind: the floor
    id: "c5e", a: K11, b: K12, set: S, light: "day", sunAz: -140, sunEl: 34, blur: 0,
    params: (t) => P({ era: "now", nen: true, nenGlow: ramp(t, B.c5_nen - 0.1, 0.3) }),
    cast: [meo(K11, K12, [-1.9, NY, 9.4], [[0, "pointing"], [B.c5_lantoi, "neutral"]], { turn: 0.3, h: 2.7 })],
    cam: [{ t: K11, pos: [-5.0, 15.8, 27.4], look: [1.3, 14.0, 5], fov: 57 }, { t: K12, pos: [-4.0, 15.2, 26.4], look: [1.2, 14.2, 5], fov: 57 }],
  },
  { // look down at your feet
    id: "c5f", a: K12, b: K13, set: S, light: "day", sunAz: -140, sunEl: 38, blur: 0,
    params: () => P({ era: "now", nen: true, nenGlow: 1 }),
    cast: [nguoi(119, K12, K13, [0.7, NY, 10.4], { scale: 1.35, expr: "shock", yaw: 0.1 }), nguoi(120, K12, K13, [2.3, NY, 10.2], { scale: 1.28, expr: "grin", yaw: -0.2 }), meo(K12, K13, [-2.0, NY, 9.9], "pointing", { turn: 0.45, h: 2.6 })],
    cam: [{ t: K12, pos: [-0.6, 15.6, 24.4], look: [-0.3, 12.0, 9], fov: 52 }, { t: K13, pos: [-0.4, 17.8, 22.6], look: [-0.3, 11.0, 9], fov: 52 }],
  },
  { // the way in, seen from above: tower, main hall, the hall at the back
    id: "c5g", a: K13, b: K14, set: S, light: "day", sunAz: -130, sunEl: 48, blur: 0,
    params: (t) => P({ era: "now", nen: true, nenGlow: 1, route: routeK(t) }),
    cam: [{ t: K13, pos: [-28, 68, 56], look: [0, 6, -38], fov: 58 }, { t: K14, pos: [-28, 84, 26], look: [-1, 6, -56], fov: 58 }],
  },
  { // the hall of Địa Tạng: the old frame is still in it
    id: "c5h", a: K14, b: END, set: S, light: "day", sunAz: -142, sunEl: 34, blur: 0,
    params: () => P({ era: "now", nen: true, mainHall: false }),
    cast: [meo(K14, END, [-3.0, GY, -97.5], "pointing", { turn: 0.35, h: 3.0 })],
    cam: [{ t: K14, pos: [-3.0, 12.4, -80.5], look: [0.1, 15.0, -112], fov: 57 }, { t: END, pos: [-2.4, 12.1, -82.0], look: [0.1, 14.8, -112], fov: 57 }],
  },
];
void hillY; void smoother;

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "day", sunAz: -140, sunEl: 30, blur: 0,
  params: () => P({ era: "now", nen: true, nenGlow: 1, ghost: 0.95, wheel: 0.4 }),
  cast: [meo(0, 9, [-5.4, GY, 16.2], "surprised", { turn: 0.3, h: 4.0 })],
  cam: [{ t: 0, pos: [-5.0, 13.4, 33.5], look: [-0.3, 23.6, 0], fov: 65 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

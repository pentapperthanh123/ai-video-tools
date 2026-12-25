// EP10: the đình that stood before the tower. Era rules: đình Hương Nguyện only from 1844 to the storm of 1904; today only its
// outline (ghost) may show there. +z = toward the river, tower at z = -8, the empty place of the đình at z = 8.6.
import { meoWith, nguoi } from "../../three/actors";
import { framePos, hillY, THIEN_MU, TM, type ThienMuParams } from "../../three/sets/thienMu";
import { TIERS } from "../../three/sets/thienMuParts";
import { TRUONG_TIEN, TT } from "../../three/sets/truongTien";
import { clamp01, lerp, ramp, SetParams, ShotSpec, V3 } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_DROP, T_FALL, T_FRAME, T_LEAN, T_TIERS } from "./counts";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = THIEN_MU.id, GY = TM.HILL_Y + 0.07, TZ = TM.TOWER[2];
const P = (p: ThienMuParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;

/** angle of the wheel: it barely moves, then the wind takes it at `at` */
const blow = (t: number, at: number, v: number) => { const u = Math.max(0, t - at); return 0.3 * t + v * (u - 0.5 * (1 - Math.exp(-u / 0.5))); };
const floorY = (i: number) => TM.HILL_Y + TIERS[i].y;

export const SHOTS: readonly ShotSpec[] = [
  { // 1. today: the empty place before the tower, the lost đình appears as an outline
    id: "c1", a: 0, b: C1.end, set: S, light: "day", sunAz: -140, sunEl: 28,
    params: (t) => P({ era: "now", ghost: ramp(t, B.c1_dinh - 0.12, 0.45) * (1 - ramp(t, B.c1_dau - 0.3, 0.35)), wheel: blow(t, B.c1_quay, 3.4) }),
    cast: [meo(0, C1.end, [-6.1, GY, 13.4], [[0, "pointing"], [B.c1_dau - 0.15, "shrug_question"]], { turn: 0.35, h: 2.9 })],
    fx: [{ kind: "stars", at: B.c1_dinh, pos: [0, 18.5, 8.6], size: 5 }],
    cam: [{ t: 0, pos: [-5.2, 11.6, 27.5], look: [-2.0, 17.4, -1], fov: 61 }, { t: C1.end, pos: [-4.7, 11.3, 25.6], look: [-1.6, 16.6, 0], fov: 60 }],
  },
  { // 2. back to 1844: the king and his people before an empty building site
    id: "c2a", a: C2.start, b: B.c2_dung - 0.12, set: S, light: "golden", sunAz: 132, sunEl: 26,
    params: () => P({ era: "1844", tower: 0, dinh: false }),
    cast: [nguoi(112, C2.start, B.c2_dung, [0.35, GY, 2.6], { expr: "grin", yaw: -0.15 }), nguoi(113, C2.start, B.c2_dung, [1.5, GY, 1.8]), nguoi(100, C2.start, B.c2_dung, [-1.25, GY, 1.2], { mode: "work" }), nguoi(101, C2.start, B.c2_dung, [-2.0, GY, -0.9], { mode: "work" })],
    cam: [{ t: C2.start, pos: [-1.2, 10.9, 10.8], look: [-0.1, 11.7, 0], fov: 50 }, { t: B.c2_dung - 0.12, pos: [-0.5, 10.7, 9.3], look: [0, 11.6, 0], fov: 48 }],
  },
  { // 3. the storeys come down one by one; first name, then the name of today
    id: "c2b", a: B.c2_dung - 0.12, b: C2.end, set: S, light: "day", sunAz: -138, sunEl: 38,
    params: (t) => P({ era: "1844", dinh: false, tower: T_DROP.reduce((k, d) => k + clamp01((t - d + 0.27) / 0.27), 0) / 7 }),
    cast: [meo(B.c2_dung - 0.12, C2.end, [-9.8, hillY(-9.8, 22.5), 22.5], [[0, "surprised"], [B.c2_tunhan, "pointing"]], { turn: 0.3, h: 3.2 })],
    fx: T_DROP.map((d, i) => ({ kind: "puff" as const, at: d, pos: [0, floorY(i) + 0.2, TZ + TIERS[i].r] as V3, size: 4.4 - i * 0.35 })),
    kicks: T_DROP.map((d) => ({ at: d, amp: 0.5, frames: 5 })),
    cam: [{ t: B.c2_dung - 0.12, pos: [-15.8, 11.6, 34], look: [0, 17.0, -6], fov: 60 }, { t: C2.end, pos: [-14.4, 11.4, 33.2], look: [0.4, 17.2, -6], fov: 58 }],
  },
  { // 4. 21 m, eight sides, seven storeys: counted by the light in their niches
    id: "c3a", a: C3.start, b: B.c3_phat - 0.2, set: S, light: "golden", sunAz: -62, sunEl: 15,
    params: (t) => P({ era: "now", towerLit: T_TIERS.filter((q) => t >= q).length }),
    cast: [nguoi(119, C3.start, C3.end, [2.4, GY, 0.4], { yaw: Math.PI }), nguoi(120, C3.start, C3.end, [3.3, GY, 0.9], { yaw: 2.9 })],
    cam: [{ t: C3.start, pos: [-1.5, 15.2, 39.5], look: [0.5, 21.6, TZ], fov: 46 }, { t: B.c3_phat - 0.2, pos: [1.2, 16.4, 37], look: [0.5, 21.2, TZ], fov: 46 }],
  },
  { // 5. the tower opened: a shrine on every floor, stairs winding up
    id: "c3b", a: B.c3_phat - 0.2, b: B.c3_bacthang - 0.35, set: S, light: "day", sunAz: 150, sunEl: 34,
    params: () => P({ era: "now", cut: true }),
    cam: [{ t: B.c3_phat - 0.2, pos: [1.6, 16.2, 8.6], look: [0.2, 13.4, TZ], fov: 50 }, { t: B.c3_bacthang - 0.35, pos: [2.2, 27.0, 8.2], look: [0.1, 23.4, TZ], fov: 48 }],
  },
  { // 6. the last flight is a ladder; the big statue at the top
    id: "c3c", a: B.c3_bacthang - 0.35, b: C3.end, set: S, light: "day", sunAz: 150, sunEl: 34,
    params: () => P({ era: "now", cut: true }),
    cast: [meo(B.c3_bacthang - 0.35, C3.end, [-0.05, floorY(5), TZ + 1.35], [[0, "pointing"], [B.c3_300 - 0.1, "surprised"]], { h: 1.42, turn: -0.2 })],
    cam: [{ t: B.c3_bacthang - 0.35, pos: [1.2, 26.6, 2.6], look: [-0.05, 25.5, TZ], fov: 46 }, { t: C3.end, pos: [0.9, 28.3, 0.9], look: [0, 27.0, TZ], fov: 46 }],
  },
  { // 7. đình Hương Nguyện in its time
    id: "c4a", a: C4.start, b: B.c4_phapluan - 0.45, set: S, light: "day", sunAz: -140, sunEl: 38,
    params: (t) => P({ era: "1844", wheel: 0.5 * t }),
    cast: [meo(C4.start, B.c4_phapluan, [-6.7, GY, 14.2], "pointing", { turn: 0.35, h: 2.6 }), nguoi(117, C4.start, B.c4_phapluan, [2.6, GY, 14.6], { yaw: 3.0 }), nguoi(118, C4.start, B.c4_phapluan, [3.7, GY, 14.4], { yaw: 3.3 })],
    cam: [{ t: C4.start, pos: [-11.8, 12.2, 29.5], look: [0.6, 16.6, 5], fov: 56 }, { t: B.c4_phapluan - 0.45, pos: [-10.2, 12.4, 27.8], look: [0.4, 16.8, 6], fov: 54 }],
  },
  { // 8. the wheel on the ridge, taken by the wind
    id: "c4b", a: B.c4_phapluan - 0.45, b: say1904(), set: S, light: "day", sunAz: -60, sunEl: 40,
    params: (t) => P({ era: "1844", wheel: blow(t, B.c4_gio - 0.1, 5.2) }),
    cam: [{ t: B.c4_phapluan - 0.45, pos: [-6.2, 19.4, 19.6], look: [0.1, 18.9, 8.4], fov: 40 }, { t: say1904(), pos: [-3.6, 20.4, 18.6], look: [0, 19.1, 8.4], fov: 38 }],
  },
  { // 9. the storm of 1904
    id: "c4c", a: say1904(), b: B.c4_tt - 0.62, set: S, light: "storm", sunAz: 50, sunEl: 24,
    params: (t) => { const lean = 0.38 * ramp(t, T_LEAN[0], 0.95) + 0.02 * Math.sin(t * 9) * ramp(t, T_LEAN[0], 0.6) * (t < B.c4_sap ? 1 : 0); return P({ era: "1844", rain: 1, wheel: 7.5 * t, dinhFall: t < B.c4_sap - 0.04 ? lean : lerp(lean, 1, clamp01((t - B.c4_sap + 0.04) / (T_FALL[0] - B.c4_sap + 0.04))) }); },
    cast: [meo(say1904(), B.c4_tt, [-7.4, GY, 14.6], "surprised", { turn: 0.4, h: 2.6 })],
    fx: [{ kind: "puff", at: T_FALL[0], pos: [-3.5, 9.8, 12.6], size: 5 }, { kind: "puff", at: T_FALL[0] + 0.06, pos: [4.5, 9.8, 11.8], size: 5.5 }, { kind: "puff", at: T_FALL[0] + 0.12, pos: [1, 10.4, 13.6], size: 4 }],
    kicks: [{ at: B.c4_1904, amp: 0.8, frames: 7 }, { at: T_FALL[0], amp: 1.6, frames: 10 }], flashAt: [B.c4_1904, T_FALL[0] - 0.3],
    cam: [{ t: say1904(), pos: [-12, 11.8, 28], look: [0.4, 16.2, 5], fov: 57, roll: 0.02 }, { t: T_FALL[0], pos: [-10.6, 11.6, 26.4], look: [0.4, 15.4, 6], fov: 56, roll: -0.02 }, { t: B.c4_tt - 0.62, pos: [-9.8, 11.6, 25], look: [0.6, 14.0, 6.5], fov: 55, roll: 0 }],
  },
  { // 10. the same storm on the Hương River: four of the six spans of Trường Tiền go (which ones is not said, as in ep04)
    id: "c4d", a: B.c4_tt - 0.62, b: C4.end, set: TRUONG_TIEN.id, light: "storm", sunAz: 45, sunEl: 16,
    params: (t) => ({ walk: "inside", balconies: false, paint: "grey", flag: "none", collapse: { spans: [3, 4, 5, 6], k: clamp01((t - B.c4_tt + 0.2) / 0.8) } }),
    kicks: [{ at: B.c4_tt, amp: 1.2, frames: 8 }], flashAt: [B.c4_tt - 0.2],
    cam: [{ t: B.c4_tt - 0.62, pos: [-96, 24, 52], look: [-6, TT.DECK + 1, 0], fov: 46, roll: 0.02 }, { t: C4.end, pos: [-88, 20, 42], look: [-6, TT.DECK, 0], fov: 45, roll: -0.01 }],
  },
  { // 11. 1907: the king has the pagoda repaired; the fallen đình still lies there
    id: "c5a", a: C5.start, b: B.c5_suon - 0.35, set: S, light: "golden", sunAz: 138, sunEl: 24,
    params: () => P({ era: "1844", dinhFall: 1, wheel: 1.1 }),
    cast: [nguoi(112, C5.start, C5.end, [-5.7, GY, 14.7], { yaw: 1.9, expr: "stern" }), nguoi(113, C5.start, C5.end, [-7.0, GY, 14.9], { yaw: 1.7 }), nguoi(102, C5.start, C5.end, [5.9, GY, 13.8], { mode: "work" }), nguoi(100, C5.start, C5.end, [6.9, GY, 11.6], { mode: "work" })],
    cam: [{ t: C5.start, pos: [-9.6, 11.3, 22.5], look: [0.2, 12.6, 6], fov: 52 }, { t: B.c5_suon - 0.35, pos: [-8.4, 11.4, 21.0], look: [0.2, 12.2, 7], fov: 50 }],
  },
  { // 12. seen from the side: the frame travels from the front, past the tower and over the gate, to the back
    id: "c5b", a: B.c5_suon - 0.35, b: B.c5_ditiep - 1.35, set: S, light: "day", sunAz: 120, sunEl: 42,
    params: (t) => P({ era: "1844", carry: clamp01((t - T_FRAME[0]) / (T_FRAME[1] - T_FRAME[0])), diaTang: clamp01((t - T_FRAME[1] - 0.1) / 0.32) }),
    fx: [{ kind: "puff", at: T_FRAME[0], pos: [0, 9.6, 13], size: 5 }, { kind: "puff", at: T_FRAME[1], pos: [6, 9.8, -110], size: 6 }, { kind: "puff", at: T_FRAME[2] + 0.1, pos: [5, 11, -107], size: 7 }],
    kicks: [{ at: T_FRAME[1], amp: 1.0, frames: 7 }], focus: (t) => framePos(clamp01((t - T_FRAME[0]) / (T_FRAME[1] - T_FRAME[0]))),
    cam: [{ t: B.c5_suon - 0.35, pos: [43, 25, 30], look: [2, 13.5, 2], fov: 46 }, { t: T_FRAME[0], pos: [47, 27, 22], look: [3, 14.5, 0], fov: 46 }, { t: (T_FRAME[0] + T_FRAME[1]) / 2, pos: [62, 38, -30], look: [12, 19.5, -52], fov: 48 }, { t: T_FRAME[1], pos: [40, 27, -80], look: [0, 14.5, -110], fov: 46 }, { t: B.c5_ditiep - 1.35, pos: [24, 19, -84], look: [0, 14.4, -113], fov: 44 }],
  },
  { // 13. today: walk on past the tower
    id: "c5c", a: B.c5_ditiep - 1.35, b: B.c5_trongdo - 0.85, set: S, light: "day", sunAz: -140, sunEl: 26,
    params: () => P({ era: "now" }),
    cast: [meo(B.c5_ditiep - 1.35, B.c5_trongdo - 0.85, [-11.2, GY, 8.6], "pointing", { walkTo: [-12.0, GY, -3.5], yaw: "camera", turn: 0.4, h: 2.6 }), nguoi(119, B.c5_ditiep - 1.35, B.c5_trongdo, [-12.2, GY, -4], { walkTo: [-13.0, GY, -19] }), nguoi(120, B.c5_ditiep - 1.35, B.c5_trongdo, [-13.3, GY, -3.4], { walkTo: [-14.0, GY, -18.2] })],
    cam: [{ t: B.c5_ditiep - 1.35, pos: [-13.4, 12.0, 21.5], look: [-2.6, 17.6, -10], fov: 60 }, { t: B.c5_trongdo - 0.85, pos: [-13.6, 12.4, 9.5], look: [-3.4, 15.2, -26], fov: 60 }],
  },
  { // 14. the hall of Địa Tạng: the old frame is still there
    id: "c5d", a: B.c5_trongdo - 0.85, b: END, set: S, light: "day", sunAz: 158, sunEl: 36,
    params: () => P({ era: "now" }),
    cast: [meo(B.c5_trongdo - 0.85, END, [-3.0, GY, -102.6], "pointing", { turn: 0.35, h: 2.5 })],
    cam: [{ t: B.c5_trongdo - 0.85, pos: [-2.8, 11.9, -90.5], look: [0.2, 14.4, -112], fov: 52 }, { t: END, pos: [-2.6, 11.7, -92.0], look: [0, 13.9, -112], fov: 50 }],
  },
];

/** the storm arrives with the words "Rồi trận bão": cut a breath before the sentence */
function say1904() { return B.c4_1904 - 1.94; }

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "storm", sunAz: -70, sunEl: 34,
  params: () => P({ era: "1844", rain: 0.5, dinhFall: 0.3, wheel: 0.5 }),
  cast: [meo(0, 9, [-6.0, GY, 14.9], "surprised", { turn: 0.25, h: 4.1 })],
  cam: [{ t: 0, pos: [-5.2, 10.6, 30], look: [-1.0, 21.8, 0], fov: 66 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

// EP05: Cầu Phú Xuân at true scale (374.65 x 17 m) and the pontoon of 1968 on the same line. Trường Tiền falls in the scene of
// 1968 as in EP04; the newer bridges come from the sets of EP06 and EP08.
import { meoWith, nguoi } from "../../three/actors";
import { BACH_HO } from "../../three/sets/bachHo";
import { NGUYEN_HOANG } from "../../three/sets/nguyenHoang";
import { PHU_XUAN, PX, type PhuXuanParams } from "../../three/sets/phuXuan";
import { TRUONG_TIEN } from "../../three/sets/truongTien";
import { clamp01, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { T_BUILD, T_FLOAT, T_TIDE } from "./counts";
import { say, SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS, S = PHU_XUAN.id, GY = PX.BANK + 0.03;
const P = (p: PhuXuanParams): SetParams => p, meo = meoWith(SPOKEN);
export const END = C5.end + 1;

const K1 = say("Đó là cầu") - 0.13, K2 = say("Để có") - 0.13, K3 = say("Cầu phao là") - 0.1, K4 = say("Cầu dài") - 0.13, K5 = say("mặt cầu rộng") - 0.1, K6 = say("hơn gấp") - 0.1, K7 = say("Sau năm") - 0.13, K8 = say("Còn người") - 0.13, K9 = say("vì cây") - 0.1, K10 = say("rồi cầu") - 0.1, K11 = say("Vậy mà") - 0.13, K12 = say("Gọi mãi") - 0.13;
export const T_BREAK = say("gãy nhịp");
/** metres of water above the usual level */
export const tide = (t: number) => 1.25 * ramp(t, T_TIDE[0], 0.85) - 2.2 * ramp(t, T_TIDE[1], 0.85);

export const SHOTS: readonly ShotSpec[] = [
  { // 1. two visitors ask the way
    id: "c1a", a: 0, b: K1, set: S, light: "day", sunAz: -138, sunEl: 27,
    params: () => P({}),
    cast: [meo(0, K1, [-200.5, GY, 29.2], [[0, "pointing"]], { turn: 0.35, h: 2.5 }), nguoi(119, 0, K1, [-199.6, GY, 30.4], { yaw: -1.3, expr: "neutral" }), nguoi(120, 0, K1, [-198.7, GY, 30.6], { yaw: -1.35, expr: "neutral" })],
    kicks: [{ at: B.c1_tuoi, amp: 0.8, frames: 6 }],
    cam: [{ t: 0, pos: [-206.2, 7.0, 38.0], look: [-176, 11.6, 2], fov: 52 }, { t: K1, pos: [-205.2, 6.8, 36.8], look: [-175, 11.4, 1], fov: 52 }],
  },
  { // 2. on the bridge: so old, and still called new?
    id: "c1b", a: K1, b: C1.end, set: S, light: "day", sunAz: 140, sunEl: 26,
    params: () => P({}),
    cast: [meo(K1, C1.end, [-61.4, PX.WALK, 7.0], [[0, "neutral"], [B.c1_hoi, "shrug_question"]], { h: 2.4 })],
    cam: [{ t: K1, pos: [-70.2, 11.6, 9.6], look: [-52, 12.6, 3.6], fov: 48 }, { t: C1.end, pos: [-68.8, 11.4, 9.2], look: [-52, 12.5, 3.6], fov: 48 }],
  },
  { // 3. Tết Mậu Thân: Trường Tiền is cut in the middle of the river
    id: "c2a", a: C2.start, b: K2, set: TRUONG_TIEN.id, light: "storm", blur: 0.6,
    params: (t) => ({ paint: "grey", flag: "none", collapse: t >= T_BREAK ? { spans: [4], k: clamp01((t - T_BREAK) / 0.75) } : undefined }),
    kicks: [{ at: T_BREAK + 0.6, amp: 1.2, frames: 8 }],
    fx: [{ kind: "splash", at: T_BREAK + 0.55, pos: [20, 0.6, 5], size: 9 }],
    cam: [{ t: C2.start, pos: [-32, 26, 78], look: [14, 11.5, 0], fov: 48, roll: 0.01 }, { t: K2, pos: [-22, 19, 64], look: [18, 8.5, 0], fov: 47, roll: -0.01 }],
  },
  { // 4. a bridge of floats in haste
    id: "c2b", a: K2, b: K3, set: S, light: "day", sunAz: -120, sunEl: 36,
    params: (t) => P({ era: "1968", bridge: 0, pontoon: clamp01((t - T_FLOAT[0]) / (T_FLOAT[1] - T_FLOAT[0])) }),
    cam: [{ t: K2, pos: [-212, 23, 44], look: [-128, 1, -4], fov: 50 }, { t: K3, pos: [-207, 18, 38], look: [-132, 1, -3], fov: 50 }],
  },
  { // 5. the floats ride with the water; the striped pile stays where it is
    id: "c2c", a: K3, b: C2.end, set: S, light: "day", sunAz: 138, sunEl: 26,
    params: (t) => P({ era: "1968", bridge: 0, pontoon: 1, tide: tide(t) }),
    cast: [meo(K3, C2.end, [-159.4, PX.PONTOON, 0.6], [[0, "neutral"], [B.c2_len, "surprised"], [B.c2_xuong, "neutral"]], { h: 2.5, path: (t: number) => [-159.4, PX.PONTOON + tide(t) + 0.05 * Math.sin(1.7 * t + 0.75), 0.6] })],
    cam: [{ t: K3, pos: [-171.2, 4.5, 15.2], look: [-157.0, 3.7, 0], fov: 48 }, { t: C2.end, pos: [-170.2, 4.3, 14.2], look: [-157.0, 3.5, 0], fov: 48 }],
  },
  { // 6. 1970: concrete on the very same line
    id: "c3a", a: C3.start, b: K4, set: S, light: "day", sunAz: -124, sunEl: 34,
    params: (t) => P({ era: "1968", cars: false, bridge: clamp01((t - T_BUILD[0]) / (T_BUILD[1] - T_BUILD[0])), pontoon: 1 - clamp01((t - C3.start - 0.25) / 1.3) }),
    kicks: [{ at: T_BUILD[1] - 0.15, amp: 0.8, frames: 6 }],
    cam: [{ t: C3.start, pos: [-224, 30, 66], look: [-112, 5, -4], fov: 50 }, { t: K4, pos: [-216, 25, 56], look: [-114, 6, -4], fov: 50 }],
  },
  { // 7. its length
    id: "c3b", a: K4, b: K5, set: S, light: "day", sunAz: 120, sunEl: 42,
    params: () => P({}),
    cam: [{ t: K4, pos: [-352, 172, 118], look: [8, -16, 6], fov: 46 }, { t: K5, pos: [-340, 166, 106], look: [8, -16, 6], fov: 46 }],
  },
  { // 8. its width
    id: "c3c", a: K5, b: K6, set: S, light: "day", sunAz: 128, sunEl: 44,
    params: () => P({}),
    cam: [{ t: K5, pos: [-154, 38, 0], look: [-117, 9, 0], fov: 47 }, { t: K6, pos: [-151, 36.5, 0], look: [-116, 9, 0], fov: 47 }],
  },
  { // 9. the carriageway of Trường Tiền
    id: "c3d", a: K6, b: C3.end, set: TRUONG_TIEN.id, light: "day", sunAz: 130, sunEl: 40,
    params: () => ({ paint: "silver" }),
    cam: [{ t: K6, pos: [-73.5, 14.2, 0], look: [-50, 10.6, 0], fov: 52 }, { t: C3.end, pos: [-71, 13.8, 0], look: [-48, 10.4, 0], fov: 52 }],
  },
  { // 10. the first name, on paper
    id: "c4a", a: C4.start, b: K7, set: S, light: "day", sunAz: 142, sunEl: 26,
    params: () => P({}),
    cast: [meo(C4.start, K7, [-200.2, GY, -30.6], [[0, "reading_archive"], [B.c4_songhuong, "surprised"]], { h: 2.6 })],
    cam: [{ t: C4.start, pos: [-206.6, 7.0, -38.6], look: [-176, 12.2, -2], fov: 52 }, { t: K7, pos: [-205.6, 6.8, -37.4], look: [-175.4, 12.0, -1], fov: 52 }],
  },
  { // 11. after 1975
    id: "c4b", a: K7, b: K8, set: S, light: "day", sunAz: -126, sunEl: 32,
    params: () => P({}),
    cam: [{ t: K7, pos: [-134, 3.6, 66], look: [-66, 16, 0], fov: 50 }, { t: K8, pos: [-126, 3.8, 62], look: [-62, 16, 0], fov: 50 }],
  },
  { // 12. what people say
    id: "c4c", a: K8, b: K9, set: S, light: "day", sunAz: -140, sunEl: 27,
    params: () => P({}),
    cast: [[1, -1.75, 0.2], [120, -0.85, -0.5], [119, 0.05, 0.1], [116, 0.95, -0.4]].map(([v, r, f]) => nguoi(v === 116 ? 4 : v, K8, K9, [201.0 + r * 0.77 - f * 0.63, GY, 30.6 - r * 0.63 - f * 0.77], { mode: v === 120 || v === 119 ? "cheer" : "stand", expr: "laugh", scale: 1.12 })),
    cam: [{ t: K8, pos: [206.6, 6.9, 38.4], look: [176, 11.4, 2], fov: 52 }, { t: K9, pos: [205.9, 6.8, 37.6], look: [175.6, 11.3, 1.4], fov: 52 }],
  },
  { // 13. the older one downstream, the newer one here
    id: "c4d", a: K9, b: C4.end, set: S, light: "day", sunAz: 124, sunEl: 40,
    params: () => P({}),
    cam: [{ t: K9, pos: [-44, 52, -104], look: [2, 2, 110], fov: 52 }, { t: C4.end, pos: [-34, 47, -96], look: [2, 3, 110], fov: 52 }],
  },
  { // 14. newer: Dã Viên
    id: "c5a", a: C5.start, b: K10, set: BACH_HO.id, light: "day", sunAz: 128, sunEl: 40,
    params: () => ({ era: "now" }),
    cam: [{ t: C5.start, pos: [-92, 34, 104], look: [6, 8, 26], fov: 48 }, { t: K10, pos: [-80, 28, 92], look: [8, 9, 26], fov: 48 }],
  },
  { // 15. newer still: Nguyễn Hoàng
    id: "c5b", a: K10, b: K11, set: NGUYEN_HOANG.id, light: "day", sunAz: 122, sunEl: 40,
    params: () => ({}),
    cam: [{ t: K10, pos: [-176, 58, 92], look: [-10, 12, 0], fov: 48 }, { t: K11, pos: [-160, 46, 78], look: [-8, 14, 0], fov: 48 }],
  },
  { // 16. and yet, say "Cầu Mới" and people think of this one
    id: "c5c", a: K11, b: K12, set: S, light: "day", sunAz: -138, sunEl: 27,
    params: () => P({}),
    cast: [nguoi(120, K11, K12, [-200.7, GY, 29.2], { yaw: 0.9, expr: "neutral", scale: 1.15 }), nguoi(1, K11, say("người Huế", 1), [-199.4, GY, 30.4], { expr: "neutral", scale: 1.15 }), nguoi(1, say("người Huế", 1), K12, [-199.4, GY, 30.4], { mode: "cheer", expr: "laugh", scale: 1.15 })],
    cam: [{ t: K11, pos: [-205.8, 7.2, 38.2], look: [-176, 11.0, 2], fov: 52 }, { t: K12, pos: [-206.6, 8.0, 38.6], look: [-174, 11.0, 1], fov: 54 }],
  },
  { // 17. a name of its own
    id: "c5d", a: K12, b: END, set: S, light: "night", sunAz: 140, sunEl: 28,
    params: () => P({}),
    cast: [meo(K12, END, [-60.6, PX.WALK, 7.1], [[0, "neutral"], [B.c5_rieng, "pointing"]], { turn: -0.1, h: 2.4 })],
    fx: [{ kind: "stars", at: B.c5_rieng, pos: [-58, 14.6, 5], size: 2.6 }],
    cam: [{ t: K12, pos: [-69.6, 11.7, 9.5], look: [-52, 13.2, 3.8], fov: 48 }, { t: END, pos: [-68.0, 11.5, 9.1], look: [-51, 13.0, 3.8], fov: 48 }],
  },
];

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: S, light: "day", sunAz: -138, sunEl: 26,
  params: () => P({}),
  cast: [meo(0, 9, [-200.5, GY, 29.3], "shrug_question", { turn: 0.2, h: 2.9 })],
  cam: [{ t: 0, pos: [-206.0, 7.2, 37.6], look: [-176, 14.4, 2], fov: 52 }],
};
export const shotOf = (id: string): ShotSpec => SHOTS.find((s) => s.id === id)!;

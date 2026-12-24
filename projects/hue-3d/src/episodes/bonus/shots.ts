import { EIFFEL, EiffelParams } from "../../three/sets/eiffel";
import { TT, TRUONG_TIEN } from "../../three/sets/truongTien";
import { ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const PE = (p: EiffelParams & SetParams): SetParams => p;
const PT = (p: SetParams): SetParams => p;
export const EF_ID = EIFFEL.id;
export const TT_ID = TRUONG_TIEN.id;
const DESK_Y = 4.6;
const WALK_Y = TT.DECK + 0.32;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Hiểu lầm: Eiffel xây cầu Trường Tiền từ đầu?
  {
    id: "c1a", a: 0, b: B.c1_sai - 0.1, set: EF_ID, light: "golden", blur: 1, sunAz: 112, sunEl: 34, focus: [0, 7, -2],
    params: () => PE({ winnerHl: 0, loserHl: 0.4 }),
    cast: [{ kind: "mascot", pos: [-3.0, DESK_Y, 1.8], yaw: -0.35, h: 2.1, pose: [{ t: 0, pose: "shrug_question" }], talk: SPOKEN, from: 0, to: B.c1_sai - 0.1 }],
    cam: [
      { t: 0, pos: [-17, 14.5, 24], look: [-1, 7.2, -6], fov: 46, roll: -0.02 },
      { t: B.c1_sai - 0.1, pos: [-13, 13.8, 21], look: [-1, 7.2, -6], fov: 46, roll: 0.01 },
    ],
  },
  // 2. Mở hồ sơ đấu thầu thời Pháp: thật ra không đúng!
  {
    id: "c1b", a: B.c1_sai - 0.1, b: C1.end, set: EF_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
    kicks: [{ at: B.c1_sai, amp: 0.9, frames: 7 }],
    params: () => PE({ winnerHl: 0.2, loserHl: 0.6 }),
    cast: [{ kind: "mascot", pos: [3.0, DESK_Y, 1.6], yaw: 0.35, h: 2.1, pose: [{ t: B.c1_sai - 0.1, pose: "surprised" }], talk: SPOKEN, from: B.c1_sai - 0.1, to: C1.end }],
    cam: [
      { t: B.c1_sai - 0.1, pos: [15, 13.5, 21], look: [0, 7.0, -5], fov: 46, roll: 0.02 },
      { t: C1.end, pos: [11, 13.0, 18], look: [0, 7.0, -5], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Tháng 10/1897: xét 5 hồ sơ dự thầu cầu sắt ở Huế
  {
    id: "c2a", a: C2.start, b: B.c2_win - 0.4, set: EF_ID, light: "day", blur: 0, sunAz: 108, sunEl: 38,
    params: () => PE({ winnerHl: 0.25 }),
    cast: [{ kind: "mascot", pos: [-4.0, DESK_Y, 1.6], yaw: -0.4, h: 2.0, pose: [{ t: C2.start, pose: "reading_archive" }], talk: SPOKEN, from: C2.start, to: B.c2_win - 0.4 }],
    cam: [
      { t: C2.start, pos: [-18, 15.0, 19], look: [-2, 6.2, -2], fov: 46, roll: 0.02 },
      { t: B.c2_win - 0.4, pos: [-14, 14.0, 17], look: [-2, 6.2, -2], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Ngày 5/11/1897: liên danh Schneider & Letellier trúng thầu
  {
    id: "c2b", a: B.c2_win - 0.4, b: C2.end, set: EF_ID, light: "day", blur: 0, sunAz: 108, sunEl: 38,
    kicks: [{ at: B.c2_win, amp: 0.85, frames: 7 }],
    params: (t) => PE({ winnerHl: ramp(t, B.c2_win - 0.1, 0.5) }),
    cast: [{ kind: "mascot", pos: [-8.5, DESK_Y, 1.5], yaw: -0.35, h: 2.0, pose: [{ t: B.c2_win - 0.4, pose: "pointing" }], talk: SPOKEN, from: B.c2_win - 0.4, to: C2.end }],
    cam: [
      { t: B.c2_win - 0.4, pos: [-16, 13.5, 16], look: [-6.5, 6.2, -2], fov: 45, roll: -0.01 },
      { t: C2.end, pos: [-13, 13.0, 14], look: [-6.5, 6.2, -2], fov: 45, roll: 0.01 },
    ],
  },
  // 5. Levallois-Perret (Eiffel) trượt thầu, nhận 2.000 franc
  {
    id: "c3a", a: C3.start, b: B.c3_ts - 0.2, set: EF_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 32,
    kicks: [{ at: B.c3_rot, amp: 0.9, frames: 7 }],
    params: (t) => PE({ winnerHl: 0.2, loserHl: ramp(t, B.c3_rot - 0.1, 0.5) }),
    cast: [{ kind: "mascot", pos: [3.2, DESK_Y, 1.5], yaw: 0.4, h: 2.0, pose: [{ t: C3.start, pose: "shrug_question" }, { t: B.c3_rot, pose: "surprised" }], talk: SPOKEN, from: C3.start, to: B.c3_ts - 0.2 }],
    cam: [
      { t: C3.start, pos: [14, 14.5, 18], look: [0, 6.4, -2], fov: 46, roll: -0.02 },
      { t: B.c3_ts - 0.2, pos: [11, 13.5, 15], look: [0, 6.4, -2], fov: 46, roll: 0.01 },
    ],
  },
  // 6. TS. Trần Đình Hằng: nhiều bản vẽ cổ lan trên mạng là bản trượt thầu
  {
    id: "c3b", a: B.c3_ts - 0.2, b: C3.end, set: EF_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 32,
    params: () => PE({ winnerHl: 0.15, loserHl: 0.9 }),
    cast: [{ kind: "mascot", pos: [10.0, DESK_Y, -1.5], yaw: 0.45, h: 2.0, pose: [{ t: B.c3_ts - 0.2, pose: "magnifying_glass" }], talk: SPOKEN, from: B.c3_ts - 0.2, to: C3.end }],
    cam: [
      { t: B.c3_ts - 0.2, pos: [21, 13.5, 12], look: [9.5, 6.2, -7], fov: 46, roll: 0.01 },
      { t: C3.end, pos: [19, 13.0, 9], look: [9.5, 6.2, -7], fov: 46, roll: -0.01 },
    ],
  },
  // 7. Năm 1937 lấy lại tên Eiffel, cùng thợ Huế đại tu 29 tháng
  {
    id: "c4a", a: C4.start, b: B.c4_bac - 0.3, set: TT_ID, light: "day", blur: 0, sunAz: 112, sunEl: 38,
    params: () => PT({ paint: "grey", walk: "outside", balconies: true, flag: "none" }),
    cast: [{ kind: "mascot", pos: [-80, WALK_Y, 4.9], yaw: -0.4, h: 3.3, pose: [{ t: C4.start, pose: "pointing" }], talk: SPOKEN, from: C4.start, to: B.c4_bac - 0.3 }],
    cam: [
      { t: C4.start, pos: [-106, TT.DECK + 5.5, 22], look: [-75, TT.DECK + 4.0, 2], fov: 45, roll: -0.02 },
      { t: B.c4_bac - 0.3, pos: [-99, TT.DECK + 5.5, 20], look: [-73, TT.DECK + 4.0, 2], fov: 45, roll: 0.01 },
    ],
  },
  // 8. Đưa 2 lối đi bộ ra ngoài vòm thép và sơn nhũ bạc
  {
    id: "c4b", a: B.c4_bac - 0.3, b: C4.end, set: TT_ID, light: "day", blur: 0, sunAz: 105, sunEl: 36,
    params: () => PT({ paint: "silver", walk: "outside", balconies: true, walkHl: 0.85, flag: "none" }),
    cast: [{ kind: "mascot", pos: [76, WALK_Y, 4.9], yaw: 0.4, h: 3.3, pose: [{ t: B.c4_bac - 0.3, pose: "magnifying_glass" }], talk: SPOKEN, from: B.c4_bac - 0.3, to: C4.end }],
    cam: [
      { t: B.c4_bac - 0.3, pos: [98, TT.DECK + 5.5, 22], look: [73, TT.DECK + 4.0, 2], fov: 45, roll: 0.02 },
      { t: C4.end, pos: [90, TT.DECK + 5.5, 20], look: [72, TT.DECK + 4.0, 2], fov: 45, roll: -0.01 },
    ],
  },
  // 9. Tóm lại 3 vai trò rõ ràng trên cầu Trường Tiền hoàng hôn
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: TT_ID, light: "golden", blur: 0, sunAz: 48, sunEl: 24,
    kicks: [{ at: B.c5_chot, amp: 0.85, frames: 7 }],
    params: () => PT({ paint: "silver", walk: "outside", balconies: true, lights: false }),
    cast: [{ kind: "mascot", pos: [-78, WALK_Y, 4.9], yaw: -0.35, h: 3.3, pose: [{ t: C5.start, pose: "neutral" }], talk: SPOKEN, from: C5.start, to: C5.end + 1 }],
    cam: [
      { t: C5.start, pos: [-106, TT.DECK + 6.0, 26], look: [-70, TT.DECK + 4.2, 2], fov: 46, roll: -0.02 },
      { t: C5.end + 1, pos: [-98, TT.DECK + 6.0, 24], look: [-68, TT.DECK + 4.2, 2], fov: 46, roll: 0.01 },
    ],
  },
];

export const shotOf = (id: string) => SHOTS.find((s) => s.id === id)!;

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: EF_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 34,
  params: () => PE({ winnerHl: 1, loserHl: 0.7 }),
  cast: [{ kind: "mascot", pos: [-3.0, DESK_Y, 1.5], yaw: -0.35, h: 2.2, pose: [{ t: 0, pose: "magnifying_glass" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-15, 13.5, 22], look: [-1, 7.2, -6], fov: 46, roll: 0 }],
};

import { THIEN_MU, ThienMuParams, TM } from "../../three/sets/thienMu";
import { clamp01, ramp, SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: ThienMuParams & SetParams): SetParams => p;
export const SET_ID = THIEN_MU.id;
const YARD_Y = TM.HILL_Y + 0.15;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Tháp 7 tầng quen thuộc bên sông Hương
  {
    id: "c1a", a: 0, b: B.c1_dinh, set: SET_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 34,
    params: () => P({ pavilion: 1, lanterns: 0.6 }),
    cast: [{ kind: "mascot", pos: [-6.5, YARD_Y, 11], yaw: -0.45, h: 3.2, pose: [{ t: 0, pose: "pointing" }], talk: SPOKEN, from: 0, to: B.c1_dinh }],
    cam: [
      { t: 0, pos: [-28, 19, 44], look: [-1, TM.HILL_Y + 7.5, -12], fov: 46, roll: -0.02 },
      { t: B.c1_dinh, pos: [-20, 18, 38], look: [0, TM.HILL_Y + 7.5, -12], fov: 45, roll: 0.01 },
    ],
  },
  // 2. Nghiêng góc nhìn vào ngôi đình có bánh xe phía sau tháp
  {
    id: "c1b", a: B.c1_dinh, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 110, sunEl: 32,
    params: () => P({ pavilion: 1, lanterns: 0.7 }),
    cast: [{ kind: "mascot", pos: [6.5, YARD_Y, -17], yaw: 0.5, h: 3.1, pose: [{ t: B.c1_dinh, pose: "shrug_question" }], talk: SPOKEN, from: B.c1_dinh, to: C1.end }],
    cam: [
      { t: B.c1_dinh, pos: [22, 19, 2], look: [0, TM.HILL_Y + 6.5, -26], fov: 46, roll: 0.02 },
      { t: C1.end, pos: [18, 18, 0], look: [0, TM.HILL_Y + 6.5, -27], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Năm 1844 — tên gọi ban đầu Từ Nhân
  {
    id: "c2a", a: C2.start, b: B.c2_tunhan, set: SET_ID, light: "day", blur: 0, sunAz: 112, sunEl: 40,
    params: () => P({ pavilion: 1 }),
    cast: [{ kind: "mascot", pos: [-8.5, YARD_Y, 2], yaw: -0.45, h: 3.2, pose: [{ t: C2.start, pose: "reading_archive" }], talk: SPOKEN, from: C2.start, to: B.c2_tunhan }],
    cam: [
      { t: C2.start, pos: [-28, 18, 30], look: [-1, TM.HILL_Y + 6.5, -8], fov: 46, roll: 0.02 },
      { t: B.c2_tunhan, pos: [-22, 18, 28], look: [-1, TM.HILL_Y + 6.5, -8], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Đổi sang tên Phước Duyên phổ biến ngày nay
  {
    id: "c2b", a: B.c2_tunhan, b: C2.end, set: SET_ID, light: "day", blur: 0, sunAz: 95, sunEl: 38,
    params: (t) => P({ pavilion: 1, towerLit: ramp(t, B.c2_pd, 0.7) }),
    cast: [{ kind: "mascot", pos: [8.5, YARD_Y, 2], yaw: 0.45, h: 3.2, pose: [{ t: B.c2_tunhan, pose: "pointing" }], talk: SPOKEN, from: B.c2_tunhan, to: C2.end }],
    cam: [
      { t: B.c2_tunhan, pos: [28, 18, 30], look: [1, TM.HILL_Y + 6.5, -8], fov: 46, roll: -0.02 },
      { t: C2.end, pos: [22, 18, 28], look: [1, TM.HILL_Y + 6.5, -8], fov: 46, roll: 0.01 },
    ],
  },
  // 5. Cấu trúc bát giác 7 tầng sáng lên từ chân đến đỉnh
  {
    id: "c3a", a: C3.start, b: B.c3_xoan - 0.5, set: SET_ID, light: "golden", blur: 0, sunAz: 95, sunEl: 30,
    params: (t) => P({ pavilion: 1, towerLit: ramp(t, B.c3_7tang - 0.1, 1.9) }),
    cast: [{ kind: "mascot", pos: [-8.0, YARD_Y, 1], yaw: -0.45, h: 3.2, pose: [{ t: C3.start, pose: "magnifying_glass" }], talk: SPOKEN, from: C3.start, to: B.c3_xoan - 0.5 }],
    cam: [
      { t: C3.start, pos: [-28, 17, 29], look: [-1, TM.HILL_Y + 6.5, -8], fov: 46, roll: -0.02 },
      { t: B.c3_xoan - 0.5, pos: [-22, 18, 28], look: [-1, TM.HILL_Y + 6.5, -8], fov: 46, roll: 0.01 },
    ],
  },
  // 6. Thân tháp cao 21 m & cầu thang xoắn bên trong
  {
    id: "c3b", a: B.c3_xoan - 0.5, b: C3.end, set: SET_ID, light: "golden", blur: 0, sunAz: 82, sunEl: 28,
    params: () => P({ pavilion: 1, towerLit: 1 }),
    cast: [{ kind: "mascot", pos: [8.0, YARD_Y, 1], yaw: 0.45, h: 3.2, pose: [{ t: B.c3_xoan - 0.5, pose: "pointing" }], talk: SPOKEN, from: B.c3_xoan - 0.5, to: C3.end }],
    cam: [
      { t: B.c3_xoan - 0.5, pos: [26, 17, 28], look: [1, TM.HILL_Y + 6.5, -8], fov: 46, roll: 0.02 },
      { t: C3.end, pos: [20, 19, 26], look: [1, TM.HILL_Y + 7.0, -8], fov: 46, roll: -0.01 },
    ],
  },
  // 7. Đình Hương Nguyện với bánh xe Pháp luân trên mái
  {
    id: "c4a", a: C4.start, b: B.c4_sap - 0.4, set: SET_ID, light: "storm", blur: 0, sunAz: 62, sunEl: 20,
    params: () => P({ pavilion: 1, rain: 0.15 }),
    cast: [{ kind: "mascot", pos: [-6.5, YARD_Y, -18], yaw: -0.45, h: 3.1, pose: [{ t: C4.start, pose: "pointing" }], talk: SPOKEN, from: C4.start, to: B.c4_sap - 0.4 }],
    cam: [
      { t: C4.start, pos: [-22, 18, -4], look: [0, TM.HILL_Y + 6.0, -28], fov: 45, roll: -0.02 },
      { t: B.c4_sap - 0.4, pos: [-17, 18, -5], look: [0, TM.HILL_Y + 6.0, -28], fov: 45, roll: 0.01 },
    ],
  },
  // 8. Bão lớn năm 1904 đánh sập hoàn toàn ngôi đình
  {
    id: "c4b", a: B.c4_sap - 0.4, b: C4.end, set: SET_ID, light: "storm", blur: 0, sunAz: 56, sunEl: 16,
    kicks: [{ at: B.c4_sap + 0.25, amp: 1.5, frames: 9 }],
    flashAt: [B.c4_sap + 0.25],
    params: (t) => P({
      rain: ramp(t, B.c4_sap - 0.4, 0.5),
      pavilion: t >= B.c4_sap + 0.25 ? 1 - clamp01((t - (B.c4_sap + 0.25)) / 0.85) : 1,
    }),
    cast: [{ kind: "mascot", pos: [8.0, YARD_Y, -19], yaw: 0.55, h: 3.2, pose: [{ t: B.c4_sap - 0.4, pose: "surprised" }], talk: SPOKEN, from: B.c4_sap - 0.4, to: C4.end }],
    cam: [
      { t: B.c4_sap - 0.4, pos: [26, 18, -2], look: [0, TM.HILL_Y + 5.5, -28], fov: 45, roll: 0.02 },
      { t: C4.end, pos: [20, 17, -4], look: [0, TM.HILL_Y + 5.0, -28], fov: 45, roll: -0.01 },
    ],
  },
  // 9. Khoảng sân sau tháp mở trống, diện mạo quen thuộc hôm nay
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "golden", blur: 0, sunAz: 48, sunEl: 24,
    params: () => P({ pavilion: 0, lanterns: 0.9 }),
    cast: [{ kind: "mascot", pos: [-8.5, YARD_Y, 6], yaw: -0.45, h: 3.2, pose: [{ t: C5.start, pose: "neutral" }], talk: SPOKEN, from: C5.start, to: C5.end + 1 }],
    cam: [
      { t: C5.start, pos: [-30, 19, 34], look: [-1, TM.HILL_Y + 6.5, -14], fov: 46, roll: -0.02 },
      { t: C5.end + 1, pos: [-24, 19, 32], look: [0, TM.HILL_Y + 6.5, -14], fov: 46, roll: 0.01 },
    ],
  },
];

export const shotOf = (id: string) => SHOTS.find((s) => s.id === id)!;

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "golden", blur: 0, sunAz: 118, sunEl: 34,
  params: () => P({ pavilion: 1, towerLit: 1 }),
  cast: [{ kind: "mascot", pos: [-8.5, YARD_Y, 7], yaw: -0.35, h: 3.3, pose: [{ t: 0, pose: "shrug_question" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-28, 18, 34], look: [-1, TM.HILL_Y + 6.5, -12], fov: 46, roll: 0 }],
};

import { THIEN_MU, ThienMuParams, TM } from "../../three/sets/thienMu";
import { SetParams, ShotSpec } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { SPOKEN } from "./ui";

const [C1, C2, C3, C4, C5] = CHAPTERS;
const P = (p: ThienMuParams & SetParams): SetParams => p;
export const SET_ID = THIEN_MU.id;
const YARD_Y = TM.HILL_Y + 0.15;

export const SHOTS: readonly ShotSpec[] = [
  // 1. Hook: câu chuyện truyền miệng trước cổng Thiên Mụ
  {
    id: "c1a", a: 0, b: B.c1_chia, set: SET_ID, light: "golden", blur: 0, sunAz: 112, sunEl: 28,
    params: () => P({ pavilion: 1, lanterns: 0.8 }),
    cast: [{ kind: "mascot", pos: [-8.0, YARD_Y, 6], yaw: -0.4, h: 3.2, pose: [{ t: 0, pose: "shrug_question" }], talk: SPOKEN, from: 0, to: B.c1_chia }],
    cam: [
      { t: 0, pos: [-28, 19, 34], look: [-1, TM.HILL_Y + 6.5, -14], fov: 46, roll: -0.02 },
      { t: B.c1_chia, pos: [-22, 19, 30], look: [-1, TM.HILL_Y + 6.5, -14], fov: 46, roll: 0.01 },
    ],
  },
  // 2. Nghi hoặc "chia tay? thật hay tin đồn?"
  {
    id: "c1b", a: B.c1_chia, b: C1.end, set: SET_ID, light: "golden", blur: 0, sunAz: 108, sunEl: 26,
    kicks: [{ at: B.c1_chia, amp: 0.85, frames: 7 }],
    params: () => P({ pavilion: 1, lanterns: 0.9 }),
    cast: [{ kind: "mascot", pos: [6.5, YARD_Y, 2], yaw: 0.45, h: 3.2, pose: [{ t: B.c1_chia, pose: "surprised" }, { t: B.c1_chia + 2.0, pose: "shrug_question" }], talk: SPOKEN, from: B.c1_chia, to: C1.end }],
    cam: [
      { t: B.c1_chia, pos: [24, 19, 28], look: [0, TM.HILL_Y + 6.5, -16], fov: 46, roll: 0.02 },
      { t: C1.end, pos: [18, 19, 24], look: [0, TM.HILL_Y + 6.5, -16], fov: 46, roll: -0.01 },
    ],
  },
  // 3. Dẫn nguồn NNC. Hồ Vĩnh xác nhận tin đồn dân gian
  {
    id: "c2a", a: C2.start, b: B.c2_truyen - 0.2, set: SET_ID, light: "day", blur: 0, sunAz: 118, sunEl: 40,
    params: () => P({ pavilion: 1 }),
    cast: [{ kind: "mascot", pos: [6.5, YARD_Y, -6], yaw: 0.45, h: 3.1, pose: [{ t: C2.start, pose: "reading_archive" }], talk: SPOKEN, from: C2.start, to: B.c2_truyen - 0.2 }],
    cam: [
      { t: C2.start, pos: [24, 18, 16], look: [0, TM.HILL_Y + 6.0, -24], fov: 46, roll: 0.02 },
      { t: B.c2_truyen - 0.2, pos: [19, 18, 12], look: [0, TM.HILL_Y + 6.0, -24], fov: 46, roll: -0.01 },
    ],
  },
  // 4. Truyền miệng lâu thành quen tai bên sân Tam Quan
  {
    id: "c2b", a: B.c2_truyen - 0.2, b: C2.end, set: SET_ID, light: "day", blur: 0, sunAz: 110, sunEl: 38,
    params: () => P({ pavilion: 1 }),
    cast: [{ kind: "mascot", pos: [-6.5, YARD_Y, -7], yaw: -0.45, h: 3.1, pose: [{ t: B.c2_truyen - 0.2, pose: "neutral" }], talk: SPOKEN, from: B.c2_truyen - 0.2, to: C2.end }],
    cam: [
      { t: B.c2_truyen - 0.2, pos: [-24, 18, 14], look: [0, TM.HILL_Y + 6.0, -24], fov: 46, roll: -0.02 },
      { t: C2.end, pos: [-19, 18, 10], look: [0, TM.HILL_Y + 6.0, -24], fov: 46, roll: 0.01 },
    ],
  },
  // 5. Bước vào sân Đại Hùng Bảo Điện: thực tế chùa từng làm lễ hằng thuận
  {
    id: "c3a", a: C3.start, b: B.c3_chuc - 0.2, set: SET_ID, light: "golden", blur: 0, sunAz: 95, sunEl: 30,
    kicks: [{ at: B.c3_cuoi, amp: 0.85, frames: 7 }],
    params: () => P({ pavilion: 1, lanterns: 1 }),
    cast: [{ kind: "mascot", pos: [-7.0, YARD_Y, -49.5], yaw: -0.4, h: 2.9, pose: [{ t: C3.start, pose: "neutral" }], talk: SPOKEN, from: C3.start, to: B.c3_chuc - 0.2 }],
    cam: [
      { t: C3.start, pos: [-20, 17.0, -34], look: [0, TM.HILL_Y + 4.2, -58], fov: 46, roll: -0.02 },
      { t: B.c3_chuc - 0.2, pos: [-17, 16.8, -36], look: [0, TM.HILL_Y + 4.2, -58], fov: 46, roll: 0.01 },
    ],
  },
  // 6. Nghi lễ cưới theo Phật giáo chúc phúc đôi lứa
  {
    id: "c3b", a: B.c3_chuc - 0.2, b: C3.end, set: SET_ID, light: "golden", blur: 0, sunAz: 88, sunEl: 28,
    params: () => P({ pavilion: 1, lanterns: 1 }),
    cast: [{ kind: "mascot", pos: [7.0, YARD_Y, -49.5], yaw: 0.4, h: 2.9, pose: [{ t: B.c3_chuc - 0.2, pose: "pointing" }], talk: SPOKEN, from: B.c3_chuc - 0.2, to: C3.end }],
    cam: [
      { t: B.c3_chuc - 0.2, pos: [20, 17.0, -34], look: [0, TM.HILL_Y + 4.2, -58], fov: 46, roll: 0.02 },
      { t: C3.end, pos: [17, 16.8, -36], look: [0, TM.HILL_Y + 4.2, -58], fov: 46, roll: -0.01 },
    ],
  },
  // 7. Tách bạch hai quả chuông: 1710 vs 1815
  {
    id: "c4a", a: C4.start, b: B.c4_1815 - 0.3, set: SET_ID, light: "night", blur: 1,
    params: () => P({ pavilion: 1, bellGlow: 0.6, lanterns: 1 }),
    cast: [{ kind: "mascot", pos: [22.5, YARD_Y, -16], yaw: 0.4, h: 3.0, pose: [{ t: C4.start, pose: "magnifying_glass" }], talk: SPOKEN, from: C4.start, to: B.c4_1815 - 0.3 }],
    cam: [
      { t: C4.start, pos: [34, 17.5, 0], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: 0.02 },
      { t: B.c4_1815 - 0.3, pos: [30, 17.5, -1], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: -0.01 },
    ],
  },
  // 8. Quả chuông 1815 sáng vang trong đêm đèn lồng
  {
    id: "c4b", a: B.c4_1815 - 0.3, b: C4.end, set: SET_ID, light: "night", blur: 1,
    params: () => P({ pavilion: 1, bell1815: 1, lanterns: 1 }),
    cast: [{ kind: "mascot", pos: [20.5, YARD_Y, -16], yaw: 0.35, h: 3.0, pose: [{ t: B.c4_1815 - 0.3, pose: "pointing" }], talk: SPOKEN, from: B.c4_1815 - 0.3, to: C4.end }],
    cam: [
      { t: B.c4_1815 - 0.3, pos: [29, 17.5, 1], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: -0.01 },
      { t: C4.end, pos: [26, 18.0, 0], look: [TM.BELL[0], TM.HILL_Y + 4.2, TM.BELL[2]], fov: 46, roll: 0.01 },
    ],
  },
  // 9. 108 tiếng chuông ngân vang khắp đồi Hà Khê — yên tâm đến Huế
  {
    id: "c5a", a: C5.start, b: C5.end + 1, set: SET_ID, light: "night", blur: 0,
    params: () => P({ pavilion: 1, bell1815: 1, towerLit: 1, lanterns: 1 }),
    cast: [{ kind: "mascot", pos: [9.5, YARD_Y, 4], yaw: 0.4, h: 3.1, pose: [{ t: C5.start, pose: "neutral" }], talk: SPOKEN, from: C5.start, to: C5.end + 1 }],
    cam: [
      { t: C5.start, pos: [30, 20, 28], look: [0, TM.HILL_Y + 6.5, -16], fov: 46, roll: -0.02 },
      { t: C5.end + 1, pos: [24, 21, 24], look: [0, TM.HILL_Y + 6.5, -16], fov: 46, roll: 0.01 },
    ],
  },
];

export const shotOf = (id: string) => SHOTS.find((s) => s.id === id)!;

export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "night", blur: 0,
  params: () => P({ pavilion: 1, bell1815: 1, towerLit: 1, lanterns: 1 }),
  cast: [{ kind: "mascot", pos: [-8.5, YARD_Y, 7], yaw: -0.35, h: 3.2, pose: [{ t: 0, pose: "shrug_question" }], from: 0, to: 1 }],
  cam: [{ t: 0, pos: [-28, 18, 34], look: [-1, TM.HILL_Y + 6.5, -12], fov: 46, roll: 0 }],
};

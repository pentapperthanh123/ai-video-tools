// EP01: the 3D camera stage, one shot list for the whole body. Every time is a VO beat (beats.ts), so the cut follows
// the narration when the voice or the tempo changes. No character stands in the 3D world: Mèo Mệ lives in the framed
// inset of ui.tsx.
import { TT, ttMid } from "../../three/sets/truongTien";
import { orbit, ramp, SetParams, ShotSpec, clamp01, lerp } from "../../three/spec";
import { BEATS as B, CHAPTERS } from "./beats";
import { FALL_DUR, FALL_ORDER, spread, T_ABUT, T_BUILT, T_FALL, T_LIFT, T_PIER, T_SPAN, T_VAY } from "./counts";
import { BOARD_A, BOARD_B, BridgeParams, SET_ID } from "./set";

const GOLD = "#f6c445", RED = "#ef4b3a", VIOLET = "#8a55e6", CORAL = "#ff6f4d", CREAM = "#fff1cf";
const [C1, C2, C3, C4, C5] = CHAPTERS;
const DY = TT.DECK + 0.3;

/** how far the two rows stand apart (m) while the 12 vày are counted */
export const EX12 = 13;

const P = (p: BridgeParams & SetParams): SetParams => p;
/** deck and railings as the sources describe 1900–1906: walkways inside the trusses, no balconies, no flag tower flag */
const OLD_LAYOUT = { walk: "inside", balconies: false, flag: "none", paint: "grey" } as const;

export const SHOTS: readonly ShotSpec[] = [
  // ---------------- 1 · 12 ở đâu? (cold-open 0.00s: bay sát mặt nước vào vòm cầu đêm) ----------------
  {
    id: "c1a", a: 0, b: B.c1_dem, set: SET_ID, light: "night", blur: 3,
    params: (t) => ({ lights: "rainbow", litSpans: 1 + spread(0.05, B.c1_nhip, 5).filter((x) => t >= x).length }),
    cam: [
      { t: 0, pos: [-98, 2.8, 22], look: [-64, 12.5, -2], fov: 56, roll: -0.07 },
      { t: B.c1_dem, pos: [-72, 8.6, 19], look: [-18, 11.5, -3], fov: 48, roll: 0.02 },
    ],
  },
  {
    id: "c1b", a: B.c1_dem, b: B.c1_rua, set: SET_ID, light: "night", blur: 0,
    xfade: 0.14,
    kicks: [{ at: B.c1_dem, amp: 0.9, frames: 6 }],
    params: () => ({ lights: "rainbow", litSpans: 6 }),
    cam: [
      { t: B.c1_dem, pos: [-204, 38, 92], look: [-36, 22, -4], fov: 48, roll: 0.02 },
      { t: B.c1_rua, pos: [-190, 45, 76], look: [-40, 21, -5], fov: 46.5, roll: 0 },
    ],
  },
  {
    id: "c1c", a: B.c1_rua, b: C1.end, set: SET_ID, light: "night", blur: 0,
    kicks: [{ at: B.c1_rua + 0.25, amp: 1.3, frames: 7 }],
    flashAt: [B.c1_rua + 0.25],
    params: () => ({ lights: "rainbow", litSpans: 6 }),
    cam: [
      { t: B.c1_rua, pos: [-190, 45, 76], look: [-40, 21, -5], fov: 46.5 },
      { t: C1.end, pos: [-176, 52, 60], look: [-42, 20, -6], fov: 45.5, roll: -0.03 },
    ],
  },

  // ---------------- 2 · Giải phẫu cây cầu ----------------
  // bản vẽ: bay thấp dọc mặt nước lùi chéo để thấy rõ vòm thép 402,6 m
  {
    id: "c2a", a: C2.start, b: B.c2_hop_dong, set: SET_ID, light: "day", blur: 0,
    params: () => P(OLD_LAYOUT),
    cam: [
      { t: C2.start, pos: [-112, 9.5, -45], look: [-72, 13, 0], fov: 48, roll: -0.04 },
      { t: B.c2_song - 0.1, pos: [-168, 28, -68], look: [-64, 10, 0], fov: 46 },
      { t: B.c2_dai + 0.8, pos: [-224, 62, -56], look: [-48, 2, 0], fov: 45, roll: 0 },
      { t: B.c2_hop_dong, pos: [-233, 70, -54], look: [-48, 0, 0], fov: 45, roll: 0 },
    ],
  },
  // lắp từng nhịp giữa hai mốc 1897 và 1900, nhìn từ bờ bắc
  {
    id: "c2b", a: B.c2_hop_dong, b: B.c2_gac, set: SET_ID, light: "day", blur: 0,
    params: (t) => P({ ...OLD_LAYOUT, built: T_BUILT.reduce((n, x) => n + clamp01((t - x) / 0.42), 0) }),
    cam: [
      { t: B.c2_hop_dong, pos: [214, 52, 100], look: [26, 0, 0], fov: 44, roll: -0.02 },
      { t: B.c2_gac, pos: [226, 74, 74], look: [28, -4, 0], fov: 43, roll: 0 },
    ],
  },
  // đếm 5 trụ, 2 mố, 6 nhịp
  {
    id: "c2c", a: B.c2_gac, b: B.c2_moi_nhip, set: SET_ID, light: "day", blur: 0,
    kicks: [{ at: B.c2_sau_nhip, amp: 0.8, frames: 6 }],
    params: (t) => {
      const piers: Record<number, { k: number; color: string }> = {};
      T_PIER.forEach((x, i) => { piers[i + 1] = { k: ramp(t, x, 0.22), color: GOLD }; });
      T_ABUT.forEach((x, i) => { piers[i * 6] = { k: ramp(t, x, 0.26), color: CORAL }; });
      const hl: Record<number, string> = {};
      T_SPAN.forEach((x, i) => { if (t >= x) hl[i + 1] = CREAM; });
      return P({ piers, hl });
    },
    cam: [
      { t: B.c2_gac, pos: [-232, 40, 106], look: [-52, 6, -8], fov: 46, roll: 0.02 },
      { t: B.c2_mo + 0.5, pos: [-250, 62, 84], look: [-46, 4, -10], fov: 46 },
      { t: B.c2_moi_nhip, pos: [-252, 72, 74], look: [-46, 3, -10], fov: 45.5 },
    ],
  },
  // một nhịp, chính diện
  {
    id: "c2d", a: B.c2_moi_nhip, b: B.c2_mat_cau, set: SET_ID, light: "day", blur: 0,
    params: () => P({ ...OLD_LAYOUT, hl: { 3: GOLD } }),
    cam: [
      { t: B.c2_moi_nhip, pos: [-31, 11, 128], look: [-22, 9.6, 0], fov: 42 },
      { t: B.c2_mat_cau, pos: [-13, 12.6, 112], look: [-19, 9.4, 0], fov: 41.5 },
    ],
  },
  // mặt cầu nhìn từ trên xuống, giữa hai trụ để không có mũi trụ nào lọt vào khung
  {
    id: "c2e", a: B.c2_mat_cau, b: B.c2_ngo, set: SET_ID, light: "day", blur: 0,
    params: () => P({ ...OLD_LAYOUT, deck: "wood", pour: -200 }),
    cam: [
      { t: B.c2_mat_cau, pos: [-40, 44, 3], look: [-23, 8, 0], fov: 40, roll: 0.06 },
      { t: B.c2_ngo, pos: [-32, 37, 0], look: [-21, 8, 0], fov: 40, roll: 0 },
    ],
  },
  // bay từ chính diện sang góc chéo rồi lên đầu cầu; hai mặt vày tách ra hai bên hông
  {
    id: "c2f", a: B.c2_ngo, b: B.c2_vay, set: SET_ID, light: "day", blur: 0,
    params: (t) => P({ ...OLD_LAYOUT, rows: t >= B.c2_nhip_nao - 0.1 ? { front: RED, back: VIOLET } : {}, explode: 13 * ramp(t, B.c2_nhip_nao - 0.05, 0.9) }),
    cam: [
      { t: B.c2_ngo, pos: [-62, 12, 118], look: [-60, 9, 0], fov: 42 },
      { t: B.c2_nhip_nao + 0.2, pos: [-150, 34, 92], look: [-72, 8, 0], fov: 44 },
      { t: B.c2_vay, pos: [-196, 70, 34], look: [-62, 0, 0], fov: 45 },
    ],
  },
  // cận một vày
  {
    id: "c2g", a: B.c2_vay, b: B.c2_nhan, set: SET_ID, light: "day", blur: 7,
    params: () => P({ ...OLD_LAYOUT, rows: { front: RED, back: VIOLET } }),
    cam: [
      { t: B.c2_vay, pos: [-112, 9.6, 34], look: [-95, 15.6, 4], fov: 45, roll: -0.05 },
      { t: B.c2_nhan, pos: [-90, 11.6, 38], look: [-99, 15, 4], fov: 41, roll: 0.03 },
    ],
  },
  // hai hàng tách rời: sáng từng cặp tới đủ 12 (bay gần vào 12 vày 3D đang mở ra)
  {
    id: "c2h", a: B.c2_nhan, b: C2.end, set: SET_ID, light: "day", blur: 0,
    kicks: [{ at: B.c2_12, amp: 1.6, frames: 9 }],
    flashAt: [B.c2_12],
    params: (t) => {
      const vay: Record<number, string> = {};
      for (let i = 0; i < 12; i++) if (t >= T_VAY[i]) vay[i + 1] = i % 2 ? VIOLET : RED;
      return P({ ...OLD_LAYOUT, vay, vayGlow: 1.0, explode: EX12, unfold: 1.25 * ramp(t, B.c2_nhan - 0.1, 0.5) });
    },
    cam: [
      { t: B.c2_nhan, pos: [-196, 74, 14], look: [-56, 6, 0], fov: 50 },
      { t: B.c2_12, pos: [-198, 90, 2], look: [-50, 6, 0], fov: 51 },
      { t: C2.end, pos: [-190, 94, -4], look: [-48, 6, 0], fov: 51 },
    ],
  },

  // ---------------- 3 · Ai đảo chữ? (hoàng hôn sau hai tấm thẻ) ----------------
  {
    id: "c3a", a: C3.start, b: B.c3_ca_dao, set: SET_ID, light: "golden", blur: 9,
    params: () => P(OLD_LAYOUT),
    cam: [
      { t: C3.start, pos: [-104, 6.2, 52], look: [8, 13, -12], fov: 41, roll: 0.03 },
      { t: B.c3_ca_dao, pos: [-84, 8.4, 44], look: [22, 13, -12], fov: 38, roll: 0 },
    ],
    sunAz: 5, sunEl: 8,
  },
  {
    id: "c3b", a: B.c3_ca_dao, b: B.c3_cau2, set: SET_ID, light: "golden", blur: 10,
    params: () => P(OLD_LAYOUT),
    cam: [
      { t: B.c3_ca_dao, pos: [-150, 40, 66], look: [96, 16, -70], fov: 38, roll: -0.02 },
      { t: B.c3_cau2, pos: [-118, 34, 78], look: [104, 14, -60], fov: 36, roll: 0.01 },
    ],
    sunAz: -20, sunEl: 10,
  },
  {
    id: "c3c", a: B.c3_cau2, b: B.c3_ts, set: SET_ID, light: "golden", blur: 9,
    params: () => P(OLD_LAYOUT),
    cam: [
      { t: B.c3_cau2, pos: [118, 5.4, 70], look: [40, 12, -20], fov: 42, roll: 0.03 },
      { t: B.c3_ts, pos: [96, 7.4, 60], look: [20, 12, -20], fov: 39, roll: -0.01 },
    ],
    sunAz: 14, sunEl: 8,
  },
  {
    id: "c3d", a: B.c3_ts, b: B.c3_dao - 0.12, set: SET_ID, light: "golden", blur: 8,
    params: () => P(OLD_LAYOUT),
    cam: [
      { t: B.c3_ts, pos: [-118, DY + 2.6, 0.6], look: [-70, DY + 5.2, 0], fov: 50, roll: -0.03 },
      { t: B.c3_dao - 0.12, pos: [-96, DY + 3.4, 0], look: [-40, DY + 5.4, 0], fov: 46, roll: 0.02 },
    ],
    sunAz: 4, sunEl: 9,
  },
  {
    id: "c3e", a: B.c3_dao - 0.12, b: C3.end, set: SET_ID, light: "golden", blur: 5,
    kicks: [{ at: B.c3_6vai, amp: 0.9, frames: 6 }, { at: B.c3_12nhip, amp: 0.9, frames: 6 }],
    params: () => P({ ...OLD_LAYOUT, rows: { front: RED, back: VIOLET } }),
    cam: [
      { t: B.c3_dao - 0.12, pos: [-196, 44, -74], look: [-40, 6, 0], fov: 44, roll: -0.03 },
      { t: C3.end, pos: [-212, 60, -58], look: [-34, 4, 0], fov: 43, roll: 0.01 },
    ],
    sunAz: 8, sunEl: 10,
  },

  // ---------------- 4 · Bão năm Thìn, đúc lại, xi-moong ----------------
  {
    id: "c4a", a: C4.start, b: B.c4_cuon - 0.35, set: SET_ID, light: "storm", blur: 2,
    kicks: [{ at: B.c4_bao, amp: 1.1, frames: 7 }],
    params: (t) => P({ ...OLD_LAYOUT, deck: "wood", swell: 0.3 + 0.7 * ramp(t, C4.start, B.c4_cuon - 0.35 - C4.start) }),
    cam: [
      { t: C4.start, pos: [88, 6.0, 98], look: [14, 14, 0], fov: 47, roll: -0.03 },
      { t: B.c4_cuon - 0.35, pos: [62, 9.2, 80], look: [-4, 12, 0], fov: 51, roll: 0.04 },
    ],
  },
  {
    id: "c4b", a: B.c4_cuon - 0.35, b: B.c4_sua, set: SET_ID, light: "storm", blur: 0,
    flashAt: [B.c4_cuon - 0.25],
    kicks: T_FALL.map((x, i) => ({ at: x + FALL_DUR * 0.86, amp: 1.6 + 0.2 * i, frames: 10 })).concat([{ at: B.c4_cuon - 0.25, amp: 1.3, frames: 9 }]),
    params: (t) => {
      const fall: Record<number, number> = {};
      FALL_ORDER.forEach((s, i) => { fall[s] = clamp01((t - T_FALL[i]) / FALL_DUR); });
      return P({ ...OLD_LAYOUT, deck: "wood", swell: 1, fall });
    },
    cam: [
      { t: B.c4_cuon - 0.35, pos: [-112, 34, 80], look: [26, 9, 2], fov: 51, roll: 0.05 },
      { t: B.c4_xuong, pos: [-106, 31, 86], look: [34, 8, 4], fov: 51.5, roll: -0.04 },
      { t: B.c4_sua, pos: [-102, 33, 92], look: [38, 8, 4], fov: 51, roll: 0.02 },
    ],
    fx: FALL_ORDER.map((s, i) => ({ kind: "splash" as const, at: T_FALL[i] + FALL_DUR * 0.7, pos: [ttMid(s), 5.5, 13] as const, size: 36, dur: 0.75 })),
  },
  {
    id: "c4c", a: B.c4_sua, b: B.c4_van_go, set: SET_ID, light: "day", blur: 0, flashAt: [B.c4_sua],
    params: (t) => {
      const fall: Record<number, number> = {};
      FALL_ORDER.forEach((s, i) => { fall[s] = 1 - ramp(t, T_LIFT[i], 0.75); });
      return P({ ...OLD_LAYOUT, deck: "wood", swell: 0.22 * (1 - ramp(t, B.c4_sua, 0.9)), fall });
    },
    cam: [
      { t: B.c4_sua, pos: [196, 62, 92], look: [36, 0, 4], fov: 46, roll: -0.03 },
      { t: B.c4_van_go, pos: [168, 74, 74], look: [32, 0, 2], fov: 44, roll: 0 },
    ],
  },
  // trên mặt cầu: ván gỗ, lưới thép, bê tông quét dần tới
  {
    id: "c4d", a: B.c4_van_go, b: B.c4_moi_la, set: SET_ID, light: "day", blur: 5,
    params: (t) => P({ ...OLD_LAYOUT, deck: "wood", pour: pourFront(t) }),
    cam: [
      { t: B.c4_van_go, pos: [-117.5, DY + 5.6, 1.6], look: [-103, DY + 0.9, 0], fov: 52, roll: 0.03 },
      { t: B.c4_moi_la, pos: [-103, DY + 5.8, 0.6], look: [-87, DY + 0.7, 0], fov: 50, roll: -0.01 },
    ],
    focus: (t) => [pourFront(t) - 2, DY, 0],
  },
  {
    id: "c4e", a: B.c4_moi_la, b: B.c4_ke, set: SET_ID, light: "day", blur: 0,
    params: () => P({ ...OLD_LAYOUT, deck: "concrete" }),
    cam: [
      { t: B.c4_moi_la, pos: [-128, DY + 4.4, 0.4], look: [-88, DY + 3.2, 0], fov: 50, roll: -0.02 },
      { t: B.c4_ke, pos: [-172, 58, 26], look: [-58, 2, 0], fov: 46, roll: 0 },
    ],
  },
  // bên chợ Đông Ba: nền cho tờ thơ
  {
    id: "c4f", a: B.c4_ke, b: B.c4_l3, set: SET_ID, light: "golden", blur: 9,
    params: () => P({ ...OLD_LAYOUT, deck: "concrete" }),
    cam: [
      { t: B.c4_ke, pos: [-20, 8, 92], look: [92, 13, -20], fov: 42, roll: 0.02 },
      { t: B.c4_l3, pos: [18, 11, 80], look: [112, 12, -26], fov: 38, roll: -0.01 },
    ],
    sunAz: 10, sunEl: 9,
  },
  {
    id: "c4g", a: B.c4_l3, b: B.c4_xi_mang, set: SET_ID, light: "golden", blur: 8,
    params: () => P({ ...OLD_LAYOUT, deck: "concrete" }),
    cam: [
      { t: B.c4_l3, pos: [-10, 4.6, -66], look: [-62, 13, 0], fov: 43, roll: -0.03 },
      { t: B.c4_xi_mang, pos: [8, 6.6, -76], look: [-46, 13, 0], fov: 40, roll: 0.02 },
    ],
    sunAz: 12, sunEl: 9,
  },
  {
    id: "c4h", a: B.c4_xi_mang, b: C4.end, set: SET_ID, light: "golden", blur: 6,
    params: () => P({ ...OLD_LAYOUT, deck: "concrete" }),
    cam: [
      { t: B.c4_xi_mang, pos: [-106, DY + 3.0, -0.6], look: [-60, DY + 3.6, 0], fov: 48, roll: 0.02 },
      { t: C4.end, pos: [-76, DY + 4.4, 0.4], look: [-26, DY + 4.2, 0], fov: 45, roll: -0.02 },
    ],
    sunAz: 5, sunEl: 9,
  },

  // ---------------- 5 · Hẹn Tập 2 (đêm lên đèn: bay xuyên vòm cầu) ----------------
  {
    id: "c5a", a: C5.start, b: B.c5_hai_bien, set: SET_ID, light: "night", blur: 4,
    params: () => P({ lights: "rainbow", boards: true }),
    cam: [
      { t: C5.start, pos: [82, DY + 2.4, 0.2], look: [30, DY + 4.2, 0], fov: 58, roll: 0.06 },
      { t: B.c5_mot_cau + 0.3, pos: [-26, DY + 2.5, -0.3], look: [-84, DY + 4.2, 0], fov: 59, roll: -0.03 },
      { t: B.c5_hai_bien, pos: [-98, DY + 2.8, 0.5], look: [-138, DY + 3.0, 6], fov: 52, roll: 0.01 },
    ],
  },
  {
    id: "c5b", a: B.c5_hai_bien, b: B.c5_trang - 0.1, set: SET_ID, light: "night", blur: 6,
    kicks: [{ at: B.c5_truong, amp: 0.6, frames: 6 }],
    params: () => P({ lights: "rainbow", boards: true }),
    focus: [BOARD_A.x, BOARD_A.y, BOARD_A.z],
    cam: [
      { t: B.c5_hai_bien, pos: [-108, 11.4, 40], look: [BOARD_A.x + 4, BOARD_A.y - 0.6, BOARD_A.z], fov: 44, roll: 0.05 },
      { t: B.c5_truong + 0.2, pos: [-117.2, 10.6, 27.5], look: [BOARD_A.x + 0.4, BOARD_A.y - 1.5, BOARD_A.z], fov: 42, roll: 0 },
      { t: B.c5_trang - 0.1, pos: [-118.6, 10.4, 25.6], look: [BOARD_A.x + 0.2, BOARD_A.y - 1.5, BOARD_A.z], fov: 41, roll: -0.01 },
    ],
  },
  {
    id: "c5c", a: B.c5_trang - 0.1, b: B.c5_ten, set: SET_ID, light: "night", blur: 6,
    kicks: [{ at: B.c5_trang + 0.05, amp: 0.8, frames: 6 }],
    params: () => P({ lights: "rainbow", boards: true }),
    focus: [BOARD_B.x, BOARD_B.y, BOARD_B.z],
    cam: [
      { t: B.c5_trang - 0.1, pos: [111, 12.4, 36], look: [BOARD_B.x - 3, BOARD_B.y - 1.4, BOARD_B.z], fov: 44, roll: -0.05 },
      { t: B.c5_trang + 0.4, pos: [117.4, 11.4, 27.5], look: [BOARD_B.x - 0.4, BOARD_B.y - 2.2, BOARD_B.z], fov: 42, roll: 0 },
      { t: B.c5_ten, pos: [118.4, 11.2, 25.8], look: [BOARD_B.x - 0.2, BOARD_B.y - 2.2, BOARD_B.z], fov: 41, roll: 0.01 },
    ],
  },
  {
    id: "c5d", a: B.c5_ten, b: C5.end + 1, set: SET_ID, light: "night", blur: 3,
    kicks: [{ at: B.c5_tap2, amp: 1.3, frames: 8 }],
    params: () => P({ lights: "rainbow" }),
    cam: [
      orbit(B.c5_ten, [-28, 8, 0], 205, -58, 18, 42, 0.03),
      orbit(C5.end, [-28, 9, 0], 176, -47, 14, 41, 0),
    ],
  },
];

/** x of the pour front: starts just ahead of the camera, runs along the deck while the camera follows */
export function pourFront(t: number): number {
  // quick at first, so the concrete is in view when "bê tông" is read, then it slows down ahead of the camera
  return lerp(-112.5, -84, 1 - Math.pow(1 - clamp01((t - (B.c4_duc - 0.35)) / (B.c4_moi_la - B.c4_duc + 0.35)), 1.6));
}

export const shotOf = (id: string): ShotSpec => {
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`ep01: no shot "${id}"`);
  return s;
};

/** cover still: day, the whole bridge from the south end with its two rows of vày in two colours */
export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: SET_ID, light: "day", blur: 0,
  params: () => P({ ...OLD_LAYOUT, rows: { front: RED, back: VIOLET } }),
  cam: [{ t: 0, pos: [-206, 46, 92], look: [-34, 13, 0], fov: 46, roll: -0.02 }],
};

// Tập 01 (3D): "6 vài 12 nhịp — đếm đâu ra?" (Nâng cấp đồng bộ Hook 0–3s, Huế Level 2, 3D Cinematography & Overlays).
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";
import type { OverlaySpec } from "../../overlay/Overlays";
import { SETS } from "../../three/sets";
import { TT, TT_ANCHOR, ttMid, ttX } from "../../three/sets/truongTien";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";
import VO from "@projects/hue-3d/episodes/ep01/out/vo_timing.json";

const S = TIMING.scenes;
const GOLD = "#f6c445", RED = "#d9483b", INDIGO = "#7b4fd0";
const DY = TT.DECK + 0.3;
const TALK = VO.words.map(({ s, e, w }) => ({ s, e, w }));
const upTo = (t: number, beats: readonly number[]) => beats.filter((b) => t >= b).length;

const counting = (t: number) => {
  const n = upTo(t, [0, 1, 2, 3, 4, 5].map((k) => B.s2_count + k * 0.14));
  const hl: Record<number, string> = {};
  for (let i = 1; i <= n; i++) hl[i] = GOLD;
  return hl;
};

const shots: ShotSpec[] = [
  // S1 (0.00 -> 4.359) · Hook ngay 0–3s: vào thẳng bờ sông đêm, đèn 6 vòm bật nối tiếp, rồi kéo rộng toàn cầu khi hỏi "12 ở mô ra?"
  {
    id: "s1a", a: S[0].start, b: B.s1_why12, set: "truongTien", light: "night", blur: 13,
    params: (t) => ({ lights: "rainbow", litSpans: 1 + upTo(t, [0.18, 0.38, 0.58, 0.78, 0.98]) }),
    cam: [
      { t: 0, pos: [-137.0, 6.2, 38.0], look: [-102, 9.2, 2], fov: 48, roll: -0.065 },
      { t: B.s1_why12, pos: [-134.2, 7.0, 32.0], look: [-84, 10.6, -2], fov: 37, roll: -0.015 },
    ],
    cast: [
      { kind: "mascot", pose: [{ t: 0, pose: "surprised" }, { t: 0.75, pose: "pointing" }], pos: [-131.0, TT.BANK, 29.0], h: 2.8, hopAt: [0.22, B.s1_six_voms], talk: TALK },
      { kind: "folk", v: 1, pos: [-134.5, TT.BANK + 0.03, 18], walkTo: [-134.5, TT.BANK + 0.03, 30], from: 0, to: 3, scale: 0.92 },
      { kind: "folk", v: 4, pos: [-135.5, TT.BANK + 0.03, 40], walkTo: [-135.5, TT.BANK + 0.03, 28], from: 0, to: 3, scale: 0.9 },
    ],
    fx: [
      { kind: "stars", at: 0.22, pos: [-131.0, TT.BANK + 3.1, 29.0], size: 2.3, dur: 0.45 },
      { kind: "burst", at: B.s1_six_voms, pos: [-129.3, TT.BANK + 2.35, 28.8], size: 1.9, dur: 0.36, color: "#ffd84a" },
      { kind: "ring", at: 0.35, pos: [-100, 0.2, 10], size: 18, dur: 0.85 },
    ],
  },
  {
    id: "s1b", a: B.s1_why12, b: S[0].end, set: "truongTien", light: "night", blur: 0,
    kicks: [{ at: B.s1_why12, amp: 1.15, frames: 7 }],
    flashAt: [S[0].end - 0.05],
    params: () => ({ lights: "rainbow", litSpans: TT.N }),
    cam: [
      orbit(B.s1_why12, [-14, 7, -4], 242, 31, 13, 43, 0.04),
      orbit(S[0].end, [-10, 8, -4], 218, 20, 11, 40, 0),
    ],
    cast: [
      { kind: "mascot", pose: "shrug_question", pos: [-131.0, TT.BANK, 29.0], h: 3.1, hopAt: [B.s1_why12 + 0.2], talk: TALK },
    ],
    fx: [
      { kind: "ring", at: B.s1_why12 + 0.12, pos: [ttMid(3), 0.2, 8], size: 24, dur: 0.9 },
    ],
  },

  // S2 (4.359 -> 11.649) · "Bạn đếm đúng rồi đó": xác nhận nhanh + tô sáng 7 trụ cầu + 6 nhịp bật vàng 1→6
  {
    id: "s2a", a: S[1].start, b: B.s2_piers, set: "truongTien", light: "day", xfade: 0.24, blur: 12,
    kicks: [{ at: B.s2_ok, amp: 1.0, frames: 6 }],
    cam: [
      { t: S[1].start, pos: [-138.8, 7.0, 25.0], look: [-104, 9.6, 2], fov: 44, roll: 0.04 },
      { t: B.s2_piers, pos: [-134.8, 7.3, 21.6], look: [-96, 10.2, -3], fov: 37, roll: 0 },
    ],
    cast: [
      { kind: "mascot", pose: [{ t: 0, pose: "neutral" }, { t: B.s2_ok, pose: "pointing" }], pos: [-132.2, TT.BANK, 18.8], h: 2.8, hopAt: [B.s2_ok], talk: TALK },
      { kind: "folk", v: 3, pos: [-135, TT.BANK + 0.03, 12], walkTo: [-135, TT.BANK + 0.03, 24], from: S[1].start, to: B.s2_piers, scale: 0.94 },
    ],
  },
  {
    id: "s2c", a: B.s2_piers, b: B.s2_count, set: "truongTien", light: "day", blur: 5,
    params: () => ({ hl: { 1: GOLD }, hlPiers: [0, 1, 2, 3, 4, 5, 6] }),
    cam: [
      orbit(B.s2_piers, [ttMid(1), 7.5, 0], 146, 26, 8, 42, -0.02),
      orbit(B.s2_count, [ttMid(2), 7.5, 0], 134, 17, 7, 40, 0),
    ],
  },
  {
    id: "s2b", a: B.s2_count, b: S[1].end, set: "truongTien", light: "day", blur: 0,
    kicks: [{ at: B.s2_total, amp: 1.15, frames: 7 }],
    params: (t) => ({ hl: counting(t), hlPiers: [0, 1, 2, 3, 4, 5, 6] }),
    cam: [
      { t: B.s2_count, pos: [-188, 26, 72], look: [-64, 8, 0], fov: 42, roll: 0.02 },
      { t: S[1].end, pos: [-54, 34, 88], look: [18, 8, 0], fov: 40, roll: 0 },
    ],
    cast: [
      { kind: "folk", v: 0, pos: [-95, DY, 4.7], walkTo: [-65, DY, 4.7], from: B.s2_count, to: S[1].end, scale: 0.95 },
      { kind: "folk", v: 5, pos: [10, DY, 4.7], walkTo: [-22, DY, 4.7], from: B.s2_count, to: S[1].end, scale: 0.95 },
    ],
  },

  // S3 (11.649 -> 23.717) · Ngó hai bên hông cầu → Cận giàn thép vành lược → Tách trục 3D thấy 2 mặt trước/sau → = 12 VÀY
  {
    id: "s3a", a: S[2].start, b: 15.35, set: "truongTien", light: "day", blur: 8,
    params: () => ({ rows: { front: RED, back: INDIGO } }),
    cam: [
      { t: S[2].start, pos: [-126, DY + 9.5, 16], look: [-92, DY + 4, 0], fov: 46, roll: -0.05 },
      { t: 15.35, pos: [-112, DY + 6.0, 13.5], look: [-96, DY + 5.0, 2.5], fov: 42, roll: 0.02 },
    ],
    cast: [
      { kind: "folk", v: 2, pos: [-115, DY, 4.8], walkTo: [-96, DY, 4.8], from: S[2].start, to: 15.35, scale: 0.95 },
    ],
  },
  {
    id: "s3b1", a: 15.35, b: B.s3_two, set: "truongTien", light: "day", blur: 11,
    params: (t) => ({ rows: t >= B.s3_comb ? { front: GOLD } : {} }),
    cam: [
      { t: 15.35, pos: [-114, DY + 1.4, 8.6], look: [-98, DY + 5.4, 3.4], fov: 45, roll: -0.04 },
      { t: B.s3_two, pos: [-86, DY + 4.8, 13.0], look: [-99, DY + 5.6, 3.4], fov: 41, roll: 0.03 },
    ],
    cast: [
      { kind: "folk", v: 6, pos: [-84, DY, 4.6], walkTo: [-106, DY, 4.6], from: 15.35, to: B.s3_two, scale: 0.96 },
    ],
  },
  {
    id: "s3b2", a: B.s3_two, b: B.s3_12 - 0.12, set: "truongTien", light: "day", blur: 5,
    params: (t) => ({
      hl: t < B.s3_front ? { 1: GOLD } : {},
      rows: { front: t >= B.s3_front ? RED : RED, back: t >= B.s3_back ? INDIGO : INDIGO },
    }),
    cam: [
      { t: B.s3_two, pos: [-123, DY + 9.2, 11.8], look: [ttMid(1), DY + 4.4, 0], fov: 47, roll: 0.035 },
      { t: B.s3_12 - 0.12, pos: [-186, 50, 68], look: [-18, 8, -2], fov: 42, roll: 0 },
    ],
  },
  {
    id: "s3b3", a: B.s3_12 - 0.12, b: S[2].end, set: "truongTien", light: "day", blur: 0,
    kicks: [{ at: B.s3_12, amp: 1.4, frames: 8 }],
    flashAt: [B.s3_12],
    params: () => ({ rows: { front: RED, back: INDIGO } }),
    cam: [
      { t: B.s3_12 - 0.12, pos: [-226, 66, 98], look: [-4, 6, -4], fov: 43, roll: -0.02 },
      { t: S[2].end, pos: [-210, 58, 90], look: [-4, 6, -4], fov: 39, roll: 0 },
    ],
  },

  // S4 (23.717 -> 37.798) · Đảo chữ: Dolly theo Mèo Mệ → Cận mặt nước hoàng hôn ngược nắng → Kỳ Đài & Phu Văn Lâu sắc nét
  {
    id: "s4a", a: S[3].start, b: B.s4_ts, set: "truongTien", light: "day", blur: 13,
    cam: [
      { t: S[3].start, pos: [-50.5, DY + 1.85, 5.2], look: [-58, DY + 1.5, 4.8], fov: 43, roll: -0.03 },
      { t: B.s4_ts, pos: [-59.0, DY + 1.75, 5.1], look: [-66, DY + 1.5, 4.8], fov: 37, roll: 0.02 },
    ],
    cast: [
      {
        kind: "mascot",
        pose: [{ t: 0, pose: "magnifying_glass" }, { t: 26.5, pose: "shrug_question" }],
        pos: [-58, DY, 4.8],
        walkTo: [-66, DY, 4.8],
        from: S[3].start,
        to: B.s4_ts,
        h: 2.6,
        hopAt: [B.s4_reverse],
        talk: TALK,
      },
      { kind: "folk", v: 2, pos: [-78, DY, 4.5], walkTo: [-62, DY, 4.5], from: S[3].start, to: B.s4_ts, scale: 0.95 },
      { kind: "folk", v: 5, pos: [-62, DY, -4.6], walkTo: [-76, DY, -4.6], from: S[3].start, to: B.s4_ts, scale: 0.94 },
    ],
  },
  {
    id: "s4b1", a: B.s4_ts, b: B.s4_variant, set: "truongTien", light: "golden", xfade: 0.25, blur: 5,
    kicks: [{ at: B.s4_swap, amp: 1.2, frames: 7 }],
    params: () => ({ rows: { front: RED, back: INDIGO } }),
    cam: [
      { t: B.s4_ts, pos: [-96, 6.4, 46], look: [8, 10.5, -12], fov: 39, roll: 0.04 },
      { t: B.s4_variant, pos: [-66, 8.6, 34], look: [16, 11.2, -12], fov: 35, roll: 0 },
    ],
    cast: [
      { kind: "mascot", pose: "reading_archive", pos: [-82, DY, 4.8], h: 2.6, hopAt: [B.s4_swap], talk: TALK },
    ],
    sunAz: 6, sunEl: 7,
  },
  {
    id: "s4b2", a: B.s4_variant, b: S[3].end, set: "truongTien", light: "golden", blur: 0,
    focus: [180, 14, -96],
    cam: [
      { t: B.s4_variant, pos: [-144, 54, 54], look: [172, 23, -96], fov: 31, roll: -0.02 },
      { t: S[3].end, pos: [-126, 47, 44], look: [174, 24, -98], fov: 28, roll: 0 },
    ],
    sunAz: -56, sunEl: 11,
  },

  // S5 (37.798 -> 44.487) · Xi-moong: Lướt sát trụ đá cầu trên mặt sông lúc hoàng hôn
  {
    id: "s5a", a: S[4].start, b: S[4].end, set: "truongTien", light: "golden", blur: 10,
    kicks: [{ at: B.s5_xm, amp: 0.85, frames: 6 }],
    params: () => ({ hlPiers: [2] }),
    cam: [
      orbit(S[4].start, [ttX(2), 4.4, 4], 22, 38, 7, 42, -0.03),
      orbit(S[4].end, [ttX(2), 4.8, 4], 15, 18, 5, 38, 0),
    ],
  },

  // S6 (44.487 -> 52.799) · Teaser Tập 2: Hai biển 3D đầu cầu Trường Tiền vs Tràng Tiền ban đêm
  {
    id: "s6a", a: S[5].start, b: S[5].end + 1, set: "truongTien", light: "night", xfade: 0.25, blur: 10,
    kicks: [{ at: B.s6_sign1, amp: 0.9, frames: 6 }, { at: B.s6_ep2, amp: 1.0, frames: 6 }],
    params: () => ({ lights: "rainbow", signs: true }),
    cam: [
      { t: S[5].start, pos: [-130.5, 7.6, 17.5], look: [-112, 9.2, 2], fov: 43, roll: -0.04 },
      { t: S[5].end, pos: [-125.0, 8.3, 12.2], look: [-98, 9.8, -1], fov: 37, roll: 0 },
    ],
    cast: [
      { kind: "mascot", pose: [{ t: 0, pose: "shrug_question" }, { t: B.s6_ep2, pose: "pointing" }], pos: [-129.0, TT.BANK, 12.5], h: 2.75, hopAt: [B.s6_sign1, B.s6_ep2], talk: TALK },
      { kind: "folk", v: 4, pos: [-126, DY, 4.7], walkTo: [-114, DY, 4.7], from: S[5].start, to: S[5].end, scale: 0.94 },
    ],
  },
];

const overlays: OverlaySpec[] = [
  // S1 (Hook 0–3s gọn gàng, không spam card)
  { kind: "tag", at: -0.2, until: B.s1_why12, x: 0.5, y: 0.16, text: "6 VÀI · 12 NHỊP?", tone: "gold", size: 46, rot: -2 },
  { kind: "stamp", at: B.s1_why12, until: S[0].end, x: 0.5, y: 0.22, text: "6 VÒM ≠ 12?", size: 88, tone: "red" },

  // S2 (Bờ Nam/Bắc an toàn ở y <= 0.65, không đè phụ đề)
  { kind: "stamp", at: B.s2_ok, until: B.s2_piers, x: 0.5, y: 0.19, text: "ĐẾM ĐÚNG", size: 84, tone: "green", rot: -5 },
  { kind: "card", at: B.s2_piers, until: B.s2_count, x: 0.5, y: 0.19, kicker: "KHOẢNG CẦU", title: "7 TRỤ = 6 NHỊP", w: 0.68, size: 58 },
  { kind: "tag", at: B.s2_south, until: S[1].end, x: 0.23, y: 0.65, text: "↓ BỜ NAM", tone: "sky", size: 38 },
  { kind: "tag", at: B.s2_north, until: S[1].end, x: 0.77, y: 0.25, text: "BỜ BẮC ↑", tone: "sky", size: 38 },
  ...[0, 1, 2, 3, 4, 5].map((k): OverlaySpec => ({ kind: "mark", at: B.s2_count + k * 0.14, until: B.s2_total + 0.15, world: TT_ANCHOR.spanTop(k + 1), text: String(k + 1), size: 44, lift: 16, only: "s2b" })),
  { kind: "big", at: B.s2_total, until: S[1].end, x: 0.5, y: 0.16, text: "= 6 NHỊP", size: 146, tone: "gold" },

  // S3 (Vày = vì, tách 2 mặt trước đỏ / sau tím rõ ràng)
  { kind: "card", at: 15.4, until: B.s3_two, x: 0.5, y: 0.18, kicker: "VÒNG THÉP VÀNH LƯỢC", title: "VÀY (chữ “vì”)", w: 0.7, size: 58, tone: "gold" },
  { kind: "mark", at: B.s3_two, until: B.s3_12 - 0.12, world: TT_ANCHOR.archTop(1, 1), text: "VÀY TRƯỚC", tone: "red", size: 34, lift: 22, only: "s3b2" },
  { kind: "mark", at: B.s3_two + 0.15, until: B.s3_12 - 0.12, world: TT_ANCHOR.archTop(1, -1), text: "VÀY SAU", tone: "violet", size: 34, lift: 44, only: "s3b2" },
  ...[1, 2, 3, 4, 5, 6].map((i): OverlaySpec => ({ kind: "mark", at: B.s3_front + (i - 1) * 0.06, until: B.s3_12 - 0.12, world: [ttMid(i), TT_ANCHOR.archTop(i, 1)[1] + 0.6, TT.TZ + 0.5], text: String(i), tone: "red", size: 32, lift: 14, only: "s3b2" })),
  ...[1, 2, 3, 4, 5, 6].map((i): OverlaySpec => ({ kind: "mark", at: B.s3_back + (i - 1) * 0.06, until: B.s3_12 - 0.12, world: [ttMid(i) + 4, TT_ANCHOR.archTop(i, -1)[1] + 0.6, -TT.TZ - 0.5], text: String(i + 6), tone: "violet", size: 32, lift: 38, only: "s3b2" })),
  { kind: "big", at: B.s3_12 - 0.12, until: S[2].end, x: 0.5, y: 0.16, text: "6 × 2", size: 145, tone: "cream" },
  { kind: "stamp", at: B.s3_12, until: S[2].end, x: 0.5, y: 0.28, text: "= 12 VÀY", size: 88, tone: "red" },

  // S4 (Từng thẻ một không xếp chồng, 12 ⇄ 6 ngay giữa lúc đảo chữ)
  { kind: "card", at: B.s4_q, until: B.s4_ts, x: 0.5, y: 0.18, kicker: "NGƯỢC ĐỜI?", title: "12 VÀY · 6 NHỊP", w: 0.72, size: 60, tone: "cream" },
  { kind: "card", at: B.s4_ts, until: B.s4_swap, x: 0.5, y: 0.18, kicker: "THEO NGHIÊN CỨU", title: "TS. Trần Đức Anh Sơn", lines: ["Đảo chữ cho thuận tai, dễ bắt vần"], w: 0.78, size: 46, tone: "gold", rot: 1.5 },
  { kind: "big", at: B.s4_swap, until: B.s4_variant, x: 0.5, y: 0.21, text: "12 ⇄ 6", sub: "6 vài · 12 nhịp cho thuận tai", size: 112, tone: "gold" },
  { kind: "quote", at: B.s4_variant, until: S[3].end, x: 0.5, y: 0.63, text: "Cầu Trường Tiền sáu nhịp…", source: "DỊ BẢN", w: 0.68, size: 48, rot: -1 },

  // S5 (Xi-moong)
  { kind: "card", at: B.s5_xm, until: S[4].end, x: 0.5, y: 0.18, kicker: "ĐỌC TRẠI CHO XUÔI", title: "đúc lại xi‑moong", lines: ["xi-măng → xi-moong"], w: 0.74, size: 60 },
  { kind: "tag", at: B.s5_con, until: S[4].end, x: 0.36, y: 0.33, text: "con", tone: "gold", size: 54 },
  { kind: "tag", at: B.s5_tron, until: S[4].end, x: 0.64, y: 0.33, text: "tròn", tone: "gold", size: 54 },

  // S6 (Teaser Tập 2)
  { kind: "tag", at: B.s6_next, x: 0.5, y: 0.14, text: "TẬP 02", tone: "ink", size: 42 },
  { kind: "card", at: B.s6_sign1, x: 0.28, y: 0.27, title: "TRƯỜNG TIỀN", lines: ["Tấm biển #1"], size: 44, tone: "silver", rot: -3 },
  { kind: "card", at: B.s6_sign2, x: 0.72, y: 0.27, title: "TRÀNG TIỀN", lines: ["Tấm biển #2"], size: 44, tone: "silver", rot: 3 },
  { kind: "big", at: B.s6_sign2, x: 0.5, y: 0.27, text: "≠", size: 108, tone: "red" },
];

const CHIPS: Record<string, string> = {
  s1a: "TẬP 01 · 6 VÒM ≠ 12?", s1b: "TẬP 01 · 6 VÒM ≠ 12?",
  s2a: "TẬP 01 · ĐẾM NHỊP", s2c: "TẬP 01 · ĐẾM NHỊP", s2b: "TẬP 01 · ĐẾM NHỊP",
  s3a: "TẬP 01 · 12 VÀY", s3b1: "TẬP 01 · 12 VÀY", s3b2: "TẬP 01 · 12 VÀY", s3b3: "TẬP 01 · 12 VÀY",
  s4a: "TẬP 01 · ĐẢO CHỮ", s4b1: "TẬP 01 · ĐẢO CHỮ", s4b2: "TẬP 01 · ĐẢO CHỮ",
  s5a: "TẬP 01 · XI-MOONG", s6a: "TẬP 01 · HẸN TẬP 2",
};

const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: "truongTien", light: "golden", blur: 0,
  params: () => ({ hl: { 1: GOLD, 2: GOLD, 3: GOLD, 4: GOLD, 5: GOLD, 6: GOLD } }),
  cam: [{ t: 0, pos: [-144, 13.5, 42], look: [-65, 11, -6], fov: 40, roll: -0.03 }],
  cast: [{ kind: "mascot", pose: "pointing", pos: [-116, DY, 4.7], h: 3.1 }],
  sunAz: -50, sunEl: 12,
};

export const EP01_3D = makeEpisode3D({
  ep: "ep01",
  name: "EP01-6-Vai-12-Nhip",
  title: "6 vài 12 nhịp — đếm đâu ra?",
  timing: TIMING,
  srtPath: "subtitles/ep01.3d.srt",
  body: { sets: SETS, shots, overlays, chips: CHIPS },
  cover: {
    sets: SETS, shots: [COVER_SHOT],
    overlays: [
      { kind: "tag", at: -1, x: 0.5, y: 0.09, text: "HUẾ CỦA TUI · TẬP 01", size: 34, tone: "ink" },
      { kind: "big", at: -1, x: 0.5, y: 0.18, text: "6 VÀI · 12 NHỊP", size: 128, tone: "gold" },
      { kind: "stamp", at: -1, x: 0.5, y: 0.30, text: "ĐẾM ĐÂU RA?", size: 78, tone: "red" },
    ],
  },
});

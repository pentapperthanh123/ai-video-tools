// Tập 01 (3D): "6 vài 12 nhịp — đếm đâu ra?". Same VO / timing / beats as the 2D release (hue-history ep01);
// on-screen text copied from the 2D scenes (facts_lock ep01_lock). Beats = absolute body seconds.
import { BEATS as B } from "@projects/hue-history/src/episodes/ep01/beats";
import { TIMING } from "@projects/hue-history/src/episodes/ep01/timing";
import type { OverlaySpec } from "../../overlay/Overlays";
import { SETS } from "../../three/sets";
import { TT, TT_ANCHOR, ttMid, ttX } from "../../three/sets/truongTien";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";
import VO from "@projects/hue-3d/episodes/ep01/out/vo_timing.json"; // copied from hue-history by scripts/sync_from_2d.py

const S = TIMING.scenes;
const GOLD = "#f6c445", RED = "#d9483b", INDIGO = "#7b4fd0";
const DY = TT.DECK + 0.3; // walkway / deck height for characters
// VO words: Mèo Mệ "speaks" the narration (mouth on each word, gestures while talking)
const TALK = VO.words.map(({ s, e, w }) => ({ s, e, w }));
const upTo = (t: number, beats: number[]) => beats.filter((b) => t >= b).length; // how many beats have fired

const counting = (t: number) => {
  const n = upTo(t, [B.s2_n1, B.s2_n2, B.s2_n3, B.s2_n4, B.s2_n5, B.s2_n6]);
  const hl: Record<number, string> = {};
  for (let i = 1; i <= n; i++) hl[i] = GOLD;
  return hl;
};

const shots: ShotSpec[] = [
  // S1 · hook at night: the bridge's colour show behind Mèo Mệ, then a high wide where the 6 spans light up one by
  // one ("sao chỉ đếm được đúng sáu nhịp?") — each span its own colour, so "6" is obvious at a glance
  {
    id: "s1a", a: S[0].start, b: 4.4, set: "truongTien", light: "night", blur: 9,
    params: () => ({ lights: "rainbow" }),
    cam: [
      { t: 0, pos: [-139, 7.4, 38], look: [-80, 9.5, -2], fov: 40 },
      { t: 4.4, pos: [-138.5, 7.9, 37.2], look: [-76, 10.5, -2], fov: 40 },
    ],
    cast: [
      { kind: "mascot", pose: [{ t: 0, pose: "neutral" }, { t: B.s1_quote, pose: "pointing" }, { t: B.s1_look, pose: "shrug_question" }], pos: [-131.0, TT.BANK, 32.0], h: 2.8, hopAt: [B.s1_look], talk: TALK },
    ],
  },
  {
    id: "s1b", a: 4.4, b: S[0].end, set: "truongTien", light: "night", blur: 3,
    params: (t) => ({ lights: "rainbow", litSpans: upTo(t, [0, 1, 2, 3, 4, 5].map((k) => B.s1_count + k * 0.11)) }),
    cam: [
      { t: 4.4, pos: [-262, 62, 118], look: [-8, 4, -6], fov: 44 },
      { t: S[0].end, pos: [-254, 58, 112], look: [-6, 5, -6], fov: 44 },
    ],
  },
  // S2 · "1 nhịp = khoảng cầu giữa 2 trụ", then count 1→6 from the south bank along the bridge
  {
    // day reveal on the south bank: Mèo Mệ explains "1 nhịp = khoảng cầu bắc giữa 2 trụ" in front of span 1 …
    id: "s2a", a: S[1].start, b: 10.4, set: "truongTien", light: "day", blur: 7,
    cam: [
      { t: S[1].start, pos: [-139.5, 7.2, 24], look: [-98, 10.5, -3], fov: 42 },
      { t: 10.4, pos: [-139.0, 7.4, 23.4], look: [-97, 10.6, -3.6], fov: 42 },
    ],
    cast: [
      { kind: "mascot", pose: [{ t: 0, pose: "neutral" }, { t: B.s2_def, pose: "pointing" }], pos: [-132.4, TT.BANK, 18.8], h: 2.8, hopAt: [B.s2_ok], talk: TALK },
    ],
  },
  {
    // … then the whole of span 1 between its two piers (needs the orbit: a span is wider than the 9:16 frame up close)
    id: "s2c", a: 10.4, b: 12.0, set: "truongTien", light: "day", blur: 7,
    params: (t) => ({ hl: t >= B.s2_piers ? { 1: GOLD } : {} }),
    cam: [orbit(10.4, [ttMid(1), 8, 0], 128, 27, 7, 40), orbit(12.0, [ttMid(1), 8, 0], 122, 24, 6, 40)],
  },
  {
    id: "s2b", a: 12.0, b: S[1].end, set: "truongTien", light: "day", blur: 2,
    params: (t) => ({ hl: counting(t) }),
    cam: [
      { t: 12.0, pos: [-228, 38, 84], look: [-44, 6, -4], fov: 42 },
      { t: S[1].end, pos: [-222, 41, 80], look: [-40, 6, -4], fov: 42 },
    ],
  },
  // S3 · vày: close on one comb truss, then both rows (front red 1–6, back indigo 7–12)
  {
    id: "s3a", a: S[2].start, b: 23.0, set: "truongTien", light: "day", blur: 10,
    params: (t) => ({ hl: {}, rows: t >= B.s3_comb ? { front: GOLD } : {} }),
    cam: [
      { t: S[2].start, pos: [-96, DY + 1.6, 12], look: [-104, DY + 6, 3.4], fov: 46 },
      { t: 23.0, pos: [-92, DY + 1.8, 13], look: [-102, DY + 6.5, 3.4], fov: 46 },
    ],
  },
  {
    id: "s3b", a: 23.0, b: S[2].end, set: "truongTien", light: "day", blur: 3,
    params: (t) => ({
      hl: t < B.s3_front ? { 1: GOLD } : {},
      rows: { front: t >= B.s3_front ? RED : undefined, back: t >= B.s3_back ? INDIGO : undefined },
    }),
    cam: [
      { t: 23.0, pos: [-150, 30, 48], look: [-86, 9, 0], fov: 40 },
      { t: 24.4, pos: [-258, 84, 122], look: [-4, 4, -6], fov: 44 },
      { t: S[2].end, pos: [-252, 82, 118], look: [-2, 4, -6], fov: 44 },
    ],
  },
  // S4 · đảo chữ: Mèo Mệ reads the dossier on the walkway; then a golden wide while the swap lands
  {
    id: "s4a", a: S[3].start, b: 35.0, set: "truongTien", light: "day", blur: 12,
    cam: [
      { t: S[3].start, pos: [-50.5, DY + 1.9, 5.0], look: [-58, DY + 1.5, 4.8], fov: 44 },
      { t: 35.0, pos: [-51.5, DY + 1.8, 5.0], look: [-58, DY + 1.5, 4.8], fov: 44 },
    ],
    cast: [
      { kind: "mascot", pose: [{ t: 0, pose: "magnifying_glass" }, { t: 30.82, pose: "shrug_question" }, { t: B.s4_ts, pose: "reading_archive" }], pos: [-58, DY, 4.8], h: 2.6, hopAt: [B.s4_ts], talk: TALK },
      { kind: "folk", v: 2, pos: [-78, DY, 4.5], walkTo: [-62, DY, 4.5], from: S[3].start, to: 35, scale: 0.95 },
    ],
  },
  {
    // golden view from above the Kinh Thành wall: Kỳ Đài + Phu Văn Lâu (north-bank symbols) in front, the bridge beyond
    id: "s4b", a: 35.0, b: S[3].end, set: "truongTien", light: "golden", blur: 3,
    focus: [180, 12, -100],
    cam: [
      // from above the south bank, east of the bridge, looking north-west across the river: the bridge in front,
      // Phu Văn Lâu + Kỳ Đài beyond it (upstream, on the left of the north end), as seen from the Lê Lợi side
      { t: 35.0, pos: [-150, 60, 60], look: [172, 24, -96], fov: 30 },
      { t: S[3].end, pos: [-136, 55, 50], look: [174, 25, -98], fov: 28 },
    ],
    sunAz: -60, sunEl: 12,
  },
  // S5 · xi-moong (pier close-up), then the teaser for Tập 2 at sunset
  {
    id: "s5a", a: S[4].start, b: 47.0, set: "truongTien", light: "golden", blur: 8,
    cam: [orbit(S[4].start, [ttX(2), 5, 6], 26, 34, 8, 40), orbit(47.0, [ttX(2), 5.5, 6], 22, 26, 6, 40)],
  },
  {
    id: "s5b", a: 47.0, b: S[4].end + 1, set: "truongTien", light: "night", blur: 6,
    params: () => ({ lights: "rainbow" }),
    cam: [
      { t: 47.0, pos: [-139, 7.4, 38], look: [-80, 10, -2], fov: 40 },
      { t: S[4].end, pos: [-139.5, 7.7, 38.5], look: [-76, 11, -2], fov: 40 },
    ],
    cast: [{ kind: "mascot", pose: [{ t: 0, pose: "neutral" }, { t: 47.75, pose: "pointing" }], pos: [-131.0, TT.BANK, 32.0], h: 2.8, hopAt: [B.s5_next], talk: TALK }],
  },
];

const overlays: OverlaySpec[] = [
  // S1
  { kind: "quote", at: B.s1_quote, until: 4.4, x: 0.5, y: 0.22, text: "Cầu Trường Tiền sáu vài, mười hai nhịp", source: "CA DAO XỨ HUẾ", w: 0.8, size: 60 },
  { kind: "tag", at: B.s1_12, until: 4.4, x: 0.62, y: 0.34, text: "mười hai nhịp", tone: "gold", size: 42, rot: -4 },
  ...[1, 2, 3, 4, 5, 6].map((i): OverlaySpec => ({ kind: "mark", at: B.s1_count + (i - 1) * 0.11, until: S[0].end, world: TT_ANCHOR.spanTop(i), text: String(i), size: 40, lift: 18, only: "s1b" })),
  { kind: "stamp", at: B.s1_six, until: S[0].end, x: 0.5, y: 0.26, text: "CHỈ THẤY 6?", size: 92, tone: "red" },
  // visual fact only (the bridge's night lighting changes colour span by span); no install date / specs claimed
  { kind: "tag", at: 4.55, until: S[0].end, x: 0.5, y: 0.14, text: "ĐÊM XUỐNG · MỖI NHỊP MỘT MÀU", tone: "violet", size: 40, rot: -2 },
  // S2
  { kind: "stamp", at: B.s2_ok, until: 12.0, x: 0.5, y: 0.2, text: "ĐẾM ĐÚNG", size: 84, tone: "green", rot: -6 },
  { kind: "card", at: B.s2_def, until: 12.0, x: 0.5, y: 0.34, kicker: "ĐỊNH NGHĨA", title: "1 NHỊP", lines: ["= khoảng cầu giữa 2 trụ"], w: 0.66, size: 64 },
  { kind: "mark", at: B.s2_piers, until: 12.0, world: TT_ANCHOR.pier(0), text: "TRỤ", tone: "ink", size: 36, only: "s2c" },
  { kind: "mark", at: B.s2_piers + 0.15, until: 12.0, world: TT_ANCHOR.pier(1), text: "TRỤ", tone: "ink", size: 36, only: "s2c" },
  { kind: "tag", at: B.s2_south, until: S[1].end, x: 0.24, y: 0.74, text: "↓ BỜ NAM", tone: "sky", size: 38 },
  { kind: "tag", at: B.s2_north, until: S[1].end, x: 0.74, y: 0.27, text: "BỜ BẮC ↑", tone: "sky", size: 38 },
  ...[B.s2_n1, B.s2_n2, B.s2_n3, B.s2_n4, B.s2_n5, B.s2_n6].map((at, k): OverlaySpec => ({ kind: "mark", at, until: S[1].end, world: TT_ANCHOR.spanTop(k + 1), text: String(k + 1), size: 46, lift: 16, only: "s2b" })),
  { kind: "big", at: B.s2_total, until: S[1].end, x: 0.5, y: 0.16, text: "= 6 NHỊP", size: 150, tone: "gold" },
  // S3
  { kind: "card", at: B.s3_vay, until: 23.0, x: 0.5, y: 0.2, kicker: "THUẬT NGỮ", title: "VÀY", lines: [], w: 0.5, size: 92 },
  { kind: "tag", at: B.s3_vi, until: 23.0, x: 0.5, y: 0.31, text: "← biến âm của chữ “vì”", tone: "cream", size: 40 },
  { kind: "tag", at: B.s3_comb, until: 23.0, x: 0.42, y: 0.66, text: "vòng thép hình vành lược", tone: "gold", size: 38, rot: -3 },
  { kind: "mark", at: B.s3_two, until: B.s3_front, world: TT_ANCHOR.spanTop(1), text: "2 VÀY", size: 44, only: "s3b" },
  ...[1, 2, 3, 4, 5, 6].map((i): OverlaySpec => ({ kind: "mark", at: B.s3_front + (i - 1) * 0.08, until: S[2].end, world: [ttMid(i), TT_ANCHOR.archTop(i, 1)[1] + 0.6, TT.TZ + 0.5], text: String(i), tone: "red", size: 34, lift: 14, only: "s3b" })),
  ...[1, 2, 3, 4, 5, 6].map((i): OverlaySpec => ({ kind: "mark", at: B.s3_back + (i - 1) * 0.08, until: S[2].end, world: [ttMid(i) + 4, TT_ANCHOR.archTop(i, -1)[1] + 0.6, -TT.TZ - 0.5], text: String(i + 6), tone: "violet", size: 34, lift: 44, only: "s3b" })),
  { kind: "big", at: B.s3_mult, until: S[2].end, x: 0.5, y: 0.15, text: "6 × 2", size: 150, tone: "cream" },
  { kind: "stamp", at: B.s3_12, until: S[2].end, x: 0.5, y: 0.27, text: "= 12 VÀY", size: 88, tone: "red" },
  // S4
  { kind: "card", at: B.s4_q, until: 35.0, x: 0.5, y: 0.17, kicker: "CÂU HÁT", title: "6 VÀI · 12 NHỊP", w: 0.74, size: 66, tone: "cream" },
  { kind: "card", at: B.s4_ts, until: 35.0, x: 0.5, y: 0.275, kicker: "THEO NGHIÊN CỨU · HỒ SƠ", title: "TS. Trần Đức Anh Sơn", lines: ["Đảo chữ cho thuận vần (vài / vày)"], w: 0.76, size: 46, tone: "gold", rot: 1.5 },
  { kind: "card", at: B.s4_truth, until: S[3].end, x: 0.5, y: 0.14, kicker: "THỰC TẾ", title: "12 VÀY · 6 NHỊP", w: 0.7, size: 60, tone: "green" },
  { kind: "big", at: B.s4_swap, until: S[3].end, x: 0.5, y: 0.225, text: "12 ⇄ 6", size: 100, tone: "gold" },
  { kind: "tag", at: B.s4_rhyme, until: S[3].end, x: 0.5, y: 0.3, text: "THUẬN TAI · DỄ BẮT VẦN", tone: "red", size: 38, rot: -3 },
  { kind: "quote", at: B.s4_variant, until: S[3].end, x: 0.5, y: 0.66, text: "Cầu Trường Tiền sáu nhịp…", source: "DỊ BẢN", w: 0.68, size: 48, rot: -1 },
  // S5
  { kind: "card", at: B.s5_xm, until: 47.0, x: 0.5, y: 0.18, kicker: "ĐỌC TRẠI", title: "đúc lại xi‑moong", lines: ["xi-măng → xi-moong"], w: 0.74, size: 64 },
  { kind: "tag", at: B.s5_doc, until: 47.0, x: 0.5, y: 0.3, text: "CHO ĂN VẦN", tone: "red", size: 44, rot: -4 },
  { kind: "tag", at: B.s5_con, until: 47.0, x: 0.36, y: 0.39, text: "con", tone: "gold", size: 56 },
  { kind: "tag", at: B.s5_tron, until: 47.0, x: 0.64, y: 0.39, text: "tròn", tone: "gold", size: 56 },
  { kind: "tag", at: B.s5_next, x: 0.5, y: 0.14, text: "TẬP 02", tone: "ink", size: 40 },
  { kind: "card", at: B.s5_sign1, x: 0.28, y: 0.27, title: "TRƯỜNG TIỀN", lines: ["Bê tông (tên gốc)"], size: 46, tone: "silver", rot: -3 },
  { kind: "card", at: B.s5_sign2, x: 0.72, y: 0.27, title: "TRÀNG TIỀN", lines: ["Khung sắt (1995)"], size: 46, tone: "silver", rot: 3 },
  { kind: "big", at: B.s5_sign2, x: 0.5, y: 0.27, text: "≠", size: 110, tone: "red" },
];

const CHIPS: Record<string, string> = {
  s1a: "TẬP 01 · MỞ BÀI", s1b: "TẬP 01 · MỞ BÀI", s2a: "TẬP 01 · ĐẾM NHỊP", s2c: "TẬP 01 · ĐẾM NHỊP", s2b: "TẬP 01 · ĐẾM NHỊP", s3a: "TẬP 01 · 12 VÀY", s3b: "TẬP 01 · 12 VÀY",
  s4a: "TẬP 01 · ĐẢO CHỮ", s4b: "TẬP 01 · ĐẢO CHỮ", s5a: "TẬP 01 · CHỐT", s5b: "TẬP 01 · CHỐT",
};

const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 1, set: "truongTien", light: "golden", blur: 4,
  params: () => ({ hl: { 1: GOLD, 2: GOLD, 3: GOLD, 4: GOLD, 5: GOLD, 6: GOLD } }),
  cam: [{ t: 0, pos: [-228, 38, 84], look: [-44, 6, -4], fov: 42 }],
};

export const EP01_3D = makeEpisode3D({
  ep: "ep01",
  name: "EP01-6-Vai-12-Nhip",
  title: "6 vài 12 nhịp — đếm đâu ra?",
  timing: TIMING,
  srtPath: "subtitles/ep01.3d.srt", // re-cut phrases (scripts/resegment_srt.py), same words as the VO
  body: { sets: SETS, shots, overlays, chips: CHIPS },
  cover: {
    sets: SETS, shots: [COVER_SHOT],
    overlays: [
      { kind: "tag", at: 0, x: 0.5, y: 0.1, text: "HUẾ CỦA TUI · TẬP 01", size: 34, tone: "ink" },
      { kind: "big", at: -1, x: 0.5, y: 0.2, text: "6 VÀI", size: 170, tone: "gold" },
      { kind: "big", at: -1, x: 0.5, y: 0.31, text: "12 NHỊP", size: 150, tone: "cream" },
      { kind: "stamp", at: -1, x: 0.5, y: 0.43, text: "ĐẾM ĐÂU RA?", size: 84, tone: "red" },
    ],
  },
});

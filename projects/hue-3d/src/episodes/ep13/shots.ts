// EP13 (Hồ Thủy Tiên): mỗi cụm lời là một SỰ VIỆC nhìn thấy được, không phải một góc quay khác của con rồng.
// Mốc cắt lấy từ lời đọc bằng cutAt("cụm chữ"), nên thu lại giọng thì cảnh tự chạy theo. Người và việc ở hoThuyTienStory.ts.
import { meoWith, nguoi } from "../../three/actors";
import { CROCS, HEAD_YAW, headAt, HOUSE, PANE_AT, stairAt, slideAt } from "../../three/sets/hoThuyTienStory";
import type { HoThuyTienParams } from "../../three/sets/hoThuyTien";
import { clamp01, lerp3, type LightId, orbit, type SetParams, type ShotSpec, smoother, type V3 } from "../../three/spec";
import { TIMING } from "./timing";
import { say, SPOKEN } from "./ui";

const HT = (p: HoThuyTienParams): SetParams => p;
const S = (id: string) => TIMING.scenes.find((x) => x.id === `ep13-${id}`)!;
const meo = meoWith(SPOKEN);
/** hình đổi ngay trước khi chữ được đọc */
const cutAt = (words: string, nth = 0) => Math.round((say(words, nth) - 0.07) * 30) / 30;
/** 0..1 từ giây a, kéo dài d giây */
const run = (t: number, a: number, d: number) => clamp01((t - a) / d);

type Arc = readonly [number, number, number];
type CutDef = Partial<Omit<ShotSpec, "a" | "b" | "set" | "light" | "params">> & { readonly id: string; readonly a: number; readonly light: LightId; readonly at: V3; readonly to2?: V3; readonly from: Arc; readonly to: Arc; readonly fov?: number; readonly fov2?: number; readonly p: (t: number) => HoThuyTienParams };
const cut = ({ at, to2, from, to, fov = 49, fov2 = fov, p, a, ...o }: CutDef) => (b: number): ShotSpec => ({
  blur: 0, sunAz: 142, sunEl: 28, focus: at, ...o, a, b, set: "hoThuyTien",
  params: (t) => HT(p(t)), cam: [orbit(a, at, ...from, fov), orbit(b, to2 ?? at, ...to, fov2)],
});

const END = S("c6-s12").end + 1;
const DECK = 1.66, BANK = 1.58;

/** các mốc hình và tiếng cùng dùng */
export const T = {
  nha: cutAt("nằm giữa"), hoang: cutAt("Ngược đời"), y2001: cutAt("Năm hai nghìn không trăm linh một"), do70: say("đổ bảy mươi tỷ"),
  mang: cutAt("cùng khu máng"), doiChu: cutAt("Công viên đổi chủ"), dongCua: cutAt("rồi tới năm"), dong: say("đóng cửa"),
  thang: cutAt("Bạn có thể"), ham: cutAt("lên hàm răng"), kinh: cutAt("kính vỡ"), sau: cutAt("Từng có"), kiemLam: cutAt("kiểm lâm"),
  bao: cutAt("báo Mỹ"), mv: cutAt("Nhiều em-vi"), chon: cutAt("chọn chính"), pha: cutAt("báo sẽ phá"), treu: cutAt("Trớ trêu"), dan: cutAt("Dân tiếc"), giu: say("giữ lại rồng"), nhaCu: cutAt("chỉ dỡ"),
  lat: cutAt("lát hơn"), den: cutAt("lắp đèn"), dung: cutAt("đừng leo"), boHoang: cutAt("bỏ hoang hơn"), hoi: cutAt("Bạn thích"),
} as const;
const HIT = say("dỡ các nhà") + 0.05;

/** hai nửa của câu hỏi cuối dùng chung một góc máy, chỉ khác thời kỳ */
const LAST = { a: T.hoi, at: [0.6, 11.2, 4] as V3, from: [38, -22, 8] as Arc, to: [34.5, -10, 9] as Arc, fov: 53 };

const LIST: ReadonlyArray<(b: number) => ShotSpec> = [
  // ---- c1. Con số nào đọc lên thì đo đúng con số đó trên thân rồng
  cut({ id: "do", a: 0, light: "day", at: [-1.9, 9.4, 0], from: [46, -28, 7], to: [41, -20, 9], fov: 52, p: () => ({ era: "2026", granite: 1 }) }),
  cut({ id: "doi", a: T.nha, light: "day", at: [0, 6, 0], from: [58, -20, 24], to: [92, -8, 38], fov: 47, p: () => ({ era: "2026", granite: 1 }) }),
  cut({ id: "hoang", a: T.hoang, light: "storm", at: [0.5, 10.6, 6], from: [35, 16, 6], to: [30, 5, 7], fov: 53, p: (t) => ({ era: "abandoned", mist: 0.6, birds: run(t, T.hoang, 3), story: { visitors: { t: t - T.hoang + 3, n: 22, on: "bridge", who: "tourist" } } }),
    flashAt: [say("nổi tiếng thế giới"), say("thế giới") + 0.1], kicks: [{ at: say("bị bỏ hoang"), amp: 0.8, frames: 7 }] }),

  // ---- c2. Bản đồ công viên → tiền đổ xuống, rồng mọc lên → đông nghịt → vắng dần → sang tên → khóa cổng
  cut({ id: "banDo", a: S("c2-s2").start, light: "day", at: [2, 9, 5], from: [118, -84, 33], to: [110, -76, 35], fov: 55, p: () => ({ era: "2004", fountains: 1, story: { seats: 1 } }) }),
  cut({ id: "tien", a: T.y2001, light: "day", at: [0, 7.8, 8], from: [44, -5, -2], to: [41, -3, -2], fov: 55,
    p: (t) => ({ era: "2026", granite: 0, safetySign: false, openView: true, story: { cash: t - T.do70 + 0.3, rise: smoother(run(t, T.do70 + 0.1, 1.75)) } }),
    cast: [nguoi(104, 0, 99, [-3.6, 1.5, 36.3], { mode: "cheer", expr: "laugh", yaw: 0.5, scale: 1.5 }), nguoi(105, 0, 99, [-0.2, 1.5, 36.4], { mode: "cheer", expr: "laugh", yaw: -0.4, scale: 1.5 })],
    kicks: [{ at: T.do70 + 0.55, amp: 0.7, frames: 9 }, { at: T.do70 + 1.2, amp: 0.7, frames: 9 }], fx: [{ kind: "splash", at: T.do70 + 0.4, pos: [-6, 2, 11], size: 10, dur: 0.9 }, { kind: "splash", at: T.do70 + 0.8, pos: [7, 2, 11], size: 10, dur: 0.9 }] }),
  cut({ id: "khanDai", a: S("c2-s3").start, light: "day", at: [-46, 4.6, 2], from: [31, 72, 21], to: [27, 92, 19], fov: 52, p: (t) => ({ era: "2004", fountains: 0.15 + 0.85 * run(t, say("nhạc nước") - 0.1, 0.7), story: { seats: 0.25 + 0.75 * run(t, S("c2-s3").start, 1.5) } }) }),
  cut({ id: "mang", a: T.mang, light: "day", at: [46, 5.6, 16.4], from: [19.5, -12, 14], to: [17.5, 8, 12], fov: 52, p: (t) => ({ era: "2004", crocs: false, story: { riders: t - T.mang + 1.2 } }),
    cast: [nguoi(119, 0, 99, [42.6, 1.5, 27.8], { mode: "cheer", expr: "laugh", yaw: 2.8 }), nguoi(120, 0, 99, [49.2, 1.5, 27.9], { mode: "cheer", expr: "laugh", yaw: -2.8 })] }),
  cut({ id: "vang", a: S("c2-s4").start, light: "storm", at: [-46, 4.6, 2], from: [27, 92, 19], to: [31, 80, 21], fov: 52, p: (t) => ({ era: "2004", fountains: 1 - run(t, say("khách thưa") - 0.3, 0.9), story: { seats: 1 - 0.95 * run(t, S("c2-s4").start + 0.35, 1.5) } }) }),
  cut({ id: "sangTen", a: T.doiChu, light: "day", at: [-24, 4.9, 46.5], from: [16.5, 7, 6], to: [14.8, -3, 5], fov: 50, p: (t) => ({ era: "2004", gateClose: 0, story: { deal: run(t, say("đổi chủ") - 0.05, 0.75) } }) }),
  cut({ id: "khoaCong", a: T.dongCua, light: "storm", at: [-23.6, 5.0, 45], from: [18.6, -6, 5], to: [15.4, 3, 4], fov: 50, p: (t) => ({ era: "abandoned", gateClose: run(t, T.dong - 1.05, 1.1), mist: 0.35 }), kicks: [{ at: T.dong + 0.02, amp: 0.95, frames: 8 }],
    fx: [{ kind: "puff", at: T.dong, pos: [-24.4, 2.4, 47.2], size: 5 }] }),

  // ---- c3. Mở mái vòm đếm ba tầng → leo cầu thang xoắn → đứng trong hàm rồng → rễ bò, kính vỡ, cá sấu, kiểm lâm
  cut({ id: "baTang", a: S("c3-s5").start, light: "day", at: [0.6, 6.4, 0.4], from: [25, -13, 6], to: [21, 4, 8], fov: 50, p: (t) => ({ era: "2004", cutaway: run(t, S("c3-s5").start + 0.2, 1.1), story: { fish: true } }) }),
  cut({ id: "thang", a: T.thang, light: "day", at: [0.2, 5.6, 0.6], to2: [0.4, 7.2, 0.4], from: [13, -14, 10], to: [10.5, 6, 8], fov: 52, p: () => ({ era: "2004", cutaway: 1, story: { fish: true } }),
    cast: [
      { kind: "mascot", pos: [0, 0, 0], path: (t) => stairAt(0.395 + 0.2 * run(t, T.thang - 0.2, T.ham - T.thang + 0.4)).p, pose: "pointing", talk: SPOKEN, h: 1.7, turn: 0.25 },
      nguoi(120, 0, 99, [0, 0, 0], { path: (t) => stairAt(0.335 + 0.2 * run(t, T.thang - 0.2, T.ham - T.thang + 0.4)).p, mode: "cheer", expr: "laugh", yaw: 0.2, scale: 0.92 }),
    ] }),
  cut({ id: "ham", a: T.ham, light: "day", at: headAt(0, 3, -0.4), from: [13, 41, -5], to: [9.5, 30, 1], fov: 50, sunEl: 34, p: () => ({ era: "2004", cutaway: 0, story: { jaw: true } }) }),
  cut({ id: "re", a: S("c3-s6").start, light: "storm", at: [46, 5.4, 14.6], from: [18.5, -20, 13], to: [15.5, -2, 12], fov: 50, p: (t) => ({ era: "abandoned", crocs: false, mist: 0.2, story: { roots: run(t, say("rễ cây") - 0.55, 1.6) } }) }),
  cut({ id: "kinh", a: T.kinh, light: "storm", at: PANE_AT, from: [10.5, -47, 14], to: [9.2, -40, 12], fov: 50, p: (t) => ({ era: "abandoned", story: { shatter: t - say("vỡ vụn") } }), kicks: [{ at: say("vỡ vụn"), amp: 0.9, frames: 7 }] }),
  cut({ id: "caSau", a: T.sau, light: "storm", at: [46, 2.4, 22.8], from: [21, -10, 34], to: [18.5, 2, 31], fov: 50, p: (t) => ({ era: "abandoned", crocs: true, story: { crawl: t } }), kicks: [{ at: say("ba con cá sấu"), amp: 0.8, frames: 6 }],
    cast: [meo(0, 99, [45.0, 1.5, 28.2], "surprised", { turn: 0.4, h: 2.2 })] }),
  cut({ id: "kiemLam", a: T.kiemLam, light: "storm", at: [43.0, 2.9, 29.6], from: [12.5, -62, 8], to: [11, -50, 7], fov: 50, p: (t) => ({ era: "abandoned", crocs: true, story: { haul: t - T.kiemLam } }) }),

  // ---- c4. Năm trôi qua lặng lẽ → tờ báo → phóng viên → máy bay → đoàn quay MV
  cut({ id: "quen", a: S("c4-s7").start, light: "storm", at: [0.4, 11.6, 5], from: [37, -28, 6], to: [30, -20, 7], fov: 52, p: () => ({ era: "abandoned", mist: 0.8 }) }),
  cut({ id: "bao", a: T.bao, light: "storm", at: [0.3, 8, 9], from: [36, 5, -3], to: [33, -3, -2], fov: 54, p: (t) => ({ era: "abandoned", mist: 0.6, openView: true, birds: run(t, say("không dành"), 2.4) }),
    cast: [nguoi(119, 0, 99, [-0.75, DECK, 28.4], { expr: "shock", yaw: 0.25, scale: 1.5 }), nguoi(120, 0, 99, [0.85, DECK, 28.0], { expr: "nervous", mode: "holdR", yaw: -0.2, scale: 1.5 })] }),
  cut({ id: "phongVien", a: S("c4-s8").start, light: "day", at: [0.2, 7.6, 12], from: [42, 7, -2], to: [39.5, 0, -2], fov: 54, p: () => ({ era: "abandoned", openView: true, story: { press: true } }), flashAt: [say("lập tức"), say("đưa tin") + 0.05] }),
  cut({ id: "bay", a: T.mv, light: "day", at: [0, 17.6, 0], from: [43, -14, 1], to: [40, -6, 2], fov: 53, p: (t) => ({ era: "abandoned", story: { plane: run(t, T.mv - 0.2, T.chon - T.mv + 0.5) } }) }),
  cut({ id: "quay", a: T.chon, light: "night", at: [0.2, 8, 9], from: [31, 4, -1], to: [27.5, -3, -1], fov: 54, p: (t) => ({ era: "abandoned", mist: 0.3, openView: true, story: { film: t - T.chon } }) }),

  // ---- c5. Quả tạ tới → năm Rồng → dân tiếc → quả tạ lùi → nhà cũ sập
  cut({ id: "taDen", a: S("c5-s9").start, light: "storm", at: [3.0, 9.4, 6], from: [34, -6, -1], to: [31.5, -3, 0], fov: 54, p: (t) => ({ era: "2024", crane: { show: true, swing: 0.75 - 0.45 * smoother(run(t, S("c5-s9").start, 2.8)), retract: 0, demolish: 0 } }),
    cast: [nguoi(104, 0, 99, [-0.9, DECK, 20.5], { mode: "stand", expr: "stern", scale: 1.5, yaw: 0.3 }), nguoi(105, 0, 99, [0.8, DECK, 20.0], { mode: "cheer", expr: "neutral", scale: 1.5, yaw: 2.6 })] }),
  cut({ id: "pha", a: T.pha, light: "storm", at: [2.4, 16.2, 4], from: [21, -12, 5], to: [18.5, 4, 6], fov: 50, p: (t) => ({ era: "2024", crane: { show: true, swing: 0.55 - 1.3 * smoother(run(t, T.pha, 1.0)) + 0.12 * Math.sin((t - T.pha) * 5), retract: 0, demolish: 0 } }), kicks: [{ at: say("phá dỡ con") + 0.1, amp: 0.9, frames: 8 }] }),
  cut({ id: "namRong", a: T.treu, light: "day", at: [1.6, 15.6, 3.4], from: [19, 22, 1], to: [16.5, 30, 2], fov: 51, p: (t) => ({ era: "2024", crane: { show: true, swing: -0.2 + 0.1 * Math.sin((t - T.treu) * 2.4), retract: 0, demolish: 0 } }) }),
  cut({ id: "danTiec", a: T.dan, light: "day", at: [0.6, 8.2, 9], from: [34.5, -5, -3], to: [36, 3, -2], fov: 54, p: (t) => { const r = smoother(run(t, T.giu - 0.25, 0.9)); return { era: "2024", openView: true, crane: { show: true, swing: -0.5 * (1 - r) + 0.7 * r, retract: 1.4 * r, demolish: 0 } }; },
    cast: [[101, -2.7, 28.0, "cheer"], [1, -1.35, 26.6, "cheer"], [120, 0.1, 28.4, "cheer"], [2, 1.45, 26.8, "cheer"], [5, 2.8, 28.2, "cheer"]].flatMap(([v, x, z, m], i) => {
      const p: V3 = [(x as number) * 0.47, DECK, z as number], yaw = -0.06 * (x as number);
      return [nguoi(v as number, T.dan - 1, T.giu, p, { mode: i % 2 ? "pray" : "stand", expr: "nervous", scale: 1.4, yaw }), nguoi(v as number, T.giu, 99, p, { mode: m as "stand" | "cheer", expr: "laugh", scale: 1.4, yaw })];
    }) }),
  cut({ id: "nhaCu", a: T.nhaCu, light: "day", at: [HOUSE[0], 4.8, HOUSE[2] + 1], from: [21, -20, 11], to: [19.5, -8, 11], fov: 50, p: (t) => ({ era: "2024", story: { wreck: t - HIT } }), kicks: [{ at: HIT, amp: 1, frames: 8 }],
    fx: [{ kind: "puff", at: HIT, pos: [23.5, 3.4, -26], size: 8, dur: 0.9 }, { kind: "puff", at: HIT + 0.12, pos: [28.5, 3.8, -26], size: 9, dur: 0.9 }, { kind: "burst", at: HIT, pos: [26, 5, -26.4], size: 6, dur: 0.3 }] }),

  // ---- c6. Lát đá → thắp đèn, mở cửa → dạo chụp ảnh → đừng leo → hai mặt của 70 tỷ → bạn chọn bên nào
  cut({ id: "chiTien", a: S("c6-s10").start, light: "day", at: [0, 7.8, 12], from: [42, -10, -1], to: [40, -3, -1], fov: 55, p: () => ({ era: "2026", granite: 0, openView: true, story: { tiles: 0, lamps: 0 } }),
    cast: [nguoi(104, 0, 99, [-3.5, 1.5, 36.4], { mode: "work", expr: "grin", scale: 1.5, yaw: 0.7 }), nguoi(105, 0, 99, [-1.0, 1.5, 37.2], { mode: "work", expr: "grin", scale: 1.5, yaw: -0.5 }), nguoi(104, 0, 99, [2.8, 1.5, 36.6], { mode: "work", expr: "grin", scale: 1.5, yaw: -0.6 })] }),
  cut({ id: "latDa", a: T.lat, light: "day", at: [-2, 9.2, 31], to2: [0, 9.2, 31], from: [31, -26, 17], to: [28, -8, 15], fov: 56, p: (t) => ({ era: "2026", granite: 1, openView: true, story: { tiles: 0.24 + 0.36 * run(t, T.lat, T.den - T.lat - 0.25), lamps: 0 } }) }),
  cut({ id: "thapDen", a: T.den, light: "night", at: [0, 7.4, 14], from: [42, -14, 2], to: [39, -4, 2], fov: 56, p: (t) => ({ era: "2026", granite: 1, openView: true, story: { tiles: 1, lamps: run(t, T.den, 0.75), visitors: { t: t - T.den, n: 14, on: "ring", who: "local" } } }) }),
  cut({ id: "dao", a: S("c6-s11").start, light: "day", at: [0, 7.8, 14], from: [38, -8, -3], to: [36.5, -1, -3], fov: 54, p: () => ({ era: "2026", granite: 1, openView: true }), flashAt: [say("chụp ảnh") + 0.1],
    cast: [meo(0, 99, [-2.2, BANK, 36.6], "neutral", { turn: 0.2, h: 2.3 }), nguoi(120, 0, 99, [0.5, BANK, 36.2], { mode: "cheer", expr: "laugh", scale: 1.3, yaw: -0.05 }), nguoi(119, 0, 99, [2.1, BANK, 36.4], { mode: "stand", expr: "grin", scale: 1.3, yaw: -0.2 })] }),
  cut({ id: "dungLeo", a: T.dung, light: "day", at: [-3.0, 5.4, 5], from: [20.5, 15, 1], to: [18.8, 20, 2], fov: 52, p: (t) => ({ era: "2026", granite: 1, story: { climb: t - T.dung } }),
    cast: [meo(0, 99, [0.5, DECK, 14.4], [[0, "surprised"], [say("để giữ"), "shrug_question"]], { h: 2.2, turn: -0.2 })] }),
  cut({ id: "vangTanh", a: S("c6-s12").start, light: "day", at: [0.4, 8.2, 9], from: [36.5, -7, -3], to: [35, -3, -3], fov: 54, p: () => ({ era: "2004", openView: true }), cast: [meo(0, 99, [0.1, DECK, 27.6], "shrug_question", { h: 2.6 })] }),
  cut({ id: "keoKhach", a: T.boHoang, light: "storm", at: [0.4, 8.2, 9], from: [35, -3, 1], to: [32, 5, 4], fov: 54, p: (t) => ({ era: "abandoned", mist: 0.4, openView: true, story: { visitors: { t: t - T.boHoang + 5, n: 30, on: "bridge", who: "tourist" }, plane: run(t, say("nửa vòng") - 0.5, 1.9), planeDrop: 10.5 } }), flashAt: [say("tìm tới")] }),
  cut({ ...LAST, id: "hoi", light: "day", p: () => ({ era: "2026", granite: 1 }) }),
];
const starts = LIST.map((f) => f(1e6).a);
export const SHOTS: readonly ShotSpec[] = LIST.map((f, i) => f(starts[i + 1] ?? END));
/** nửa "rêu phong" của khung so sánh cuối tập (Body.tsx) */
export const MOSS_SHOT: ShotSpec = cut({ ...LAST, id: "hoiReu", light: "storm", p: () => ({ era: "abandoned", mist: 0.55 }) })(END);
export const SHOT = Object.fromEntries(SHOTS.map((s) => [s.id, s])) as Record<string, ShotSpec>;
export { CROCS, HEAD_YAW, headAt, lerp3, slideAt };

/** bìa: rồng lúc hoàng hôn, trời trống phía trên cho tựa */
export const COVER_SHOT: ShotSpec = {
  ...SHOT.hoi, id: "cover", light: "golden", focus: undefined, params: () => HT({ era: "2026", granite: 1, safetySign: true, mist: 0.16 }),
  cam: [{ t: SHOT.hoi.a, pos: [-19.5, 13.8, 34.5], look: [0.5, 19.2, 1.5], fov: 50 }],
};

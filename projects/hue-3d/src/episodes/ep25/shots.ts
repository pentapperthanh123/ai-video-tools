// EP25 (Kinh Thành Huế): 33 phân cảnh chặt khớp từng cụm lời trong vo.json, tách riêng Kỳ Đài/Phu Văn Lâu, 9 Thần Công,
// Nhà Đồ, Thượng Tứ, phố xá vòng ngoài và mặt cắt Vauban bắn chéo.
import { meoWith } from "../../three/actors";
import type { KinhThanhParams } from "../../three/sets/kinhThanh";
import {
  type ActorSpec,
  clamp01,
  flyWith,
  type LightId,
  type MascotPose,
  orbit,
  type SetParams,
  type ShotSpec,
  type V3,
} from "../../three/spec";
import { TIMING } from "./timing";
import { say, SPOKEN } from "./ui";

const KT = (p: KinhThanhParams): SetParams => p;
const TH = (p: Record<string, unknown>): SetParams => p;
const S = (id: string) => TIMING.scenes.find((x) => x.id === `ep25-${id}`)!;
const meo = meoWith(SPOKEN);
const cutAt = (phrase: string, nth = 0) => Math.max(0, say(phrase, nth) - 0.07);
const run = (t: number, start: number, dur: number) => clamp01((t - start) / Math.max(0.05, dur));

type Arc = readonly [number, number, number];
type CutDef = Partial<Omit<ShotSpec, "a" | "b" | "set" | "light" | "params">> & {
  readonly id: string;
  readonly a: number;
  readonly set?: string;
  readonly light: LightId;
  readonly at: V3;
  readonly to2?: V3;
  readonly from: Arc;
  readonly to: Arc;
  readonly fov?: number;
  readonly fov2?: number;
  readonly kite?: boolean;
  readonly kitePose?: MascotPose;
  readonly p: (t: number) => SetParams;
};

const cut = ({ at, to2, from, to, fov = 50, fov2 = fov, set = "kinhThanh", kite, kitePose = "pointing", cast, p, a, ...o }: CutDef) => (b: number): ShotSpec => {
  const cam = [orbit(a, at, ...from, fov), orbit(b, to2 ?? at, ...to, fov2)] as const;
  const fullCast: ActorSpec[] = kite
    ? [
        ...flyWith(cam, { pose: kitePose, talk: SPOKEN, h: 2.2, at: [[220, 1480]], px: [200], turn: 0.25 }),
        ...(cast ?? []),
      ]
    : [...(cast ?? [])];
  return {
    blur: 0,
    sunAz: 142,
    sunEl: 24,
    focus: at,
    ...o,
    a,
    b,
    set,
    cam,
    cast: fullCast,
    params: p,
  };
};

const END = S("c8-s20").end + 0.9;

export const T = {
  baVong: cutAt("Thật ra Ngọ Môn"),
  mo2026: S("c1-s2").start,
  kc1805: S("c2-s3").start,
  danPhu: cutAt("Kinh thành Huế là công trình"),
  chuVi: S("c2-s4").start,
  catLop: cutAt("Tường thành cao hơn"),
  phaoDai: S("c2-s5").start,
  haoNuoc: cutAt("Bao bọc bên ngoài"),
  kyDai: S("c3-s6").start,
  thanCong: cutAt("hai bên đặt"),
  bonCuaNam: S("c3-s7").start,
  cuaNgan: cutAt("Dân Huế gọi Thể Nhơn"),
  cuaSap: S("c3-s8").start,
  nhaDo: cutAt("Hai cửa còn lại"),
  thuongTu: cutAt("và Cửa Thượng Tứ"),
  cuaHuu: S("c4-s9").start,
  chanhTay: cutAt("Cửa Chánh Tây"),
  matBac: S("c4-s10").start,
  dongBa: cutAt("Còn mặt Đông"),
  moKeTrai: S("c4-s11").start,
  thuyQuan: S("c5-s12").start,
  nguHa: S("c5-s13").start,
  phoXa: S("c6-s14").start,
  hoangThanh: cutAt("Muốn tới nơi vua"),
  ngoMon5: S("c6-s15").start,
  hienNhon: S("c6-s16").start,
  thaiHoa: S("c7-s17").start,
  tuCam: cutAt("Tử Cấm Thành"),
  daiCung: S("c7-s18").start,
  diDan: S("c8-s19").start,
  ket2026: S("c8-s20").start,
  cauHoi: cutAt("Lần tới tới Huế"),
} as const;

const LIST: ReadonlyArray<(b: number) => ShotSpec> = [
  // c1
  cut({
    id: "ngo_mon_nham", a: 0, light: "golden", at: [-4, 10.5, 0], from: [74, -104, 18], to: [64, -86, 19], fov: 53,
    p: () => KT({ mode: "ngomon" }),
    cast: [{ kind: "mascot", pos: [-23.5, 0.98, -2.5], from: 0, to: 99, talk: SPOKEN, pose: "surprised", h: 2.3, turn: 0.25 }],
    kicks: [{ at: say("Ngọ Môn là cổng"), amp: 0.85, frames: 7 }],
  }),
  cut({
    id: "ba_vong", a: T.baVong, light: "day", at: [0, 12, 0], from: [275, -72, 42], to: [255, -54, 46], fov: 52, kite: true, kitePose: "surprised",
    p: (t) => KT({ mode: "macro", explodeRings: run(t, T.baVong + 0.15, 1.3), beacons: t >= say("mười ba cửa") - 0.15, keTraiOpen: 0 }),
  }),
  cut({
    id: "mo_ke_trai_intro", a: T.mo2026, light: "golden", at: [-2, 8.2, 0], from: [46, -104, 17], to: [40, -84, 15], fov: 52,
    p: (t) => KT({ mode: "gate", keTraiOpen: run(t, say("mở lại vào năm") - 0.1, 1.2), story: { traffic2026: t - T.mo2026 } }),
    cast: [meo(0, 99, [-14.0, 0, -4.4], "pointing", { h: 2.2, turn: 0.2 })],
  }),

  // c2
  cut({
    id: "khoi_cong_1805", a: T.kc1805, light: "day", at: [0, 12, 0], from: [280, -96, 40], to: [260, -78, 44], fov: 52,
    p: (t) => KT({ mode: "macro", era1805: true, keTraiOpen: 1, relocated: 1, story: { laborers: t - T.kc1805 } }),
  }),
  cut({
    id: "dan_phu_1805", a: T.danPhu, light: "golden", at: [13, 3.8, 0], from: [28, 72, 16], to: [24, 92, 14], fov: 54,
    p: (t) => KT({ mode: "wall21", cutaway: 0, story: { rampLaborers: t - T.danPhu } }),
    cast: [meo(0, 99, [14.5, 0, 3.5], "pointing", { h: 2.2, turn: -0.2 })],
  }),
  cut({
    id: "chu_vi_10km", a: T.chuVi, light: "day", at: [0, 12, 0], from: [290, -108, 44], to: [272, -82, 48], fov: 53, kite: true, kitePose: "pointing",
    p: () => KT({ mode: "macro", beacons: false, keTraiOpen: 1, relocated: 1 }),
  }),
  cut({
    id: "cat_lop_21m", a: T.catLop, light: "golden", at: [-2, 5.2, 4], from: [46, -56, 20], to: [40, -42, 22], fov: 52,
    p: (t) => KT({ mode: "wall21", cutaway: run(t, say("dày tới hai mươi mốt"), 1.35) }),
    cast: [meo(0, 99, [-12.5, 0, 14.5], "magnifying_glass", { h: 2.2, turn: 0.2 })],
  }),
  cut({
    id: "phao_dai_24", a: T.phaoDai, light: "day", at: [-18, 10, 36], to2: [24, 10, 62], from: [235, -135, 38], to: [215, -112, 44], fov: 52,
    p: (t) => KT({ mode: "macro", crossfire: t >= say("bắn chéo") - 0.15, beacons: false, keTraiOpen: 1, relocated: 1 }),
  }),
  cut({
    id: "hao_nuoc", a: T.haoNuoc, light: "golden", at: [-36, 3.4, 0], from: [74, -46, 30], to: [64, -30, 26], fov: 56,
    p: () => KT({ mode: "gate", keTraiOpen: 1 }),
    cast: [meo(0, 99, [-47.0, 0.78, -2.2], "pointing", { h: 2.4, turn: 0.2 })],
  }),

  // c3: Kỳ Đài + Phu Văn Lâu -> Cửu Vị Thần Công -> 4 cửa mặt Nam -> Thể Nhơn -> Quảng Đức -> Nhà Đồ -> Thượng Tứ
  cut({
    id: "ky_dai_phu_van_lau", a: T.kyDai, light: "golden", at: [2, 7.2, 0], from: [72, -124, 20], to: [60, -98, 22], fov: 54,
    p: () => KT({ mode: "mattien", story: { frontGuards: true } }),
    cast: [meo(0, 99, [-19.0, 0, -2.5], "pointing", { h: 2.2, turn: 0.25 })],
  }),
  cut({
    id: "cuu_vi_than_cong", a: T.thanCong, light: "day", at: [-4.5, 2.2, 16.0], from: [20, -118, 16], to: [16, -98, 18], fov: 54,
    p: () => KT({ mode: "mattien" }),
  }),
  cut({
    id: "bon_cua_nam", a: T.bonCuaNam, light: "golden", at: [-102, 10, 0], from: [148, -94, 34], to: [132, -74, 38], fov: 52,
    p: () => KT({ mode: "macro", beacons: true, keTraiOpen: 1, relocated: 1 }),
  }),
  cut({
    id: "cua_ngan", a: T.cuaNgan, light: "day", at: [-4, 6.8, 0], from: [38, -112, 16], to: [32, -88, 15], fov: 52,
    p: () => KT({ mode: "gate", rope: true, keTraiOpen: 1, story: { guards: true } }),
    cast: [meo(0, 99, [-14.2, 0, -4.4], "pointing", { h: 2.2, turn: 0.2 })],
  }),
  cut({
    id: "cua_sap_1953", a: T.cuaSap, light: "storm", at: [-2, 6.8, -1.5], from: [42, -104, 20], to: [35, -86, 18], fov: 52,
    p: (t) => KT({ mode: "gate", keTraiOpen: 1, flood: run(t, T.cuaSap, 1.4), story: { collapse: run(t, say("đánh sập vòm cửa") - 0.1, 1.2) } }),
    cast: [meo(0, 99, [-14, 1.05, -2.5], "surprised", { h: 2.2, turn: 0.2 })],
    kicks: [{ at: say("đánh sập vòm cửa"), amp: 0.95, frames: 8 }],
  }),
  cut({
    id: "cua_nha_do", a: T.nhaDo, light: "day", at: [13.5, 3.2, -4.5], from: [23, 52, 18], to: [20, 36, 16], fov: 54,
    p: () => KT({ mode: "gate", arsenal: true, keTraiOpen: 1 }),
    cast: [meo(0, 99, [19.5, 0, 2.0], "pointing", { h: 2.1, turn: 0.25 })],
  }),
  cut({
    id: "cua_thuong_tu", a: T.thuongTu, light: "golden", at: [10.0, 2.8, 10.5], from: [18.5, 176, 13], to: [16.5, 166, 12], fov: 54,
    p: () => KT({ mode: "gate", stables: true, keTraiOpen: 1 }),
    cast: [meo(0, 99, [9.2, 0, 3.8], "pointing", { h: 2.1, turn: 0.2 })],
  }),

  // c4
  cut({
    id: "cua_huu_1885", a: T.cuaHuu, light: "night", at: [-8, 7.2, 0], from: [40, -104, 15], to: [34, -84, 13], fov: 52,
    p: (t) => KT({ mode: "gate", lanterns: true, keTraiOpen: 1, story: { exit1885: run(t, T.cuaHuu, 4.8) } }),
  }),
  cut({
    id: "chanh_tay_an_hoa", a: T.chanhTay, light: "day", at: [16, 10, -104], from: [130, -162, 36], to: [118, -142, 40], fov: 52, kite: true, kitePose: "pointing",
    p: () => KT({ mode: "macro", beacons: true, keTraiOpen: 0, relocated: 1 }),
  }),
  cut({
    id: "mat_bac_hau", a: T.matBac, light: "golden", at: [104, 10, 22], to2: [104, 10, 58], from: [120, 72, 36], to: [108, 56, 40], fov: 52,
    p: () => KT({ mode: "macro", beacons: true, keTraiOpen: 0, relocated: 1 }),
  }),
  cut({
    id: "dong_ba_ke_trai", a: T.dongBa, light: "day", at: [-2, 7.0, 0], from: [42, -106, 16], to: [35, -86, 14], fov: 52,
    p: () => KT({ mode: "gate", keTraiOpen: 0 }),
    cast: [meo(0, 99, [-14.2, 0, -4.4], "shrug_question", { h: 2.2, turn: 0.2 })],
  }),
  cut({
    id: "mo_ke_trai_2026", a: T.moKeTrai, light: "golden", at: [-2, 7.0, 0], from: [44, -98, 16], to: [38, -80, 14], fov: 52,
    p: (t) => KT({ mode: "gate", keTraiOpen: run(t, say("ba mươi tháng năm") - 0.8, 1.3), story: { traffic2026: t - say("ba mươi tháng năm") + 0.5 } }),
    cast: [meo(0, 99, [-13.5, 0, -4.4], "pointing", { h: 2.2, turn: 0.2 })],
    kicks: [{ at: say("mở thông xe"), amp: 0.7, frames: 6 }],
  }),

  // c5
  cut({
    id: "hai_thuy_quan", a: T.thuyQuan, light: "day", at: [-2, 5.2, 0], from: [42, -122, 18], to: [38, -106, 16], fov: 52,
    p: (t) => KT({ mode: "thuyquan", sluice: run(t, T.thuyQuan + 1.2, 1.8), story: { boat: 0.12 } }),
    cast: [meo(0, 99, [-8.5, 3.02, -7.6], "magnifying_glass", { h: 2.1, turn: 0.25 })],
  }),
  cut({
    id: "ngu_ha_thuyen", a: T.nguHa, light: "golden", at: [-3, 2.5, 0], from: [38, -112, 16], to: [32, -88, 14], fov: 52,
    p: (t) => KT({ mode: "thuyquan", sluice: 1.0 - 0.55 * run(t, say("chống ngập lụt"), 1.2), story: { boat: run(t, T.nguHa, 7.6) } }),
  }),

  // c6
  cut({
    id: "pho_xa_ngoai_thanh", a: T.phoXa, light: "golden", at: [-50, 8, -48], from: [82, -76, 28], to: [70, -54, 24], fov: 52, kite: true, kitePose: "pointing",
    p: (t) => KT({ mode: "macro", keTraiOpen: 1, relocated: 1, story: { cityWalkers: t - T.phoXa } }),
  }),
  cut({
    id: "hoang_thanh_vong_2", a: T.hoangThanh, light: "day", at: [0, 14, 0], from: [200, -86, 38], to: [154, -68, 34], fov: 52, kite: true, kitePose: "pointing",
    p: (t) => KT({ mode: "macro", explodeRings: 0.55 * run(t, say("vòng thứ hai") - 0.2, 1.4), beacons: true, keTraiOpen: 1, relocated: 1 }),
  }),
  cut({
    id: "ngo_mon_5_loi", a: T.ngoMon5, light: "golden", at: [-4, 8.2, 0], from: [82, -108, 26], to: [70, -80, 28], fov: 54,
    p: (t) => KT({ mode: "ngomon", story: { march: run(t, say("năm lối đi"), 5.4) } }),
  }),
  cut({
    id: "hien_nhon_chuong_duc", a: T.hienNhon, light: "day", at: [0, 6.8, 0], from: [36, -106, 15], to: [30, -80, 13], fov: 52,
    p: () => KT({ mode: "sidegate" }),
    cast: [meo(0, 99, [-9.5, 0.25, -4.0], "pointing", { h: 2.2, turn: 0.25 })],
  }),

  // c7
  cut({
    id: "thai_hoa_noi_that", a: T.thaiHoa, set: "thaiHoa", light: "golden", at: [0, 2.4, -0.4], from: [7.6, 24, 15], to: [6.4, 6, 13], fov: 48,
    p: () => TH({ armIntact: true, barrier: "rope", dust: 0.75 }),
  }),
  cut({
    id: "tu_cam_thanh", a: T.tuCam, light: "day", at: [0, 5.4, 0], from: [44, -104, 19], to: [36, -82, 17], fov: 52,
    p: () => KT({ mode: "tucam", tctEra: "1833" }),
    cast: [meo(0, 99, [-11.5, 0.25, -4.2], "pointing", { h: 2.1, turn: 0.2 })],
  }),
  cut({
    id: "dai_cung_mon", a: T.daiCung, light: "storm", at: [0, 5.2, 0], from: [34, -106, 17], to: [28, -84, 18], fov: 52,
    p: (t) => KT({ mode: "tucam", tctEra: t >= say("phục dựng trở lại") - 0.6 ? "2026" : "1947" }),
    kicks: [{ at: say("tàn phá"), amp: 0.85, frames: 7 }],
  }),

  // c8
  cut({
    id: "di_dan_thuong_thanh", a: T.diDan, light: "day", at: [0, 12, 0], from: [260, -104, 42], to: [234, -76, 38], fov: 52, kite: true, kitePose: "pointing",
    p: (t) => KT({ mode: "macro", relocated: run(t, say("giải tỏa hàng nghìn"), 3.0), keTraiOpen: 1 }),
  }),
  cut({
    id: "ket_2026", a: T.ket2026, light: "golden", at: [-2, 7.2, 0], from: [42, -98, 16], to: [36, -78, 14], fov: 52,
    p: (t) => KT({ mode: "gate", keTraiOpen: 1, story: { traffic2026: t - T.ket2026 + 0.8 } }),
    cast: [meo(0, 99, [-14.2, 0, -4.4], "pointing", { h: 2.2, turn: 0.2 })],
  }),
  cut({
    id: "cau_hoi_ket", a: T.cauHoi, light: "golden", at: [0, 14, 0], from: [265, -96, 38], to: [290, -74, 42], fov: 52, kite: true, kitePose: "shrug_question",
    p: () => KT({ mode: "macro", beacons: true, explodeRings: 0.25, keTraiOpen: 1, relocated: 1 }),
  }),
];

const starts = LIST.map((f) => f(1e6).a);
export const SHOTS: readonly ShotSpec[] = LIST.map((f, i) => f(starts[i + 1] ?? END));
export const SHOT = Object.fromEntries(SHOTS.map((s) => [s.id, s])) as Record<string, ShotSpec>;

/** Cover: Hoàng hôn Kinh thành Huế với Kỳ Đài, Phu Văn Lâu & 3 vòng thành tách sáng */
export const COVER_SHOT: ShotSpec = {
  ...SHOT.ba_vong,
  id: "cover",
  light: "golden",
  focus: [-10, 8, 0],
  params: () => KT({ mode: "macro", explodeRings: 0.0, beacons: true, keTraiOpen: 1, relocated: 1 }),
  cam: [{ t: SHOT.ba_vong.a, pos: [-178, 86, 102], look: [-14, 10, 0], fov: 52 }],
  cast: [],
};

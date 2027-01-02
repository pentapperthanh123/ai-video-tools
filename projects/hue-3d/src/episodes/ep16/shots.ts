// EP16 (Khiêm Lăng): 35 shots matching ep16/phan_canh.json, cut 0.07s before each spoken phrase.
import VO from "@projects/hue-3d/episodes/ep16/out/vo_timing.json";
import { sayer } from "../../sheet/plus";
import type { ActorSpec, LightId, ShotSpec, V3 } from "../../three/spec";
import { KL } from "../../three/sets/khiemLang";

const say = sayer(VO.spoken);
const D = 0.07;

type Mascot = Extract<ActorSpec, { kind: "mascot" }>;
const meo = (from: number, to: number, pos: V3, pose: Mascot["pose"], h: number, turn: number): ActorSpec => ({
  kind: "mascot",
  from,
  to,
  pos,
  pose,
  h,
  turn,
  talk: VO.spoken,
});

export const END = VO.durationSec + 1;

type M = Readonly<Record<string, number>>;
type Cut = {
  readonly id: string;
  readonly a: number;
  readonly look: LightId;
  /** look target at both ends, then [distance m, azimuth deg (+ = lens moves to +x of the target), elevation deg] at both ends */
  readonly aim: V3;
  readonly aim2?: V3;
  readonly cam: V3;
  readonly cam2: V3;
  readonly fov?: number;
  readonly m?: M;
  readonly cast?: readonly ActorSpec[];
  readonly sunAz?: number;
  readonly sunEl?: number;
  readonly focus?: V3;
};

const t = {
  mo_buu_thanh: 0,
  chon_cho_khac: say("chỗ khác") - D,
  hai_tram_duoc: say("hai trăm người") - D,
  chua_chung_minh: say("Nhưng tới giờ") - D,
  su_lieu_khong_chep: say("Không thấy sử liệu") - D,
  vua_mat_1883: say("vua mất") - D,
  xay_ham_mo: say("đường hầm và huyệt mộ") - D,
  an_tang_buu_thanh: say("lễ an táng") - D,
  sao_don_dai: say("sống dai") - D,
  xay_1864: say("một nghìn tám trăm sáu mươi bốn") - D,
  xong_1867: say("hoàn thành") - D,
  doc_sach_tho: say("đọc sách, làm thơ") - D,
  xem_hat_tuong: say("xem hát tuồng") - D,
  khong_co_con: say("không có con") - D,
  bia_vua_con: say("vua con viết") - D,
  vua_tu_viet_bia: say("Còn năm") - D,
  khiem_cung_ky: say("Khiêm Cung Ký") - D,
  dan_phu_kho: say("dân phu cực khổ") - D,
  ep_tien_do: say("ba năm") - D,
  xuong_linh_mau_dan: say("thành xây xương lính") - D,
  noi_day_1866: say("anh em Đoàn Hữu Trưng") - D,
  cam_chay_voi: say("chày giã vôi") - D,
  doi_ten_khiem_cung: say("đổi tên") - D,
  ky_uc_nuoi_don: say("nuôi lớn lời đồn") - D,
  minh_doan: say("mình đoán") - D,
  kho_bau_phap_thuoc: say("kho báu") - D,
  mahe_dao_1913: say("Ma-hê") - D,
  nguyen_huu_bai: say("phản đối") - D,
  dao_10_ngay_khong: say("đào ở điện Hòa Khiêm") - D,
  mo_gia_hay_that: say("mộ giả hay mộ thật") - D,
  khong_chi_ra_duoc: say("nằm ở đâu") - D,
  so_200_khac: say("con số hai trăm") - D,
  hai_tram_linh_canh: say("hai trăm lính canh") - D,
  ngoi_mo_rung_thong: say("ngôi mộ đá") - D,
  ket_con_so_200: say("không ai biết từ đâu") - D,
} as const;

export const T = t;

const kx = KL.KC.x;
const cx = KL.CT.x;
const Z = KL.TL.z;
const DESK = 1.02;
const [px, , pz] = KL.PINE_PATH;
const [fx, , fz] = KL.PINE_SLOPE;
const [bx, , bz] = KL.KC.biDinh;
const [lx, , lz] = KL.KC.luongKhiem;
const [mx, , mz] = KL.KC.minhKhiem;
const [xx, xy, xz] = KL.KC.xungKhiem;
const [tx, , tz] = KL.CT.toaiDao;
const [nx, , nz] = KL.CT.ngoMon;
const [bdx, , bdz] = KL.CT.boardPos;
const [sx, , sz] = KL.SITE;
const [qx, , qz] = KL.KC.tieuKhiem;
const gz = KL.KC.gateZ;
const hz = KL.KC.hoaKhiemZ;

const CUTS: readonly Cut[] = [
  {
    id: "mo_buu_thanh", a: t.mo_buu_thanh, look: "night",
    aim: [-0.15, 2.5, 0.9], cam: [12.2, 20, 26], cam2: [11.4, 13, 29], fov: 44,
    m: { open: 1.0, q: say("không có vua") - 0.1 },
    cast: [
      meo(0, say("không có vua") - 0.1, [-0.85, 0.62, 3.6], "surprised", 1.35, 0.75),
      meo(say("không có vua") - 0.1, t.chon_cho_khac, [-0.85, 0.62, 3.6], "neutral", 1.35, 0.12),
    ],
    focus: [-1.0, 1.4, 3.0],
  },
  { id: "chon_cho_khac", a: t.chon_cho_khac, look: "night", aim: [px, 1.45, pz + 0.9], cam: [10.8, 12, 9], cam2: [10.2, 8, 9], fov: 42 },
  {
    id: "hai_tram_duoc", a: t.hai_tram_duoc, look: "night",
    aim: [fx, 2.5, fz - 5], aim2: [fx, 2.3, fz - 3.5], cam: [18.5, -6, 19], cam2: [14.5, 5, 17], fov: 42,
    m: { extinguish: say("bị xử tử") - 0.05, last: say("rợn người") + 0.1 },
    focus: [fx, 1.4, fz - 2],
  },
  {
    id: "chua_chung_minh", a: t.chua_chung_minh, look: "day", sunAz: 135, sunEl: 26,
    aim: [0.18, 1.6, Z + 0.3], cam: [5.5, 4, 27], cam2: [5.0, -2, 29], fov: 42,
    m: { stamp: say("chứng minh") - 0.1 },
    cast: [meo(t.chua_chung_minh, t.su_lieu_khong_chep, [-0.5, DESK, Z - 0.35], "magnifying_glass", 1.0, 0.3)],
    focus: [0, 1.4, Z + 0.1],
  },
  { id: "su_lieu_khong_chep", a: t.su_lieu_khong_chep, look: "day", aim: [0, 1.72, Z - 1.8], cam: [4.5, 9, 13], cam2: [4.0, 3, 15], fov: 42 },
  {
    id: "vua_mat_1883", a: t.vua_mat_1883, look: "golden",
    aim: [kx, 1.75, -9.8], cam: [8.9, 2, 10], cam2: [8.2, -2, 11], fov: 42,
    m: { bow: say("tám mươi ba") - 0.9 },
  },
  { id: "xay_ham_mo", a: t.xay_ham_mo, look: "day", aim: [tx, 1.65, tz + 2.4], cam: [7.0, 7, 7], cam2: [6.2, -5, 8], fov: 42 },
  { id: "an_tang_buu_thanh", a: t.an_tang_buu_thanh, look: "day", aim: [0, 1.75, 17.3], aim2: [0, 1.95, 14.4], cam: [10.6, 20, 13], cam2: [10.0, 12, 14], fov: 44 },
  {
    id: "sao_don_dai", a: t.sao_don_dai, look: "day", sunAz: 136, sunEl: 24,
    aim: [0, 1.25, 15.8], cam: [4.8, 2, 8], cam2: [4.2, -3, 9], fov: 44,
    cast: [meo(t.sao_don_dai, t.xay_1864, [0, 0, 16.0], "shrug_question", 1.45, 0)],
    focus: [0, 1.15, 16.0],
  },
  {
    id: "xay_1864", a: t.xay_1864, look: "day",
    aim: [sx, 2.9, sz + 4], cam: [18.0, -4, 8], cam2: [17.0, 3, 8], fov: 42,
    m: { rise: t.xay_1864 + 0.15 }, focus: [sx, 2, sz + 8],
  },
  {
    id: "xong_1867", a: t.xong_1867, look: "day",
    aim: [kx, 2.05, gz + 2.6], cam: [9.6, 7, 7], cam2: [9.3, -3, 8], fov: 44,
    m: { raise: t.xong_1867 + 0.1, walk: say("vua lui tới") - 0.9 },
  },
  { id: "doc_sach_tho", a: t.doc_sach_tho, look: "day", aim: [xx - 0.2, xy + 1.05, xz + 0.35], cam: [5.4, 37, 18], cam2: [5.0, 32, 20], fov: 42 },
  { id: "xem_hat_tuong", a: t.xem_hat_tuong, look: "night", aim: [mx, 1.85, mz - 1.0], cam: [8.6, 3, 9], cam2: [7.9, -3, 10], fov: 44, focus: [mx, 1.8, mz - 1.5] },
  { id: "khong_co_con", a: t.khong_co_con, look: "golden", aim: [lx + 0.05, 1.45, lz + 0.35], cam: [4.9, 22, 13], cam2: [4.4, 16, 14], fov: 42 },
  { id: "bia_vua_con", a: t.bia_vua_con, look: "day", aim: [bx - 0.5, 2.0, bz + 0.9], cam: [7.8, 28, 4], cam2: [7.3, 24, 5], fov: 42 },
  { id: "vua_tu_viet_bia", a: t.vua_tu_viet_bia, look: "golden", aim: [lx - 2.45, 1.45, lz + 0.7], cam: [4.3, 38, 33], cam2: [3.7, 30, 37], fov: 42 },
  {
    id: "khiem_cung_ky", a: t.khiem_cung_ky, look: "day",
    aim: [bx, 2.5, bz + 1.0], cam: [9.6, 9, 2], cam2: [8.8, 4, 3], fov: 42,
    m: { bow: say("tự nhận lỗi") },
  },
  { id: "dan_phu_kho", a: t.dan_phu_kho, look: "day", aim: [cx, 1.75, -0.6], cam: [9.0, 6, 8], cam2: [8.4, -5, 9], fov: 42 },
  { id: "ep_tien_do", a: t.ep_tien_do, look: "day", aim: [bdx, 1.95, bdz + 1.2], cam: [8.4, 5, 5], cam2: [7.8, 0, 5], fov: 42, m: { cut: say("ba năm") } },
  { id: "xuong_linh_mau_dan", a: t.xuong_linh_mau_dan, look: "storm", aim: [cx + 0.65, 1.5, -0.4], aim2: [cx + 1.15, 1.5, 0.1], cam: [11.0, 5, 9], cam2: [10.4, -2, 9], fov: 42, m: { fall: say("máu dân") - 0.15 } },
  { id: "noi_day_1866", a: t.noi_day_1866, look: "storm", aim: [cx, 1.75, 2.2], cam: [10.6, 7, 13], cam2: [9.4, -5, 13], fov: 44, m: { rise: say("dẫn binh thợ") } },
  {
    id: "cam_chay_voi", a: t.cam_chay_voi, look: "night",
    aim: [nx + 0.1, 1.8, nz + 4.8], aim2: [nx + 0.1, 1.75, nz + 3.2], cam: [12.5, 24, 13], cam2: [10.4, 18, 12], fov: 44,
    m: { close: say("loạn Chày Vôi") - 0.1, lose: say("dập tắt") - 0.1 },
  },
  { id: "doi_ten_khiem_cung", a: t.doi_ten_khiem_cung, look: "day", aim: [kx, 2.15, gz + 2.4], cam: [9.6, -5, 6], cam2: [9.1, 4, 7], fov: 44, m: { swap: t.doi_ten_khiem_cung + 0.2 } },
  { id: "ky_uc_nuoi_don", a: t.ky_uc_nuoi_don, look: "golden", aim: [px, 1.8, pz], cam: [8.8, -3, 5], cam2: [8.2, 2, 6], fov: 42, m: { morph: t.ky_uc_nuoi_don + 0.4 } },
  {
    id: "minh_doan", a: t.minh_doan, look: "golden", sunAz: 138, sunEl: 24,
    aim: [px, 1.55, pz], cam: [6.6, 3, 5], cam2: [6.0, -2, 6], fov: 42,
    cast: [meo(t.minh_doan, t.kho_bau_phap_thuoc, [px - 0.35, 0, pz + 0.7], "shrug_question", 1.5, 0.08)],
    focus: [px - 0.35, 1.2, pz + 0.7],
  },
  { id: "kho_bau_phap_thuoc", a: t.kho_bau_phap_thuoc, look: "day", aim: [0.15, 1.72, Z - 1.6], cam: [5.0, -6, 7], cam2: [4.6, 3, 8], fov: 42, m: { chest: say("kho báu") + 0.05 } },
  { id: "mahe_dao_1913", a: t.mahe_dao_1913, look: "day", aim: [kx - 0.1, 1.75, -9.4], cam: [8.4, 4, 8], cam2: [7.8, -4, 8], fov: 42 },
  { id: "nguyen_huu_bai", a: t.nguyen_huu_bai, look: "day", aim: [kx + 0.1, 1.55, -9.0], cam: [6.4, 8, 6], cam2: [5.8, -4, 7], fov: 42 },
  { id: "dao_10_ngay_khong", a: t.dao_10_ngay_khong, look: "day", aim: [kx, 1.25, hz + 0.1], cam: [7.8, 8, 19], cam2: [7.0, -4, 23], fov: 42, m: { empty: say("chẳng thấy gì") - 0.1 } },
  {
    id: "mo_gia_hay_that", a: t.mo_gia_hay_that, look: "day", sunAz: 138, sunEl: 24,
    aim: [0, 1.95, 4.2], cam: [7.5, 3, 7], cam2: [7.2, -3, 8], fov: 42,
    m: { fake: say("mộ giả"), real: say("mộ thật?"), again: say("mộ nghi trang") },
    cast: [meo(t.mo_gia_hay_that, t.khong_chi_ra_duoc, [-0.02, 0.62, 5.2], [{ t: t.mo_gia_hay_that, pose: "neutral" }, { t: say("mộ thật?") - 0.1, pose: "pointing" }, { t: say("Có bài viết"), pose: "shrug_question" }], 1.25, 0)],
    focus: [0, 1.4, 5.0],
  },
  {
    id: "khong_chi_ra_duoc", a: t.khong_chi_ra_duoc, look: "day",
    aim: [0, 1.25, Z + 0.1], cam: [7.6, 4, 40], cam2: [7.2, -3, 42], fov: 42,
    m: { off: t.so_200_khac - 0.5 },
  },
  {
    id: "so_200_khac", a: t.so_200_khac, look: "day", sunAz: 136, sunEl: 24,
    aim: [-0.05, 1.95, Z + 0.1], cam: [6.5, 3, 7], cam2: [6.0, -3, 8], fov: 42,
    m: { mark: say("con số hai trăm") + 0.25, mark2: say("thời Nguyễn"), name: say("Tạp chí") },
    cast: [meo(t.so_200_khac, t.hai_tram_linh_canh, [-0.72, DESK, Z + 0.55], [{ t: t.so_200_khac, pose: "pointing" }, { t: say("Theo lãnh đạo"), pose: "reading_archive" }, { t: say("thời Nguyễn"), pose: "pointing" }], 1.05, 0.15)],
    focus: [0, 1.7, Z + 0.3],
  },
  {
    id: "hai_tram_linh_canh", a: t.hai_tram_linh_canh, look: "day",
    aim: [fx, 2.3, fz - 3.5], aim2: [fx, 2.5, fz - 5], cam: [14.5, -5, 15], cam2: [18.5, 5, 20], fov: 42,
    m: { turn: say("bảo vệ") - 0.1 }, focus: [fx, 1.4, fz - 1],
  },
  {
    id: "ngoi_mo_rung_thong", a: t.ngoi_mo_rung_thong, look: "night",
    aim: [0, 2.3, -0.6], aim2: [0, 1.9, 0], cam: [14.5, 8, 27], cam2: [14.0, -5, 34], fov: 42,
    m: { on: say("hai trăm người", 2), out: say("bị giết", 1) + 0.15 },
  },
  {
    id: "ket_con_so_200", a: t.ket_con_so_200, look: "golden", sunAz: 138, sunEl: 22,
    aim: [qx, 1.7, qz - 9.2], cam: [6.1, 3, 11], cam2: [5.6, -2, 12], fov: 44,
    cast: [meo(t.ket_con_so_200, END, [qx, 0, qz - 9.0], "shrug_question", 1.5, 0)],
    focus: [qx, 1.2, qz - 9.0],
  },
];

const RAD = Math.PI / 180;
const lens = (aim: V3, [d, az, el]: V3): V3 => [aim[0] + d * Math.sin(az * RAD) * Math.cos(el * RAD), aim[1] + d * Math.sin(el * RAD), aim[2] + d * Math.cos(az * RAD) * Math.cos(el * RAD)];

export const SHOTS: readonly ShotSpec[] = CUTS.map((c, i): ShotSpec => {
  const b = i < CUTS.length - 1 ? CUTS[i + 1].a : END;
  const end = c.aim2 ?? c.aim;
  const fov = c.fov ?? 42;
  return {
    id: c.id,
    a: c.a,
    b,
    set: "khiemLang",
    light: c.look,
    blur: 0,
    sunAz: c.sunAz ?? 138,
    sunEl: c.sunEl ?? 26,
    focus: c.focus ?? end,
    cam: [
      { t: c.a, pos: lens(c.aim, c.cam), look: c.aim, fov },
      { t: b, pos: lens(end, c.cam2), look: end, fov },
    ],
    params: () => ({ act: c.id, m: { a: c.a, ...c.m } }),
    cast: c.cast,
  };
});

export const COVER_SHOT: ShotSpec = {
  id: "cover",
  a: 0,
  b: 4,
  set: "khiemLang",
  light: "night",
  blur: 0,
  sunAz: 138,
  sunEl: 24,
  focus: [0, 1.4, 0.2],
  cam: [
    { t: 0, pos: lens([-0.1, 3.45, 0.6], [12.6, 18, 18]), look: [-0.1, 3.45, 0.6], fov: 44 },
    { t: 4, pos: lens([-0.1, 3.45, 0.6], [12.6, 18, 18]), look: [-0.1, 3.45, 0.6], fov: 44 },
  ],
  params: () => ({ act: "mo_buu_thanh", m: { a: 0, open: 0, q: 0 } }),
  cast: [{ kind: "mascot", pos: [-0.55, 0.62, 3.9], pose: "surprised", h: 1.5, turn: 0.1 }],
};

import VO from "@projects/hue-3d/episodes/ep14/out/vo_timing.json";
import { sayer } from "../../sheet/plus";
import { type ActorSpec, type LightId, orbit, type SetParams, type ShotSpec, type V3 } from "../../three/spec";

const say = sayer(VO.spoken);
type P = { readonly at?: "cong" | "kham" | "lang" | "phong" | "sach"; readonly act?: string; readonly barrier?: "none" | "rope" | "glass"; readonly m?: Readonly<Record<string, number>> };
const S = (id: string) => VO.scenes.find((q) => q.id === id) ?? VO.scenes[VO.scenes.length - 1];
export const END = S("ep14-c8-s16").end + 0.9;

const meo = (from: number, to: number, pos: V3, pose: Extract<ActorSpec, { kind: "mascot" }>["pose"], h = 1.85, turn = 0.25): ActorSpec => ({
  kind: "mascot",
  from,
  to,
  pos,
  h,
  pose,
  talk: VO.spoken,
  turn,
});

type CutCfg = {
  readonly id: string;
  readonly a: number;
  readonly from: V3;
  readonly to: V3;
  readonly at: V3;
  readonly fov?: number;
  readonly set?: string;
  readonly look: LightId;
  readonly sunAz?: number;
  readonly sunEl?: number;
  readonly p: Omit<P, "m">;
  readonly m?: Readonly<Record<string, number>>;
  readonly cast?: readonly ActorSpec[];
};

const cut = ({ id, a, from, to, at, fov = 46, set = "phatLich", look, sunAz = 138, sunEl = 28, p, m, cast }: CutCfg) => (b: number): ShotSpec => ({
  id,
  a,
  b,
  set,
  light: look,
  cam: [
    { t: a, pos: from, look: at, fov },
    { t: b, pos: to, look: at, fov },
  ],
  focus: at,
  sunAz,
  sunEl,
  blur: 0,
  params: (): SetParams => ({ ...p, ...(m ? { m } : {}) }),
  ...(cast ? { cast } : {}),
});

const T_MO_HOM = 0;
const T_VUA_BAN = say("Người ban lịch") - 0.07;
const T_NGO_MON = say("Nơi làm lễ") - 0.07;
const T_CANH_BAO = say("Lịch mà sai") - 0.07;
const T_TINH_T2 = say("Muốn có cuốn") - 0.07;
const T_KHAC_GO = say("Tháng Năm") - 0.07;
const T_DONG_BIA = say("Tháng Chín") - 0.07;
const T_1809 = say("Năm một nghìn tám trăm linh chín") - 0.07;
const T_DU_THIEU = say("Trong lịch có") - 0.07;
const T_NHA_NONG = say("Nhà nông") - 0.07;
const T_THUONG_PHAT = say("Làm lịch tốt") - 0.07;
const T_NAM_LOI = say("Cổng Ngọ Môn có năm lối") - 0.07;
const T_BI_CHAN = say("nhưng không phải") - 0.07;
const T_KIEU_VUA = say("Lối giữa dành") - 0.07;
const T_QUAN_BEN = say("Hai lối bên") - 0.07;
const T_VOI_NGUA = say("Hai lối ngoài cùng") - 0.07;
const T_MONG_MOT = say("Theo lệ") - 0.07;
const T_CHUONG_TRONG = say("Chuông trống") - 0.07;
const T_VUA_NGOI = say("vua bước lên lầu") - 0.07;
const T_DAI_THAN = say("Một vị đại thần") - 0.07;
const T_CHIA_BAC = say("Lịch chia theo bậc") - 0.07;
const T_THAI_HOA = say("Trước đó, lễ") - 0.07;
const T_DOI_RA = say("Năm một nghìn tám trăm bốn mươi vua") - 0.07;
const T_TRIEU_DINH = say("Lịch không chỉ dành") - 0.07;
const T_CA_DAN = say("mà ban tới cả dân") - 0.07;
const T_1879 = say("Cũng có năm trục trặc") - 0.07;
const T_1889 = say("Năm một nghìn tám trăm tám mươi chín") - 0.07;
const T_MUOI_MOT = say("bị đề nghị phạt mười một") - 0.07;
const T_DIEN_THOAI = say("Lễ phát lịch còn giữ") - 0.07;
const T_TAI_HIEN = say("Vậy mà mấy năm nay") - 0.07;
const T_NHAN_LICH = say("Nếu được nhận một cuốn") - 0.07;
const T_LAT_TRANG = say("bạn sẽ lật xem") - 0.07;

export const SHOTS: readonly ShotSpec[] = [
  cut({
    id: "mo_hom", a: T_MO_HOM, from: [0.35, 2.35, 16.2], to: [-0.1, 2.3, 14.8], at: [0, 1.85, 7.8], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "mo_hom" }, m: { open: say("buổi lễ") - 0.1, fly: say("phát lịch") - 0.1 },
    cast: [meo(0, T_VUA_BAN, [-1.22, 0, 9.15], "surprised", 1.75, 0.35)],
  })(T_VUA_BAN),

  cut({
    id: "vua_ban", a: T_VUA_BAN, from: [1.3, 8.2, 4.4], to: [0.4, 8.0, 3.5], at: [0, 6.75, -1.75], fov: 44,
    look: "day", sunAz: 138, sunEl: 30,
    p: { at: "cong", act: "vua_ban" }, m: { vua: say("là vua") },
  })(T_NGO_MON),

  cut({
    id: "day_ngo_mon", a: T_NGO_MON, from: [-5.6, 3.8, 21.5], to: [-3.2, 4.1, 19.8], at: [0, 4.2, 0.5], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "day_ngo_mon" },
    cast: [meo(T_NGO_MON, T_CANH_BAO, [-1.25, 0, 9.2], "pointing", 1.9, 0.42)],
  })(T_CANH_BAO),

  cut({
    id: "canh_bao_luat", a: T_CANH_BAO, from: [0.1, 2.3, 14.2], to: [-0.1, 2.25, 13.0], at: [0, 1.85, 5.8], fov: 48,
    look: "storm", sunAz: 130, sunEl: 24,
    p: { at: "cong", act: "canh_bao_luat" }, m: { sai: say("mà sai"), roi: say("phạt roi") },
  })(T_TINH_T2),

  cut({
    id: "tinh_lich_t2", a: T_TINH_T2, from: [1.55, 2.0, 2.45], to: [1.05, 1.85, 2.05], at: [0, 1.2, 0.2], fov: 42,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "kham", act: "tinh_lich_t2" }, m: { a: say("Khâm Thiên Giám") - 0.3 },
  })(T_KHAC_GO),

  cut({
    id: "khac_van_go", a: T_KHAC_GO, from: [1.0, 2.25, 5.5], to: [1.1, 2.15, 4.9], at: [1.1, 1.15, 0.25], fov: 50,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "kham", act: "khac_van_go" }, m: { a: say("Tháng Năm"), motTo: say("một tờ") - 0.55 },
  })(T_DONG_BIA),

  cut({
    id: "dong_bia_dong_dau", a: T_DONG_BIA, from: [0.65, 2.35, 5.1], to: [0.85, 2.15, 4.6], at: [0.75, 1.15, 0.45], fov: 48,
    look: "day", sunAz: 142, sunEl: 28,
    p: { at: "kham", act: "dong_bia_dong_dau" }, m: { t9: say("Tháng Chín"), t10: say("đóng dấu") },
  })(T_1809),

  cut({
    id: "in_1809_bac_nam", a: T_1809, from: [0, 3.6, 13.8], to: [0, 3.3, 12.6], at: [0, 1.65, 0.4], fov: 52,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "sach", act: "in_1809_bac_nam" }, m: { bac: say("ngoài Bắc"), nam: say("trong Nam") },
  })(T_DU_THIEU),

  cut({
    id: "thang_du_thieu", a: T_DU_THIEU, from: [0.4, 3.35, 4.1], to: [-0.2, 3.1, 3.7], at: [0, 0.4, 0.3], fov: 46,
    look: "day", sunAz: 140, sunEl: 32,
    p: { at: "sach", act: "thang_du_thieu" }, m: { a: say("Trong lịch có") },
  })(T_NHA_NONG),

  cut({
    id: "nha_nong_vong_muc", a: T_NHA_NONG, from: [0.5, 3.0, 7.4], to: [0.25, 2.75, 6.6], at: [0.35, 1.1, 0.5], fov: 48,
    look: "golden", sunAz: 134, sunEl: 26,
    p: { at: "sach", act: "nha_nong_vong_muc" }, m: { vongMuc: say("vòng mực") },
  })(T_THUONG_PHAT),

  cut({
    id: "thuong_1842_sai_1849", a: T_THUONG_PHAT, from: [0, 2.4, 8.6], to: [0, 2.15, 7.8], at: [0, 1.45, 0.5], fov: 48,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "sach", act: "thuong_1842_sai_1849" }, m: { thuong: say("ba tháng lương") - 0.6, y1849: say("Còn năm") },
  })(T_NAM_LOI),

  cut({
    id: "nam_loi", a: T_NAM_LOI, from: [-5.5, 9.2, 30.0], to: [-3.5, 8.2, 27.5], at: [1.5, 2.5, 4.0], fov: 54,
    look: "day", sunAz: 135, sunEl: 30,
    p: { at: "cong", act: "nam_loi" },
  })(T_BI_CHAN),

  cut({
    id: "bi_chan", a: T_BI_CHAN, from: [-0.31, 2.1, 10.8], to: [-0.31, 1.9, 9.8], at: [-0.31, 1.6, 1.5], fov: 46,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "bi_chan" }, m: { chan: say("không phải") },
  })(T_KIEU_VUA),

  cut({
    id: "kieu_vua", a: T_KIEU_VUA, from: [2.8, 2.9, 12.6], to: [2.2, 2.6, 11.4], at: [0, 1.6, 3.2], fov: 46,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "kieu_vua" }, m: { a: say("Lối giữa dành") - 0.25 },
  })(T_QUAN_BEN),

  cut({
    id: "quan_hai_ben", a: T_QUAN_BEN, from: [0, 5.2, 18.2], to: [0, 4.4, 16.0], at: [0, 1.5, 4.0], fov: 52,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "cong", act: "quan_hai_ben" }, m: { a: say("Hai lối bên") - 0.2 },
  })(T_VOI_NGUA),

  cut({
    id: "voi_ngua", a: T_VOI_NGUA, from: [10.2, 3.8, 20.5], to: [7.6, 3.3, 19.0], at: [6.8, 1.9, 5.5], fov: 52,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "cong", act: "voi_ngua" }, m: { a: say("Hai lối ngoài cùng") },
  })(T_MONG_MOT),

  cut({
    id: "mong_mot", a: T_MONG_MOT, from: [0, 5.2, 20.5], to: [0, 4.4, 17.8], at: [0, 2.0, 6.2], fov: 48,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "cong", act: "mong_mot" }, m: { a: say("mồng một") },
  })(T_CHUONG_TRONG),

  cut({
    id: "chuong_trong", a: T_CHUONG_TRONG, from: [2.2, 8.8, 6.6], to: [1.6, 8.4, 5.6], at: [0, 6.7, -2.1], fov: 54,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "chuong_trong" }, m: { a: say("Chuông trống") - 0.1 },
  })(T_VUA_NGOI),

  cut({
    id: "vua_ngoi", a: T_VUA_NGOI, from: [-1.4, 7.8, 3.4], to: [-0.8, 7.5, 2.6], at: [0, 6.95, -1.9], fov: 42,
    look: "golden", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "vua_ngoi" }, m: { a: say("vua bước lên lầu") },
  })(T_DAI_THAN),

  cut({
    id: "dai_than_nam_lay", a: T_DAI_THAN, from: [-3.2, 2.8, 15.2], to: [-2.2, 2.4, 13.8], at: [0, 1.3, 8.2], fov: 46,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "dai_than_nam_lay" }, m: { quy: say("ra quỳ"), lay: say("lạy năm lạy") },
  })(T_CHIA_BAC),

  cut({
    id: "chia_theo_bac", a: T_CHIA_BAC, from: [0, 3.6, 13.8], to: [0, 3.3, 12.6], at: [0, 1.55, 0.5], fov: 52,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "sach", act: "chia_theo_bac" }, m: { b25: say("Lịch chia theo bậc"), b1: say("mỗi làng") },
  })(T_THAI_HOA),

  cut({
    id: "thai_hoa", a: T_THAI_HOA, set: "thaiHoaLe", from: [-3.2, 3.8, 10.6], to: [-1.4, 3.2, 9.2], at: [0, 2.0, 1.5], fov: 50,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { act: "thai_hoa", barrier: "none" }, m: { a: say("Trước đó, lễ") },
  })(T_DOI_RA),

  cut({
    id: "doi_ra", a: T_DOI_RA, from: [6.8, 3.8, 16.5], to: [1.2, 3.0, 14.5], at: [2.2, 1.4, 3.5], fov: 48,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "doi_ra" }, m: { a: say("Năm một nghìn tám trăm bốn mươi vua"), dat: say("ra Ngọ Môn") },
  })(T_TRIEU_DINH),

  cut({
    id: "trieu_dinh", a: T_TRIEU_DINH, from: [0, 2.5, 13.8], to: [0, 2.3, 12.6], at: [0, 1.3, 6.8], fov: 46,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "trieu_dinh" }, m: { a: say("Lịch không chỉ dành") },
  })(T_CA_DAN),

  cut({
    id: "ca_dan", a: T_CA_DAN, from: [0, 3.6, 16.5], to: [0, 3.0, 14.5], at: [0, 1.7, 7.5], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "ca_dan" }, m: { a: say("mà ban tới cả dân") },
  })(T_1879),

  cut({
    id: "nhat_thuc_1879", a: T_1879, from: [0.4, 3.5, 25.5], to: [-0.2, 3.8, 23.8], at: [0, 7.6, 1.0], fov: 56,
    look: "storm", sunAz: 130, sunEl: 22,
    p: { at: "cong", act: "nhat_thuc_1879" }, m: { nhatThuc: say("có nhật thực"), mongHai: say("sang mồng hai") },
  })(T_1889),

  cut({
    id: "linh_1889", a: T_1889, from: [0, 3.4, 14.5], to: [0.3, 3.0, 13.0], at: [0, 1.4, 6.2], fov: 46,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "linh_1889" }, m: { di: say("lính đi lại"), nam: say("lộn xộn"), va: say("lộn xộn giữa buổi lễ") + 0.15 },
  })(T_MUOI_MOT),

  cut({
    id: "muoi_mot", a: T_MUOI_MOT, from: [0, 2.35, 13.6], to: [0, 2.25, 12.6], at: [0, 1.85, 5.8], fov: 48,
    look: "storm", sunAz: 132, sunEl: 24,
    p: { at: "cong", act: "muoi_mot" }, m: { dem: say("mười một roi") },
  })(T_DIEN_THOAI),

  {
    id: "dien_thoai_1945",
    a: T_DIEN_THOAI,
    b: T_TAI_HIEN,
    set: "phatLich",
    light: "day",
    cam: [
      { t: T_DIEN_THOAI, pos: [-2.6, 2.5, 5.8], look: [-3.4, 2.4, -2.5], fov: 48 },
      { t: say("mở điện thoại") - 0.1, pos: [0.55, 2.2, 4.2], look: [0.55, 1.85, -0.75], fov: 48 },
      { t: T_TAI_HIEN, pos: [0.55, 2.0, 3.4], look: [0.55, 1.85, -0.75], fov: 46 },
    ],
    focus: [0.55, 1.85, -0.75],
    sunAz: 142,
    sunEl: 30,
    blur: 0,
    params: (): SetParams => ({ at: "phong", act: "dien_thoai", m: { mo: say("mở điện thoại"), dauNam: say("tới hết") } }),
  },

  cut({
    id: "tai_hien", a: T_TAI_HIEN, from: [0.2, 2.9, 16.2], to: [-0.1, 2.6, 14.6], at: [0, 1.6, 6.8], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "tai_hien" }, m: { a: say("mấy năm nay") },
  })(T_NHAN_LICH),

  cut({
    id: "nhan_lich", a: T_NHAN_LICH, from: [0.1, 1.75, 12.2], to: [0.1, 1.65, 11.4], at: [0.1, 1.25, 8.2], fov: 42,
    look: "golden", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "nhan_lich" }, m: { a: say("được nhận") },
  })(T_LAT_TRANG),

  cut({
    id: "lat_trang", a: T_LAT_TRANG, from: [0.2, 2.9, 5.1], to: [-0.1, 2.75, 4.6], at: [0, 1.1, 0.1], fov: 50,
    look: "day", sunAz: 140, sunEl: 32,
    p: { at: "sach", act: "lat_trang" }, m: { lat: say("sẽ lật") },
    cast: [meo(T_LAT_TRANG, END, [-0.85, 0, -0.55], "shrug_question", 1.65, 0.2)],
  })(END),
];

export const COVER_SHOT: ShotSpec = {
  id: "cover",
  a: 0,
  b: 4,
  set: "phatLich",
  light: "golden",
  cam: [
    orbit(0, [0.1, 3.5, 6], 13.4, -6, -5, 52),
    orbit(4, [0.1, 3.5, 6], 13.4, -6, -5, 52),
  ],
  focus: [0.1, 3.5, 6],
  sunAz: 135,
  sunEl: 34,
  blur: 0,
  params: (): SetParams => ({ at: "cong", act: "mo_hom", m: { open: 0.1, fly: 0.35 } }),
  cast: [meo(0, 99, [-1.75, 0, 9.4], "surprised", 2.0, 0.3)],
};

import VO from "@projects/hue-3d/episodes/ep14/out/vo_timing.json";
import { sayer } from "../../sheet/plus";
import { type ActorSpec, type LightId, orbit, type SetParams, type ShotSpec, type V3 } from "../../three/spec";

const say = sayer(VO.spoken);
type P = { readonly at?: "cong" | "kham" | "lang" | "phong" | "sach"; readonly act?: string; readonly barrier?: "none" | "rope" | "glass"; readonly openBack?: boolean; readonly m?: Readonly<Record<string, number>> };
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
    id: "mo_hom", a: T_MO_HOM, from: [0.35, 2.35, 16.4], to: [-0.1, 2.3, 15.0], at: [0, 1.85, 7.8], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "mo_hom" }, m: { open: say("buổi lễ") - 0.1, fly: say("phát lịch") - 0.1 },
    cast: [meo(0, T_VUA_BAN, [-0.82, 0, 9.6], "surprised", 1.65, 0.3)],
  })(T_VUA_BAN),

  cut({
    // Emperor strictly seen from BEHIND looking out over Lầu Ngũ Phụng courtyard (`openBack: true`, facts_lock rule!)
    id: "vua_ban", a: T_VUA_BAN, from: [1.15, 8.35, -4.65], to: [0.45, 8.15, -4.15], at: [0, 6.55, 2.2], fov: 46,
    look: "day", sunAz: 138, sunEl: 30,
    p: { at: "cong", act: "vua_ban", openBack: true }, m: { vua: say("là vua") },
  })(T_NGO_MON),

  cut({
    id: "day_ngo_mon", a: T_NGO_MON, from: [-5.6, 3.8, 21.5], to: [-3.2, 4.1, 19.8], at: [0, 4.2, 0.5], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "day_ngo_mon" },
    cast: [meo(T_NGO_MON, T_CANH_BAO, [-1.25, 0, 9.2], "pointing", 1.9, 0.42)],
  })(T_CANH_BAO),

  cut({
    id: "canh_bao_luat", a: T_CANH_BAO, from: [0.1, 2.45, 14.8], to: [-0.1, 2.35, 13.6], at: [0, 2.15, 5.8], fov: 48,
    look: "storm", sunAz: 130, sunEl: 24,
    p: { at: "cong", act: "canh_bao_luat" }, m: { sai: say("mà sai"), roi: say("phạt roi") },
  })(T_TINH_T2),

  cut({
    id: "tinh_lich_t2", a: T_TINH_T2, from: [1.65, 2.25, 3.85], to: [1.15, 2.05, 3.35], at: [-0.15, 1.25, 0.45], fov: 46,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "kham", act: "tinh_lich_t2" }, m: { a: say("Khâm Thiên Giám") - 0.3 },
    cast: [meo(T_TINH_T2, T_KHAC_GO, [-0.88, 0, -1.05], "reading_archive", 1.35, 0.25)],
  })(T_KHAC_GO),

  cut({
    id: "khac_van_go", a: T_KHAC_GO, from: [0.85, 2.25, 5.8], to: [0.9, 2.1, 5.1], at: [0.85, 1.35, 0.35], fov: 50,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "kham", act: "khac_van_go" }, m: { a: say("Tháng Năm"), motTo: say("một tờ") - 0.55 },
  })(T_DONG_BIA),

  cut({
    id: "dong_bia_dong_dau", a: T_DONG_BIA, from: [0.45, 2.35, 5.35], to: [0.65, 2.15, 4.75], at: [0.5, 1.25, 0.5], fov: 48,
    look: "day", sunAz: 142, sunEl: 28,
    p: { at: "kham", act: "dong_bia_dong_dau" }, m: { t9: say("Tháng Chín"), t10: say("Tháng Mười") },
  })(T_1809),

  cut({
    // Moved to Khâm Thiên Giám office (`at: "kham"`) to break red-room repetition!
    id: "in_1809_bac_nam", a: T_1809, from: [0, 3.35, 12.6], to: [0, 3.05, 11.4], at: [0, 1.7, 0.8], fov: 52,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "kham", act: "in_1809_bac_nam" }, m: { bac: say("ngoài Bắc"), nam: say("trong Nam") },
  })(T_DU_THIEU),

  cut({
    // Pulled slightly wider so BOTH calendar pages (`正月大` & `二月小`) fit 100% cleanly inside 9:16!
    id: "thang_du_thieu", a: T_DU_THIEU, from: [0.25, 4.25, 5.2], to: [-0.15, 3.95, 4.7], at: [0, 0.45, 0.35], fov: 48,
    look: "day", sunAz: 140, sunEl: 32,
    p: { at: "sach", act: "thang_du_thieu" }, m: { a: say("Trong lịch có") },
  })(T_NHA_NONG),

  cut({
    // Authentic Huế Village Courtyard (`at: "lang"`) + Mèo Mệ storytelling!
    id: "nha_nong_vong_muc", a: T_NHA_NONG, from: [0.2, 2.85, 8.6], to: [0.05, 2.55, 7.6], at: [0.0, 1.25, 1.2], fov: 48,
    look: "golden", sunAz: 134, sunEl: 26,
    p: { at: "lang", act: "nha_nong_vong_muc" }, m: { camHat: say("cấm hát"), vongMuc: say("vòng mực") },
    cast: [meo(T_NHA_NONG, T_THUONG_PHAT, [-0.88, 0, 3.1], "magnifying_glass", 1.5, 0.28)],
  })(T_THUONG_PHAT),

  cut({
    // Khâm Thiên Giám workshop for 1842 silver ingots tray vs 1849 memorial!
    id: "thuong_1842_sai_1849", a: T_THUONG_PHAT, from: [0, 2.45, 9.2], to: [0, 2.2, 8.3], at: [0, 1.65, 0.6], fov: 48,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "kham", act: "thuong_1842_sai_1849" }, m: { thuong: say("ba tháng lương") - 0.6, y1849: say("Còn năm") },
  })(T_NAM_LOI),

  cut({
    // Centered wide shot showing ALL 5 gates + ALL 5 numbered tags + Mèo Mệ!
    id: "nam_loi", a: T_NAM_LOI, from: [0.0, 10.6, 39.0], to: [0.0, 9.6, 36.2], at: [0.0, 2.8, 4.0], fov: 58,
    look: "day", sunAz: 135, sunEl: 30,
    p: { at: "cong", act: "nam_loi" },
    cast: [meo(T_NAM_LOI, T_BI_CHAN, [-3.0, 0, 15.5], "pointing", 2.3, 0.24)],
  })(T_BI_CHAN),

  cut({
    id: "bi_chan", a: T_BI_CHAN, from: [-0.31, 2.1, 10.8], to: [-0.31, 1.9, 9.8], at: [-0.31, 1.6, 1.5], fov: 46,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "bi_chan" }, m: { chan: say("không phải") },
  })(T_KIEU_VUA),

  cut({
    id: "kieu_vua", a: T_KIEU_VUA, from: [3.4, 3.3, 14.5], to: [2.6, 2.9, 12.8], at: [0, 2.3, 2.6], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "kieu_vua" }, m: { a: say("Lối giữa dành") - 0.25 },
  })(T_QUAN_BEN),

  cut({
    id: "quan_hai_ben", a: T_QUAN_BEN, from: [0, 5.2, 18.2], to: [0, 4.4, 16.0], at: [0, 1.5, 4.0], fov: 52,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "cong", act: "quan_hai_ben" }, m: { a: say("Hai lối bên") - 0.2 },
  })(T_VOI_NGUA),

  cut({
    id: "voi_ngua", a: T_VOI_NGUA, from: [10.4, 3.9, 21.0], to: [7.8, 3.4, 19.2], at: [6.8, 2.0, 5.8], fov: 52,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "cong", act: "voi_ngua" }, m: { a: say("Hai lối ngoài cùng") },
  })(T_MONG_MOT),

  cut({
    id: "mong_mot", a: T_MONG_MOT, from: [0, 5.2, 20.8], to: [0, 4.4, 18.2], at: [0, 2.0, 6.2], fov: 48,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "cong", act: "mong_mot" }, m: { a: say("mồng một") },
    cast: [meo(T_MONG_MOT, T_CHUONG_TRONG, [-1.15, 0, 11.2], "neutral", 1.75, 0.22)],
  })(T_CHUONG_TRONG),

  cut({
    id: "chuong_trong", a: T_CHUONG_TRONG, from: [2.2, 8.8, 6.6], to: [1.6, 8.4, 5.6], at: [0, 6.7, -2.1], fov: 54,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "chuong_trong" }, m: { a: say("Chuông trống") - 0.1 },
  })(T_VUA_NGOI),

  cut({
    // Emperor strictly seen from BEHIND, cleanly centered on throne (`openBack: true`!)
    id: "vua_ngoi", a: T_VUA_NGOI, from: [-0.85, 8.6, -4.95], to: [-0.35, 8.4, -4.45], at: [0, 6.95, -1.55], fov: 46,
    look: "golden", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "vua_ngoi", openBack: true }, m: { a: say("vua bước lên lầu") },
  })(T_DAI_THAN),

  cut({
    id: "dai_than_nam_lay", a: T_DAI_THAN, from: [-3.2, 2.8, 15.2], to: [-2.2, 2.4, 13.8], at: [0, 1.05, 8.2], fov: 46,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "dai_than_nam_lay" }, m: { quy: say("ra quỳ"), lay: say("lạy năm lạy") },
  })(T_CHIA_BAC),

  cut({
    // Ngọ Môn courtyard distribution (replaces 5th red-room repeat!)
    id: "chia_theo_bac", a: T_CHIA_BAC, from: [0, 3.6, 17.5], to: [0, 3.25, 16.0], at: [0, 1.7, 5.2], fov: 50,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "cong", act: "chia_theo_bac" }, m: { b25: say("Lịch chia theo bậc"), b1: say("mỗi làng") },
  })(T_THAI_HOA),

  cut({
    id: "thai_hoa", a: T_THAI_HOA, set: "thaiHoaLe", from: [-3.0, 3.8, 11.2], to: [-1.4, 3.2, 9.8], at: [0, 2.0, 1.5], fov: 50,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { act: "thai_hoa", barrier: "none" }, m: { a: say("Trước đó, lễ") },
    cast: [meo(T_THAI_HOA, T_DOI_RA, [-1.55, 0, 4.1], "reading_archive", 1.55, 0.28)],
  })(T_DOI_RA),

  cut({
    id: "doi_ra", a: T_DOI_RA, from: [6.8, 4.1, 16.8], to: [1.2, 3.3, 14.8], at: [2.2, 1.85, 3.5], fov: 48,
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
    // Raised aim slightly so eclipsing sun/moon float high in clear sky above Lầu Ngũ Phụng + Mèo Mệ amazed!
    id: "nhat_thuc_1879", a: T_1879, from: [0.4, 3.6, 26.8], to: [-0.2, 3.9, 25.0], at: [0, 8.8, 1.0], fov: 58,
    look: "storm", sunAz: 130, sunEl: 22,
    p: { at: "cong", act: "nhat_thuc_1879" }, m: { nhatThuc: say("có nhật thực"), mongHai: say("sang mồng hai") },
    cast: [meo(T_1879, T_1889, [2.1, 0, 9.5], "surprised", 2.0, -0.25)],
  })(T_1889),

  cut({
    id: "linh_1889", a: T_1889, from: [0, 3.8, 15.8], to: [0.3, 3.3, 14.2], at: [0, 1.8, 6.2], fov: 48,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "linh_1889" }, m: { di: say("lính đi lại"), nam: say("lộn xộn"), va: say("lộn xộn giữa buổi lễ") + 0.15 },
  })(T_MUOI_MOT),

  cut({
    id: "muoi_mot", a: T_MUOI_MOT, from: [0, 2.5, 14.4], to: [0, 2.35, 13.4], at: [0, 2.1, 5.8], fov: 48,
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
      // Phase A: Centered straight on vintage 1945 Nguyễn Calendar Plaque (`BS_Lich1945Stand` at -3.4, 2.22, -2.42)
      { t: T_DIEN_THOAI, pos: [-3.4, 2.65, 3.0], look: [-3.4, 2.45, -2.42], fov: 46 },
      { t: say("mở điện thoại") - 0.55, pos: [-3.4, 2.6, 2.6], look: [-3.4, 2.45, -2.42], fov: 46 },
      // Phase B: Smooth pan straight onto Blender Smartphone-in-Hand (`BS_SmartphoneHand` at 0.65, 2.1, -0.75)
      { t: say("mở điện thoại") - 0.05, pos: [0.65, 2.2, 3.6], look: [0.65, 2.05, -0.75], fov: 46 },
      { t: T_TAI_HIEN, pos: [0.65, 2.05, 3.1], look: [0.65, 2.05, -0.75], fov: 44 },
    ],
    focus: [0.65, 2.05, -0.75],
    sunAz: 142,
    sunEl: 30,
    blur: 0,
    params: (): SetParams => ({ at: "phong", act: "dien_thoai", m: { mo: say("mở điện thoại"), dauNam: say("tới hết") } }),
  },

  cut({
    id: "tai_hien", a: T_TAI_HIEN, from: [0.2, 3.15, 16.8], to: [-0.1, 2.85, 15.2], at: [0, 2.0, 6.8], fov: 48,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "tai_hien" }, m: { a: say("mấy năm nay") },
    cast: [meo(T_TAI_HIEN, T_NHAN_LICH, [-1.15, 0, 9.6], "neutral", 1.65, 0.28)],
  })(T_NHAN_LICH),

  cut({
    id: "nhan_lich", a: T_NHAN_LICH, from: [0.1, 1.75, 12.2], to: [0.1, 1.65, 11.4], at: [0.1, 1.25, 8.2], fov: 42,
    look: "golden", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "nhan_lich" }, m: { a: say("được nhận") },
  })(T_LAT_TRANG),

  cut({
    id: "lat_trang", a: T_LAT_TRANG, from: [0.2, 3.1, 5.4], to: [-0.1, 2.9, 4.9], at: [0, 1.1, 0.1], fov: 50,
    look: "day", sunAz: 140, sunEl: 32,
    p: { at: "sach", act: "lat_trang" }, m: { lat: say("sẽ lật") },
    cast: [meo(T_LAT_TRANG, END, [-1.15, 0, -0.78], "shrug_question", 1.55, 0.22)],
  })(END),
];

export const COVER_SHOT: ShotSpec = {
  id: "cover",
  a: 0,
  b: 4,
  set: "phatLich",
  light: "golden",
  cam: [
    orbit(0, [0.1, 3.6, 6], 14.2, -6, -5, 52),
    orbit(4, [0.1, 3.6, 6], 14.2, -6, -5, 52),
  ],
  focus: [0.1, 3.6, 6],
  sunAz: 135,
  sunEl: 34,
  blur: 0,
  params: (): SetParams => ({ at: "cong", act: "mo_hom", m: { open: 0.1, fly: 0.35 } }),
  cast: [meo(0, 99, [-1.75, 0, 9.4], "surprised", 2.0, 0.3)],
};

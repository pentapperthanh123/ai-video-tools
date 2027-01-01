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
  /** the aim at the end of the shot, when the lens follows the action */
  readonly at2?: V3;
  /** the move is done at this time; the lens only drifts on after it */
  readonly by?: number;
  readonly fov?: number;
  readonly set?: string;
  readonly look: LightId;
  readonly sunAz?: number;
  readonly sunEl?: number;
  readonly p: Omit<P, "m">;
  readonly m?: Readonly<Record<string, number>>;
  readonly cast?: readonly ActorSpec[];
};

const cut = ({ id, a, from, to, at, at2, by, fov = 46, set = "phatLich", look, sunAz = 138, sunEl = 28, p, m, cast }: CutCfg) => (b: number): ShotSpec => ({
  id,
  a,
  b,
  set,
  light: look,
  cam: [
    { t: a, pos: from, look: at, fov },
    ...(by ? [{ t: by, pos: to, look: at2 ?? at, fov }] : []),
    { t: b, pos: by ? ([to[0], to[1] - 0.05, to[2] - 0.25] as V3) : to, look: at2 ?? at, fov },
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
const T_BAN_TINH = say("đã ngồi") - 0.07;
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
const T_TAI_HIEN = say("Vậy mà mấy năm") - 0.07;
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
    id: "vua_ban", a: T_VUA_BAN, from: [0.95, 8.20, -4.55], to: [0.55, 8.05, -4.15], at: [0, 6.45, 2.2], fov: 46,
    look: "day", sunAz: 138, sunEl: 30,
    p: { at: "cong", act: "vua_ban", openBack: true }, m: { vua: say("là vua") },
  })(T_NGO_MON),

  cut({
    // High aerial bird's-eye establishing shot of Ngọ Môn Citadel, twin Hồ Kim Thủy lakes, Cầu Trung Đạo & full court!
    id: "day_ngo_mon", a: T_NGO_MON, from: [0.0, 26.0, 56.0], to: [0.0, 21.0, 48.0], at: [0.0, 1.2, 16.5], fov: 56,
    look: "golden", sunAz: 135, sunEl: 28,
    p: { at: "cong", act: "day_ngo_mon" },
  })(T_CANH_BAO),

  cut({
    id: "canh_bao_luat", a: T_CANH_BAO, from: [0.05, 2.45, 15.6], to: [-0.05, 2.35, 14.4], at: [0, 1.85, 5.8], fov: 50,
    look: "storm", sunAz: 130, sunEl: 24,
    p: { at: "cong", act: "canh_bao_luat" }, m: { sai: say("mà sai"), roi: say("phạt roi") },
  })(T_TINH_T2),

  cut({
    id: "tinh_lich_t2", a: T_TINH_T2, from: [0.75, 2.2, 3.5], to: [0.4, 2.2, 2.6], at: [-0.04, 1.3, 0.2], at2: [0, 1.29, 0.25], fov: 46,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "kham", act: "tinh_lich_t2" }, m: { a: T_TINH_T2 },
    cast: [meo(T_TINH_T2, T_BAN_TINH, [-1.15, 0, -1.25], "neutral", 1.5, 0.35)],
  })(T_BAN_TINH),

  cut({
    id: "tinh_ban_tinh", a: T_BAN_TINH, from: [-0.45, 2.3, 2.85], to: [-0.25, 2.25, 2.65], at: [0, 1.32, 0.2], fov: 46,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "kham", act: "tinh_ban_tinh" }, m: { a: T_BAN_TINH },
  })(T_KHAC_GO),

  cut({
    id: "khac_van_go", a: T_KHAC_GO, from: [0.75, 2.55, 6.4], to: [0.95, 2.4, 5.9], at: [0.88, 1.15, 0.3], at2: [0.92, 1.1, 0.3], fov: 50,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "kham", act: "khac_van_go" }, m: { khac: say("khắc chữ"), motTo: say("một tờ") - 0.5 },
  })(T_DONG_BIA),

  cut({
    id: "dong_bia_dong_dau", a: T_DONG_BIA, from: [0.2, 2.35, 4.1], to: [0.85, 2.5, 6.4], at: [0.1, 1.15, 0.35], at2: [0.84, 1.1, 0.35], by: say("Tháng Mười") + 0.25, fov: 50,
    look: "day", sunAz: 142, sunEl: 28,
    p: { at: "kham", act: "dong_bia_dong_dau" }, m: { giay: say("giấy vàng"), t10: say("Tháng Mười"), dau: say("đóng dấu"), quyen: say("thành quyển") },
  })(T_1809),

  cut({
    // Moved to Khâm Thiên Giám office (`at: "kham"`) with clean daylight for crisp contrast!
    id: "in_1809_bac_nam", a: T_1809, from: [0, 2.95, 12.6], to: [0, 2.8, 11.9], at: [0, 1.95, 0.8], fov: 52,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "kham", act: "in_1809_bac_nam" }, m: { bac: say("ngoài Bắc"), nam: say("trong Nam") },
  })(T_DU_THIEU),

  cut({
    // Pulled wider so BOTH calendar pages (`正月大` & `二月小`) fit 100% cleanly inside 9:16 with generous margins!
    id: "thang_du_thieu", a: T_DU_THIEU, from: [0.25, 4.65, 5.75], to: [-0.15, 4.35, 5.2], at: [0, 0.45, 0.35], fov: 50,
    look: "day", sunAz: 140, sunEl: 32,
    p: { at: "sach", act: "thang_du_thieu" }, m: { a: say("Trong lịch có") },
  })(T_NHA_NONG),

  cut({
    // Authentic Huế Village Courtyard (`at: "lang"`) + Mèo Mệ storytelling!
    id: "nha_nong_vong_muc", a: T_NHA_NONG, from: [0.1, 2.9, 7.6], to: [0.1, 2.9, 6.0], at: [0, 1.25, 1.1], at2: [0.05, 1.15, 1.2], fov: 50,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "lang", act: "nha_nong_vong_muc" }, m: { camHat: say("cấm hát"), khoanh: say("khoanh hẳn"), vongMuc: say("vòng mực") },
    cast: [meo(T_NHA_NONG, T_THUONG_PHAT, [-0.9, 0, 0.3], "magnifying_glass", 1.9, 0.35)],
  })(T_THUONG_PHAT),

  cut({
    // Khâm Thiên Giám workshop for 1842 silver ingots tray vs 1849 memorial — pitched down so wall sign hides cleanly behind TopBar!
    id: "thuong_1842_sai_1849", a: T_THUONG_PHAT, from: [0, 2.15, 8.4], to: [0, 2.00, 7.7], at: [0, 0.88, 0.6], fov: 46,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "kham", act: "thuong_1842_sai_1849" }, m: { thuong: say("được thưởng ba tháng"), y1849: say("Còn năm"), dang: say("dâng sớ") },
  })(T_NAM_LOI),

  cut({
    // Centered wide shot showing ALL 5 gates + ALL 5 numbered tags + Mèo Mệ!
    id: "nam_loi", a: T_NAM_LOI, from: [0.0, 11.4, 42.5], to: [0.0, 10.4, 39.5], at: [0.0, 2.8, 4.0], fov: 62,
    look: "day", sunAz: 135, sunEl: 30,
    p: { at: "cong", act: "nam_loi" },
    cast: [meo(T_NAM_LOI, T_BI_CHAN, [-2.35, 0, 15.6], "pointing", 2.3, 0.24)],
  })(T_BI_CHAN),

  cut({
    id: "bi_chan", a: T_BI_CHAN, from: [0.0, 2.05, 11.8], to: [0.0, 1.85, 10.8], at: [0.0, 1.45, 1.5], fov: 48,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "bi_chan" }, m: { chan: say("không phải") },
  })(T_KIEU_VUA),

  cut({
    id: "kieu_vua", a: T_KIEU_VUA, from: [3.8, 3.6, 16.4], to: [3.0, 3.2, 14.6], at: [0, 2.2, 3.2], fov: 50,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "kieu_vua" }, m: { a: say("Lối giữa dành") - 0.25 },
  })(T_QUAN_BEN),

  cut({
    id: "quan_hai_ben", a: T_QUAN_BEN, from: [0, 5.4, 20.6], to: [0, 4.6, 18.4], at: [0, 1.6, 3.8], fov: 56,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "cong", act: "quan_hai_ben" }, m: { a: say("Hai lối bên") - 0.2 },
  })(T_VOI_NGUA),

  cut({
    id: "voi_ngua", a: T_VOI_NGUA, from: [11.2, 4.1, 22.8], to: [8.8, 3.6, 20.6], at: [6.8, 2.0, 5.6], fov: 52,
    look: "golden", sunAz: 136, sunEl: 26,
    p: { at: "cong", act: "voi_ngua" }, m: { a: say("Hai lối ngoài cùng") },
  })(T_MONG_MOT),

  cut({
    id: "mong_mot", a: T_MONG_MOT, from: [0, 5.2, 21.2], to: [0, 4.6, 19.4], at: [0, 2.0, 6.2], fov: 48,
    look: "day", sunAz: 140, sunEl: 30,
    p: { at: "cong", act: "mong_mot" }, m: { a: say("mồng một") },
    cast: [meo(T_MONG_MOT, T_CHUONG_TRONG, [-0.95, 0, 11.6], "neutral", 1.6, 0.22)],
  })(T_CHUONG_TRONG),

  cut({
    id: "chuong_trong", a: T_CHUONG_TRONG, from: [1.5, 8.7, 8.0], to: [1.0, 8.4, 7.0], at: [0.02, 6.85, -2.1], fov: 54,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { at: "cong", act: "chuong_trong" }, m: { a: say("Chuông trống") - 0.1, chuong: say("Chuông trống") + 0.45 },
  })(T_VUA_NGOI),

  cut({
    // Emperor seen cleanly below pavilion beam from behind right shoulder stepping up front step & sitting on Dragon Throne flanked by twin Lộng!
    id: "vua_ngoi", a: T_VUA_NGOI, from: [3.25, 8.28, -3.55], to: [2.65, 8.20, -3.25], at: [-0.05, 7.12, -1.58], fov: 56,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "vua_ngoi", openBack: true }, m: { a: say("vua bước lên lầu") },
  })(T_DAI_THAN),

  cut({
    id: "dai_than_nam_lay", a: T_DAI_THAN, from: [1.2, 3.1, 1.2], to: [0.6, 3.5, 2.0], at: [0, 0.9, 7.6], fov: 50,
    look: "day", sunAz: 100, sunEl: 56,
    p: { at: "cong", act: "dai_than_nam_lay" }, m: { quy: say("ra quỳ"), lay: say("Cả sân") },
  })(T_CHIA_BAC),

  cut({
    // Ngọ Môn courtyard distribution in clean daylight!
    id: "chia_theo_bac", a: T_CHIA_BAC, from: [0, 3.5, 17.4], to: [0, 3.2, 16.3], at: [0, 1.6, 5.2], fov: 50,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "chia_theo_bac" }, m: { b25: say("Lịch chia theo bậc"), b1: say("mỗi làng") },
  })(T_THAI_HOA),

  cut({
    id: "thai_hoa", a: T_THAI_HOA, set: "thaiHoaLe", from: [-3.1, 3.85, 13.0], to: [-2.4, 3.55, 12.2], at: [-0.35, 2.0, 1.8], fov: 50,
    look: "golden", sunAz: 135, sunEl: 26,
    p: { act: "thai_hoa", barrier: "none" }, m: { a: say("Trước đó, lễ") },
    cast: [meo(T_THAI_HOA, T_DOI_RA, [-2.25, 0, 5.4], "reading_archive", 1.7, 0.35)],
  })(T_DOI_RA),

  cut({
    id: "doi_ra", a: T_DOI_RA, from: [5.2, 3.3, 12.5], to: [0.3, 3.5, 18.2], at: [4.2, 1.5, 1.2], at2: [0, 1.45, 7.2], by: say("ra Ngọ Môn"), fov: 50,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "doi_ra" }, m: { a: say("Năm một nghìn tám trăm bốn mươi vua"), dat: say("ra Ngọ Môn") },
  })(T_TRIEU_DINH),

  cut({
    id: "trieu_dinh", a: T_TRIEU_DINH, from: [0, 2.55, 14.8], to: [0, 2.35, 13.6], at: [0, 1.25, 6.8], fov: 48,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "trieu_dinh" }, m: { a: say("Lịch không chỉ dành") },
  })(T_CA_DAN),

  cut({
    id: "ca_dan", a: T_CA_DAN, from: [0, 3.4, 16.5], to: [0, 2.9, 14.6], at: [0, 1.35, 7.5], fov: 48,
    look: "day", sunAz: 140, sunEl: 28,
    p: { at: "cong", act: "ca_dan" }, m: { a: say("mà ban tới cả dân") },
  })(T_1879),

  cut({
    // Raised aim slightly so eclipsing sun/moon float high in clear sky above Lầu Ngũ Phụng + Mèo Mệ amazed!
    id: "nhat_thuc_1879", a: T_1879, from: [0.4, 3.6, 26.8], to: [-0.2, 3.9, 25.0], at: [0, 8.8, 1.0], fov: 58,
    look: "storm", sunAz: 130, sunEl: 22,
    p: { at: "cong", act: "nhat_thuc_1879" }, m: { bao: say("Khâm Thiên Giám", 1), nhatThuc: say("có nhật thực"), mongHai: say("sang mồng hai") },
    cast: [meo(T_1879, T_1889, [3.0, 0, 9.6], "surprised", 2.0, -0.25)],
  })(T_1889),

  cut({
    id: "linh_1889", a: T_1889, from: [0, 4.1, 16.8], to: [0.3, 3.5, 15.0], at: [0, 1.9, 6.2], fov: 50,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "linh_1889" }, m: { di: say("lính đi lại"), nam: say("lộn xộn"), va: say("lộn xộn giữa buổi lễ") + 0.15 },
  })(T_MUOI_MOT),

  cut({
    id: "muoi_mot", a: T_MUOI_MOT, from: [0, 3.5, 14.5], to: [0, 3.3, 13.5], at: [0, 1.45, 5.8], fov: 48,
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
      // Phase B: Smooth pan straight onto Blender Smartphone-in-Hand (`BS_SmartphoneHand` elevated on desk at 0.65, 1.48, -0.75)
      { t: say("mở điện thoại") - 0.05, pos: [0.65, 2.55, 3.8], look: [0.65, 2.40, -0.75], fov: 46 },
      { t: T_TAI_HIEN, pos: [0.65, 2.40, 3.3], look: [0.65, 2.40, -0.75], fov: 44 },
    ],
    focus: [0.65, 2.40, -0.75],
    sunAz: 142,
    sunEl: 30,
    blur: 0,
    params: (): SetParams => ({ at: "phong", act: "dien_thoai", m: { mo: say("mở điện thoại"), dauNam: say("tới hết") } }),
  },

  cut({
    id: "tai_hien", a: T_TAI_HIEN, from: [0.45, 3.1, 17.4], to: [0.35, 2.8, 15.6], at: [0.35, 1.9, 6.8], at2: [0.35, 1.65, 6.8], fov: 48,
    look: "day", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "tai_hien" }, m: { trao: say("nhiều lần") + 0.2, sang: say("lễ ấy lại") + 0.2 },
    cast: [meo(T_TAI_HIEN, T_NHAN_LICH, [-0.72, 0, 9.6], "neutral", 1.35, 0.3)],
  })(T_NHAN_LICH),

  cut({
    id: "nhan_lich", a: T_NHAN_LICH, from: [0.1, 1.85, 13.0], to: [0.1, 1.75, 12.5], at: [0.1, 1.25, 8.2], fov: 46,
    look: "golden", sunAz: 138, sunEl: 28,
    p: { at: "cong", act: "nhan_lich" }, m: { a: say("được nhận") },
  })(T_LAT_TRANG),

  cut({
    id: "lat_trang", a: T_LAT_TRANG, from: [0.15, 3.55, 5.7], to: [-0.15, 3.3, 5.2], at: [0.05, 1.15, 0.25], fov: 50,
    look: "day", sunAz: 140, sunEl: 32,
    p: { at: "sach", act: "lat_trang" }, m: { lat: say("sẽ lật") },
    cast: [meo(T_LAT_TRANG, END, [1.25, 0, -1.7], "shrug_question", 1.55, -0.25)],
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

// EP15 (Hổ Quyền): one shot per row of episodes/ep15/phan_canh.json, cut on the words of the voice-over.
import VO from "@projects/hue-3d/episodes/ep15/out/vo_timing.json";
import { sayer } from "../../sheet/plus";
import type { ActorSpec, FxSpec, KickSpec, LightId, ShotSpec, V3 } from "../../three/spec";
import type { HoQuyenParams } from "../../three/sets/hoQuyenStory";

const say = sayer(VO.spoken), D = 0.07;
type Mascot = Extract<ActorSpec, { kind: "mascot" }>;
const meo = (from: number, to: number, pos: V3, pose: Mascot["pose"], h: number, turn: number): ActorSpec => ({ kind: "mascot", from, to, pos, pose, h, turn, talk: VO.spoken });
export const END = VO.durationSec + 1;

type M = Readonly<Record<string, number>>;
type Cut = {
  readonly id: string; readonly a: number; readonly act?: string; readonly at?: HoQuyenParams["at"]; readonly look: LightId;
  /** camera from -> to, aim -> aim at the end; `by`: the move is over at this second and the lens only drifts on */
  readonly from: V3; readonly to: V3; readonly aim: V3; readonly aim2?: V3; readonly by?: number; /** the lens waits at `from` until this second */ readonly hold?: number; readonly fov?: number; readonly fov2?: number;
  readonly m?: M; readonly cast?: readonly ActorSpec[]; readonly fx?: readonly FxSpec[]; readonly kicks?: readonly KickSpec[]; readonly sunAz?: number; readonly sunEl?: number; readonly blur?: number;
  readonly old?: boolean; readonly spin?: number; readonly build?: (t: number) => number; readonly focus?: V3;
};

const t = {
  mo: say("nơi voi") - D, chua: say("Chuyện này") - D, t1750: say("Năm một nghìn bảy trăm") - D, phap: say("xem đấu") - D, voi_ho: say("bốn mươi con voi") - D, vang: say("Hết trận") - D,
  ho_thua: say("Và gần như") - D, bo_song: say("Trước kia") - D, dut_day: say("Chuyện kể") - D, boi: say("nhảy xuống") - D, sao: say("Vua Minh Mạng") - D, xay: say("Năm sau") - D, rong: say("lòng sân") - D, ngoi: say("Bên này") - D, keo: say("cửa kéo") - D,
  can: say("Tường thì") - D, doi: say("Hổ bị bỏ") - D, chung: say("Chuyện này", 1) - D, anh: say("hai người trong phái bộ") - D, coc: say("hổ bị rút") - D, dau: say("Vậy mà nó") - D, chay: say("Voi sợ") - D, sao_phai: say("Sao phải") - D, vua: say("Vì thời") - D, ac: say("còn hổ") - D, kho: say("Voi mà") - D,
  t1904: say("Trận cuối") - D, nam_voi: say("Quan quân") - D, ngang: say("Mãi đến") - D, khen: say("Vua vừa khen") - D, nhay1: say("hổ nhảy phắt") - D, hat: say("Voi lắc") - D, nhay2: say("Hổ lại nhảy") - D, ep: say("Voi rống") - D, thang: say("Voi thắng") - D, duong: say("Cách đó") - D, tho: say("nơi thờ") - D, trong: say("Còn hổ", 1) - D, la_ma: say("Nhiều người") - D, ket: say("Nhưng ở đây") - D,
} as const;
export const T = t;

const CUTS: readonly Cut[] = [
  { id: "gam", a: 0, look: "day", sunAz: 130, sunEl: 32, from: [0.62, 1.2, 4.9], to: [0.45, 1.25, 4.0], aim: [0, 1.42, 0.6], aim2: [0, 1.45, 0.8], fov: 46, kicks: [{ at: 0.3, amp: 0.7 }] },
  { id: "mo_dau", a: t.mo, look: "day", sunAz: 118, sunEl: 28, from: [11.6, 1.9, -4.0], to: [10.3, 1.8, -3.7], aim: [0, 2.55, -0.35], fov: 48, m: { hit: say("voi đấu") + 0.1 }, kicks: [{ at: say("voi đấu") + 0.1, amp: 1.2 }], fx: [{ kind: "puff", at: say("voi đấu") + 0.08, pos: [0.9, 0.75, 0.6], size: 2.2 }, { kind: "burst", at: say("voi đấu") + 0.1, pos: [1.0, 2.6, 0.5], size: 1.4 }] },
  { id: "ho_thua", a: t.ho_thua, look: "day", sunAz: 142, sunEl: 26, from: [3.3, 2.3, 21.2], to: [2.6, 2.1, 20.7], aim: [-0.85, 1.75, 12.4], fov: 56, m: { fall: say("phải thua") }, kicks: [{ at: say("phải thua") + 0.1, amp: 0.8 }], fx: [{ kind: "stars", at: say("phải thua") + 0.12, pos: [0.5, 2.0, 16.8], size: 1.5, dur: 1.2 }, { kind: "puff", at: say("phải thua") + 0.08, pos: [0.4, 0.55, 16.6], size: 1.6 }] },
  { id: "chua", a: t.chua, at: "song", look: "day", sunAz: 142, sunEl: 26, from: [1.2, 3.1, 36.5], to: [1.05, 3.0, 35.9], aim: [0.3, 2.15, 30], aim2: [0.3, 2.15, 29], fov: 58 },
  { id: "thuyen_12", a: t.t1750, at: "song", look: "day", from: [5.5, 14.5, 62], to: [3.5, 11.5, 52], aim: [0, 0.5, 22], aim2: [0, 0.5, 15], fov: 44, m: { end: t.phap } },
  { id: "phap", a: t.phap, at: "song", look: "day", sunAz: 142, sunEl: 26, from: [0.75, 2.45, 0.5], to: [0.55, 2.4, -0.2], aim: [0.02, 2.05, -4.2], fov: 44, m: { write: say("Một người Pháp") } },
  { id: "voi_ho", a: t.voi_ho, at: "song", look: "day", from: [0.9, 8.0, 8.0], to: [0.6, 5.4, 5.0], aim: [0, 1.6, -17], aim2: [0, 1.5, -8.5], fov: 52 },
  { id: "bai_vang", a: t.vang, at: "song", look: "day", sunAz: 142, sunEl: 24, from: [1.4, 3.1, 2.3], to: [1.0, 3.6, 3.4], aim: [0, 1.5, -6.5], fov: 50 },
  { id: "bo_song", a: t.bo_song, at: "song", look: "day", from: [-3.4, 6.6, -18.5], to: [-2.6, 5.8, -16.5], aim: [0.7, 1.5, -1.5], fov: 50 },
  { id: "dut_day", a: t.dut_day, at: "song", look: "day", sunAz: 142, sunEl: 26, from: [1.55, 2.0, -10.4], to: [1.15, 1.85, -9.5], aim: [0.05, 2.2, -3.6], aim2: [0.1, 2.1, -4.5], fov: 46, m: { snap: say("đứt dây") }, kicks: [{ at: say("đứt dây"), amp: 0.9 }], fx: [{ kind: "burst", at: say("đứt dây"), pos: [0, 1.9, -3.0], size: 1.3 }] },
  { id: "boi_thuyen", a: t.boi, at: "song", look: "day", from: [-0.9, 4.0, -5.8], to: [0.1, 3.4, -2.6], aim: [0.6, 0.7, 4.5], aim2: [1.2, 1.2, 9], fov: 50, m: { splash: say("nước", 0) + 0.1, swim: say("bơi thẳng"), end: t.sao }, fx: [{ kind: "splash", at: say("nước", 0) + 0.06, pos: [-0.3, 0.3, 3.0], size: 3.2, dur: 0.8 }] },
  { id: "cam_sao", a: t.sao, at: "song", look: "day", sunAz: 125, sunEl: 34, from: [-4.2, 2.95, 14.0], to: [-4.15, 2.85, 13.75], aim: [0.95, 1.8, 8.95], aim2: [0.72, 1.75, 8.65], fov: 57, m: { push: say("đẩy nó") } },
  { id: "xay", a: t.xay, look: "day", from: [-7.2, 4.4, 5.5], to: [-12, 84, -40], aim: [0.6, 1.9, 21], aim2: [0, 0, 1], by: say("vòng", 0) + 0.15, fov: 52, fov2: 55, sunAz: 120, sunEl: 42, build: (q) => { const a = say("cho xây"), b = say("hai vòng"); return q < b ? 0.3 + Math.max(0, (q - a) / (b - a)) * 0.72 : 1.02 + Math.min(1, (q - b + 0.1) / 0.38) * 1.2; } },
  { id: "rong_44", a: t.rong, look: "day", sunAz: 125, sunEl: 42, from: [1.1, 2.9, 20.6], to: [0.7, 2.5, 19.9], aim: [0, 2.0, 2], fov: 50, m: { full: say("mét") } },
  { id: "vua_ngoi", a: t.ngoi, look: "day", sunAz: 122, sunEl: 48, from: [0.5, 10.0, -30.6], to: [0.35, 9.7, -30.0], aim: [0, 4.2, -9.4], fov: 55, m: { sit: say("vua ngồi") + 0.2, n: say("năm chuồng") } },
  { id: "keo_day", spin: 27, a: t.keo, look: "day", from: [2.6, 2.4, 11.0], to: [1.9, 2.2, 12.2], aim: [0, 3.9, 22.4], fov: 46, m: { pull: say("kéo bằng") - 0.05 } },
  { id: "khong_can", a: t.can, look: "day", from: [2.2, 3.9, -7.0], to: [1.8, 3.7, -6.0], aim: [0.2, 3.1, 13.6], fov: 50, m: { tip: say("không cân") }, kicks: [{ at: say("không cân") + 0.2, amp: 1 }] },
  { id: "bo_doi", a: t.doi, at: "chuong", look: "night", from: [0.35, 1.9, 7.4], to: [0.5, 1.95, 6.7], aim: [0.3, 1.75, 0], fov: 50, sunAz: 150, sunEl: 40, m: { fang: say("nanh"), claw: say("rút móng") } },
  { id: "nhan_chung", a: t.chung, at: "ban", look: "golden", sunAz: 145, sunEl: 40, from: [0.5, 4.4, 5.6], to: [0.42, 4.2, 5.25], aim: [0.05, 0.7, -0.2], fov: 48, m: { drop: say("không riêng") + 0.05, open: say("Năm một nghìn tám trăm hai mươi hai") }, cast: [meo(t.chung, t.anh, [0.84, 0, -1.55], [{ t: 0, pose: "surprised" }, { t: say("Năm một nghìn tám trăm hai mươi hai"), pose: "magnifying_glass" }], 2.3, -0.3)], kicks: [{ at: say("không riêng") + 0.05, amp: 0.5 }], fx: [{ kind: "puff", at: say("không riêng") + 0.05, pos: [-0.6, 0.1, 1.3], size: 1.0 }, { kind: "puff", at: say("không riêng") + 0.27, pos: [1.0, 0.1, 0.8], size: 1.0 }] },
  { id: "hai_nguoi_anh", a: t.anh, at: "sg", look: "day", from: [0.5, 1.75, 4.5], to: [0.3, 1.72, 4.25], aim: [0.05, 1.45, 0], fov: 46, m: { write: say("ghi lại") } },
  { id: "buoc_coc", a: t.coc, at: "sg", look: "day", sunAz: 142, sunEl: 26, from: [1.5, 1.65, 7.4], to: [1.2, 1.55, 6.8], aim: [0.1, 1.6, 1.8], fov: 46, m: { sew: say("khâu miệng"), tie: say("buộc vào") }, kicks: [{ at: say("buộc vào") + 0.32, amp: 0.7 }], fx: [{ kind: "puff", at: say("buộc vào") + 0.34, pos: [0.2, 0.42, 2.5], size: 1.2 }] },
  { id: "len_dau", a: t.dau, at: "sg", look: "day", from: [3.9, 1.5, 8.2], to: [3.4, 1.7, 7.2], aim: [0.2, 2.1, -0.8], aim2: [-0.35, 2.75, -0.4], fov: 50, m: { jump: say("vẫn nhảy") + 0.05, land: say("đầu voi") }, kicks: [{ at: say("đầu voi"), amp: 1 }], fx: [{ kind: "burst", at: say("đầu voi"), pos: [0, 3.9, -0.4], size: 1.5 }] },
  { id: "bo_chay", a: t.chay, at: "sg", look: "day", sunAz: 140, sunEl: 28, from: [1.0, 1.5, 6.2], to: [0.7, 1.35, 5.4], aim: [0, 2.6, -5], fov: 54, m: { run: say("bỏ chạy") - 0.22, end: t.sao_phai }, kicks: [{ at: say("bỏ chạy") + 0.2, amp: 0.7 }, { at: say("bỏ chạy") + 0.55, amp: 0.9 }], fx: [0, 0.25, 0.5].map((d, i): FxSpec => ({ kind: "puff", at: say("bỏ chạy") + d, pos: [i % 2 ? -1 : 1, 0.75, -7 + i * 1.6], size: 2.2 })) },
  { id: "sao_phai", spin: 54, a: t.sao_phai, look: "day", sunEl: 42, from: [-40.0, 2.1, 0.5], to: [-39.2, 2.05, 0.4], aim: [-30, 2.45, -0.1], fov: 50, cast: [meo(t.sao_phai, t.vua, [-32.0, 0, -0.95], "shrug_question", 2.05, 0.15)] },
  { id: "voi_vua", spin: 54, a: t.vua, look: "golden", sunAz: 138, sunEl: 42, from: [-43.4, 1.2, 1.9], to: [-42.2, 1.1, 1.5], aim: [-31, 2.7, 0], aim2: [-31, 3.5, 0], fov: 50 },
  { id: "ho_ac", a: t.ac, at: "lang", look: "night", sunAz: 150, sunEl: 42, from: [0.35, 1.7, 7.9], to: [0.25, 1.65, 7.2], aim: [0.1, 1.8, 0], fov: 48, m: { evil: say("cái ác") } },
  { id: "kho_coi", a: t.kho, look: "day", from: [0.6, 4.4, 7.6], to: [0.3, 4.2, 7.0], aim: [0, 2.2, -2], fov: 52, m: { shy: say("khó coi") } },
  { id: "tran_1904", a: t.t1904, look: "day", sunAz: 122, sunEl: 48, from: [0.85, 11.4, -31.0], to: [0.65, 10.9, -30.2], aim: [-0.2, 3.2, -13.5], aim2: [-0.2, 3.2, -13.0], fov: 52, old: true, m: { in: t.t1904 + 0.2, king: say("Thành Thái"), end: t.nam_voi } },
  { id: "nam_voi_chay", a: t.nam_voi, look: "day", sunAz: 132, sunEl: 42, from: [2.2, 6.2, -16.8], to: [1.4, 5.4, -15.4], aim: [0, 1.5, 4.5], fov: 54, old: true, m: { a: t.nam_voi, run: say("thấy hổ") + 0.12 }, kicks: [{ at: say("thấy hổ") + 0.1, amp: 0.8 }] },
  { id: "di_ngang", a: t.ngang, look: "day", from: [0.5, 1.55, 9.4], to: [0.3, 1.5, 8.6], aim: [0.05, 1.95, 0], fov: 50, old: true, m: { end: t.khen } },
  { id: "vua_khen", a: t.khen, look: "day", sunAz: 122, sunEl: 48, from: [0.95, 9.6, -29.4], to: [0.75, 9.4, -28.9], aim: [-0.1, 5.9, -19], fov: 52, old: true, m: { brave: say("gan dạ") } },
  { id: "nhay_1", a: t.nhay1, look: "day", sunAz: 120, from: [10.6, 1.8, -4.6], to: [9.6, 1.8, -4.2], aim: [0, 2.5, 0.4], aim2: [0, 2.7, 0.2], fov: 48, old: true, m: { jump: say("nhảy phắt") + 0.12, land: say("trán voi") }, kicks: [{ at: say("trán voi"), amp: 1 }], fx: [{ kind: "burst", at: say("trán voi"), pos: [0.9, 3.35, -0.95], size: 1.4 }] },
  { id: "hat_xuong", a: t.hat, look: "day", sunAz: 138, sunEl: 28, from: [1.5, 1.45, 9.8], to: [1.2, 1.3, 8.6], aim: [0.1, 2.35, -1.5], aim2: [0.2, 1.75, -0.5], fov: 52, old: true, m: { off: say("hất xuống") }, kicks: [{ at: say("hất xuống") + 0.42, amp: 1.1 }], fx: [{ kind: "puff", at: say("hất xuống") + 0.42, pos: [0.6, 0.75, 2.9], size: 2.2 }] },
  { id: "nhay_2", a: t.nhay2, look: "day", sunAz: 140, sunEl: 34, from: [0.95, 5.3, -5.4], to: [0.75, 5.0, -4.9], aim: [0.1, 1.5, 3.2], aim2: [0.05, 3.0, 1.5], fov: 54, old: true, m: { jump: say("nhảy lên", 0) + 0.02, land: say("lần nữa") - 0.02 }, kicks: [{ at: say("lần nữa"), amp: 1.2 }], fx: [{ kind: "burst", at: say("lần nữa"), pos: [0, 3.9, -0.3], size: 1.3 }] },
  { id: "ep_tuong", a: t.ep, look: "day", sunAz: 140, sunEl: 34, from: [18.4, 2.5, 0.9], to: [18.3, 2.2, 6.2], aim: [10.1, 2.6, 12.0], aim2: [12.6, 2.4, 15.0], fov: 54, old: true, m: { run: say("chạy tới"), pin: say("ép hổ vào") + 0.05, stomp: say("giẫm chết") }, kicks: [{ at: say("ép hổ vào") + 0.1, amp: 1.2 }, { at: say("giẫm chết"), amp: 1.3 }], fx: [{ kind: "puff", at: say("ép hổ vào") + 0.08, pos: [13.4, 0.85, 15.8], size: 2.4 }, { kind: "puff", at: say("giẫm chết") + 0.12, pos: [12.9, 0.45, 13.9], size: 2.6 }] },
  { id: "voi_thang", a: t.thang, look: "day", sunAz: 95, sunEl: 42, from: [13.5, 1.3, 18.1], to: [13.2, 1.25, 17.7], aim: [9.5, 2.75, 10.3], fov: 54, old: true },
  { id: "duong_400", a: t.duong, at: "mo", look: "day", from: [0.5, 6.6, 9.9], to: [0.35, 5.9, 8.8], aim: [0, 0.7, -0.6], fov: 48, m: { temple: say("điện Voi Ré") }, cast: [meo(t.duong, t.tho, [1.45, 0.12, 2.6], "pointing", 1.5, -0.15)] },
  { id: "dien_tho", a: t.tho, at: "dien", look: "day", sunAz: 162, sunEl: 16, from: [14.6, 4.7, 11.5], to: [10.5, 1.95, 1.5], aim: [5.8, 2.5, -9], aim2: [9.45, 1.65, -4], fov: 50 },
  { id: "chuong_trong", a: t.trong, look: "day", sunAz: 152, sunEl: 30, from: [0.25, 2.7, -16.5], to: [0.1, 2.5, -15.2], aim: [0, 3.4, 21], aim2: [0, 3.4, 21], fov: 62, old: true },
  { id: "la_ma", a: t.la_ma, at: "mo", look: "day", from: [0, 6.0, 13.0], to: [0, 5.7, 12.2], aim: [0, 1.0, 0], fov: 48, m: { la: say("la mã") }, kicks: [{ at: say("la mã") - 0.05, amp: 0.5 }] },
  { id: "ket", spin: 27, a: t.ket, look: "golden", sunAz: 8, sunEl: 15, from: [0.28, 1.5, 25.5], to: [0.6, 1.8, 20.6], aim: [0.05, 1.5, 12], aim2: [0.1, 1.75, 10], hold: t.ket + 0.55, by: say("là đã") + 0.35, fov: 52, m: { step: t.ket + 0.3, stop: say("là đã"), lose: say("thua rồi") } },
];

export const SHOTS: readonly ShotSpec[] = CUTS.map((c, i): ShotSpec => {
  const b = i < CUTS.length - 1 ? CUTS[i + 1].a : END, end = c.aim2 ?? c.aim, fov = c.fov ?? 46, fov2 = c.fov2 ?? fov, mv: V3 = [c.to[0] - c.from[0], c.to[1] - c.from[1], c.to[2] - c.from[2]], l = Math.hypot(...mv) || 1;
  return {
    id: c.id, a: c.a, b, set: "hoQuyen", light: c.look, blur: c.blur ?? 0, sunAz: c.sunAz ?? 138, sunEl: c.sunEl ?? 30, focus: c.focus ?? end,
    cam: [{ t: c.a, pos: c.from, look: c.aim, fov }, ...(c.hold ? [{ t: c.hold, pos: [c.from[0], c.from[1], c.from[2] - 0.06] as V3, look: c.aim, fov }] : []), { t: c.by ?? b, pos: c.to, look: end, fov: fov2 }, ...(c.by ? [{ t: b, pos: [c.to[0] + (mv[0] / l) * 0.35, c.to[1] + (mv[1] / l) * 0.35, c.to[2] + (mv[2] / l) * 0.35] as V3, look: end, fov: fov2 }] : [])],
    params: () => ({ at: c.at ?? "san", act: c.act ?? c.id, m: { a: c.a, ...c.m }, old: c.old, spin: c.spin, build: c.build }),
    cast: c.cast, fx: c.fx, kicks: c.kicks,
  };
});

/** cover: the tiger roars into the lens, the war elephant towers behind it */
export const COVER_SHOT: ShotSpec = {
  id: "cover", a: 0, b: 4, set: "hoQuyen", light: "day", blur: 0, sunAz: 138, sunEl: 32, focus: [0, 1.5, 1],
  cam: [{ t: 0, pos: [0.5, 1.7, 7.3], look: [0.28, 2.75, 0], fov: 50 }, { t: 4, pos: [0.5, 1.7, 7.3], look: [0.28, 2.75, 0], fov: 50 }],
  params: () => ({ at: "san", act: "cover", m: { a: 0, hit: 1.2 } }),
};

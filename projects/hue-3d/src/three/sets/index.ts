// Registry of every 3D set (one module per landmark). Episodes pick a set per shot by id; the world builds a set
// the first time a shot uses it. Each set module is owned by the episodes that need it; do not rename ids.
import type { SetDef } from "./types";
import { TRUONG_TIEN } from "./truongTien";
import { PHU_XUAN } from "./phuXuan";
import { BACH_HO } from "./bachHo";
import { THAO_LONG } from "./thaoLong";
import { NGUYEN_HOANG } from "./nguyenHoang";
import { THUAN_AN } from "./thuanAn";
import { THIEN_MU } from "./thienMu";
import { EIFFEL } from "./eiffel";
import { WORKSHOP } from "./workshop";
import { ARCHIVE } from "./archive";
import { TRUONG_TIEN_HISTORY } from "./truongTienHistory";
import { THAI_HOA, XUONG_PHUC_CHE } from "./thaiHoa";
import { HO_THUY_TIEN } from "./hoThuyTien";
import { KINH_THANH } from "./kinhThanh";
import { NGO_MON_BAN_SOC } from "./ngoMonBanSoc";
import { PHAT_LICH, THAI_HOA_LE } from "./phatLich";
import { KHIEM_LANG } from "./khiemLang";

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries(
  [TRUONG_TIEN, PHU_XUAN, BACH_HO, THAO_LONG, NGUYEN_HOANG, THUAN_AN, THIEN_MU, EIFFEL, WORKSHOP, ARCHIVE, TRUONG_TIEN_HISTORY, THAI_HOA, XUONG_PHUC_CHE, HO_THUY_TIEN, KINH_THANH, NGO_MON_BAN_SOC, PHAT_LICH, THAI_HOA_LE, KHIEM_LANG].map((s) => [s.id, s]),
);

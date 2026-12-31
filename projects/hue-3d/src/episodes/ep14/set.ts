// EP14 (vua phát lịch ở Ngọ Môn): cổng, nơi soạn lịch, sân làng, căn phòng hôm nay, bàn lịch lớn + điện Thái Hòa.
import { PHAT_LICH, THAI_HOA_LE } from "../../three/sets/phatLich";
import type { SetDef } from "../../three/sets/types";

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([PHAT_LICH, THAI_HOA_LE].map((s) => [s.id, s]));

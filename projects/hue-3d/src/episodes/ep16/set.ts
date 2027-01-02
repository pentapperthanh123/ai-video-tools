// EP16 (Khiêm Lăng / Lăng Tự Đức): bộ cảnh 3D dựng thật từ src/three/sets/khiemLang.ts.
import { ARCHIVE } from "../../three/sets/archive";
import { KHIEM_LANG } from "../../three/sets/khiemLang";
import type { SetDef } from "../../three/sets/types";

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries(
  [KHIEM_LANG, ARCHIVE].map((s) => [s.id, s]),
);

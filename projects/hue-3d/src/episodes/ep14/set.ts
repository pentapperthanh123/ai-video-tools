// EP14 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import { ARCHIVE } from "../../three/sets/archive";
import { NGO_MON } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";


export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([NGO_MON, ARCHIVE].map((s) => [s.id, s]));

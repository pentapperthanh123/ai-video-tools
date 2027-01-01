// EP15 (Hổ Quyền): every place of the episode lives in one set, see three/sets/hoQuyen.ts.
import { HO_QUYEN } from "../../three/sets/hoQuyen";
import type { SetDef } from "../../three/sets/types";

export const SETS: Readonly<Record<string, SetDef>> = { [HO_QUYEN.id]: HO_QUYEN };

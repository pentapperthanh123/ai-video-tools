// EP04: shared event timestamps imported by shots.ts, chapters.tsx, and tools/build_cues.py.
import { BEATS as B, CHAPTERS } from "./beats";

const spread = (a: number, b: number, n: number) =>
  Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

export const T_NORTH = spread(B.c1_bac - 0.05, B.c1_bac + 0.9, 4);
/** rows of the closing table: 1904 on "cuồng phong", 1946 and 1968 on "chiến tranh" */
export const T_YEARS = [B.c5_phong, B.c5_tranh, B.c5_tranh + 0.4];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

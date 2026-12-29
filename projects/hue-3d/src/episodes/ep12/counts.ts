// EP12 v6: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the log meets the bell of 1815 */
export const T_STROKE = [B.c6_1815 - 0.15, B.c6_108 - 0.25, B.c6_pheptinh + 0.4, B.c6_thieutri + 1.2];
/** the counter runs to 108: start, end */
export const T_COUNT108 = [B.c6_108 - 0.2, B.c6_108 + 0.9];
/** the 108 dots go out: start, end */
export const T_CLEAR = [B.c6_pheptinh + 2.8, B.c6_pheptinh + 4.4];
/** the heart is whole again */
export const T_MEND = [B.c6_nguoi];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

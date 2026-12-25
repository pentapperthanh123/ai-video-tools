// EP12: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the log meets the bell of 1815 */
export const T_STROKE = [B.c4_tieng, B.c5_108 - 0.35, B.c5_108 + 1.15, B.c5_phiennao];
/** the counter runs to 108: start, end */
export const T_COUNT108 = [B.c5_108 - 0.35, B.c5_108 + 0.45];
/** the 108 dots go out: start, end */
export const T_CLEAR = [B.c5_phiennao - 0.75, B.c5_phiennao + 0.35];
/** the heart is whole again */
export const T_MEND = [B.c5_nguoi];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

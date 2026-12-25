// EP09: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the old book: cover turns over, then one leaf */
export const T_BOOK = [CHAPTERS[1].start + 0.12, B.c2_1555 - 0.75];
/** 1601: the new temple rises where the thatched one stood */
export const T_TEMPLE = [B.c3_dunglai - 0.15];
/** the seven years 1862-1869, one tick each */
export const T_YEARS = Array.from({ length: 7 }, (_, i) => B.c4_1869 - 0.5 + (i + 1) * 0.17);
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

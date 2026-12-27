// EP09: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the seven years 1862-1869, one tick each; the last one falls on the word "1869" */
export const T_YEARS = Array.from({ length: 7 }, (_, i) => B.c2_moc69 - 0.02 - (6 - i) * 0.15);
/** the three nephews, then the same three as kings */
export const T_SONS = [B.c2_ba - 0.1, B.c2_ba + 0.14, B.c2_ba + 0.38];
/** 1601: the new temple rises where the thatched one stood */
export const T_TEMPLE = [B.c3_dung - 0.15];
/** the old book: the cover turns over, then one leaf */
export const T_BOOK = [B.c4_sach - 0.05, B.c4_muc - 0.95];
/** 1558: the boat sails from the first moment to the second */
export const T_SAIL = [B.c4_thuyen - 0.35, B.c4_thanh + 0.95];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

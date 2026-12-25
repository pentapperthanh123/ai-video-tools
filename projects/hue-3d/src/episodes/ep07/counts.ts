// Times derived from the beats (shared by the pictures, the text layer and tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the 15 bays light up one after the other, 15 on the last syllable of "mười lăm" */
export const T_BAY = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => B.c2_khoang - 0.36 + i * 0.05);
/** the rack of plates: six turn blue (new), nine turn green (repaired) */
export const T_NEW = [0, 1, 2, 3, 4, 5].map((i) => B.c4_6 + i * 0.05);
export const T_FIX = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => B.c4_9 + i * 0.04);
/** first and last moment of the flaps: up at the opening, down in the model, up against the salt, down for the flood */
export const T_UP1 = 0.45;
export const T_DOWN1 = 4.12;
export const T_UP2 = 28.95;
export const T_DOWN2 = 34.02;
/** the dam grows in front of the viewer */
export const T_BUILD = [20.5, 21.95] as const;
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

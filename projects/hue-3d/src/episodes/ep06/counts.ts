// Times derived from the beats (shared by the pictures, the text layer and tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the wooden bridge starts to bend, then breaks on the word "sập" */
export const T_SAG = 28.35;
export const T_BREAK = B.c3_sap;
/** opening day: the ribbon falls on "thông xe" */
export const T_OPEN = 43.2;
/** the spans of the road bridge touch down one after the other */
export const T_SPAN = [35.92, 36.36, 36.8, 37.24, 37.68] as const;
/** "sáu vọng lâu": one pavilion after the other */
export const T_PAV = [0, 1, 2, 3, 4, 5].map((i) => B.c5_dv - 0.02 + i * 0.13);
/** the plate DÃ VIÊN leaves the railway bridge and lands on the road bridge */
export const T_PLATE = [49.3, B.c4_chumoi] as const;
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

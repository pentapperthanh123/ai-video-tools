// EP10: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

/** the couple has its picture taken before the tower */
export const T_PHOTO = [B.c1_chup + 0.1];
/** the seven storeys come down one after another; the last one lands just before "cao 21 mét" */
export const T_DROP = spread(B.c2_dung + 0.05, B.c2_21 - 0.12, 7);
/** 1844: the timber frame closes, then the tiled roof drops on it */
export const T_BUILD = [B.c2_go + 0.25, B.c2_ten - 0.05];
/** 1904: the đình starts to lean, then comes down on the word "sập" */
export const T_LEAN = [B.c4_1904 - 0.35];
export const T_FALL = [B.c4_sap + 0.14];
/** the storm takes the roofs of the village */
export const T_RUIN = [B.c4_22 - 0.5, B.c4_pha + 0.35];
/** the frame is taken apart on "tháo ra" and closes again on "ráp lại" */
export const T_JOINT = [B.c5_thao - 0.05, B.c5_rap + 0.02];
/** 1907: the frame leaves the ground, lands at the back, the new roof closes over it */
export const T_FRAME = [B.c5_suon + 0.42, B.c5_diatang - 0.25, B.c5_diatang + 0.12];
/** the way in: past the tower, past the main hall, to the back */
export const T_WAY = [B.c5_quathap, B.c5_dien, B.c5_sau];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

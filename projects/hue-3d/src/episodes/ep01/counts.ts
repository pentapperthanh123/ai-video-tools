// EP01: the instants of every count and hit. The 3D shots, the number labels and the sound cues (tools/build_cues.mjs)
// all read this file, so picture and sound cannot drift apart. Beats only: no three.js, no React.
import { BEATS as B, CHAPTERS } from "./beats";

const [, , , C4] = CHAPTERS;

/** evenly spread n instants from a to b */
export const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

export const T_ARCH = spread(B.c1_dem + 0.12, B.c1_sau_vom + 0.42, 6); // chapter 1: six arches
/** the 402,6 m counter runs between these two instants, then the full number stays on screen until the cut */
export const T_LEN = [B.c2_dai - 0.04, B.c2_dai + 0.56];
export const T_BUILT = spread(B.c2_1897 + 0.35, B.c2_1900 + 0.35, 6); // spans lifted into place 1897 → 1900
export const T_PIER = spread(B.c2_tru, B.c2_mo - 0.32, 5); // 5 river piers
export const T_ABUT = spread(B.c2_mo + 0.05, B.c2_mo + 0.75, 2); // 2 abutments
export const T_SPAN = spread(B.c2_sau_nhip - 0.05, B.c2_sau_nhip + 0.6, 6); // 6 spans
export const T_VAY = spread(B.c2_nhan + 0.08, B.c2_12 - 0.12, 12); // 12 vày, in pairs
/** a leaf of the calendar is torn off; the last one uncovers the day of the typhoon */
export const T_TEAR = spread(C4.start + 0.62, B.c4_ngay - 0.06, 5);
export const T_FALL = [B.c4_cuon - 0.15, B.c4_cuon + 0.32, B.c4_cuon + 0.78, B.c4_cuon + 1.2]; // four spans give way
export const FALL_ORDER = [5, 3, 6, 4];
export const FALL_DUR = 1.15;
export const T_LIFT = spread(B.c4_sua + 0.05, B.c4_1906 + 0.35, 4); // …and are lifted back
/** xi-moong, con, tròn: the light leaves one rhyme and reaches the next exactly when that one is read */
export const T_RHYME = [B.c4_moong, B.c4_con, B.c4_tron];

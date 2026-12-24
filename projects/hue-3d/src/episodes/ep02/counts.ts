// EP02: the instants of every hit, light and brush stroke. The 3D shots, the chapter graphics and the sound cues
// (tools/build_cues.py) all read this file, so picture and sound cannot drift apart. Beats only: no three.js, no React.
import { BEATS as B, CHAPTERS } from "./beats";

const [, C2, C3, , C5] = CHAPTERS;

/** evenly spread n instants from a to b */
export const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

/** the hammer lands: once in vain, then the barrel breaks */
export const T_HAMMER = [B.c2_dap - 0.62, B.c2_dap + 0.08];
export const T_CRACK = T_HAMMER[1];
/** bronze runs from the ladle between these instants, then the coins cool */
export const T_POUR = [B.c2_duc - 0.12, B.c2_dong - 0.42];
/** the big coin rises, then its four characters light up as they are read */
export const T_COIN = B.c2_dong - 0.1;
export const T_CHAR = [B.c2_canh, B.c2_hung, B.c2_thuan, B.c2_bao];
/** strings of coins pile up on the mats */
export const T_STRINGS = [B.c2_thang + 0.1, B.c2_quan + 0.55];
/** the yard is taken down; the ferry comes in */
export const T_GONE = [B.c2_nghi + 0.05, B.c2_nghi + 0.95];
export const T_FERRY = [B.c2_nghi + 0.1, B.c2_do + 0.35];
/** six spans are lifted into place where the ferry crossed */
export const T_SPAN = spread(B.c2_cau - 0.12, C2.end - 0.34, 6);
/** a name is crossed out on the paper list */
export const T_STRIKE = [B.c3_day + 0.12, B.c3_45 - 0.05, B.c3_van + 0.1];
/** the paper list: a line is written */
export const T_LINE = [B.c3_khanh, B.c3_cle - 0.1, B.c3_hoang - 0.1, B.c3_dan];
/** people on the bridge call the name */
export const T_CALL = spread(B.c3_goi - 0.05, B.c3_goi + 0.5, 3);
/** the new coat runs from span to span */
export const T_COAT = spread(B.c5_son - 0.1, B.c5_bac - 0.05, 6);
export const COAT_DUR = 0.55;
export const T_END = C5.end;
export const T_C3 = C3.start;

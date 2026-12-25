// Bonus: event times shared by shots.ts, chapters.tsx and tools/build_cues.py (body seconds, tied to the words in beats.ts).
import { BEATS as B, CHAPTERS } from "./beats";

const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

/** the three stamps: TRƯỢT THẦU, TRÚNG THẦU, BỊ LOẠI (second of the hit) */
export const T_STAMP = [B.c1_truot + 0.02, B.c2_thang + 0.8, B.c3_loai + 0.04];
/** the five dossiers come to rest on the table */
export const T_DOCS = spread(B.c2_5 + 0.02, B.c2_5 + 0.92, 5);
/** three leaves leave the calendar */
export const T_LEAF = spread(B.c2_ngay, B.c2_ngay + 0.26, 3);
/** the dossier turns once: the name of today, then the name of 1897 */
export const T_SPIN = [B.c3_ten - 0.28, B.c3_ten + 0.2];
export const T_HEARTS = B.c3_noitieng;
export const T_PHONES = spread(B.c3_mang - 0.02, B.c3_mang + 0.85, 8);
/** the name board of 1937 flips over */
export const T_FLIP = [B.c4_eiffel - 0.1, B.c4_eiffel + 0.35];
/** the walkways slide out, the silver travels along the bridge */
export const T_WALK = [B.c4_loidi - 0.6, B.c4_loidi + 0.6];
export const T_PAINT = [B.c4_bac - 0.6, B.c4_bac + 0.55];
/** hammers: rivets of the overhaul, the smith, the repair of 1953-1954, the last picture */
export const T_RIVET = [B.c4_29 - 1.02, B.c4_29 - 0.32, B.c4_29 + 0.38, B.c4_29 + 1.08];
export const T_SMITH = [B.c4_hienluong - 0.42, B.c4_hienluong + 0.16, B.c4_hienluong + 0.7];
export const T_1953 = [B.c4_1953 + 1.62, B.c4_1953 + 2.3, B.c4_1953 + 2.98];
export const T_LAST = [B.c5_bua + 0.42, B.c5_bua + 1.05, B.c5_bua + 1.75, B.c5_bua + 2.45];
/** changes of chapter that wait until the last word has been seen */
export const T_ROOM = CHAPTERS[1].start + 0.14;
export const T_1937 = CHAPTERS[3].start + 0.1;
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

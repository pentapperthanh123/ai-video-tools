// EP11 v5: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** 7 floors of the tower lighting up one by one (Quá Khứ Thất Phật) */
export const T_TIERS = Array.from({ length: 7 }, (_, i) => B.c3_thatphat - 0.1 + i * 0.24);
/** the removable wooden ladder drops into place in c1 and again in c4 */
export const T_LADDER = [B.c1_thang - 0.25, B.c4_bocong + 0.15, B.c4_mocua - 0.45] as const;
/** the 3 locks (Chánh tổng, Bộ Lễ, Bộ Công) light up */
export const T_LOCKS = [B.c4_chanhtong, B.c4_bole, B.c4_bocong] as const;
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

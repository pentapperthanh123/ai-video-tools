// EP08: event times shared by shots.ts, chapters.tsx and tools/build_cues.py (body seconds, tied to the words in beats.ts).
import { BEATS as B, CHAPTERS } from "./beats";

const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

/** the two bridges pop up on the map */
export const T_POP = [B.c1_hai - 0.04, B.c1_hai + 0.36];
/** the road of the first bridge opens ("thông xe") */
export const T_OPEN = B.c2_ngay - 0.5;
/** six cars, one per lane */
export const T_SIX = spread(B.c2_lan - 0.02, B.c2_lan + 0.33, 6);
/** the lamps light up from both ends to the middle */
export const T_LIGHT = [B.c3_den - 0.34, B.c3_den + 0.34];
/** the sea bridge opens for traffic ("thông xe kỹ thuật") */
export const T_OPEN2 = B.c4_ngay - 0.7;
/** ballots fly onto the two piles */
export const T_VOTE = [B.c4_binhchon + 0.05, B.c4_564 - 0.05];
/** the cloth drops from the name board */
export const T_CLOTH = [B.c4_chinhthuc - 0.32, B.c4_chinhthuc + 0.5];
/** the first bridge comes a little after the chapter mark, so that “cửa biển” can be read to the end */
export const T_FIRST = CHAPTERS[1].start + 0.12;
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

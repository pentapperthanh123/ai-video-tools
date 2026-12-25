// EP11: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** gold and silver thrown into the vat, one piece each */
export const T_TOSS = Array.from({ length: 14 }, (_, i) => B.c2_vac - 0.05 + i * 0.15);
/** the 25 columns of the stele light up: start, end */
export const T_CHARS = [B.c3_1250 - 0.05, B.c3_1250 + 1.05];
/** the lens finds the car */
export const T_CAR = [B.c4_oto - 0.55];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

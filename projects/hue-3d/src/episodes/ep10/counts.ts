// EP10: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

/** the seven storeys come down one after another; the last one lands just before the name TỪ NHÂN is read */
export const T_DROP = spread(B.c2_dung + 0.28, B.c2_tunhan - 0.1, 7);
/** counting the storeys: their niches light up from the ground */
export const T_TIERS = spread(B.c3_tang, B.c3_tang + 1.45, 7);
/** 1904: the đình starts to lean, then comes down on the word "sập" */
export const T_LEAN = [B.c4_1904 - 0.55];
export const T_FALL = [B.c4_sap + 0.42];
/** 1907: the frame leaves the ground, lands at the back, the new roof closes over it */
export const T_FRAME = [B.c5_vao - 0.1, B.c5_diatang - 0.25, B.c5_diatang + 0.12];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

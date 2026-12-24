import { BEATS as B, CHAPTERS } from "./beats";
const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
export const T_TIERS = spread(B.c3_7tang - 0.1, B.c3_7tang + 1.8, 7);
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

import { BEATS as B, CHAPTERS } from "./beats";
const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
export const T_LONG = spread(B.c3_64 - 0.35, B.c3_64 + 0.65, 4);
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

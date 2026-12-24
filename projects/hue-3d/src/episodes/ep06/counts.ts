import { BEATS as B, CHAPTERS } from "./beats";
const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
export const T_PAV = spread(B.c4_vong - 0.15, B.c4_vong + 0.65, 3);
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

// EP03: shared event timestamps imported by shots.ts, chapters.tsx, and tools/build_cues.py.
import { BEATS as B, CHAPTERS } from "./beats";

const spread = (a: number, b: number, n: number) =>
  Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

export const T_BAL = spread(B.c4_muoi - 0.05, B.c4_muoi + 1.25, 5);
export const T_HEX = spread(B.c5_luc - 0.05, B.c5_luc + 0.9, 3);
export const T_SLIDE = [B.c3_doi - 0.08, B.c3_doi + 0.72];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

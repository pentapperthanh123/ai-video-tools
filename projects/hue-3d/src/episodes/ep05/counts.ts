// EP05: moments shared by the picture (shots.ts, chapters.tsx) and the sound (tools/build_cues.py).
import { BEATS as B, CHAPTERS } from "./beats";

/** the floats are lined up across the river: start, end */
export const T_FLOAT = [B.c2_dung - 1.45, B.c2_dung + 0.75];
/** the water goes up, then down: start of each move */
export const T_TIDE = [B.c2_len + 0.02, B.c2_xuong + 0.02];
/** the concrete bridge is built: start, end */
export const T_BUILD = [B.c3_1970 - 0.1, B.c3_betong + 1.5];
/** the name board turns: each name appears */
export const T_NAME = [B.c4_songhuong, B.c4_px, B.c4_moi];
export const T_END = CHAPTERS[CHAPTERS.length - 1].end;

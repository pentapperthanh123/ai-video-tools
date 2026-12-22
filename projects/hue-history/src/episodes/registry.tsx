import { BONUS } from "./bonus";
import { EP01 } from "./ep01";
import { EP02 } from "./ep02";
import { EP03 } from "./ep03";
import { EP04 } from "./ep04";
import { EP05 } from "./ep05";
import { EP06 } from "./ep06";
import { EP07 } from "./ep07";
import { EP08 } from "./ep08";
import { EP09 } from "./ep09";
import { EP10 } from "./ep10";
import { EP11 } from "./ep11";
import { EP12 } from "./ep12";

/**
 * Micro-episode series (45–65 s per episode, 4–6 scenes).
 *
 * Every cover/scene is a <Still> with id "<ep>-<scene>" ("ep01-cover", "ep01-s01-hook", …).
 * scripts/render-stills.mjs writes them to ../episodes/<ep>/scenes/ (cover.png, scene_01.png, …).
 * Each episode folder owns its index.ts (EpisodeDef): stills, video timeline, VO/SRT paths.
 * Episodes never edit each other's files or this registry.
 */
export type { CameraKey, EpisodeDef, Shot, StillDef, Timing } from "./types";
export { timelineFromTiming } from "./types";
import type { EpisodeDef } from "./types";

export const EPISODES: readonly EpisodeDef[] = [EP01, EP02, EP03, EP04, EP05, EP06, EP07, EP08, EP09, EP10, EP11, EP12, BONUS];

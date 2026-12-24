import VO from "@projects/hue-3d/episodes/ep08/out/vo_timing.json";
import { BEATS as B, CHAPTERS } from "./beats";

export const SPOKEN = VO.spoken;
type ChId = "c1" | "c2" | "c3" | "c4" | "c5";
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChId, (typeof CHAPTERS)[number]>;
export { B as EP08_BEATS };

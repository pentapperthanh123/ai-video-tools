// EP25: chapters, spoken words (lip movement of Mèo Mệ), and helper for spoken beat lookup.
import VO from "@projects/hue-3d/episodes/ep25/out/vo_timing.json";
import { sayer } from "../../sheet/plus";
import { CHAPTERS } from "./beats";

export const SPOKEN = VO.spoken;
export const say = sayer(SPOKEN);
type ChId = "c1" | "c2" | "c3" | "c4" | "c5" | "c6" | "c7" | "c8";
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChId, (typeof CHAPTERS)[number]>;

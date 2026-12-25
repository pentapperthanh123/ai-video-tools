import VO from "@projects/hue-3d/episodes/bonus_dau_thau_eiffel/out/vo_timing.json";
import { sayer } from "../../sheet/plus";
import { CHAPTERS } from "./beats";

/** words of the narration with their times: mouth of Mèo Mệ, and every cut that BEATS does not name */
export const SPOKEN = VO.spoken;
export const say = sayer(SPOKEN);
type ChId = "c1" | "c2" | "c3" | "c4" | "c5";
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChId, (typeof CHAPTERS)[number]>;

// EP03: chapter lookup & spoken tokens for 3D Mèo Mệ lip-sync (no 2D MascotFrame).
import VO from "@projects/hue-3d/episodes/ep03/out/vo_timing.json";
import { CHAPTERS } from "./beats";

export const SPOKEN = VO.spoken;
type ChId = "c1" | "c2" | "c3" | "c4" | "c5";
export const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChId, (typeof CHAPTERS)[number]>;

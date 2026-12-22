// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history ep09.
import { TIMING } from "@projects/hue-history/src/episodes/ep09/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: TIMING.durationSec + 1, set: "thienMu", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const EP09_3D = makeEpisode3D({
  ep: "ep09",
  name: "EP09-Chua-Thien-Mu-1601",
  title: "Chùa Thiên Mụ có trước năm 1601 — sao lại gọi là Linh Mụ?", // STUB body; title = released 2D title
  timing: TIMING,
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

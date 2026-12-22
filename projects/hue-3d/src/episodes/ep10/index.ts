// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history ep10.
import { TIMING } from "@projects/hue-history/src/episodes/ep10/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: TIMING.durationSec + 1, set: "thienMu", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const EP10_3D = makeEpisode3D({
  ep: "ep10",
  name: "EP10-Thap-Phuoc-Duyen-1904",
  title: "Tháp Phước Duyên 7 tầng & ngôi đình “biến mất” năm 1904", // STUB body; title = released 2D title
  timing: TIMING,
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

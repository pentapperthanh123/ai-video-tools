// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history ep05.
import { TIMING } from "@projects/hue-history/src/episodes/ep05/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: TIMING.durationSec + 1, set: "phuXuan", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const EP05_3D = makeEpisode3D({
  ep: "ep05",
  name: "EP05-Cau-Moi-50-Tuoi",
  title: "Vì sao “Cầu Mới” hơn 50 tuổi vẫn gọi là Mới?", // STUB body; title = released 2D title
  timing: TIMING,
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history ep06.
import { TIMING } from "@projects/hue-history/src/episodes/ep06/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: TIMING.durationSec + 1, set: "bachHo", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const EP06_3D = makeEpisode3D({
  ep: "ep06",
  name: "EP06-Bach-Ho-Da-Vien",
  title: "Cú tráo tên Bạch Hổ – Dã Viên (và cầu Kim Long)", // STUB body; title = released 2D title
  timing: TIMING,
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

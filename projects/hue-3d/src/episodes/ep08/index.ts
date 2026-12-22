// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history ep08.
import { TIMING } from "@projects/hue-history/src/episodes/ep08/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: TIMING.durationSec + 1, set: "nguyenHoang", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const EP08_3D = makeEpisode3D({
  ep: "ep08",
  name: "EP08-Nguyen-Hoang-Thuan-An",
  title: "“Hạc chầu Thiên Mụ” & cầu vượt cửa biển Thuận An (~2,36 km)", // STUB body; title = released 2D title
  timing: TIMING,
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

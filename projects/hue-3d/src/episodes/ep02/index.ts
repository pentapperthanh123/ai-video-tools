// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history ep02.
import { TIMING } from "@projects/hue-history/src/episodes/ep02/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: TIMING.durationSec + 1, set: "truongTien", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const EP02_3D = makeEpisode3D({
  ep: "ep02",
  name: "EP02-Truong-Tien-Trang-Tien",
  title: "Trường Tiền hay Tràng Tiền — sao vẫn treo cả 2 tên?", // STUB body; title = released 2D title
  timing: TIMING,
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

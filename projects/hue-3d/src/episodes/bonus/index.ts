// STUB — replace with the real 3D episode (pattern: episodes/ep01/index.ts). Same VO / timing / beats as hue-history bonus.
import { TIMING } from "@projects/hue-history/src/episodes/bonus/timing";
import { SETS } from "../../three/sets";
import { orbit, ShotSpec } from "../../three/spec";
import { makeEpisode3D } from "../make";

const shots: ShotSpec[] = [
  { id: "stub", a: 0, b: 6481 / 30 + 1, set: "eiffel", light: "day", cam: [orbit(0, [0, 8, 0], 220, 20, 10, 40)] },
];

export const BONUS_3D = makeEpisode3D({
  ep: "bonus",
  name: "BONUS-Dau-Thau-Eiffel",
  title: "Có chắc cầu Trường Tiền do hãng Eiffel xây từ đầu?", // STUB body; title = released 2D title
  timing: TIMING,
  // released long cut (220.5 s master = 1.5 s intro + 6481 body frames + 3 s outro), same as hue-history BONUS
  frames: 6481,
  srtPath: "subtitles/tap-1-cau-truong-tien.srt",
  body: { sets: SETS, shots, overlays: [] },
  cover: { sets: SETS, shots, overlays: [] },
});

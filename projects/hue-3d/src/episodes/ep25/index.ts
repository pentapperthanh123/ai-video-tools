import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep25Body, SETS } from "./Body";
import { Ep25Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep25",
  name: "EP25-Kinh-Thanh-Hue",
  title: "Tất tần tật Kinh thành Huế: 3 lớp thành, 13 cửa ngoài và cánh cửa mở lại 2026",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep25-3d-body": Ep25Body, "ep25-3d-cover": Ep25Cover };
export const EP25_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  noEnterScale: true,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

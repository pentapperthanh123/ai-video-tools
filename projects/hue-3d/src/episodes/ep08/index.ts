import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep08Body, SETS } from "./Body";
import { Ep08Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep08",
  name: "EP08-Nguyen-Hoang-Thuan-An",
  title: "Hai cây cầu mới của Huế: cầu lọng vàng và cầu qua cửa biển",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep08-3d-body": Ep08Body, "ep08-3d-cover": Ep08Cover };
export const EP08_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

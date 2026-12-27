import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep09Body, SETS } from "./Body";
import { Ep09Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep09",
  name: "EP09-Chua-Thien-Mu-1601",
  title: "Chùa Thiên Mụ có trước năm 1601, sao lại còn tên Linh Mụ?",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep09-3d-body": Ep09Body, "ep09-3d-cover": Ep09Cover };
export const EP09_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  noEnterScale: true,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

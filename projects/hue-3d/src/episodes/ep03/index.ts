// Tập 03 (3D): "Vì sao 2 lối đi bộ treo ngoài vòm thép?"
import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep03Body, SETS } from "./Body";
import { Ep03Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep03",
  name: "EP03-Loi-Di-Bo-Ngoai-Vom",
  title: "Vì sao 2 lối đi bộ treo ngoài vòm thép?",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep03-3d-body": Ep03Body, "ep03-3d-cover": Ep03Cover };
export const EP03_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

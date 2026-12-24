// Tập 04 (3D): "Vì sao 3 lần sập đều rơi vào nửa bờ bắc?"
import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep04Body, SETS } from "./Body";
import { Ep04Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep04",
  name: "EP04-3-Lan-Sap-Bo-Bac",
  title: "Vì sao 3 lần sập đều rơi vào nửa bờ bắc?",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep04-3d-body": Ep04Body, "ep04-3d-cover": Ep04Cover };
export const EP04_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

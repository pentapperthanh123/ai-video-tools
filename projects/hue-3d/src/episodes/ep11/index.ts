import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep11Body, SETS } from "./Body";
import { Ep11Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep11",
  name: "EP11-Chuong-Bia-Xe-DBA599",
  title: "Chuông Thiên Mụ không nặng 3.285 kg, và phía sau tháp còn một chiếc ô tô",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep11-3d-body": Ep11Body, "ep11-3d-cover": Ep11Cover };
export const EP11_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  noEnterScale: true,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

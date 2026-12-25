import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep05Body, SETS } from "./Body";
import { Ep05Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep05",
  name: "EP05-Cau-Moi-50-Tuoi",
  title: "Vì sao “Cầu Mới” hơn 50 tuổi vẫn gọi là Mới?",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep05-3d-body": Ep05Body, "ep05-3d-cover": Ep05Cover };
export const EP05_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

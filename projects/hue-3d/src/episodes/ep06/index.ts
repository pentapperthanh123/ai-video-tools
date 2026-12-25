import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep06Body, SETS } from "./Body";
import { Ep06Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep06",
  name: "EP06-Bach-Ho-Da-Vien",
  title: "Cú tráo tên Bạch Hổ – Dã Viên (và cầu Kim Long)",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep06-3d-body": Ep06Body, "ep06-3d-cover": Ep06Cover };
export const EP06_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

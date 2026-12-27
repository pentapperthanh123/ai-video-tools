import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep12Body, SETS } from "./Body";
import { Ep12Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep12",
  name: "EP12-Loi-Nguyen-Thien-Mu",
  title: "Đang yêu lên chùa Thiên Mụ là chia tay? Nhà nghiên cứu nói sao",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep12-3d-body": Ep12Body, "ep12-3d-cover": Ep12Cover };
export const EP12_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  noEnterScale: true,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

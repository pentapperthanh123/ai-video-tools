import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep14Body, SETS } from "./Body";
import { Ep14Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep14",
  name: "EP14-Ngo-Mon-Phat-Lich",
  title: "Ngày xưa ở Huế, vua phát lịch cho dân ngay tại cổng này",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep14-3d-body": Ep14Body, "ep14-3d-cover": Ep14Cover };
export const EP14_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  noEnterScale: true,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

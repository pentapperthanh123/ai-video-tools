import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep13Body, SETS } from "./Body";
import { Ep13Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep13",
  name: "EP13-Ho-Thuy-Tien",
  title: "Con rồng ở Hồ Thủy Tiên (Huế): nổi tiếng thế giới nhờ bị bỏ hoang",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "ep13-3d-body": Ep13Body, "ep13-3d-cover": Ep13Cover };
export const EP13_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  noEnterScale: true,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

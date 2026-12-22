// Tập 01 (3D), bản 2: "6 vài 12 nhịp — đếm đâu ra?" Năm chương, thời lượng theo lời đọc.
import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep01Body } from "./Body";
import { Ep01Cover } from "./Cover";
import { EP01_BRIDGE, SET_ID } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const sets = { [SET_ID]: EP01_BRIDGE };
const base = makeEpisode3D({
  ep: "ep01",
  name: "EP01-6-Vai-12-Nhip",
  title: "6 vài 12 nhịp — đếm đâu ra?",
  timing: TIMING,
  body: { sets, shots: SHOTS, overlays: [] },
  cover: { sets, shots: [COVER_SHOT], overlays: [] },
});

/** Same ids, timeline and master as before; EP01 draws its own body and cover (own captions, so the engine caption track is off). */
const OWN: Readonly<Record<string, React.FC>> = { "ep01-3d-body": Ep01Body, "ep01-3d-cover": Ep01Cover };
export const EP01_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

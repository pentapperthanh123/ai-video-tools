import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { BonusBody, SETS } from "./Body";
import { BonusCover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "bonus",
  name: "BONUS-Dau-Thau-Eiffel",
  title: "Cầu Trường Tiền do hãng Eiffel xây? Hồ sơ đấu thầu năm 1897",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

const OWN: Readonly<Record<string, React.FC>> = { "bonus-3d-body": BonusBody, "bonus-3d-cover": BonusCover };
export const BONUS_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  endFade: false,
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

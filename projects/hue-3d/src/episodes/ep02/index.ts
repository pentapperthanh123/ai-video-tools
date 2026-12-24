// Tập 02 (3D): "Trường Tiền hay Tràng Tiền — sao vẫn treo cả 2 tên?" Năm chương, thời lượng theo lời đọc.
import type React from "react";
import type { EpisodeDef } from "@core/engine/types";
import { makeEpisode3D } from "../make";
import { Ep02Body, SETS } from "./Body";
import { Ep02Cover } from "./Cover";
import { COVER_SHOT, SHOTS } from "./shots";
import { TIMING } from "./timing";

const base = makeEpisode3D({
  ep: "ep02",
  name: "EP02-Truong-Tien-Trang-Tien",
  title: "Trường Tiền hay Tràng Tiền — sao vẫn treo cả 2 tên?",
  timing: TIMING,
  body: { sets: SETS, shots: SHOTS, overlays: [] },
  cover: { sets: SETS, shots: [COVER_SHOT], overlays: [] },
});

/** own body and cover; no bottom subtitles (the key words are on screen, the SRT ships with the video) */
const OWN: Readonly<Record<string, React.FC>> = { "ep02-3d-body": Ep02Body, "ep02-3d-cover": Ep02Cover };
export const EP02_3D: EpisodeDef = {
  ...base,
  srtPath: "",
  stills: base.stills.map((s) => ({ ...s, component: OWN[s.id] ?? s.component })),
};

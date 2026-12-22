import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { BEATS } from "./beats";
import { Ep01Cover } from "./Cover";
import { Ep01S01Hook } from "./scenes/S01Hook";
import { Ep01S02DemNhip } from "./scenes/S02DemNhip";
import { Ep01S03MuoiHaiVay } from "./scenes/S03MuoiHaiVay";
import { Ep01S04DaoChu } from "./scenes/S04DaoChu";
import { Ep01S05XiMoong } from "./scenes/S05XiMoong";
import { TIMING } from "./timing";

export const EP01_STILLS: readonly StillDef[] = [
  { id: "ep01-cover", label: "Ảnh bìa", component: Ep01Cover },
  { id: "ep01-s01-hook", label: "S1 · Câu ca dao", component: Ep01S01Hook },
  {
    id: "ep01-s02-dem-nhip",
    label: "S2 · Đếm 6 nhịp",
    component: Ep01S02DemNhip,
    // push in on the bridge while the VO counts 1…6, back out for "đúng sáu khoảng"
    camera: [
      { at: BEATS.s2_n1 - 0.7, zoom: 1.12, cx: 540, cy: 1290 },
      { at: BEATS.s2_total - 0.5, zoom: 1, cx: 540, cy: 960 },
    ],
  },
  { id: "ep01-s03-12-vay", label: "S3 · 12 vày", component: Ep01S03MuoiHaiVay },
  { id: "ep01-s04-dao-chu", label: "S4 · Đảo chữ cho thuận vần", component: Ep01S04DaoChu },
  { id: "ep01-s05-xi-moong", label: "S5 · Xi-moong & mồi Tập 2", component: Ep01S05XiMoong },
];

/** Tập 01 (micro 45–65 s): "6 vài 12 nhịp — đếm đâu ra?" · VO 56,7 s + intro/outro (shared/series.json). */
export const EP01: EpisodeDef = {
  ep: "ep01",
  name: "EP01-6-Vai-12-Nhip",
  title: "6 vài 12 nhịp — đếm đâu ra?",
  stills: EP01_STILLS,
  videoId: "EP01-6-Vai-12-Nhip",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep01-master.mp3",
  srtPath: "subtitles/ep01.srt",
};

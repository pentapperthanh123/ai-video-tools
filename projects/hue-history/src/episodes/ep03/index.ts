import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { BEATS } from "./beats";
import { Ep03Cover } from "./Cover";
import { Ep03S01Hook } from "./scenes/S01Hook";
import { Ep03S02ThietKe1900 } from "./scenes/S02ThietKe1900";
import { Ep03S03DuaRaNgoai } from "./scenes/S03DuaRaNgoai";
import { Ep03S04LongXe } from "./scenes/S04LongXe";
import { Ep03S05BaoLon } from "./scenes/S05BaoLon";
import { Ep03S06TapSau } from "./scenes/S06TapSau";
import { TIMING } from "./timing";

export const EP03_STILLS: readonly StillDef[] = [
  { id: "ep03-cover", label: "Ảnh bìa", component: Ep03Cover },
  { id: "ep03-s01-hook", label: "S1 · Lối đi bộ ngoài vòm", component: Ep03S01Hook },
  { id: "ep03-s02-thiet-ke-1900", label: "S2 · Thiết kế 1900 (6 m)", component: Ep03S02ThietKe1900 },
  { id: "ep03-s03-dua-ra-ngoai", label: "S3 · Dời ra ngoài (1,95 m)", component: Ep03S03DuaRaNgoai },
  {
    id: "ep03-s04-long-xe",
    label: "S4 · Lòng xe 5,6 m",
    component: Ep03S04LongXe,
    camera: [
      { at: BEATS.s4_mid - 0.3, zoom: 1.08, cx: 540, cy: 1020 },
      { at: BEATS.s4_car + 0.5, zoom: 1, cx: 540, cy: 960 },
    ],
  },
  { id: "ep03-s05-bao-lon", label: "S5 · 10 bao lơn nửa lục giác", component: Ep03S05BaoLon },
  { id: "ep03-s06-tap-sau", label: "S6 · Mồi Tập 04", component: Ep03S06TapSau },
];

export const EP03: EpisodeDef = {
  ep: "ep03",
  name: "EP03-Loi-Di-Bo-Ngoai-Vom",
  title: "Vì sao 2 lối đi bộ treo ngoài vòm thép?",
  stills: EP03_STILLS,
  videoId: "EP03-Loi-Di-Bo-Ngoai-Vom",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep03-master.mp3",
  srtPath: "subtitles/ep03.srt",
};

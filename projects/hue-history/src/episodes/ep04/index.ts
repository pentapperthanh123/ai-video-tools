import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { BEATS } from "./beats";
import { Ep04Cover } from "./Cover";
import { Ep04S01Hook } from "./scenes/S01Hook";
import { Ep04S02VungBoBac } from "./scenes/S02VungBoBac";
import { Ep04S03Bao1904 } from "./scenes/S03Bao1904";
import { Ep04S04Bom1946 } from "./scenes/S04Bom1946";
import { Ep04S05MauThan1968 } from "./scenes/S05MauThan1968";
import { Ep04S06DauHoi } from "./scenes/S06DauHoi";
import { TIMING } from "./timing";

export const EP04_STILLS: readonly StillDef[] = [
  { id: "ep04-cover", label: "Ảnh bìa", component: Ep04Cover },
  { id: "ep04-s01-hook", label: "S1 · 3 lần sập cùng 1 nửa?", component: Ep04S01Hook },
  { id: "ep04-s02-vung-bo-bac", label: "S2 · Nửa bờ bắc (tả ngạn)", component: Ep04S02VungBoBac },
  { id: "ep04-s03-bao-1904", label: "S3 · Bão Giáp Thìn 11/9/1904", component: Ep04S03Bao1904 },
  { id: "ep04-s04-bom-1946", label: "S4 · Bom mìn 1946", component: Ep04S04Bom1946 },
  {
    id: "ep04-s05-mau-than-1968",
    label: "S5 · Tết Mậu Thân 1968",
    component: Ep04S05MauThan1968,
    camera: [
      { at: BEATS.s5_tru - 0.3, zoom: 1.12, cx: 560, cy: 1180 },
      { at: BEATS.s5_sap + 0.8, zoom: 1, cx: 540, cy: 960 },
    ],
  },
  { id: "ep04-s06-dau-hoi", label: "S6 · Dấu hỏi mở & mồi Tập 05", component: Ep04S06DauHoi },
];

export const EP04: EpisodeDef = {
  ep: "ep04",
  name: "EP04-3-Lan-Sap-Bo-Bac",
  title: "Vì sao 3 lần sập đều rơi vào nửa bờ bắc?",
  stills: EP04_STILLS,
  videoId: "EP04-3-Lan-Sap-Bo-Bac",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep04-master.mp3",
  srtPath: "subtitles/ep04.srt",
};

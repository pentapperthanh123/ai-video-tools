import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep08Cover } from "./Cover";
import { Ep08S01Hook } from "./scenes/S01Hook";
import { Ep08S02NguyenHoang } from "./scenes/S02NguyenHoang";
import { Ep08S03MatCau } from "./scenes/S03MatCau";
import { Ep08S04SauMuoiTuLong } from "./scenes/S04SauMuoiTuLong";
import { Ep08S05ThuanAn } from "./scenes/S05ThuanAn";
import { Ep08S06TapSau } from "./scenes/S06TapSau";
import { TIMING } from "./timing";

export const EP08_STILLS: readonly StillDef[] = [
  { id: "ep08-cover", label: "Ảnh bìa", component: Ep08Cover },
  { id: "ep08-s01-hook", label: "S1 · 2 cây cầu mới 2025–2026", component: Ep08S01Hook },
  { id: "ep08-s02-nguyen-hoang", label: "S2 · Cầu Nguyễn Hoàng (~380 m)", component: Ep08S02NguyenHoang },
  { id: "ep08-s03-mat-cau", label: "S3 · Mặt cầu rộng 43 m (6 làn)", component: Ep08S03MatCau },
  { id: "ep08-s04-64-long", label: "S4 · 64 cây lọng vàng", component: Ep08S04SauMuoiTuLong },
  { id: "ep08-s05-thuan-an", label: "S5 · Cầu vượt biển Thuận An (~2,36 km)", component: Ep08S05ThuanAn },
  { id: "ep08-s06-tap-sau", label: "S6 · Nối 2 bờ & mồi Tập 09", component: Ep08S06TapSau },
];

export const EP08: EpisodeDef = {
  ep: "ep08",
  name: "EP08-Nguyen-Hoang-Thuan-An",
  title: "“Hạc chầu Thiên Mụ” & cầu vượt cửa biển Thuận An (~2,36 km)",
  stills: EP08_STILLS,
  videoId: "EP08-Nguyen-Hoang-Thuan-An",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep08-master.mp3",
  srtPath: "subtitles/ep08.srt",
};

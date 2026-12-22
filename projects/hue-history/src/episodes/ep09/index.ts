import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep09Cover } from "./Cover";
import { Ep09S01Hook } from "./scenes/S01Hook";
import { Ep09S02OChauCanLuc } from "./scenes/S02OChauCanLuc";
import { Ep09S03DungLai1601 } from "./scenes/S03DungLai1601";
import { Ep09S04LinhMu1862 } from "./scenes/S04LinhMu1862";
import { Ep09S05TapSau } from "./scenes/S05TapSau";
import { TIMING } from "./timing";

export const EP09_STILLS: readonly StillDef[] = [
  { id: "ep09-cover", label: "Ảnh bìa", component: Ep09Cover },
  { id: "ep09-s01-hook", label: "S1 · Có trước 1601 & tên Linh Mụ", component: Ep09S01Hook },
  { id: "ep09-s02-o-chau-can-luc", label: "S2 · Ô châu cận lục 1555", component: Ep09S02OChauCanLuc },
  { id: "ep09-s03-dung-lai-1601", label: "S3 · Dựng lại 1601", component: Ep09S03DungLai1601 },
  { id: "ep09-s04-linh-mu-1862", label: "S4 · Đổi tên Linh Mụ 1862", component: Ep09S04LinhMu1862 },
  { id: "ep09-s05-tap-sau", label: "S5 · Tóm tắt & mồi Tập 10", component: Ep09S05TapSau },
];

export const EP09: EpisodeDef = {
  ep: "ep09",
  name: "EP09-Chua-Thien-Mu-1601",
  title: "Chùa Thiên Mụ có trước năm 1601 — sao lại gọi là Linh Mụ?",
  stills: EP09_STILLS,
  videoId: "EP09-Chua-Thien-Mu-1601",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep09-master.mp3",
  srtPath: "subtitles/ep09.srt",
};

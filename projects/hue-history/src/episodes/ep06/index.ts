import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep06Cover } from "./Cover";
import { Ep06S01Hook } from "./scenes/S01Hook";
import { Ep06S02CauDuongSat } from "./scenes/S02CauDuongSat";
import { Ep06S03KeVan } from "./scenes/S03KeVan";
import { Ep06S04DaVien } from "./scenes/S04DaVien";
import { Ep06S05Chot } from "./scenes/S05Chot";
import { TIMING } from "./timing";

export const EP06_STILLS: readonly StillDef[] = [
  { id: "ep06-cover", label: "Ảnh bìa", component: Ep06Cover },
  { id: "ep06-s01-hook", label: "S1 · Cú tráo tên Bạch Hổ – Dã Viên", component: Ep06S01Hook },
  { id: "ep06-s02-cau-duong-sat", label: "S2 · Cầu sắt 2 đoạn 1908", component: Ep06S02CauDuongSat },
  { id: "ep06-s03-ke-van", label: "S3 · Sông Kẻ Vạn & Kim Long", component: Ep06S03KeVan },
  { id: "ep06-s04-da-vien", label: "S4 · >77% phiếu chọn Dã Viên", component: Ep06S04DaVien },
  { id: "ep06-s05-chot", label: "S5 · Chốt 3 tên & mồi Tập 07", component: Ep06S05Chot },
];

export const EP06: EpisodeDef = {
  ep: "ep06",
  name: "EP06-Bach-Ho-Da-Vien",
  title: "Cú tráo tên Bạch Hổ – Dã Viên (và cầu Kim Long)",
  stills: EP06_STILLS,
  videoId: "EP06-Bach-Ho-Da-Vien",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep06-master.mp3",
  srtPath: "subtitles/ep06.srt",
};

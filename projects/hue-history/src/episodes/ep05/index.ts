import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep05Cover } from "./Cover";
import { Ep05S01Hook } from "./scenes/S01Hook";
import { Ep05S02HoSo } from "./scenes/S02HoSo";
import { Ep05S03CauPhao } from "./scenes/S03CauPhao";
import { Ep05S04MoiSoVoiAi } from "./scenes/S04MoiSoVoiAi";
import { Ep05S05TenQuenMieng } from "./scenes/S05TenQuenMieng";
import { TIMING } from "./timing";

export const EP05_STILLS: readonly StillDef[] = [
  { id: "ep05-cover", label: "Ảnh bìa", component: Ep05Cover },
  { id: "ep05-s01-hook", label: "S1 · Cầu Mới hơn 50 tuổi", component: Ep05S01Hook },
  { id: "ep05-s02-ho-so", label: "S2 · Hồ sơ 374,65 m × 17 m", component: Ep05S02HoSo },
  { id: "ep05-s03-cau-phao", label: "S3 · Cầu phao tạm 1968", component: Ep05S03CauPhao },
  { id: "ep05-s04-moi-so-voi-ai", label: "S4 · Mới so với ai?", component: Ep05S04MoiSoVoiAi },
  { id: "ep05-s05-ten-quen-mieng", label: "S5 · Quen miệng & mồi Tập 06", component: Ep05S05TenQuenMieng },
];

export const EP05: EpisodeDef = {
  ep: "ep05",
  name: "EP05-Cau-Moi-50-Tuoi",
  title: "Vì sao “Cầu Mới” hơn 50 tuổi vẫn gọi là Mới?",
  stills: EP05_STILLS,
  videoId: "EP05-Cau-Moi-50-Tuoi",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep05-master.mp3",
  srtPath: "subtitles/ep05.srt",
};

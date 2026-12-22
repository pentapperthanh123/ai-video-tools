import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep07Cover } from "./Cover";
import { Ep07S01Hook } from "./scenes/S01Hook";
import { Ep07S02CauDap } from "./scenes/S02CauDap";
import { Ep07S03MuoiLamKhoang } from "./scenes/S03MuoiLamKhoang";
import { Ep07S04ChanMan } from "./scenes/S04ChanMan";
import { Ep07S05DaiTu } from "./scenes/S05DaiTu";
import { Ep07S06Chot } from "./scenes/S06Chot";
import { TIMING } from "./timing";

export const EP07_STILLS: readonly StillDef[] = [
  { id: "ep07-cover", label: "Ảnh bìa", component: Ep07Cover },
  { id: "ep07-s01-hook", label: "S1 · 1 cầu 2 nghề", component: Ep07S01Hook },
  { id: "ep07-s02-cau-dap", label: "S2 · Cầu – đập Thảo Long 571 m", component: Ep07S02CauDap },
  { id: "ep07-s03-15-khoang", label: "S3 · 15 khoang cống × 31,5 m", component: Ep07S03MuoiLamKhoang },
  { id: "ep07-s04-chan-man", label: "S4 · Chặn mặn giữ ngọt", component: Ep07S04ChanMan },
  { id: "ep07-s05-dai-tu", label: "S5 · Đại tu ~349 tỷ đồng", component: Ep07S05DaiTu },
  { id: "ep07-s06-chot", label: "S6 · Mốc 2027 & mồi Tập 08", component: Ep07S06Chot },
];

export const EP07: EpisodeDef = {
  ep: "ep07",
  name: "EP07-Cau-Dap-Thao-Long",
  title: "Cây cầu “kiêm nghề” chặn nước mặn ở Huế",
  stills: EP07_STILLS,
  videoId: "EP07-Cau-Dap-Thao-Long",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep07-master.mp3",
  srtPath: "subtitles/ep07.srt",
};

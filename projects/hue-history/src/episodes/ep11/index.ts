import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep11Cover } from "./Cover";
import { Ep11S01Hook } from "./scenes/S01Hook";
import { Ep11S02CanXua } from "./scenes/S02CanXua";
import { Ep11S03Chuong1710 } from "./scenes/S03Chuong1710";
import { Ep11S04Bia1715 } from "./scenes/S04Bia1715";
import { Ep11S05AnChinChu } from "./scenes/S05AnChinChu";
import { Ep11S06AustinDBA599 } from "./scenes/S06AustinDBA599";
import { TIMING } from "./timing";

export const EP11_STILLS: readonly StillDef[] = [
  { id: "ep11-cover", label: "Ảnh bìa", component: Ep11Cover },
  { id: "ep11-s01-hook", label: "S1 · Chuông nặng 3.285 kg?", component: Ep11S01Hook },
  { id: "ep11-s02-can-xua", label: "S2 · Cân xưa ≈ 1.985,8 kg", component: Ep11S02CanXua },
  { id: "ep11-s03-chuong-1710", label: "S3 · Đại Hồng Chung 1710", component: Ep11S03Chuong1710 },
  { id: "ep11-s04-bia-1715", label: "S4 · Bia rùa đá 1715", component: Ep11S04Bia1715 },
  { id: "ep11-s05-an-9-chu", label: "S5 · 1.250 chữ Hán & ấn 9 chữ", component: Ep11S05AnChinChu },
  { id: "ep11-s06-xe-xanh", label: "S6 · Xe xanh DBA 599 & mồi Tập 12", component: Ep11S06AustinDBA599 },
];

export const EP11: EpisodeDef = {
  ep: "ep11",
  name: "EP11-Chuong-Bia-Xe-DBA599",
  title: "Chuông 3.285 cân (≠ kg), bia đá 1715 & chiếc xe xanh DBA 599",
  stills: EP11_STILLS,
  videoId: "EP11-Chuong-Bia-Xe-DBA599",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep11-master.mp3",
  srtPath: "subtitles/ep11.srt",
};

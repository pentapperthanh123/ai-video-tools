import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep12Cover } from "./Cover";
import { Ep12S01Hook } from "./scenes/S01Hook";
import { Ep12S02TinDon } from "./scenes/S02TinDon";
import { Ep12S03HangThuan } from "./scenes/S03HangThuan";
import { Ep12S04Chuong1815 } from "./scenes/S04Chuong1815";
import { Ep12S05108Tieng } from "./scenes/S05108Tieng";
import { TIMING } from "./timing";

export const EP12_STILLS: readonly StillDef[] = [
  { id: "ep12-cover", label: "Ảnh bìa", component: Ep12Cover },
  { id: "ep12-s01-hook", label: "S1 · Đang yêu lên Thiên Mụ chia tay?", component: Ep12S01Hook },
  { id: "ep12-s02-tin-don", label: "S2 · NNC. Hồ Vĩnh: chỉ là tin đồn", component: Ep12S02TinDon },
  { id: "ep12-s03-hang-thuan", label: "S3 · Chùa từng tổ chức lễ hằng thuận", component: Ep12S03HangThuan },
  { id: "ep12-s04-chuong-1815", label: "S4 · Điều đáng nhớ: chuông đúc 1815", component: Ep12S04Chuong1815 },
  { id: "ep12-s05-108-tieng", label: "S5 · 108 tiếng chuông & mở hồ sơ Eiffel", component: Ep12S05108Tieng },
];

export const EP12: EpisodeDef = {
  ep: "ep12",
  name: "EP12-Loi-Nguyen-Thien-Mu",
  title: "Đang yêu lên Chùa Thiên Mụ là chia tay? Thực hư từ NNC. Hồ Vĩnh & 108 tiếng chuông",
  stills: EP12_STILLS,
  videoId: "EP12-Loi-Nguyen-Thien-Mu",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep12-master.mp3",
  srtPath: "subtitles/ep12.srt",
};

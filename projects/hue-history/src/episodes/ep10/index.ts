import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { Ep10Cover } from "./Cover";
import { Ep10S01Hook } from "./scenes/S01Hook";
import { Ep10S02TuNhan } from "./scenes/S02TuNhan";
import { Ep10S03TamCanh } from "./scenes/S03TamCanh";
import { Ep10S04DinhHuongNguyen } from "./scenes/S04DinhHuongNguyen";
import { Ep10S05TapSau } from "./scenes/S05TapSau";
import { TIMING } from "./timing";

export const EP10_STILLS: readonly StillDef[] = [
  { id: "ep10-cover", label: "Ảnh bìa", component: Ep10Cover },
  { id: "ep10-s01-hook", label: "S1 · Tháp 7 tầng & ngôi đình mất dấu", component: Ep10S01Hook },
  { id: "ep10-s02-tu-nhan", label: "S2 · Tên gốc tháp Từ Nhân (1844)", component: Ep10S02TuNhan },
  { id: "ep10-s03-bat-giac", label: "S3 · Bát giác 21 m & cầu thang xoắn", component: Ep10S03TamCanh },
  { id: "ep10-s04-huong-nguyen", label: "S4 · Đình Hương Nguyện & bão 1904", component: Ep10S04DinhHuongNguyen },
  { id: "ep10-s05-chot", label: "S5 · Chỉ còn tên & mồi Tập 11", component: Ep10S05TapSau },
];

export const EP10: EpisodeDef = {
  ep: "ep10",
  name: "EP10-Thap-Phuoc-Duyen-1904",
  title: "Tháp Phước Duyên 7 tầng & ngôi đình “biến mất” năm 1904",
  stills: EP10_STILLS,
  videoId: "EP10-Thap-Phuoc-Duyen-1904",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep10-master.mp3",
  srtPath: "subtitles/ep10.srt",
};

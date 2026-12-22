import type { EpisodeDef, StillDef } from "../registry";
import { timelineFromTiming } from "../types";
import { BEATS } from "./beats";
import { Ep02Cover } from "./Cover";
import { Ep02S01Hook } from "./scenes/S01Hook";
import { Ep02S02XuongDucTien } from "./scenes/S02XuongDucTien";
import { Ep02S03Bien1995 } from "./scenes/S03Bien1995";
import { Ep02S04Son2026 } from "./scenes/S04Son2026";
import { Ep02S05DanhMuc } from "./scenes/S05DanhMuc";
import { TIMING } from "./timing";

export const EP02_STILLS: readonly StillDef[] = [
  { id: "ep02-cover", label: "Ảnh bìa", component: Ep02Cover },
  { id: "ep02-s01-hook", label: "S1 · Một cầu 2 tên", component: Ep02S01Hook },
  { id: "ep02-s02-xuong-duc-tien", label: "S2 · Trường đúc tiền 1775–1776", component: Ep02S02XuongDucTien },
  { id: "ep02-s03-bien-1995", label: "S3 · Biển Tràng Tiền 1995", component: Ep02S03Bien1995 },
  {
    id: "ep02-s04-son-2026",
    label: "S4 · Sơn nhũ bạc 2026",
    component: Ep02S04Son2026,
    camera: [
      { at: BEATS.s4_paint - 0.5, zoom: 1.1, cx: 492, cy: 1120 },
      { at: BEATS.s4_orig + 0.5, zoom: 1, cx: 540, cy: 960 },
    ],
  },
  { id: "ep02-s05-danh-muc", label: "S5 · Ngoài danh mục", component: Ep02S05DanhMuc },
];

export const EP02: EpisodeDef = {
  ep: "ep02",
  name: "EP02-Truong-Tien-Trang-Tien",
  title: "Trường Tiền hay Tràng Tiền — sao vẫn treo cả 2 tên?",
  stills: EP02_STILLS,
  videoId: "EP02-Truong-Tien-Trang-Tien",
  timeline: timelineFromTiming(TIMING),
  voiceoverSrc: "audio/ep02-master.mp3",
  srtPath: "subtitles/ep02.srt",
};

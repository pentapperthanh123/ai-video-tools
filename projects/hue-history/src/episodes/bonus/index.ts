import type { EpisodeDef, StillDef } from "../registry";
import { BEATS } from "./beats";
import { Ep01Cover } from "./Cover";
import { Ep01S00Hook } from "./scenes/S00Hook";
import { Ep01S01DauThau1897 } from "./scenes/S01DauThau1897";
import { Ep01S02SchneiderLetellier } from "./scenes/S02SchneiderLetellier";
import { Ep01S03EiffelRotThau } from "./scenes/S03EiffelRotThau";
import { Ep01S04LoiNguocDong } from "./scenes/S04LoiNguocDong";
import { Ep01S05TaiThiet2026 } from "./scenes/S05TaiThiet2026";
import { Ep01S06Chot } from "./scenes/S06Chot";

export const BONUS_STILLS: readonly StillDef[] = [
  { id: "bonus-cover", label: "Ảnh bìa", component: Ep01Cover },
  { id: "bonus-s00-hook", label: "Mở đầu (Hook)", component: Ep01S00Hook },
  { id: "bonus-s01-dau-thau-1897", label: "Hồi 1: Đấu thầu 1897", component: Ep01S01DauThau1897 },
  { id: "bonus-s02-schneider-letellier", label: "Hồi 2: Schneider & Letellier", component: Ep01S02SchneiderLetellier },
  { id: "bonus-s03-eiffel-rot-thau", label: "Hồi 3: Eiffel rớt thầu", component: Ep01S03EiffelRotThau },
  {
    id: "bonus-s04-loi-nguoc-dong",
    label: "Hồi 4: Đại tu 1937–1939",
    component: Ep01S04LoiNguocDong,
    // Video only: push in on the cross-section while the VO reads the 1939 dimensions, back out for the paint/cost lines.
    camera: [
      { at: BEATS.s04_section - 0.4, zoom: 1.22, cx: 497, cy: 1010 },
      { at: BEATS.s04_balcony + 0.9, zoom: 1, cx: 540, cy: 960 },
    ],
  },
  { id: "bonus-s05-tai-thiet-2026", label: "Hồi 5: 1946 → 2026", component: Ep01S05TaiThiet2026 },
  { id: "bonus-s06-chot", label: "Chốt & mồi Tập 2", component: Ep01S06Chot },
];

/**
 * Tập phụ (bonus): bản dài 186,6 s cũ "Có chắc cầu Trường Tiền do hãng Eiffel xây từ đầu?" — tạm cất, chưa đăng.
 * Kịch bản micro 55–65 s: episodes/bonus_dau_thau_eiffel/script.md. Video dài giữ để tham chiếu (VO thô, chưa trộn).
 */
export const BONUS: EpisodeDef = {
  ep: "bonus",
  name: "BONUS-Dau-Thau-Eiffel",
  title: "Có chắc cầu Trường Tiền do hãng Eiffel xây từ đầu?",
  stills: BONUS_STILLS,
  videoId: "BONUS-Ban-Dai-186s",
  timeline: [
    { id: "bonus-s00-hook", from: 0, dur: 370 },
    { id: "bonus-s01-dau-thau-1897", from: 370, dur: 787 },
    { id: "bonus-s02-schneider-letellier", from: 1157, dur: 1100 },
    { id: "bonus-s03-eiffel-rot-thau", from: 2257, dur: 1041 },
    { id: "bonus-s04-loi-nguoc-dong", from: 3298, dur: 1769 },
    { id: "bonus-s05-tai-thiet-2026", from: 5067, dur: 887 },
    { id: "bonus-s06-chot", from: 5954, dur: 527 },
  ],
  durationInFrames: 6481,
  voiceoverSrc: "audio/bonus-master.mp3",
  srtPath: "subtitles/tap-1-cau-truong-tien.srt",
};

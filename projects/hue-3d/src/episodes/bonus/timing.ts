// Tự sinh từ episodes/bonus_dau_thau_eiffel/vo.json bằng episodes/bonus_dau_thau_eiffel/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 56.33,
  scenes: [
    { id: "bonus-c1-hook", start: 0.0, end: 4.355 },
    { id: "bonus-c2-thau", start: 4.355, end: 14.535 },
    { id: "bonus-c3-ten", start: 14.535, end: 19.69 },
    { id: "bonus-c3-banve", start: 19.69, end: 29.485 },
    { id: "bonus-c4-daitu", start: 29.485, end: 37.55 },
    { id: "bonus-c4-tho", start: 37.55, end: 44.685 },
    { id: "bonus-c4-lan2", start: 44.685, end: 49.33 },
    { id: "bonus-c5-chot", start: 49.33, end: 56.33 },
  ],
};

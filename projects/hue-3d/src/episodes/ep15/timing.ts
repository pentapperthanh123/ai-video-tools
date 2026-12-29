// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep15. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 58.238,
  scenes: [
    { id: "ep15-c1-s1", start: 0.0, end: 5.323 },
    { id: "ep15-c1-s2", start: 5.323, end: 15.208 },
    { id: "ep15-c2-s3", start: 15.208, end: 22.703 },
    { id: "ep15-c2-s4", start: 22.703, end: 27.108 },
    { id: "ep15-c3-s5", start: 27.108, end: 32.293 },
    { id: "ep15-c3-s6", start: 32.293, end: 42.013 },
    { id: "ep15-c4-s7", start: 42.013, end: 48.353 },
    { id: "ep15-c4-s8", start: 48.353, end: 52.288 },
    { id: "ep15-c5-s9", start: 52.288, end: 58.238 },
  ],
};

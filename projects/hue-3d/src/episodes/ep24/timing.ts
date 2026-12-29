// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep24. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 44.676,
  scenes: [
    { id: "ep24-c1-s1", start: 0.0, end: 6.131 },
    { id: "ep24-c2-s2", start: 6.131, end: 13.691 },
    { id: "ep24-c2-s3", start: 13.691, end: 18.876 },
    { id: "ep24-c3-s4", start: 18.876, end: 23.731 },
    { id: "ep24-c4-s5", start: 23.731, end: 29.911 },
    { id: "ep24-c4-s6", start: 29.911, end: 33.276 },
    { id: "ep24-c5-s7", start: 33.276, end: 37.991 },
    { id: "ep24-c5-s8", start: 37.991, end: 44.676 },
  ],
};

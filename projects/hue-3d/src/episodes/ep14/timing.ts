// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep14. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 49.987,
  scenes: [
    { id: "ep14-c1-s1", start: 0.0, end: 7.467 },
    { id: "ep14-c1-s2", start: 7.467, end: 14.587 },
    { id: "ep14-c2-s3", start: 14.587, end: 20.732 },
    { id: "ep14-c2-s4", start: 20.732, end: 25.917 },
    { id: "ep14-c3-s5", start: 25.917, end: 29.152 },
    { id: "ep14-c3-s6", start: 29.152, end: 39.347 },
    { id: "ep14-c4-s7", start: 39.347, end: 45.177 },
    { id: "ep14-c5-s8", start: 45.177, end: 49.987 },
  ],
};

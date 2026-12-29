// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep21. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 45.564,
  scenes: [
    { id: "ep21-c1-s1", start: 0.0, end: 5.004 },
    { id: "ep21-c2-s2", start: 5.004, end: 12.024 },
    { id: "ep21-c3-s3", start: 12.024, end: 19.144 },
    { id: "ep21-c3-s4", start: 19.144, end: 23.744 },
    { id: "ep21-c4-s5", start: 23.744, end: 30.409 },
    { id: "ep21-c4-s6", start: 30.409, end: 36.554 },
    { id: "ep21-c5-s7", start: 36.554, end: 40.489 },
    { id: "ep21-c5-s8", start: 40.489, end: 45.564 },
  ],
};

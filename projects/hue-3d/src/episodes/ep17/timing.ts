// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep17. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 48.024,
  scenes: [
    { id: "ep17-c1-s1", start: 0.0, end: 5.124 },
    { id: "ep17-c1-s2", start: 5.124, end: 13.759 },
    { id: "ep17-c2-s3", start: 13.759, end: 18.974 },
    { id: "ep17-c3-s4", start: 18.974, end: 25.269 },
    { id: "ep17-c3-s5", start: 25.269, end: 30.259 },
    { id: "ep17-c4-s6", start: 30.259, end: 37.504 },
    { id: "ep17-c5-s7", start: 37.504, end: 41.909 },
    { id: "ep17-c5-s8", start: 41.909, end: 48.024 },
  ],
};

// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep18. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 46.836,
  scenes: [
    { id: "ep18-c1-s1", start: 0.0, end: 3.031 },
    { id: "ep18-c2-s2", start: 3.031, end: 10.736 },
    { id: "ep18-c2-s3", start: 10.736, end: 17.061 },
    { id: "ep18-c3-s4", start: 17.061, end: 23.401 },
    { id: "ep18-c3-s5", start: 23.401, end: 31.871 },
    { id: "ep18-c4-s6", start: 31.871, end: 40.286 },
    { id: "ep18-c5-s7", start: 40.286, end: 46.836 },
  ],
};

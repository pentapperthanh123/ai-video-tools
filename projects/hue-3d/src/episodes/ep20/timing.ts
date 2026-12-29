// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep20. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 51.482,
  scenes: [
    { id: "ep20-c1-s1", start: 0.0, end: 4.067 },
    { id: "ep20-c2-s2", start: 4.067, end: 9.547 },
    { id: "ep20-c2-s3", start: 9.547, end: 15.497 },
    { id: "ep20-c3-s4", start: 15.497, end: 23.522 },
    { id: "ep20-c4-s5", start: 23.522, end: 31.907 },
    { id: "ep20-c5-s6", start: 31.907, end: 43.822 },
    { id: "ep20-c5-s7", start: 43.822, end: 51.482 },
  ],
};

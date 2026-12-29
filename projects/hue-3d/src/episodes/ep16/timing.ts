// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep16. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 50.719,
  scenes: [
    { id: "ep16-c1-s1", start: 0.0, end: 3.539 },
    { id: "ep16-c1-s2", start: 3.539, end: 9.489 },
    { id: "ep16-c2-s3", start: 9.489, end: 15.579 },
    { id: "ep16-c3-s4", start: 15.579, end: 24.404 },
    { id: "ep16-c3-s5", start: 24.404, end: 32.684 },
    { id: "ep16-c3-s6", start: 32.684, end: 37.479 },
    { id: "ep16-c4-s7", start: 37.479, end: 43.779 },
    { id: "ep16-c5-s8", start: 43.779, end: 50.719 },
  ],
};

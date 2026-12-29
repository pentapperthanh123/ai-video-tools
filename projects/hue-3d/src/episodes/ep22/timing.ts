// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep22. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 48.163,
  scenes: [
    { id: "ep22-c1-s1", start: 0.0, end: 3.868 },
    { id: "ep22-c2-s2", start: 3.868, end: 13.848 },
    { id: "ep22-c2-s3", start: 13.848, end: 16.763 },
    { id: "ep22-c2-s4", start: 16.763, end: 27.023 },
    { id: "ep22-c3-s5", start: 27.023, end: 36.203 },
    { id: "ep22-c4-s6", start: 36.203, end: 41.368 },
    { id: "ep22-c5-s7", start: 41.368, end: 48.163 },
  ],
};

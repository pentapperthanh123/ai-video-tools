// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep13. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 53.819,
  scenes: [
    { id: "ep13-c1-s1", start: 0.0, end: 4.944 },
    { id: "ep13-c1-s2", start: 4.944, end: 11.689 },
    { id: "ep13-c2-s3", start: 11.689, end: 17.444 },
    { id: "ep13-c2-s4", start: 17.444, end: 23.379 },
    { id: "ep13-c3-s5", start: 23.379, end: 31.209 },
    { id: "ep13-c4-s6", start: 31.209, end: 39.564 },
    { id: "ep13-c4-s7", start: 39.564, end: 46.879 },
    { id: "ep13-c5-s8", start: 46.879, end: 53.819 },
  ],
};

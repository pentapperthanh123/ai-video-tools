// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py ep23. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 44.493,
  scenes: [
    { id: "ep23-c1-s1", start: 0.0, end: 5.563 },
    { id: "ep23-c2-s2", start: 5.563, end: 14.668 },
    { id: "ep23-c2-s3", start: 14.668, end: 21.058 },
    { id: "ep23-c3-s4", start: 21.058, end: 28.748 },
    { id: "ep23-c3-s5", start: 28.748, end: 33.218 },
    { id: "ep23-c4-s6", start: 33.218, end: 37.863 },
    { id: "ep23-c5-s7", start: 37.863, end: 44.493 },
  ],
};

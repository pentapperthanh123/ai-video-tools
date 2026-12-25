// Tự sinh từ episodes/ep12/vo.json bằng episodes/ep12/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 49.42,
  scenes: [
    { id: "ep12-c1-hook", start: 0.0, end: 4.545 },
    { id: "ep12-c2-chuyen", start: 4.545, end: 13.925 },
    { id: "ep12-c3-don", start: 13.925, end: 22.525 },
    { id: "ep12-c3-hang", start: 22.525, end: 26.88 },
    { id: "ep12-c4-chuong", start: 26.88, end: 37.855 },
    { id: "ep12-c5-m108", start: 37.855, end: 43.255 },
    { id: "ep12-c5-chot", start: 43.255, end: 49.42 },
  ],
};

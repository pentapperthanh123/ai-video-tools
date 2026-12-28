// Tự sinh từ episodes/ep11/vo.json bằng episodes/ep11/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 53.5,
  scenes: [
    { id: "ep11-c1-hook", start: 0.0, end: 5.365 },
    { id: "ep11-c1-hoi", start: 5.365, end: 9.88 },
    { id: "ep11-c2-ten", start: 9.88, end: 18.875 },
    { id: "ep11-c3-phat", start: 18.875, end: 28.04 },
    { id: "ep11-c4-khoa", start: 28.04, end: 39.91 },
    { id: "ep11-c4-baben", start: 39.91, end: 44.95 },
    { id: "ep11-c5-chot", start: 44.95, end: 53.5 },
  ],
};

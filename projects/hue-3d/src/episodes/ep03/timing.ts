// Tự sinh từ episodes/ep03/vo.json bằng episodes/ep03/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 67.96,
  scenes: [
    { id: "ep03-c1-hook", start: 0.0, end: 6.1 },
    { id: "ep03-c1-hoi", start: 6.1, end: 11.525 },
    { id: "ep03-c2-1900", start: 11.525, end: 17.045 },
    { id: "ep03-c2-chitiet", start: 17.045, end: 25.325 },
    { id: "ep03-c3-1937", start: 25.325, end: 34.26 },
    { id: "ep03-c3-ngoai", start: 34.26, end: 42.77 },
    { id: "ep03-c4-baolon", start: 42.77, end: 50.185 },
    { id: "ep03-c4-cat", start: 50.185, end: 56.32 },
    { id: "ep03-c5-phuchoi", start: 56.32, end: 63.705 },
    { id: "ep03-c5-ket", start: 63.705, end: 67.96 },
  ],
};

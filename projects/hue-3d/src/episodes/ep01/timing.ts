// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 89.1,
  scenes: [
    { id: "ep01-c1-hook", start: 0.0, end: 7.32 },
    { id: "ep01-c2-ly-lich", start: 7.32, end: 16.285 },
    { id: "ep01-c2-tru-mo-nhip", start: 16.285, end: 24.915 },
    { id: "ep01-c2-vay", start: 24.915, end: 35.32 },
    { id: "ep01-c3-di-ban", start: 35.32, end: 49.93 },
    { id: "ep01-c3-dao-chu", start: 49.93, end: 59.275 },
    { id: "ep01-c4-bao-1904", start: 59.275, end: 67.55 },
    { id: "ep01-c4-duc-lai", start: 67.55, end: 76.28 },
    { id: "ep01-c4-ca-dao", start: 76.28, end: 83.17 },
    { id: "ep01-c4-van", start: 83.17, end: 89.1 },
  ],
};

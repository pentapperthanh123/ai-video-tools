// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 66.555,
  scenes: [
    { id: "ep01-c1-hook", start: 0.0, end: 5.35 },
    { id: "ep01-c2-ly-lich", start: 5.35, end: 11.345 },
    { id: "ep01-c2-tru-mo-nhip", start: 11.345, end: 16.26 },
    { id: "ep01-c2-vay", start: 16.26, end: 23.385 },
    { id: "ep01-c3-di-ban", start: 23.385, end: 33.71 },
    { id: "ep01-c3-dao-chu", start: 33.71, end: 39.53 },
    { id: "ep01-c4-bao-1904", start: 39.53, end: 44.945 },
    { id: "ep01-c4-duc-lai", start: 44.945, end: 50.745 },
    { id: "ep01-c4-ca-dao", start: 50.745, end: 57.06 },
    { id: "ep01-c4-van", start: 57.06, end: 60.685 },
    { id: "ep01-c5-tap-2", start: 60.685, end: 66.555 },
  ],
};

// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 102.73,
  scenes: [
    { id: "ep01-c1-hook", start: 0.0, end: 9.475 },
    { id: "ep01-c2-ly-lich", start: 9.475, end: 18.435 },
    { id: "ep01-c2-tru-mo-nhip", start: 18.435, end: 27.065 },
    { id: "ep01-c2-vay", start: 27.065, end: 37.945 },
    { id: "ep01-c3-di-ban", start: 37.945, end: 52.555 },
    { id: "ep01-c3-dao-chu", start: 52.555, end: 61.9 },
    { id: "ep01-c4-bao-1904", start: 61.9, end: 71.36 },
    { id: "ep01-c4-duc-lai", start: 71.36, end: 80.09 },
    { id: "ep01-c4-ca-dao", start: 80.09, end: 86.98 },
    { id: "ep01-c4-van", start: 86.98, end: 93.1 },
    { id: "ep01-c5-tap-2", start: 93.1, end: 102.73 },
  ],
};

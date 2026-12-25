// Tự sinh từ episodes/ep01/vo.json bằng episodes/ep01/tools/build_vo.py. Không sửa tay.
import type { Timing } from "@core/engine/types";

export const TIMING: Timing = {
  fps: 30,
  durationSec: 89.67,
  scenes: [
    { id: "ep01-c1-hook", start: 0.0, end: 7.32 },
    { id: "ep01-c2-ly-lich", start: 7.32, end: 16.855 },
    { id: "ep01-c2-tru-mo-nhip", start: 16.855, end: 25.485 },
    { id: "ep01-c2-vay", start: 25.485, end: 35.89 },
    { id: "ep01-c3-di-ban", start: 35.89, end: 50.5 },
    { id: "ep01-c3-dao-chu", start: 50.5, end: 59.845 },
    { id: "ep01-c4-bao-1904", start: 59.845, end: 68.12 },
    { id: "ep01-c4-duc-lai", start: 68.12, end: 76.85 },
    { id: "ep01-c4-ca-dao", start: 76.85, end: 83.74 },
    { id: "ep01-c4-van", start: 83.74, end: 89.67 },
  ],
};

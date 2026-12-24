// Historical Trường Tiền bridge wrapper (1900 inside walkways + Thành Thái era flag state) — wraps TRUONG_TIEN.
import { TRUONG_TIEN } from "./truongTien";
import type { SetCtx, SetDef, SetInstance } from "./types";
import type { SetParams } from "../spec";

export const TRUONG_TIEN_HISTORY: SetDef = {
  id: "truongTienHistory",
  build: (ctx: SetCtx): SetInstance => {
    const base = TRUONG_TIEN.build(ctx);
    return {
      group: base.group,
      fogScale: base.fogScale,
      update: (t, p: SetParams, cam, light) => {
        base.update?.(t, { walk: "inside", balconies: false, flag: "none", ...p }, cam, light);
      },
    };
  },
};

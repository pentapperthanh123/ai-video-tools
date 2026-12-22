// STUB — Phòng hồ sơ / bàn giấy (chỉ dụ, hồ sơ thầu, báo chí) — bonus, có thể dùng chung. Replace build() with the real procedural model (see truongTien.ts for the pattern).
import { placeholderSet } from "./placeholder";
import type { SetDef } from "./types";

export const ARCHIVE: SetDef = { id: "archive", build: (ctx) => placeholderSet(ctx) };

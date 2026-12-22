// In ra JSON các mốc đếm của src/episodes/ep01/counts.ts (Node tự bỏ kiểu TypeScript; hook chỉ thêm đuôi ".ts" còn thiếu).
import { registerHooks } from "node:module";

registerHooks({
  resolve(spec, ctx, next) {
    try { return next(spec, ctx); } catch (e) { if (spec.startsWith(".")) return next(`${spec}.ts`, ctx); throw e; }
  },
});
const src = (name) => import(new URL(`../../../src/episodes/ep01/${name}.ts`, import.meta.url).href);
const { spread: _spread, ...counts } = await src("counts");
const { BEATS, CHAPTERS } = await src("beats");
process.stdout.write(JSON.stringify({ counts, beats: BEATS, chapters: CHAPTERS }));

// In ra JSON các mốc đếm của src/episodes/ep01/counts.ts (tương thích Node 22.12+ qua module.register).
import { register } from "node:module";

const hook = `export function resolve(spec, ctx, next) {
  if (spec.startsWith("./") && !spec.endsWith(".ts")) return next(spec + ".ts", ctx);
  return next(spec, ctx);
}`;
register("data:text/javascript," + encodeURIComponent(hook));

const src = (name) => import(new URL(`../../../src/episodes/ep01/${name}.ts`, import.meta.url).href);
const { spread: _spread, ...counts } = await src("counts");
const { BEATS, CHAPTERS } = await src("beats");
process.stdout.write(JSON.stringify({ counts, beats: BEATS, chapters: CHAPTERS }));

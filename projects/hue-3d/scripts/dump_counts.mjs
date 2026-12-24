// In ra JSON các mốc của một tập: node --experimental-strip-types projects/hue-3d/scripts/dump_counts.mjs ep02
// Đọc src/episodes/<tập>/{counts,beats}.ts (tương thích Node 22.12+ qua module.register).
import { register } from "node:module";

const hook = `export function resolve(spec, ctx, next) {
  if (spec.startsWith("./") && !spec.endsWith(".ts")) return next(spec + ".ts", ctx);
  return next(spec, ctx);
}`;
register("data:text/javascript," + encodeURIComponent(hook));

const ep = process.argv[2];
if (!/^[a-z0-9_]+$/.test(ep ?? "")) throw new Error("Cần mã tập, ví dụ: ep02");
const src = (name) => import(new URL(`../src/episodes/${ep}/${name}.ts`, import.meta.url).href);
const counts = Object.fromEntries(Object.entries(await src("counts")).filter(([, v]) => typeof v !== "function"));
const { BEATS, CHAPTERS } = await src("beats");
process.stdout.write(JSON.stringify({ counts, beats: BEATS, chapters: CHAPTERS }));

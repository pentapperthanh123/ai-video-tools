// Render chosen frames of a video composition as lossless PNG stills (deterministic, unlike an encoded MP4).
// Used by the golden regression to compare the pre-refactor code (snapshot entry) with the current code
// frame by frame, without H.264 noise.
//
//   node scripts/golden-frames.mjs --entry <index.ts> --public <dir> --composition <id> \
//        --frames 0,30,60 | --every 30 --out <dir>
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { bundleDir, makeArg, webpackOverride } from "./studio-env.mjs";

const arg = makeArg(process.argv.slice(2));
const entry = path.resolve(arg("entry"));
const pub = path.resolve(arg("public"));
const compId = arg("composition");
const out = path.resolve(arg("out"));
if (!entry || !pub || !compId || !out) {
  console.error("need --entry --public --composition --out (+ --frames or --every)");
  process.exit(2);
}
fs.mkdirSync(out, { recursive: true });

console.log(`Bundling ${entry} ...`);
const serveUrl = await bundle({ outDir: bundleDir(), entryPoint: entry, publicDir: pub, webpackOverride });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
try {
  const composition = await selectComposition({ serveUrl, id: compId, puppeteerInstance: browser });
  const every = arg("every") ? Number(arg("every")) : null;
  const frames = every
    ? Array.from({ length: Math.ceil(composition.durationInFrames / every) }, (_, i) => i * every)
    : arg("frames").split(",").map(Number);
  for (const frame of frames) {
    const file = path.join(out, `f${String(frame).padStart(5, "0")}.png`);
    await renderStill({ serveUrl, composition, frame, output: file, imageFormat: "png", puppeteerInstance: browser, chromiumOptions: { gl: "angle" }, overwrite: true });
    process.stdout.write(`${frame} `);
  }
  console.log(`\n${frames.length} frames -> ${out}`);
} finally {
  await browser.close({ silent: true });
}

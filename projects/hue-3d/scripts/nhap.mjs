#!/usr/bin/env node
/**
 * Bản nháp cả tập: cỡ nhỏ, 6 khung/giây, không tiếng. Dùng để soi động tác trước khi render thật.
 * Gọi qua kiem_tap.py; chạy riêng:
 *   node projects/hue-3d/scripts/nhap.mjs --ep ep15 --out <thư mục> [--every 5] [--scale 0.5] [--jobs 3] [--ranges 0-120,300-420]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PROJECT, "../..");
process.env.STUDIO_PROJECT = path.basename(PROJECT);
const req = createRequire(path.join(ROOT, "video", "package.json"));
const load = async (name) => import(pathToFileURL(req.resolve(name)).href);
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};

const ep = arg("ep"), out = path.resolve(arg("out", ".")), every = Number(arg("every", "5")), scale = Number(arg("scale", "0.5")), jobs = Number(arg("jobs", "3"));
const ranges = arg("ranges", "");
const { bundle } = await load("@remotion/bundler");
const { renderFrames, getCompositions, openBrowser } = await load("@remotion/renderer");
const { bundleDir, webpackOverride } = await import(pathToFileURL(path.join(ROOT, "video/scripts/studio-env.mjs")).href);

const clock = Date.now();
const serveUrl = await bundle({ outDir: bundleDir(), entryPoint: path.join(ROOT, "video/src/index.ts"), publicDir: path.join(PROJECT, "assets/public"), webpackOverride });
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
try {
  const wanted = new RegExp(`-${ep}-`, "i");
  const composition = (await getCompositions(serveUrl, { puppeteerInstance: browser })).find((c) => wanted.test(c.id) && c.durationInFrames > 300);
  if (!composition) throw new Error(`không có composition nào của ${ep}`);
  fs.mkdirSync(out, { recursive: true });
  const spans = ranges ? ranges.split(",").map((r) => r.split("-").map(Number)) : [[0, composition.durationInFrames - 1]];
  let done = 0;
  const errors = new Set();
  for (const [a, b] of spans) {
    const from = Math.ceil(a / every) * every, to = Math.min(b, composition.durationInFrames - 1); // the same frame grid whatever the range, so runs can be compared
    if (from > to) continue;
    await renderFrames({
      serveUrl, composition, inputProps: {}, chromiumOptions, puppeteerInstance: browser, scale, concurrency: jobs, everyNthFrame: every, frameRange: [from, to],
      imageFormat: "jpeg", jpegQuality: 85, outputDir: null, muted: true, onStart: () => {}, onFrameUpdate: () => {},
      onPageError: (e) => errors.add(String(e.message ?? e).slice(0, 300)),
      onFrameBuffer: (buffer, frame) => { fs.writeFileSync(path.join(out, `f${String(frame).padStart(5, "0")}.jpg`), buffer); done++; },
    });
  }
  console.log(JSON.stringify({ id: composition.id, frames: composition.durationInFrames, fps: composition.fps, every, rendered: done, seconds: Math.round((Date.now() - clock) / 1000), errors: [...errors] }));
  if (errors.size) process.exitCode = 1;
} finally {
  await browser.close({ silent: true });
}

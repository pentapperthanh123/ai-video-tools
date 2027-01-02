// Renders RenderJob files with the universal composition ("studio-render"): one bundle, one browser, many jobs/frames.
// Usage (from video/, normally through `python scripts/studio.py render --job …`):
//   node scripts/render-job.mjs --project <slug> --batch <batch.json> [--concurrency N]
// batch.json: [{ "props": "<job.json>", "video": "<out.mp4>"?, "stills": [{ "frame": 0, "out": "<x.png>" }]?, "geometry": "<geometry.json>"? }]
// Props are always read from FILES (inline JSON loses its quotes in Windows shells).
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { ENTRY_POINT, bundleDir, makeArg, projectId, publicDir, studioConfig, webpackOverride } from "./studio-env.mjs";

const COMPOSITION = "studio-render";
const PROBE_KEY = "core.qaProbe"; // = GEOMETRY_PROBE_KEY / GEOMETRY_LOG_PREFIX in core/engine/universal/GeometryProbe.tsx
const PROBE_PREFIX = "__QA_GEOMETRY__";

const arg = makeArg(process.argv.slice(2));
const PROJECT = projectId(arg("project"));
const CONCURRENCY = arg("concurrency") ? Number(arg("concurrency")) : (studioConfig().default_concurrency ?? null);
const chromiumOptions = { gl: "angle" };
// fonts come from Google Fonts over the network: the default 30 s is too short on a slow connection
const timeoutInMilliseconds = 90_000;
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};

const main = async () => {
  const batchFile = arg("batch");
  if (!batchFile) throw new Error("thiếu --batch <file.json>");
  const batch = JSON.parse(fs.readFileSync(batchFile, "utf8"));
  fs.mkdirSync(publicDir(PROJECT), { recursive: true });
  console.log("Bundling studio-render...");
  const serveUrl = await bundle({ outDir: bundleDir(), entryPoint: ENTRY_POINT, publicDir: publicDir(PROJECT), webpackOverride, onProgress: () => undefined });
  const puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
  let failed = 0;
  try {
    for (const item of batch) {
      const inputProps = JSON.parse(fs.readFileSync(item.props, "utf8"));
      const t0 = Date.now();
      try {
        const composition = await selectComposition({ serveUrl, id: COMPOSITION, inputProps, puppeteerInstance, chromiumOptions, timeoutInMilliseconds });
        const { width, height, fps, durationInFrames } = composition;
        if (item.stills?.length) {
          const geometry = [];
          const props = item.geometry ? { ...inputProps, extensions: { ...(inputProps.extensions ?? {}), [PROBE_KEY]: true } } : inputProps;
          const comp = item.geometry ? await selectComposition({ serveUrl, id: COMPOSITION, inputProps: props, puppeteerInstance, chromiumOptions, timeoutInMilliseconds }) : composition;
          for (const s of item.stills) {
            const frame = Math.min(Math.max(0, s.frame), durationInFrames - 1);
            fs.mkdirSync(path.dirname(s.out), { recursive: true });
            await renderStill({
              composition: comp,
              serveUrl,
              inputProps: props,
              frame,
              output: s.out,
              imageFormat: "png",
              overwrite: true,
              puppeteerInstance,
              chromiumOptions,
              timeoutInMilliseconds,
              onBrowserLog: ({ text }) => {
                const i = text.indexOf(PROBE_PREFIX);
                if (i >= 0) geometry.push({ ...JSON.parse(text.slice(i + PROBE_PREFIX.length)), png: s.out });
              },
            });
          }
          if (item.geometry) {
            if (geometry.length !== item.stills.length) throw new Error(`geometry: nhận ${geometry.length}/${item.stills.length} khung`);
            write(item.geometry, `${JSON.stringify(geometry, null, 2)}\n`);
          }
          console.log(`OK stills ${inputProps.id}: ${item.stills.length} khung (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
        }
        if (item.video) {
          fs.mkdirSync(path.dirname(item.video), { recursive: true });
          await renderMedia({
            composition,
            serveUrl,
            inputProps,
            codec: "h264",
            pixelFormat: "yuv420p",
            audioCodec: "aac",
            crf: 18,
            audioBitrate: "192k",
            sampleRate: 48000,
            enforceAudioTrack: true,
            outputLocation: item.video,
            overwrite: true,
            puppeteerInstance,
            chromiumOptions,
            timeoutInMilliseconds,
            ...(CONCURRENCY ? { concurrency: CONCURRENCY } : {}),
          });
          console.log(`OK video ${inputProps.id}: ${width}x${height}@${fps} ${durationInFrames}f -> ${item.video} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
        }
      } catch (err) {
        failed++;
        console.error(`ERR ${inputProps.id ?? item.props}: ${err?.message ?? err}`);
      }
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
  process.exit(failed ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

// Render many PNG stills with one bundle (much faster than `npx remotion still` per frame).
//
// Usage (from video/, or via `python scripts/studio.py render-stills --project <slug> ...`):
//   node scripts/render-stills.mjs --jobs ../audit/jobs_before.json
//   node scripts/render-stills.mjs [--project hue-history] [--ep ep01] [--id ep01-cover[,ep02-cover]] [--only-status pending,qa_fail] [--state <file>] [--out-root <dir>]
//   (stills go to projects/<slug>/episodes/<epDir>/scenes/cover.png, scene_01.png, …)
//
// Jobs file: [{ "id": "<compositionId>", "frame": 0, "out": "../episodes/ep01/out/frames/x.png", "ep": "ep01", "scene": "cover" }]
// The state file is rewritten after EVERY finished still so a quota/crash stop can resume safely.
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { ENTRY_POINT, STUDIO_ROOT, bundleDir, makeArg, projectConfig, projectId, projectPath, publicDir, webpackOverride } from "./studio-env.mjs";

const args = process.argv.slice(2);
const arg = makeArg(args);
const PROJECT = projectId(arg("project"));
// --scale 2 draws a still at twice the size (then shrink it: smoother ink lines); default 1.
const SCALE = Number(arg("scale") ?? 1);
if (!(SCALE > 0 && SCALE <= 4)) throw new Error(`--scale must be between 0 and 4: ${arg("scale")}`);

const resolveFromCwd = (p) => (p ? path.resolve(process.cwd(), p) : null);

// Episode stills follow the id convention "<ep>-<scene>" (ep short names from project.config.json, aliases applied)
// and are written to <project>/episodes/<epDir>/scenes/: "<ep>-cover" → cover.png, "<ep>-sNN-…" → scene_NN.png.
// --out-root <dir> writes the same tree under another folder (golden regression without overwriting).
const cfg = projectConfig(PROJECT);
const aliases = cfg.episode_aliases ?? {};
const SHORT_TO_DIR = Object.fromEntries((cfg.episode_ids ?? []).map((d) => [aliases[d] ?? d, d]));
const EPISODES_ROOT = resolveFromCwd(arg("out-root")) ?? projectPath(PROJECT, "episodes");
export const stillOutFile = (episodesRoot, id) => {
  const m = /^([A-Za-z0-9_]+?)-(.+)$/.exec(id);
  if (!m || !(m[1] in SHORT_TO_DIR)) return null;
  const [, ep, rest] = m;
  const sn = /^s(\d\d)/.exec(rest);
  const file = rest === "cover" ? "cover.png" : sn ? `scene_${sn[1]}.png` : `${rest}.png`;
  return { ep, scene: rest, out: path.join(episodesRoot, SHORT_TO_DIR[ep], "scenes", file) };
};
const loadJobs = async (serveUrl) => {
  const jobsPath = resolveFromCwd(arg("jobs"));
  if (jobsPath) {
    return JSON.parse(fs.readFileSync(jobsPath, "utf8"));
  }
  const comps = await getCompositions(serveUrl, { inputProps: {} });
  return comps
    .map((c) => ({ c, o: stillOutFile(EPISODES_ROOT, c.id) }))
    .filter(({ c, o }) => o && c.durationInFrames === 1 && (c.defaultProps?.project ?? PROJECT) === PROJECT)
    .map(({ c, o }) => ({ id: c.id, frame: 0, out: o.out, ep: o.ep, scene: o.scene }));
};

const statePath = resolveFromCwd(arg("state"));
const readState = () => {
  if (!statePath || !fs.existsSync(statePath)) return { updated_at: null, scenes: {} };
  return JSON.parse(fs.readFileSync(statePath, "utf8"));
};
const writeState = (state) => {
  if (!statePath) return;
  state.updated_at = new Date().toISOString();
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", "utf8");
};

const main = async () => {
  console.log("Bundling...");
  const serveUrl = await bundle({
    outDir: bundleDir(),
    entryPoint: ENTRY_POINT,
    publicDir: publicDir(PROJECT),
    webpackOverride,
    onProgress: () => undefined,
  });
  let jobs = await loadJobs(serveUrl);
  const epFilter = arg("ep");
  if (epFilter) jobs = jobs.filter((j) => j.ep === epFilter);
  const idFilter = arg("id");
  if (idFilter) jobs = jobs.filter((j) => idFilter.split(",").includes(j.id));

  const state = readState();
  const onlyStatus = arg("only-status");
  if (onlyStatus) {
    const wanted = new Set(onlyStatus.split(","));
    jobs = jobs.filter((j) => wanted.has(state.scenes[j.id]?.status ?? "pending"));
  }
  if (jobs.length === 0) {
    console.log("Nothing to render.");
    return;
  }

  for (const j of jobs) {
    state.scenes[j.id] = { ...(state.scenes[j.id] ?? {}), ep: j.ep, scene: j.scene, file: path.relative(STUDIO_ROOT, path.resolve(j.out)).replaceAll("\\", "/"), status: state.scenes[j.id]?.status === "done" ? "pending" : (state.scenes[j.id]?.status ?? "pending") };
  }
  writeState(state);

  console.log(`Rendering ${jobs.length} still(s)...`);

  for (const job of jobs) {
    const started = Date.now();
    try {
      const composition = await selectComposition({ serveUrl, id: job.id, inputProps: {} });
      fs.mkdirSync(path.dirname(path.resolve(job.out)), { recursive: true });
      await renderStill({
        composition,
        serveUrl,
        output: path.resolve(job.out),
        frame: job.frame ?? 0,
        imageFormat: "png",
        scale: SCALE,
        overwrite: true,
        chromiumOptions: { gl: "angle" },
        timeoutInMilliseconds: 120000,
      });
      state.scenes[job.id] = { ...state.scenes[job.id], status: "done", error: null, rendered_at: new Date().toISOString() };
      console.log(`OK  ${job.id} -> ${job.out} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
    } catch (err) {
      state.scenes[job.id] = { ...state.scenes[job.id], status: "qa_fail", error: `RENDER_ERROR: ${String(err?.message ?? err).slice(0, 300)}` };
      console.error(`ERR ${job.id}: ${err?.message ?? err}`);
    }
    writeState(state);
  }
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

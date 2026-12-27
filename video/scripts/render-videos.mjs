// Render MP4 videos with one shared Remotion bundle.
//
// Usage (from video/, or via `python scripts/studio.py render --project <slug> ...`):
//   node scripts/render-videos.mjs [--project hue-history] --eps ep01,ep02,...  [--profile <id>] [--concurrency N] [--out-root <dir>]
//   node scripts/render-videos.mjs --ep bonus
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { ENTRY_POINT, episodeDirName, makeArg, projectConfig, projectId, projectPath, publicDir, studioConfig, webpackOverride } from "./studio-env.mjs";

const args = process.argv.slice(2);
const arg = makeArg(args);
const PROJECT = projectId(arg("project"));
// Default from config/studio.config.json (default_concurrency, chosen by `studio.py benchmark`); --concurrency overrides.
const CONCURRENCY = arg("concurrency") ? Number(arg("concurrency")) : (studioConfig().default_concurrency ?? null);
const CRF = arg("crf") ? Number(arg("crf")) : Number(process.env.STUDIO_CRF || 16);
const X264_PRESET = arg("preset") || process.env.STUDIO_X264_PRESET || "";
const OUT_ROOT = arg("out-root") ? path.resolve(process.cwd(), arg("out-root")) : null;
const parsePropsArg = (raw) => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);
  const resolved = path.resolve(process.cwd(), trimmed);
  if (fs.existsSync(resolved)) return JSON.parse(fs.readFileSync(resolved, "utf8"));
  throw new Error(`--props must be JSON string or existing JSON file: ${raw}`);
};
const EXTRA_PROPS = parsePropsArg(arg("props"));
const mergeProps = (defaults, extra) => {
  if (!extra) return {};
  const merged = { ...(defaults ?? {}), ...extra };
  if (extra.subtitle && defaults?.subtitle) {
    merged.subtitle = { ...defaults.subtitle, ...extra.subtitle };
  }
  return merged;
};
const PROJECT_EPS = new Set((projectConfig(PROJECT).episode_ids ?? []).map((d) => projectConfig(PROJECT).episode_aliases?.[d] ?? d));
// Multi-aspect: the project's default profile renders the base composition; other profiles render the
// "<videoId>-<profile-slug>" variants (registered by core/engine/StudioRoot from StudioProject.variants).
const slug = (s) => s.replace(/[^a-zA-Z0-9-]/g, "-");
const DEFAULT_PROFILE = projectConfig(PROJECT).default_profile;
const PROFILE = arg("profile", DEFAULT_PROFILE);
const VARIANT_SLUGS = (projectConfig(PROJECT).profiles ?? []).filter((p) => p !== DEFAULT_PROFILE).map(slug);
const matchesProfile = (id) =>
  PROFILE === DEFAULT_PROFILE ? !VARIANT_SLUGS.some((s) => id.endsWith(`-${s}`)) : id.endsWith(`-${slug(PROFILE)}`);
const outName = (ep) => (PROFILE === DEFAULT_PROFILE ? `${ep}_final_candidate.mp4` : `${ep}_final_candidate_${PROFILE}.mp4`);

const main = async () => {
  const epArg = arg("ep");
  const epsArg = arg("eps");
  const wanted = epArg
    ? new Set([epArg])
    : epsArg
      ? new Set(epsArg.split(",").map((s) => s.trim()).filter(Boolean))
      : null;

  console.log("Bundling video compositions...");
  const serveUrl = await bundle({
    entryPoint: ENTRY_POINT,
    publicDir: publicDir(PROJECT),
    webpackOverride,
    onProgress: () => undefined,
  });

  const comps = await getCompositions(serveUrl, { inputProps: {} });
  let videos = comps.filter((c) => c.durationInFrames > 1 && c.defaultProps?.ep && (c.defaultProps.project ?? PROJECT) === PROJECT && PROJECT_EPS.has(String(c.defaultProps.ep)) && matchesProfile(c.id));
  if (wanted) {
    videos = videos.filter((c) => wanted.has(String(c.defaultProps.ep)));
  }

  if (videos.length === 0) {
    console.log("No matching video compositions found.");
    return;
  }

  console.log(`Rendering ${videos.length} video(s)...`);
  for (const v of videos) {
    const ep = String(v.defaultProps.ep);
    const dirName = episodeDirName(PROJECT, ep);
    const epOverride = projectConfig(PROJECT).episode_overrides?.[dirName];
    const epProps = epOverride
      ? {
          ...(epOverride.show_subtitles !== undefined ? { showSubtitles: epOverride.show_subtitles } : {}),
          ...(epOverride.audio_enabled === false ? { voiceoverSrc: "" } : {}),
          ...(epOverride.subtitle ? { subtitle: epOverride.subtitle } : {}),
        }
      : null;
    const outPath = OUT_ROOT ? path.join(OUT_ROOT, outName(ep)) : path.join(projectPath(PROJECT, "episodes"), dirName, "out", outName(ep));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const started = Date.now();
    const mergedProps = mergeProps(mergeProps(v.defaultProps, epProps), EXTRA_PROPS);
    const comp = await selectComposition({ serveUrl, id: v.id, inputProps: mergedProps });
    let lastPct = -10;
    await renderMedia({
      composition: comp,
      serveUrl,
      inputProps: mergedProps,
      codec: "h264",
      imageFormat: "png",
      pixelFormat: "yuv420p",
      colorSpace: "bt709",
      audioCodec: "aac",
      crf: CRF,
      ...(X264_PRESET ? { x264Preset: X264_PRESET } : {}),
      audioBitrate: "192k",
      outputLocation: outPath,
      overwrite: true,
      chromiumOptions: { gl: "angle" },
      ...(CONCURRENCY ? { concurrency: CONCURRENCY } : {}),
      onProgress: ({ progress }) => {
        const pct = Math.floor(progress * 100);
        if (pct >= lastPct + 25) {
          lastPct = pct;
          process.stdout.write(`  ${ep} (${v.id}): ${pct}%\r`);
        }
      },
    });
    const durSec = ((Date.now() - started) / 1000).toFixed(1);
    const sizeMb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
    console.log(`OK  ${ep} (${v.id}, ${v.durationInFrames}f) -> ${outPath} [${sizeMb} MB, ${durSec}s]`);
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


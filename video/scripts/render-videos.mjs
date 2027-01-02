// Render MP4 videos with one shared Remotion bundle.
//
// Usage (from video/, or via `python scripts/studio.py render --project <slug> ...`):
//   node scripts/render-videos.mjs [--project hue-history] --eps ep01,ep02,...  [--profile <id>] [--concurrency N] [--out-root <dir>]
//   node scripts/render-videos.mjs --ep bonus
//
// Preview / check flags (without them the final render is unchanged: png frames, scale 1, gl angle):
//   --fast-preview       x264 "ultrafast" + jpeg frames + scale 0.45, written to <ep>_preview.mp4
//                        (--preset, --scale and --suffix still win)
//   --frames <ranges>    only these parts, joined in one file: frames "0-89,300-389" (end included),
//                        or times "12s-15s,1:05-1:08.5" (end excluded). Written to <ep>_frames.mp4 / <ep>_preview.mp4.
//   --gl <backend>       angle (default) | swangle | egl | swiftshader | vulkan | angle-egl
//   --log <level>        Remotion log level, e.g. verbose. Every flag also accepts --name=value.
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { ENTRY_POINT, bundleDir, episodeDirName, makeArg, projectConfig, projectId, projectPath, publicDir, studioConfig, webpackOverride } from "./studio-env.mjs";

// "--name=value" is the same as "--name value".
const args = process.argv.slice(2).flatMap((a) => {
  const m = /^(--[a-z0-9-]+)=(.*)$/s.exec(a);
  return m ? [m[1], m[2]] : [a];
});
const arg = makeArg(args);
const PROJECT = projectId(arg("project"));
// Default from config/studio.config.json (default_concurrency, chosen by `studio.py benchmark`); --concurrency overrides.
const CONCURRENCY = arg("concurrency") ? Number(arg("concurrency")) : (studioConfig().default_concurrency ?? null);
if (CONCURRENCY !== null && !(Number.isInteger(CONCURRENCY) && CONCURRENCY > 0)) throw new Error(`--concurrency must be a positive integer: ${arg("concurrency")}`);
const FAST_PREVIEW = args.includes("--fast-preview");
const FRAMES = arg("frames");
if (args.includes("--frames") && (!FRAMES || FRAMES.startsWith("--"))) throw new Error('--frames needs ranges, e.g. "0-89,300-389" or "12s-15s"');
const GL = arg("gl") || "angle";
const LOG_LEVEL = arg("log");
// Composition dimensions come from config/qa_profiles.json (720x1280 for 9:16 candidates); keep SCALE=1 so we don't double-scale.
const CRF = arg("crf") ? Number(arg("crf")) : Number(process.env.STUDIO_CRF || (FAST_PREVIEW ? 25 : 18));
const SCALE = arg("scale") ? Number(arg("scale")) : FAST_PREVIEW ? 0.45 : 1;
// A preview or a partial render must never replace the final candidate.
const SUFFIX = arg("suffix") || (FAST_PREVIEW ? "_preview" : FRAMES ? "_frames" : "");
const X264_PRESET = arg("preset") || (FAST_PREVIEW ? "ultrafast" : process.env.STUDIO_X264_PRESET || "");
const IMAGE_FORMAT = FAST_PREVIEW || SCALE < 1 || CRF >= 18 ? "jpeg" : "png";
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
const outName = (ep) => {
  if (SUFFIX) return PROFILE === DEFAULT_PROFILE ? `${ep}${SUFFIX}.mp4` : `${ep}${SUFFIX}_${PROFILE}.mp4`;
  return PROFILE === DEFAULT_PROFILE ? `${ep}_final_candidate.mp4` : `${ep}_final_candidate_${PROFILE}.mp4`;
};

/** "0-89,12s-15s,1:05-1:08" -> [[first, last], ...] (inclusive frames, sorted, inside the composition) */
const parseFrames = (raw, fps, duration) => {
  const point = (text) => {
    if (/^\d+$/.test(text)) return { frame: Number(text), time: false };
    const m = /^(?:(\d+):)?(\d+(?:\.\d+)?)s?$/.exec(text);
    if (!m) throw new Error(`--frames: cannot read "${text}"`);
    return { frame: Math.round((Number(m[1] ?? 0) * 60 + Number(m[2])) * fps), time: true };
  };
  const ranges = raw.split(",").map((s) => s.trim()).filter(Boolean).map((part) => {
    const ends = part.split("-").map((s) => s.trim());
    if (ends.length > 2) throw new Error(`--frames: cannot read "${part}"`);
    const a = point(ends[0]);
    const b = ends.length === 2 ? point(ends[1]) : { frame: a.frame, time: false };
    const last = Math.min(b.time ? b.frame - 1 : b.frame, duration - 1);
    if (a.frame > last) throw new Error(`--frames: "${part}" is empty or outside 0-${duration - 1}`);
    return [a.frame, last];
  }).sort((x, y) => x[0] - y[0]);
  if (ranges.length === 0) throw new Error("--frames: no range given");
  // Join ranges that touch or overlap, so no frame is rendered twice.
  return ranges.reduce((out, [a, b]) => {
    const prev = out[out.length - 1];
    if (prev && a <= prev[1] + 1) prev[1] = Math.max(prev[1], b);
    else out.push([a, b]);
    return out;
  }, []);
};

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
    outDir: bundleDir(),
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
    const previewProps = FAST_PREVIEW ? { previewFast: true, voiceoverSrc: "" } : null;
    const mergedProps = mergeProps(mergeProps(mergeProps(v.defaultProps, previewProps), epProps), EXTRA_PROPS);
    const comp = await selectComposition({ serveUrl, id: v.id, inputProps: mergedProps });
    const ranges = FRAMES ? parseFrames(FRAMES, comp.fps, comp.durationInFrames) : null;
    const frameCount = ranges ? ranges.reduce((n, [a, b]) => n + b - a + 1, 0) : comp.durationInFrames;
    let lastPct = -10;
    await renderMedia({
      composition: comp,
      serveUrl,
      inputProps: mergedProps,
      codec: "h264",
      imageFormat: IMAGE_FORMAT,
      ...(SCALE !== 1 ? { scale: SCALE } : {}),
      pixelFormat: "yuv420p",
      colorSpace: "bt709",
      audioCodec: "aac",
      crf: CRF,
      ...(X264_PRESET ? { x264Preset: X264_PRESET } : {}),
      audioBitrate: "192k",
      outputLocation: outPath,
      overwrite: true,
      chromiumOptions: { gl: GL },
      ...(ranges ? { frameRange: ranges.length === 1 ? ranges[0] : ranges } : {}),
      ...(LOG_LEVEL ? { logLevel: LOG_LEVEL } : {}),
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
    console.log(`OK  ${ep} (${v.id}, ${frameCount}f) -> ${outPath} [${sizeMb} MB, ${durSec}s]`);
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


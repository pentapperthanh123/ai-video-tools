// Studio engine environment shared by remotion.config.ts and the Node render scripts.
//
// video/ is the ENGINE HOST (node_modules, Remotion entry). Source code lives at the studio root:
//   core/ (engine, layout, captions, fonts…) · themes/ · packs/ · projects/<slug>/src
// Files outside video/ cannot find node_modules by walking up, so every bundler is told to
// resolve modules from video/node_modules first. Each project serves its OWN public dir
// (projects/<slug>/<paths.public>), chosen with --project or STUDIO_PROJECT.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// remotion.config.ts is compiled to CommonJS by the Remotion CLI, where import.meta.url is undefined:
// fall back to the CLI's cwd (always video/ — `npx remotion ...` runs from the engine host).
const metaUrl = import.meta?.url;
const here = metaUrl ? path.dirname(fileURLToPath(metaUrl)) : path.join(process.cwd(), "scripts");
export const VIDEO_ROOT = path.resolve(here, "..");
export const STUDIO_ROOT = path.resolve(VIDEO_ROOT, "..");
export const NODE_MODULES = path.join(VIDEO_ROOT, "node_modules");
export const ENTRY_POINT = path.join(VIDEO_ROOT, "src", "index.ts");

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

export const studioConfig = () => readJson(path.join(STUDIO_ROOT, "config", "studio.config.json"));

export const projectId = (explicit) => explicit || process.env.STUDIO_PROJECT || studioConfig().default_project;

export const projectRoot = (id) => path.join(STUDIO_ROOT, "projects", projectId(id));

export const projectConfig = (id) => readJson(path.join(projectRoot(id), "project.config.json"));

const DEFAULT_PATHS = { episodes: "episodes", public: "assets/public", dist: "dist_final", audit: "audit" };

/** Absolute path of a project path key (episodes, public, dist, audit…). */
export const projectPath = (id, key) => {
  const cfg = projectConfig(id);
  const rel = cfg.paths?.[key] ?? DEFAULT_PATHS[key];
  if (!rel) throw new Error(`Unknown project path key "${key}" for project ${projectId(id)}`);
  return path.join(projectRoot(id), rel);
};

export const publicDir = (id) => projectPath(id, "public");

/** Episode data folder for a composition short name (e.g. "bonus" -> "bonus_dau_thau_eiffel"). */
export const episodeDirName = (id, shortName) => {
  const aliases = projectConfig(id).episode_aliases ?? {};
  const hit = Object.entries(aliases).find(([, short]) => short === shortName);
  return hit ? hit[0] : shortName;
};

/** webpack/rspack override: resolve node_modules from the engine host for code outside video/. */
/** Import aliases shared by tsconfig paths, webpack/rspack and esbuild (inspect-geometry). */
export const ALIASES = {
  "@core": path.join(STUDIO_ROOT, "core"),
  "@themes": path.join(STUDIO_ROOT, "themes"),
  "@packs": path.join(STUDIO_ROOT, "packs"),
  "@projects": path.join(STUDIO_ROOT, "projects"),
};

export const webpackOverride = (config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: { ...((config.resolve && config.resolve.alias) || {}), ...ALIASES },
    modules: [NODE_MODULES, "node_modules", ...((config.resolve && config.resolve.modules) || []).filter((m) => m !== "node_modules")],
  },
});

/** CLI arg helper shared by the scripts. */
export const makeArg = (argv) => (name, fallback = null) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

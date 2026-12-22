// Bundles a small TS entry that imports core/ (esbuild, already hoisted by the workspace) and imports it in Node.
// The bundle goes to video/node_modules/.cache, so `external` packages resolve like in the engine host.
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE = join(ROOT, "video/node_modules/.cache/studio-core");

export const loadCore = async (contents) => {
  mkdirSync(CACHE, { recursive: true });
  const outfile = join(CACHE, `core-${process.pid}-${Date.now()}.mjs`);
  await build({
    stdin: { contents, resolveDir: ROOT, loader: "ts", sourcefile: "entry.ts" },
    bundle: true,
    outfile,
    format: "esm",
    platform: "node",
    target: "node18",
    jsx: "automatic",
    logLevel: "error",
    nodePaths: [join(ROOT, "video/node_modules")],
    alias: { "@core": join(ROOT, "core"), "@themes": join(ROOT, "themes"), "@packs": join(ROOT, "packs") },
    external: ["remotion", "@remotion/*", "react", "react-dom", "react/*", "zod", "three", "three/*", "@react-three/*"],
  });
  try {
    return await import(pathToFileURL(outfile).href);
  } finally {
    rmSync(outfile, { force: true });
  }
};

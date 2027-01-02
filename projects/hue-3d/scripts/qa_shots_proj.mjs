#!/usr/bin/env node
/**
 * 3D->2D screen-space projection QA for hue-3d episode SHOTS & COVER_SHOT.
 * Verifies every 3D Mèo Mệ actor stays well inside the 1080x1920 frame and clear of top/bottom UI safe zones.
 *
 * Usage:
 *   node projects/hue-3d/scripts/qa_shots_proj.mjs --ep ep03
 *   node projects/hue-3d/scripts/qa_shots_proj.mjs --all
 *   node projects/hue-3d/scripts/qa_shots_proj.mjs --ep ep03 --timeline   # only print {id,a,b} of every shot (used by kiem_tap.py)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(PROJECT_ROOT, "../..");
const VIDEO_PKG = path.join(REPO_ROOT, "video", "package.json");

const req = createRequire(VIDEO_PKG);
const threePkgDir = fs.realpathSync(path.join(REPO_ROOT, "video", "node_modules", "three"));
const threeModFile = path.join(threePkgDir, "build", "three.module.js");
let esbuild;
try {
  esbuild = req("esbuild");
} catch {
  const pnpmDir = path.join(REPO_ROOT, "node_modules", ".pnpm");
  const hit = fs.readdirSync(pnpmDir).find((d) => d.startsWith("esbuild@"));
  if (!hit) throw new Error("Cannot locate esbuild in node_modules");
  esbuild = req(path.join(pnpmDir, hit, "node_modules", "esbuild"));
}

const args = process.argv.slice(2);
const epIdx = args.indexOf("--ep");
const allMode = args.includes("--all");
const ALL_EPS = [...Array.from({ length: 12 }, (_, i) => `ep${String(i + 1).padStart(2, "0")}`), "bonus"];
const TARGET_EPS = allMode ? ALL_EPS : epIdx >= 0 && args[epIdx + 1] ? [args[epIdx + 1]] : ["ep03"];

const W = 1080;
const H = 1920;
const ASPECT = W / H;

async function bundleShots(epList) {
  const tmpOut = path.join(REPO_ROOT, "node_modules", ".cache", `hue3d_qa_shots_proj.${process.pid}.mjs`); // own file: several episodes may be checked at the same time
  fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
  const imports = epList
    .map(
      (ep, i) => `
    import * as ep_${i} from "./projects/hue-3d/src/episodes/${ep}/shots.ts";
    export const _ep_${i} = { ep: "${ep}", SHOTS: ep_${i}.SHOTS, COVER_SHOT: ep_${i}.COVER_SHOT };`,
    )
    .join("\n");
  const entryCode = `
    export { project, actorAt } from "./projects/hue-3d/src/three/spec.ts";
    ${imports}
    export const EP_LIST = [${epList.map((_, i) => `_ep_${i}`).join(", ")}];
  `;
  const stubPlugin = {
    name: "stub-react-remotion",
    setup(build) {
      build.onResolve({ filter: /^three$/ }, () => ({ path: pathToFileURL(threeModFile).href, external: true }));
      build.onResolve({ filter: /^three\// }, (a) => {
        const sub = a.path.slice("three/".length);
        const resolved = sub.endsWith(".js") ? path.join(threePkgDir, sub) : path.join(threePkgDir, sub + ".js");
        return { path: pathToFileURL(resolved).href, external: true };
      });
      build.onResolve({ filter: /^(react|react\/jsx-runtime|remotion|@remotion\/|@react-three\/|postprocessing|@core\/fonts$)/ }, (a) => ({
        path: a.path,
        namespace: "stub-ui",
      }));
      build.onLoad({ filter: /.*/, namespace: "stub-ui" }, (a) => {
        if (a.path === "postprocessing") {
          return {
            contents: `export class Pass {} export class Effect {} export const EffectAttribute = {}; export const BlendFunction = {}; export const KernelSize = {};`,
            loader: "js",
          };
        }
        if (a.path === "@core/fonts") {
          return { contents: `export const loadThemeFonts = () => ({ body: "", display: "", mono: "" });`, loader: "js" }; // positions only, no type
        }
        return {
          contents: `
            export const jsx = () => null; export const jsxs = () => null; export const Fragment = Symbol("Fragment");
            export const createContext = () => ({ Provider: () => null });
            export const useContext = () => 0;
            export const spring = () => 1;
            export const staticFile = (p) => p;
            export const useCurrentFrame = () => 0;
            export const useVideoConfig = () => ({ fps: 30, width: 1080, height: 1920, durationInFrames: 90 });
            export default {};
          `,
          loader: "js",
        };
      });
    },
  };
  await esbuild.build({
    stdin: { contents: entryCode, resolveDir: REPO_ROOT, loader: "ts" },
    bundle: true,
    platform: "node",
    format: "esm",
    outfile: tmpOut,
    alias: {
      "@projects": path.join(REPO_ROOT, "projects"),
      "@core": path.join(REPO_ROOT, "core"),
      "@themes": path.join(REPO_ROOT, "themes"),
    },
    plugins: [stubPlugin],
    logLevel: "silent",
  });
  try {
    return await import(pathToFileURL(tmpOut).href);
  } finally {
    fs.rmSync(tmpOut, { force: true });
  }
}

const mod = await bundleShots(TARGET_EPS);
const { project, actorAt, EP_LIST } = mod;
if (args.includes("--timeline")) {
  console.log(JSON.stringify(EP_LIST[0].SHOTS.map(({ id, a, b }) => ({ id, a, b }))));
  process.exit(0);
}
let errCount = 0;
let warnCount = 0;
let noMascot = 0;

function checkShot(ep, shot, isCover = false) {
  const mascots = (shot.cast ?? []).filter((a) => a.kind === "mascot");
  if (!mascots.length) {
    noMascot++; // normal: most scenes are played by people (phan_canh.json decides who is in them)
    return;
  }
  const dur = Math.max(0.1, shot.b - shot.a);
  const ts = isCover ? [shot.a] : [shot.a, shot.a + 0.15, shot.a + dur * 0.5, shot.b - 0.15, shot.b];
  for (const m of mascots) {
    const h = m.h ?? 2.6;
    let minX = Infinity, maxX = -Infinity, minYHead = Infinity, maxYFeet = -Infinity, offscreen = 0;
    for (const t of ts) {
      const base = actorAt(m, t)?.p; // walking, standing or riding the kite; null = off stage
      if (!base) continue;
      const top = [base[0], base[1] + h, base[2]];
      const pf = project(shot, t, base, ASPECT);
      const ph = project(shot, t, top, ASPECT);
      const fx = pf.x * W, fy = pf.y * H, hy = ph.y * H;
      minX = Math.min(minX, fx);
      maxX = Math.max(maxX, fx);
      minYHead = Math.min(minYHead, hy);
      maxYFeet = Math.max(maxYFeet, fy);
      if (!pf.visible || fx < 65 || fx > W - 65 || fy < 180 || hy > H - 140) {
        offscreen++;
        if (offscreen === 1) {
          console.log(
            `[ERROR] ${ep} | ${shot.id} | MASCOT_OFFSCREEN: at t=${t.toFixed(2)}s feet=(${Math.round(fx)}, ${Math.round(fy)}) head_y=${Math.round(hy)}`,
          );
          errCount++;
        }
      }
    }
    const pxH = maxYFeet - minYHead;
    if (offscreen === 0 && pxH < 85 && pxH > -1000) {
      console.log(`[WARN] ${ep} | ${shot.id} | MASCOT_TINY: projected height ${Math.round(pxH)}px < 85px`);
      warnCount++;
    } else if (offscreen === 0 && minX !== Infinity) {
      console.log(
        `[OK]   ${ep} | ${shot.id.padEnd(7)} | Mèo Mệ x=[${Math.round(minX)}..${Math.round(maxX)}] y=[${Math.round(minYHead)}..${Math.round(maxYFeet)}] (~${Math.round(pxH)}px)`,
      );
    }
  }
}

for (const { ep, SHOTS, COVER_SHOT } of EP_LIST) {
  for (const s of SHOTS) checkShot(ep, s, false);
  if (COVER_SHOT) checkShot(ep, COVER_SHOT, true);
}
console.log(`\nQA Shots Projection Summary: ${errCount} ERROR(s), ${warnCount} WARN(s), ${noMascot} shot(s) without Mèo Mệ -> ${errCount === 0 ? "PASS" : "FAIL"}`);
process.exit(errCount > 0 ? 1 : 0);

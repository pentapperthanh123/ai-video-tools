import { bundle } from "@remotion/bundler";
import { openBrowser } from "@remotion/renderer";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { ALIASES, NODE_MODULES, STUDIO_ROOT, VIDEO_ROOT, projectId, projectPath } from "./studio-env.mjs";

const videoRoot = VIDEO_ROOT;
const require = createRequire(import.meta.url);
const esbuild = require("esbuild");

const args = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const PROJECT = projectId(arg("project"));
const EP_FILTER = arg("ep", "ep01");
const OUT_PATH = path.resolve(process.cwd(), arg("out", path.join(projectPath(PROJECT, "audit"), `dom_geometry_${EP_FILTER}.json`)));

/**
 * Compiles a tiny server-free React DOM markup inspector for all compositions matching --ep
 * and evaluates actual getBoundingClientRect() in headless Chromium at 1080x1920.
 */
const main = async () => {
  // Build temporary entry that renders EP01_STILLS (or requested ep) via react-dom/server
  const epModule = EP_FILTER;
  const tmpDir = path.join(videoRoot, ".qa_tmp");
  fs.mkdirSync(tmpDir, { recursive: true });
  const entryTsx = path.join(tmpDir, "dump_entry.tsx");

  const code = `
import React from "react";
import ReactDOMServer from "react-dom/server";
import PROJECT from "@projects/${PROJECT}/src";
const EPISODES = PROJECT.episodes;
(globalThis as any).__QA_W__ = PROJECT.width;
(globalThis as any).__QA_H__ = PROJECT.height;
export const SIZE = { w: PROJECT.width, h: PROJECT.height };

declare global {
  interface Window {
    __STILLS_HTML__?: Array<{ id: string; label: string; html: string }>;
  }
}

const ep = EPISODES.find((e) => e.ep === ${JSON.stringify(epModule)});
if (!ep) throw new Error("Episode not found: " + ${JSON.stringify(epModule)});

export const rendered = ep.stills.map((s) => {
  const Comp = s.component;
  const html = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp));
  return { id: s.id, label: s.label, html };
});
`;
  fs.writeFileSync(entryTsx, code, "utf8");

  const outJs = path.join(tmpDir, "dump_bundle.cjs");
  // Stub @remotion/google-fonts and remotion staticFile/Img for fast Node markup dump
  const remotionStubPlugin = {
    name: "remotion-qa-stub",
    setup(build) {
      build.onResolve({ filter: /^@remotion\/google-fonts\// }, (args) => ({
        path: args.path,
        namespace: "google-fonts-stub",
      }));
      build.onLoad({ filter: /.*/, namespace: "google-fonts-stub" }, (args) => {
        const fam = args.path.includes("Baloo2") ? "Baloo 2, sans-serif" : args.path.includes("Lora") ? "Lora, serif" : args.path.includes("Inter") ? "Inter, sans-serif" : "Be Vietnam Pro, sans-serif";
        return {
          contents: `export const loadFont = () => ({ fontFamily: ${JSON.stringify(fam)} });
export const getInfo = () => ({ fontFamily: ${JSON.stringify(fam)}, subsets: ["latin", "latin-ext", "vietnamese"], fonts: { normal: Object.fromEntries(["100","200","300","400","500","600","700","800","900"].map((w) => [w, {}])) } });`,
          loader: "js",
        };
      });
      build.onResolve({ filter: /^remotion$/ }, () => ({
        path: "remotion",
        namespace: "remotion-stub",
      }));
      build.onLoad({ filter: /.*/, namespace: "remotion-stub" }, () => ({
        resolveDir: videoRoot,
        contents: `
import React from "react";
export const AbsoluteFill = ({ children, style, ...rest }) => React.createElement("div", { style: { position: "absolute", inset: 0, ...style }, ...rest }, children);
export const Img = ({ src, style, ...rest }) => React.createElement("img", { src, style, ...rest });
export const staticFile = (p) => p;
export const useCurrentFrame = () => 99999;
export const useVideoConfig = () => ({ fps: 30, width: globalThis.__QA_W__ ?? 1080, height: globalThis.__QA_H__ ?? 1920, durationInFrames: 1800 });
export const useDelayRender = () => ({ delayRender: () => 0, continueRender: () => undefined, cancelRender: () => undefined });
export const Sequence = ({ children }) => React.createElement(React.Fragment, null, children);
export const getRemotionEnvironment = () => ({ isStudio: false, isRendering: true });
export const interpolate = (v, i, o) => o[o.length - 1];
export const spring = () => 1;
export const Easing = { out: () => (x) => x, cubic: (x) => x };
`,
        loader: "js",
      }));
    },
  };

  await esbuild.build({
    entryPoints: [entryTsx],
    bundle: true,
    platform: "node",
    format: "cjs",
    outfile: outJs,
    plugins: [remotionStubPlugin],
    alias: ALIASES,
    nodePaths: [NODE_MODULES],
    loader: { ".json": "json" },
    jsx: "automatic",
    logLevel: "silent",
  });

  const mod = require(outJs);
  const stills = mod.rendered;
  const SIZE = mod.SIZE;

  const browser = await openBrowser("chrome");
  const results = [];
  try {
    const page = await browser.newPage({
      logLevel: "error",
      indent: false,
      pageIndex: 0,
      onBrowserLog: () => {},
      onLog: () => {},
    });
    await page.setViewport({ width: SIZE.w, height: SIZE.h, deviceScaleFactor: 1 });

    for (const st of stills) {
      const htmlDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body { margin: 0; padding: 0; width: ${SIZE.w}px; height: ${SIZE.h}px; overflow: hidden; background: #F5EFE6; font-family: "Be Vietnam Pro", "Segoe UI", sans-serif; }
  * { box-sizing: border-box; }
</style>
</head>
<body>
  <div id="root" style="position:relative;width:${SIZE.w}px;height:${SIZE.h}px;">${st.html}</div>
</body>
</html>`;
      await page.evaluate(async (doc) => {
        document.open();
        document.write(doc);
        document.close();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, htmlDoc);

      const geom = await page.evaluate((SIZE) => {
        const panel = document.querySelector('[data-panel-root="true"]');
        const header = document.querySelector('[data-layer-type="header_box"]');
        const pr = panel ? panel.getBoundingClientRect() : { left: 0, top: 0, width: SIZE.w, height: SIZE.h };
        const idOf = (el, fallback) => el.getAttribute("data-qa-id") || el.getAttribute("data-id") || fallback;
        const roundRect = (el) => {
          const r = el.getBoundingClientRect();
          return {
            x: Math.round(r.left - pr.left),
            y: Math.round(r.top - pr.top),
            w: Math.round(r.width),
            h: Math.round(r.height),
          };
        };

        const elements = [];
        document.querySelectorAll("[data-layer-type]").forEach((el) => {
          const lt = el.getAttribute("data-layer-type");
          if (lt === "sky_bg" || lt === "river" || lt === "horizon") {
            const box = roundRect(el);
            elements.push({
              layer_type: lt,
              id: idOf(el, lt),
              bbox: box,
              horizon_y: el.getAttribute("data-horizon-y") ? Number(el.getAttribute("data-horizon-y")) : undefined,
              river_y: el.getAttribute("data-river-y") ? Number(el.getAttribute("data-river-y")) : undefined,
              landmarks: el.getAttribute("data-landmarks") ? el.getAttribute("data-landmarks").split(",").filter(Boolean) : undefined,
              excluded_landmarks: el.getAttribute("data-excluded-landmarks")
                ? el.getAttribute("data-excluded-landmarks").split(",").filter(Boolean)
                : undefined,
            });
            return;
          }
          if (lt === "cloud") {
            const x = Number(el.getAttribute("data-x"));
            const y = Number(el.getAttribute("data-y"));
            const w = Number(el.getAttribute("data-w"));
            const h = Number(el.getAttribute("data-h"));
            elements.push({
              layer_type: "cloud",
              id: idOf(el, "cloud"),
              bbox: Number.isFinite(w) && w > 0 ? { x, y, w, h } : roundRect(el),
            });
            return;
          }
          if (lt === "bridge_system" || lt === "span_connector") {
            const attrH = el.getAttribute("data-bridge-height");
            const attrTop = el.getAttribute("data-bridge-top");
            const box = Number.isFinite(Number(attrH))
              ? {
                  x: Number(el.getAttribute("data-x") ?? 0),
                  y: Number(attrTop ?? 0),
                  w: Number(el.getAttribute("data-w") ?? pr.width),
                  h: Number(attrH),
                }
              : roundRect(el);
            elements.push({
              layer_type: "span_connector",
              id: idOf(el, "span"),
              bridge_type: el.getAttribute("data-bridge-type") || el.getAttribute("data-span-type") || "span",
              perspective: el.getAttribute("data-perspective") || "side",
              left_abutment: Number(el.getAttribute("data-left-abutment")),
              right_abutment_end: Number(el.getAttribute("data-right-abutment-end")),
              stage_width: Number(el.getAttribute("data-stage-width") || pr.width),
              horizon_y: Number(el.getAttribute("data-horizon-y")),
              bbox: box,
            });
            return;
          }
          if (lt === "mascot" || lt === "actor") {
            const box = roundRect(el);
            elements.push({
              layer_type: "actor",
              id: idOf(el, "actor"),
              parent_id: el.getAttribute("data-parent-id") || null,
              anchor_mode: el.getAttribute("data-anchor-mode") || null,
              surface: el.getAttribute("data-surface") || null,
              ground_y: el.getAttribute("data-ground-y") ? Number(el.getAttribute("data-ground-y")) : null,
              foot_y: el.getAttribute("data-foot-y") ? Number(el.getAttribute("data-foot-y")) : box.y + box.h,
              river_y: el.getAttribute("data-river-y") ? Number(el.getAttribute("data-river-y")) : null,
              boat_id: el.getAttribute("data-boat-id") || null,
              bbox: box,
            });
            return;
          }
          if (lt === "ui_card" || lt === "ui_pill" || lt === "caption") {
            const box = roundRect(el);
            if (box.w <= 0 || box.h <= 0) return;
            const textBox = el.querySelector('[data-card-body="true"]') || el;
            const citationEntity = el.getAttribute("data-citation-entity");
            const txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200);
            elements.push({
              layer_type: lt,
              id: idOf(el, `${lt}-${elements.length}`),
              parent_id: el.getAttribute("data-parent-id") || null,
              text_excerpt: txt,
              text_overflow: textBox.scrollWidth > textBox.clientWidth + 4,
              citation: citationEntity
                ? {
                    entity_id: citationEntity,
                    full_name: el.getAttribute("data-citation-name") || "",
                    role_subtitle: el.getAttribute("data-citation-subtitle") || "",
                    avatar_type: el.getAttribute("data-avatar-type") || "",
                    avatar_license: el.getAttribute("data-avatar-license") || "",
                    avatar_source: el.getAttribute("data-avatar-source") || "",
                    has_avatar: el.getAttribute("data-has-avatar") === "true",
                  }
                : null,
              bbox: box,
            });
            return;
          }
        });

        // Also catch unanchored legacy bridges / mascots / raw Clouds
        const rawBridges = Array.from(document.querySelectorAll("svg[data-bridge-id]")).map((b) => ({
          id: b.getAttribute("data-bridge-id"),
          left_abutment: Number(b.getAttribute("data-left-abutment")),
          right_abutment_end: Number(b.getAttribute("data-right-abutment-end")),
        }));

        return {
          has_header: Boolean(header && header.getBoundingClientRect().height > 100),
          canvas_size: { w: SIZE.w, h: SIZE.h },
          panel_box: {
            x: Math.round(pr.left),
            y: Math.round(pr.top),
            w: Math.round(pr.width),
            h: Math.round(pr.height),
          },
          elements,
          raw_bridges: rawBridges,
        };
      }, SIZE);

      results.push({ id: st.id, label: st.label, ...geom });
    }
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify({ project: PROJECT, ep: EP_FILTER, canvas_size: SIZE, scenes: results }, null, 2) + "\n", "utf8");
  console.log(`Inspected ${results.length} scenes -> ${OUT_PATH}`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


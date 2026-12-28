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

const markup = (Comp: React.FC, frame?: number) => {
  (globalThis as any).__QA_FRAME__ = frame;
  return ReactDOMServer.renderToStaticMarkup(React.createElement(Comp));
};
const textOf = (html: string) => html.replace(/<[^>]+>/g, "|").replace(/[|\\s]+/g, " ").trim();
const STEP = 10;

export const rendered = ep.stills.flatMap((s) => {
  const html = markup(s.component);
  if (html.includes("data-layer-type")) return [{ id: s.id, label: s.label, html }];
  // Untagged scene (3D episodes): its text comes and goes inside one long still, so sample the whole window and keep
  // the first, middle and last sample of every distinct set of texts.
  const shot = ep.timeline?.find((q) => q.id === s.id);
  if (!shot || shot.dur <= 1) return [{ id: s.id, label: s.label, html: markup(s.component, 0), untagged: true }];
  const runs: Array<{ key: string; items: Array<{ frame: number; html: string }> }> = [];
  for (let f = 1; f < shot.dur; f += STEP) {
    const h = markup(s.component, f), key = textOf(h), last = runs[runs.length - 1];
    if (last && last.key === key) last.items.push({ frame: f, html: h });
    else runs.push({ key, items: [{ frame: f, html: h }] });
  }
  return runs.flatMap(({ items }) => [...new Set([0, items.length >> 1, items.length - 1])].map((i) => ({
    id: s.id + "@" + items[i].frame, label: s.label + " · " + (items[i].frame / PROJECT.fps).toFixed(1) + " s", html: items[i].html, untagged: true,
  })));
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
        const fam = args.path.includes("Baloo2") ? '"Baloo 2", sans-serif' : args.path.includes("Lora") ? "Lora, serif" : args.path.includes("Inter") ? "Inter, sans-serif" : '"Be Vietnam Pro", sans-serif';
        return {
          contents: `export const loadFont = () => ({ fontFamily: ${JSON.stringify(fam)} });
export const getInfo = () => ({ fontFamily: ${JSON.stringify(fam)}, subsets: ["latin", "latin-ext", "vietnamese"], fonts: { normal: Object.fromEntries(["100","200","300","400","500","600","700","800","900"].map((w) => [w, {}])) } });`,
          loader: "js",
        };
      });
      // WebGL never runs here: the canvas is an empty box, only the HTML layer over it is measured.
      build.onResolve({ filter: /^@remotion\/three$/ }, () => ({ path: "@remotion/three", namespace: "three-canvas-stub" }));
      build.onLoad({ filter: /.*/, namespace: "three-canvas-stub" }, () => ({ contents: "export const ThreeCanvas = () => null;", loader: "js" }));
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
export const useCurrentFrame = () => globalThis.__QA_FRAME__ ?? 99999;
export const useVideoConfig = () => ({ fps: 30, width: globalThis.__QA_W__ ?? 1080, height: globalThis.__QA_H__ ?? 1920, durationInFrames: 1800 });
export const useDelayRender = () => ({ delayRender: () => 0, continueRender: () => undefined, cancelRender: () => undefined });
export const delayRender = () => 0;
export const continueRender = () => undefined;
export const cancelRender = (e) => { throw e; };
export const Html5Audio = () => null;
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

  // 3D modules paint canvas textures while they load; nothing of it is measured, so any call on this document is a no-op.
  const inert = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? undefined : inert), apply: () => inert, construct: () => inert, set: () => true });
  globalThis.document ??= inert;
  const mod = require(outJs);
  const stills = mod.rendered;
  const SIZE = mod.SIZE;

  // Untagged scenes are judged on text boxes alone, so they need the real glyph widths.
  const FONT_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Be+Vietnam+Pro:wght@700;800&display=block" />';
  let fontsMissing = false;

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
${st.untagged ? FONT_LINK : ""}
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

      if (st.untagged) {
        const loaded = await page.evaluate(async () => {
          const link = document.querySelector('link[rel="stylesheet"]');
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          if (link && !link.sheet) await Promise.race([new Promise((r) => { link.onload = r; link.onerror = r; }), wait(8000)]);
          const got = await Promise.race([Promise.all(['800 40px "Baloo 2"', '800 40px "Be Vietnam Pro"'].map((f) => document.fonts.load(f, "Ổ khóa"))), wait(8000)]).catch(() => null);
          return Boolean(got && got.every((g) => g.length > 0));
        });
        fontsMissing ||= !loaded;
        const elements = await page.evaluate((SIZE) => {
          const text = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
          const abs = Array.from(document.querySelectorAll("#root div")).filter((el) => el.style.position === "absolute");
          const blocks = abs.filter((el) => text(el) && !abs.some((o) => o !== el && el.contains(o) && text(o)));
          // thin bars (progress line) carry no text but labels must not touch them
          const bars = abs.filter((el) => !text(el) && el.offsetHeight <= 24 && el.offsetWidth > 100 && !blocks.some((b) => b.contains(el)) && !abs.some((o) => o !== el && o.contains(el) && o.offsetHeight <= 24));
          const seen = (el) => { let o = 1; for (let e = el; e && e.id !== "root"; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o > 0.5; };
          // text painted onto a surface of the 3D scene (perspective transform) belongs to the picture, not to the UI
          const flat = (el) => { for (let e = el; e && e.id !== "root"; e = e.parentElement) if (!new DOMMatrix(getComputedStyle(e).transform).is2D) return false; return true; };
          return [...blocks, ...bars].filter((el) => seen(el) && flat(el)).map((el, i) => {
            // size without the tilt: a rotated label's bounding rect is taller than the label itself
            const r = el.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform), k = Math.hypot(m.a, m.b) || 1;
            const w = el.offsetWidth * k, h = el.offsetHeight * k, t = text(el);
            return {
              layer_type: "ui_pill", id: t ? t.slice(0, 40) : `bar-${i}`, parent_id: null, text_excerpt: t.slice(0, 200),
              text_overflow: Boolean(t) && el.scrollWidth > el.clientWidth + 4, citation: null,
              bbox: { x: Math.round((r.left + r.right - w) / 2), y: Math.round((r.top + r.bottom - h) / 2), w: Math.round(w), h: Math.round(h) },
            };
          }).filter((e) => e.bbox.w > 0 && e.bbox.h > 0 && e.bbox.w < SIZE.w * 1.5);
        }, SIZE);
        results.push({ id: st.id, label: st.label, untagged: true, has_header: false, canvas_size: SIZE, panel_box: { x: 0, y: 0, ...SIZE }, elements, raw_bridges: [] });
        continue;
      }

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

  if (fontsMissing) console.warn("WARN: web fonts did not load, text widths are approximate.");
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify({ project: PROJECT, ep: EP_FILTER, canvas_size: SIZE, scenes: results }, null, 2) + "\n", "utf8");
  console.log(`Inspected ${results.length} scenes -> ${OUT_PATH}`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


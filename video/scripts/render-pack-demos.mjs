// Render 5 pack demo videos (540x960, 30fps, 6s H.264) into packs/<packId>/demo.mp4
// Bundles once via @remotion/bundler, then renders all 5 compositions cleanly.
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { ENTRY_POINT, STUDIO_ROOT, bundleDir, publicDir, webpackOverride } from "./studio-env.mjs";

const PACK_DEMOS = [
  { id: "PackDemo-audio-visualizer", packId: "audio-visualizer" },
  { id: "PackDemo-cartoon-3d-story", packId: "cartoon-3d-story" },
  { id: "PackDemo-code-walkthrough", packId: "code-walkthrough" },
  { id: "PackDemo-comic-explainer", packId: "comic-explainer" },
  { id: "PackDemo-data-charts", packId: "data-charts" },
  { id: "PackDemo-kinetic-captions", packId: "kinetic-captions" },
  { id: "PackDemo-map-story", packId: "map-story" },
  { id: "PackDemo-three-showcase", packId: "three-showcase" },
  { id: "PackDemo-transitions-kit", packId: "transitions-kit" },
];

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(",").filter(Boolean)) : null;
const targets = onlySet ? PACK_DEMOS.filter((d) => onlySet.has(d.packId)) : PACK_DEMOS;

const main = async () => {
  console.log(`[pack-demos] Bundling ${ENTRY_POINT}...`);
  const serveUrl = await bundle({
    outDir: bundleDir(),
    entryPoint: ENTRY_POINT,
    publicDir: publicDir(),
    webpackOverride,
  });

  const chromiumOptions = { gl: "angle" };

  for (const target of targets) {
    const outPath = path.join(STUDIO_ROOT, "packs", target.packId, "demo.mp4");
    console.log(`[pack-demos] Rendering ${target.id} -> ${outPath}`);
    const composition = await selectComposition({
      serveUrl,
      id: target.id,
      chromiumOptions,
    });
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      pixelFormat: "yuv420p",
      scale: 0.5, // 540x960 crisp preview, fast render & small file size
      crf: 24,
      outputLocation: outPath,
      chromiumOptions,
      overwrite: true,
    });
    console.log(`[pack-demos] Done: ${target.packId}/demo.mp4`);
  }
  console.log("[pack-demos] All demos rendered successfully!");
};

main().catch((err) => {
  console.error("[pack-demos] FAILED:", err);
  process.exit(1);
});

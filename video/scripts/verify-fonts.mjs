// Gate: every theme's fonts exist in the registry with the requested weights + subsets (incl. "vietnamese").
// Bundles themes/ + core/fonts with esbuild (same aliases as the studio) and runs verifyFont() in Node.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { ALIASES, NODE_MODULES, VIDEO_ROOT } from "./studio-env.mjs";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");
const tmp = path.join(VIDEO_ROOT, ".qa_tmp");
fs.mkdirSync(tmp, { recursive: true });
const entry = path.join(tmp, "verify_fonts_entry.ts");
fs.writeFileSync(
  entry,
  `import { THEMES } from "@themes/index";
import { verifyFont } from "@core/fonts";
export const report = Object.values(THEMES).map((t) => {
  const ty = t.typography;
  const checks = [
    [ty.bodyFont, ty.bodyWeights, ty.subsets],
    [ty.displayFont, ty.displayWeights, ty.displaySubsets ?? ty.subsets],
    [ty.monoFont, ["400", "700"], ty.subsets],
  ];
  return { theme: t.id, fonts: checks.map(([k, w, s]) => ({ key: k, weights: w, subsets: s, vietnamese: s.includes("vietnamese"), problems: verifyFont(k, w, s) })) };
});
`,
  "utf8",
);
const out = path.join(tmp, "verify_fonts.cjs");
await esbuild.build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: out, alias: ALIASES, nodePaths: [NODE_MODULES], logLevel: "error" });
const { report } = require(out);
fs.rmSync(tmp, { recursive: true, force: true });
let bad = 0;
for (const r of report) {
  for (const f of r.fonts) {
    const ok = f.vietnamese && f.problems.length === 0;
    if (!ok) bad++;
    console.log(`${ok ? "OK  " : "FAIL"} ${r.theme.padEnd(20)} ${f.key.padEnd(14)} w=${f.weights.join(",")} subsets=${f.subsets.join(",")} ${f.problems.join("; ")}`);
  }
}
process.exit(bad ? 1 : 0);

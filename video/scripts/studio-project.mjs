// Open Remotion Studio on one project's public dir (Windows-safe, no cross-env needed).
//   npm run studio -- hue-3d        (from video/)
// Every project's compositions are listed, but only the chosen project's assets/public is served:
// open a project's compositions with that project selected (3D episodes need --  hue-3d).
import { spawn } from "node:child_process";
import { projectConfig } from "./studio-env.mjs";

const slug = process.argv[2] || process.env.STUDIO_PROJECT;
if (!slug) {
  console.error("usage: npm run studio -- <project-slug>   (e.g. hue-history, hue-3d)");
  process.exit(2);
}
projectConfig(slug); // throws early if projects/<slug>/project.config.json is missing
console.log(`Remotion Studio -> project ${slug} (public dir of projects/${slug})`);
const child = spawn("npx", ["remotion", "studio", ...process.argv.slice(3)], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, STUDIO_PROJECT: slug },
});
child.on("exit", (code) => process.exit(code ?? 0));

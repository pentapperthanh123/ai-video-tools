// Open Remotion Studio on one project's public dir (Windows-safe, no cross-env needed).
//   pnpm studio -- hue-3d           (from workspace root)
//   pnpm --filter video run studio -- hue-3d
// Every project's compositions are listed, but only the chosen project's assets/public is served:
// open a project's compositions with that project selected (3D episodes need -- hue-3d).
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { VIDEO_ROOT, projectConfig } from "./studio-env.mjs";

const slug = process.argv[2] || process.env.STUDIO_PROJECT;
if (!slug) {
  console.error("usage: pnpm studio -- <project-slug>   (e.g. hue-history, hue-3d)");
  process.exit(2);
}
projectConfig(slug); // throws early if projects/<slug>/project.config.json is missing
console.log(`Remotion Studio -> project ${slug} (public dir of projects/${slug})`);

const cliEntry = path.join(VIDEO_ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js");
const extraArgs = process.argv.slice(3);
const useLocalCli = fs.existsSync(cliEntry);
const child = useLocalCli
  ? spawn(process.execPath, [cliEntry, "studio", ...extraArgs], {
      cwd: VIDEO_ROOT,
      stdio: "inherit",
      env: { ...process.env, STUDIO_PROJECT: slug },
    })
  : spawn("pnpm", ["exec", "remotion", "studio", ...extraArgs], {
      cwd: VIDEO_ROOT,
      stdio: "inherit",
      shell: process.platform === "win32",
      env: { ...process.env, STUDIO_PROJECT: slug },
    });
child.on("exit", (code) => process.exit(code ?? 0));

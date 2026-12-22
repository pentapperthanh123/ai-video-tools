import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const portalPort = process.env.PORTAL_PORT || "4173";
const viteCli = path.join(ROOT, "apps", "portal", "node_modules", "vite", "bin", "vite.js");

console.log(`Starting Studio Admin Portal: http://127.0.0.1:${portalPort}`);

const child = spawn(process.execPath, [viteCli, "--host", "127.0.0.1", "--port", portalPort], {
  cwd: path.join(ROOT, "apps", "portal"),
  env: process.env,
  shell: false,
  stdio: "inherit",
});

const shutdown = () => {
  if (child.exitCode !== null) return;
  if (process.platform === "win32" && child.pid) {
    spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
child.on("exit", (code) => process.exit(code ?? 0));

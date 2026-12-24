/**
 * Máy chủ giọng đọc (apps/voice, VieNeu-TTS).
 *   pnpm voice                 cài môi trường nếu chưa có rồi chạy
 *   pnpm voice --precision int8
 *   pnpm voice:setup           chỉ cài môi trường
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "apps", "voice");
const PY = path.join(DIR, ".venv", ...(process.platform === "win32" ? ["Scripts", "python.exe"] : ["bin", "python"]));
const args = process.argv.slice(2);
const setupOnly = args[0] === "--setup";
const run = (cmd, argv) => spawnSync(cmd, argv, { cwd: DIR, stdio: "inherit", shell: false, env: { ...process.env, PYTHONIOENCODING: "utf-8" } });

if (setupOnly || !fs.existsSync(PY)) {
  console.log("Cài môi trường giọng đọc vào apps/voice/.venv (khoảng 500 MB)...");
  const r = run("uv", ["sync", "--project", DIR, "--locked"]);
  if (r.error?.code === "ENOENT") {
    console.error("Chưa có `uv`. Cài theo https://docs.astral.sh/uv/getting-started/installation/ rồi chạy lại.");
    process.exit(1);
  }
  if (r.status !== 0) process.exit(r.status ?? 1);
  if (setupOnly) process.exit(0);
}
process.exit(run(PY, ["voice_server.py", ...args]).status ?? 0);

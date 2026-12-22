import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createPortalApiHandler } from "./api-router.mjs";
import { MIME_TYPES, PORTAL_ROOT, safeResolveUnder } from "./security.mjs";

const PORT = Number.parseInt(process.env.PORT ?? "4173", 10);
const HOST = process.env.HOST ?? "127.0.0.1";
const DIST_DIR = path.join(PORTAL_ROOT, "dist");

const apiHandler = createPortalApiHandler();

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url ?? "/", `http://${HOST}:${PORT}`);
  if (urlObj.pathname.startsWith("/api/")) {
    await apiHandler(req, res);
    return;
  }

  if (!fs.existsSync(DIST_DIR)) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Portal build not found. Run `pnpm portal:build` first.");
    return;
  }

  const rel = decodeURIComponent(urlObj.pathname).replace(/^\/+/, "") || "index.html";
  const resolved = safeResolveUnder(DIST_DIR, rel);
  const filePath = resolved && fs.existsSync(resolved) && fs.statSync(resolved).isFile() ? resolved : path.join(DIST_DIR, "index.html");
  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader("Content-Type", MIME_TYPES[ext] ?? "application/octet-stream");
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Studio Portal running at http://${HOST}:${PORT}`);
});

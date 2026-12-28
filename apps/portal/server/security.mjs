import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream";
import { fileURLToPath } from "node:url";
import { ALLOWED_MEDIA_EXTS, ALLOWED_MEDIA_PREFIXES, HTTP_STATUS, MIME_TYPES } from "./constants.mjs";

export { MIME_TYPES };

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PORTAL_ROOT = path.resolve(HERE, "..");
export const STUDIO_ROOT = path.resolve(PORTAL_ROOT, "..", "..");

export const SLUG_RE = /^[a-z0-9_-]+$/;
export const EP_RE = /^[a-zA-Z0-9_-]+$/;

export const isSafeSlug = (value) => typeof value === "string" && SLUG_RE.test(value);
export const isSafeEp = (value) => typeof value === "string" && EP_RE.test(value);

/** Resolve a relative path under baseDir and reject any traversal outside baseDir. */
export const safeResolveUnder = (baseDir, relPath) => {
  const base = path.resolve(baseDir);
  const target = path.resolve(base, relPath);
  const rel = path.relative(base, target);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }
  return target;
};

/** Resolve an existing media file safely under allowed roots inside a project. */
export const resolveProjectMedia = (projectSlug, relPath) => {
  if (!isSafeSlug(projectSlug)) return null;
  const normalized = relPath.replaceAll("\\", "/").replace(/^\/+/, "");
  const projectDir = path.join(STUDIO_ROOT, "projects", projectSlug);
  if (!fs.existsSync(projectDir)) return null;
  const candidate = safeResolveUnder(projectDir, normalized);
  if (!candidate || !fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) return null;
  if (!ALLOWED_MEDIA_PREFIXES.some((p) => normalized.startsWith(p))) return null;
  const ext = path.extname(candidate).toLowerCase();
  if (!ALLOWED_MEDIA_EXTS.has(ext)) return null;
  return candidate;
};

/** Resolve an existing pack demo video at packs/<packId>/demo.mp4 safely. */
export const resolvePackDemo = (packId) => {
  if (!isSafeSlug(packId)) return null;
  const packsDir = path.join(STUDIO_ROOT, "packs");
  const candidate = safeResolveUnder(packsDir, `${packId}/demo.mp4`);
  if (!candidate || !fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) return null;
  return candidate;
};

export const readJsonBody = (req, maxBytes = 1024 * 1024) =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });

export const sendJson = (res, status, data) => {
  const payload = JSON.stringify(data);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Length", Buffer.byteLength(payload));
  res.end(payload);
};

/** `pipe` không đóng file khi trình duyệt ngắt giữa chừng; trên Windows file còn mở thì lần render sau không ghi đè được. */
const sendFile = (res, filePath, options) => pipeline(fs.createReadStream(filePath, options), res, () => {});

export const streamFileWithRange = (req, res, filePath) => {
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
  const range = req.headers.range;

  res.setHeader("Content-Type", contentType);
  res.setHeader("Accept-Ranges", "bytes");

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.statusCode = HTTP_STATUS.RANGE_NOT_SATISFIABLE;
      res.setHeader("Content-Range", `bytes */${stat.size}`);
      res.end();
      return;
    }
    const start = match[1] ? Number.parseInt(match[1], 10) : 0;
    const end = match[2] ? Math.min(Number.parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= stat.size) {
      res.statusCode = HTTP_STATUS.RANGE_NOT_SATISFIABLE;
      res.setHeader("Content-Range", `bytes */${stat.size}`);
      res.end();
      return;
    }
    res.statusCode = HTTP_STATUS.PARTIAL_CONTENT;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
    res.setHeader("Content-Length", end - start + 1);
    sendFile(res, filePath, { start, end });
    return;
  }

  res.statusCode = HTTP_STATUS.OK;
  res.setHeader("Content-Length", stat.size);
  sendFile(res, filePath);
};

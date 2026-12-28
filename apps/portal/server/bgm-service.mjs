import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { HTTP_STATUS } from "./constants.mjs";
import { STUDIO_ROOT, isSafeSlug, safeResolveUnder } from "./security.mjs";

const MAX_BGM_BYTES = 30 * 1024 * 1024;
const ALLOWED_EXTS = new Set([".mp3", ".wav", ".m4a", ".ogg", ".flac"]);
const VALID_MODES = new Set(["series", "library", "custom", "off"]);

const fail = (message, status = HTTP_STATUS.BAD_REQUEST) => Object.assign(new Error(message), { status });

const getBgmRoot = (slug) => {
  const projectDir = path.join(STUDIO_ROOT, "projects", slug);
  if (!isSafeSlug(slug) || !fs.existsSync(projectDir)) return null;
  return path.join(projectDir, "assets", "audio", "library", "bgm");
};

const readSourcesMeta = (slug) => {
  const p = path.join(STUDIO_ROOT, "projects", slug, "assets", "audio", "sources_audio.json");
  try {
    const raw = JSON.parse(fs.readFileSync(p, "utf8"));
    const map = new Map();
    for (const a of Array.isArray(raw?.assets) ? raw.assets : []) {
      if (a?.id) map.set(String(a.id), a);
    }
    return map;
  } catch {
    return new Map();
  }
};

/** Liệt kê toàn bộ file BGM trong thư viện + file custom đã import của project. */
export const listProjectBgmTracks = (slug) => {
  const bgmRoot = getBgmRoot(slug);
  if (!bgmRoot || !fs.existsSync(bgmRoot)) return [];
  const metaMap = readSourcesMeta(slug);
  const tracks = [];

  const scan = (dir, source) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_EXTS.has(ext)) continue;
      const full = path.join(dir, entry.name);
      const stat = fs.statSync(full);
      const rel = path.relative(bgmRoot, full).replaceAll("\\", "/");
      const id = path.basename(entry.name, ext);
      const meta = metaMap.get(id);
      tracks.push({
        id,
        name: entry.name,
        relPath: rel,
        source,
        sizeBytes: stat.size,
        durationSec: typeof meta?.duration_s === "number" ? meta.duration_s : null,
        license: meta?.license ?? (source === "custom" ? "Tải lên thủ công" : null),
        note: meta?.used_in_scene ?? null,
        modifiedAt: stat.mtime.toISOString(),
      });
    }
  };

  scan(bgmRoot, "library");
  scan(path.join(bgmRoot, "custom"), "custom");

  return tracks.sort((a, b) => {
    if (a.source !== b.source) return a.source === "custom" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
};

/** Giải đường dẫn an toàn cho preview BGM (/api/projects/:slug/bgm/file/...). */
export const resolveBgmFile = (slug, relPath) => {
  const bgmRoot = getBgmRoot(slug);
  if (!bgmRoot) return null;
  const normalized = String(relPath ?? "").replaceAll("\\", "/").replace(/^\/+/, "");
  const candidate = safeResolveUnder(bgmRoot, normalized);
  if (!candidate || !fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) return null;
  if (!ALLOWED_EXTS.has(path.extname(candidate).toLowerCase())) return null;
  return candidate;
};

const safeBaseName = (rawName) => {
  const ext = path.extname(String(rawName ?? "")).toLowerCase();
  const base = path.basename(String(rawName ?? "bgm"), ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return { base: base || "bgm", ext: ALLOWED_EXTS.has(ext) ? ext : null };
};

/** Lưu file nhạc nền do người dùng upload trực tiếp vào assets/audio/library/bgm/custom/. */
export const saveBgmUpload = async (slug, req, rawFilename) => {
  const bgmRoot = getBgmRoot(slug);
  if (!bgmRoot) throw fail(`Không có kênh '${slug}'`, HTTP_STATUS.NOT_FOUND);
  const { base, ext } = safeBaseName(rawFilename);
  if (!ext) throw fail("Chỉ hỗ trợ file nhạc .mp3, .wav, .m4a, .ogg, .flac");

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BGM_BYTES) throw fail("File nhạc nền vượt quá giới hạn 30 MB", 413);
    chunks.push(chunk);
  }
  if (size < 64) throw fail("File nhạc nền rỗng hoặc không hợp lệ");

  const buf = Buffer.concat(chunks);
  const hash = crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
  const fileName = `${base}-${hash}${ext}`;
  const customDir = path.join(bgmRoot, "custom");
  fs.mkdirSync(customDir, { recursive: true });
  fs.writeFileSync(path.join(customDir, fileName), buf);

  return {
    id: path.basename(fileName, ext),
    name: fileName,
    relPath: `custom/${fileName}`,
    source: "custom",
    sizeBytes: buf.length,
  };
};

/** Kiểm tra cấu hình BGM override cho từng tập. null = xoá override (theo series). */
export const cleanBgmOverride = (raw) => {
  if (raw === null) return null;
  if (typeof raw !== "object" || Array.isArray(raw)) throw fail("Cấu hình BGM không hợp lệ");
  const mode = VALID_MODES.has(raw.mode) ? raw.mode : "series";
  const out = { mode, enabled: mode !== "off" && raw.enabled !== false };
  if (raw.file !== undefined && raw.file !== null && String(raw.file).trim()) {
    const clean = String(raw.file).replaceAll("\\", "/").replace(/^\/+/, "").trim();
    if (clean.includes("..")) throw fail("Đường dẫn file BGM không hợp lệ");
    out.file = clean;
  }
  if (raw.track !== undefined && raw.track !== null && String(raw.track).trim()) {
    out.track = String(raw.track).trim().slice(0, 80);
  }
  const numField = (key, min, max, fallback) => {
    if (raw[key] === undefined || raw[key] === null || raw[key] === "") return;
    const n = Number(raw[key]);
    if (!Number.isFinite(n) || n < min || n > max) throw fail(`BGM: ${key} phải từ ${min} đến ${max}`);
    out[key] = Math.round(n * 100) / 100;
  };
  numField("gain_db", -40, 0, -18);
  numField("fade_in", 0, 5, 0.5);
  numField("fade_out", 0, 8, 1.2);
  numField("start_sec", 0, 600, 0);
  return out;
};

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { HTTP_STATUS } from "./constants.mjs";
import { STUDIO_ROOT, isSafeSlug } from "./security.mjs";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_DIR = "brand";
/** Cùng quy tắc với core/watermark/schema.ts và WatermarkSpec trong core/contracts/models.py. */
const IMAGE_RE = /^(brand\/[A-Za-z0-9_-]+\.(png|jpg|webp))?$/;
const RANGES = { x: [0, 1], y: [0, 1], scale: [0.5, 4], opacity: [0.1, 1] };

const fail = (message, status = HTTP_STATUS.BAD_REQUEST) => Object.assign(new Error(message), { status });

/** Chỉ giữ các trường biết trước. null = bỏ cấu hình ở cấp này (tập thì theo kênh). Sai thì ném lỗi có `status`. */
export const cleanWatermark = (raw) => {
  if (raw === null) return null;
  if (typeof raw !== "object" || Array.isArray(raw)) throw fail("Cấu hình watermark không hợp lệ");
  const out = {};
  if (raw.enabled !== undefined) out.enabled = raw.enabled === true;
  if (raw.kind !== undefined) {
    if (raw.kind !== "text" && raw.kind !== "image") throw fail("Kiểu watermark phải là chữ hoặc logo");
    out.kind = raw.kind;
  }
  if (raw.text !== undefined) {
    const text = String(raw.text).replace(/\s+/g, " ").trim();
    if (text.length > 60) throw fail("Chữ watermark dài tối đa 60 ký tự");
    out.text = text;
  }
  if (raw.image !== undefined) {
    if (!IMAGE_RE.test(String(raw.image))) throw fail("Đường dẫn logo không hợp lệ");
    out.image = String(raw.image);
  }
  for (const [key, [min, max]] of Object.entries(RANGES)) {
    if (raw[key] === undefined) continue;
    const n = Number(raw[key]);
    if (!Number.isFinite(n) || n < min || n > max) throw fail(`Watermark: ${key} phải từ ${min} đến ${max}`);
    out[key] = Math.round(n * 1000) / 1000;
  }
  if (raw.color !== undefined) {
    if (!/^#[0-9a-f]{6}$/i.test(String(raw.color))) throw fail("Màu watermark phải dạng #RRGGBB");
    out.color = String(raw.color);
  }
  return out;
};

const imageType = (buf) => {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
};

/** Nhận thẳng nội dung file ảnh. Tên file theo nội dung nên tải lại cùng logo không sinh bản trùng. */
export const saveWatermarkImage = async (slug, req) => {
  const projectDir = path.join(STUDIO_ROOT, "projects", slug);
  const cfgPath = path.join(projectDir, "project.config.json");
  if (!isSafeSlug(slug) || !fs.existsSync(cfgPath)) throw fail(`Không có kênh '${slug}'`, HTTP_STATUS.NOT_FOUND);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_IMAGE_BYTES) throw fail("Logo quá 2 MB", 413);
    chunks.push(chunk);
  }
  const buf = Buffer.concat(chunks);
  const ext = imageType(buf);
  if (!ext) throw fail("Logo phải là file PNG, JPG hoặc WebP");
  const publicDir = path.join(projectDir, JSON.parse(fs.readFileSync(cfgPath, "utf8")).paths?.public ?? "assets/public");
  const image = `${IMAGE_DIR}/watermark-${crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8)}.${ext}`;
  fs.mkdirSync(path.join(publicDir, IMAGE_DIR), { recursive: true });
  fs.writeFileSync(path.join(publicDir, image), buf);
  return { image };
};

/** Các kiểu đọc dùng chung với giao diện (src/constants/voiceStyles.json). */
import fs from "node:fs";
import path from "node:path";
import { PORTAL_ROOT } from "./security.mjs";

const MAX_WHY = 80;
export const { styles: STYLES } = JSON.parse(fs.readFileSync(path.join(PORTAL_ROOT, "src", "constants", "voiceStyles.json"), "utf8"));
export const STYLE_IDS = new Set(STYLES.map((s) => s.id));

/** null nếu không phải cách đọc hợp lệ. */
export const cleanDelivery = (raw) => {
  if (!raw || !STYLE_IDS.has(raw.style)) return null;
  const why = String(raw.why ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_WHY);
  return { style: raw.style, energy: Math.max(1, Math.min(3, Math.round(Number(raw.energy)) || 2)), ...(why ? { why } : {}) };
};

import { CAPABILITIES, requiredCapabilities, type RatioRect } from "../../contracts/extensions";
import { jobDurationMs, type RenderJob } from "../../contracts/render";
import { applyOrientation, orientationOf } from "../../layout/OrientationLayout";
import { missingCapabilities, type ExtensionRegistry } from "../registry";

export type JobIssue = {
  readonly level: "error" | "warn";
  readonly code: "unknown_kind" | "payload" | "capability" | "safe_zone_overflow" | "theme" | "duration";
  readonly at: string;
  readonly message: string;
};

const EPS = 1e-6;
const overflow = (r: RatioRect | undefined): string | null => {
  if (!r) return null;
  const right = r.x + r.w;
  const bottom = r.y + r.h;
  return right > 1 + EPS || bottom > 1 + EPS ? `rect vượt biên (x+w=${right.toFixed(3)}, y+h=${bottom.toFixed(3)})` : null;
};

/**
 * Semantic checks after the schema passed: kinds registered, payloads valid, capabilities available, chrome
 * nodes inside the safe zone and stage text not under platform UI, for the job's own orientation.
 */
export const validateJob = (job: RenderJob, registry: ExtensionRegistry): JobIssue[] => {
  const issues: JobIssue[] = [];
  const required = requiredCapabilities({ schemaVersion: job.schemaVersion, ep: job.id, cast: job.cast, scenes: job.scenes, requires: job.requires });
  // a mixed master already contains every voice: rendering then needs no TTS capability
  const voiceDone = Boolean(job.audio?.masterSrc);
  const needed = required.filter((c) => !(voiceDone && (c === CAPABILITIES.SINGLE_VOICE || c === CAPABILITIES.MULTI_VOICE)));
  const missing = missingCapabilities(needed, registry.capabilities());
  if (missing.length) issues.push({ level: "error", code: "capability", at: "job", message: `thiếu capability ${missing.map((m) => `"${m}"`).join(", ")}` });
  if ("ref" in job.theme && !registry.has("themes", job.theme.ref)) {
    issues.push({ level: "error", code: "theme", at: "theme.ref", message: `theme "${job.theme.ref}" chưa đăng ký (có: ${registry.list("themes").map((t) => t.id).join(", ") || "none"})` });
  }
  const { safeZone: s, width, height, maxDurationSec } = job.profile;
  const o = orientationOf(width, height);
  for (const scene of job.scenes) {
    for (const layer of applyOrientation(scene, o).layers) {
      const at = `${scene.id}/${layer.id}`;
      const v = registry.validateLayer({ ...layer, requires: undefined });
      if (!v.ok) {
        const unknown = !registry.has("layers", layer.kind);
        issues.push({ level: unknown && !job.strict ? "warn" : "error", code: unknown ? "unknown_kind" : "payload", at, message: v.error });
      }
      const over = overflow(layer.rect);
      if (over) issues.push({ level: "error", code: "safe_zone_overflow", at, message: `${over} — ${layer.plane === "chrome" ? "tràn safe zone" : "tràn khung"}` });
      else if (layer.plane === "stage" && layer.kind === "text") {
        const r = layer.rect ?? { x: 0, y: 0, w: 1, h: 1 };
        if (r.x < s.left - EPS || r.y < s.top - EPS || r.x + r.w > 1 - s.right + EPS || r.y + r.h > 1 - s.bottom + EPS)
          issues.push({ level: "warn", code: "safe_zone_overflow", at, message: "chữ trên stage nằm ngoài safe zone (dùng plane \"chrome\" cho tiêu đề/phụ đề)" });
      }
    }
  }
  const sec = jobDurationMs(job) / 1000;
  if (maxDurationSec && sec > maxDurationSec) issues.push({ level: "warn", code: "duration", at: "job", message: `dài ${sec.toFixed(1)}s > maxDurationSec ${maxDurationSec}` });
  return issues;
};

import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import type { WatermarkConfig, WatermarkOverride } from "../contracts/watermark";

/** Uploaded logos live in one folder of the project public dir (same rule in models.py and the Portal server). */
export const WATERMARK_IMAGE_RE = /^(brand\/[A-Za-z0-9_-]+\.(png|jpg|webp))?$/;

export const WatermarkSchema = z.object({
  enabled: z.boolean().default(false),
  kind: z.enum(["text", "image"]).default("text"),
  text: z.string().max(60).default(""),
  image: z.string().regex(WATERMARK_IMAGE_RE).default(""),
  x: z.number().min(0).max(1).default(0.86),
  y: z.number().min(0).max(1).default(0.09),
  scale: z.number().min(0.5).max(4).default(1),
  opacity: z.number().min(0.1).max(1).default(0.6),
  color: zColor().default("#FFFFFF"),
});

export const DEFAULT_WATERMARK: WatermarkConfig = WatermarkSchema.parse({});

/** Later layers win key by key; undefined keys never hide a lower layer. */
export const resolveWatermark = (...layers: ReadonlyArray<WatermarkOverride | null | undefined>): WatermarkConfig => {
  const merged: Record<string, unknown> = { ...DEFAULT_WATERMARK };
  for (const layer of layers) {
    for (const [k, v] of Object.entries(layer ?? {})) if (v !== undefined && v !== null) merged[k] = v;
  }
  return WatermarkSchema.parse(merged);
};

type WatermarkSource = {
  readonly watermark?: WatermarkOverride | null;
  readonly episode_aliases?: Readonly<Record<string, string>>;
  readonly episode_overrides?: Readonly<Record<string, { readonly watermark?: WatermarkOverride | null } | undefined>>;
};

/** Reads project.config.json once: returns the mark of any episode by its short name ("ep01", "bonus"). */
export const watermarkFromConfig = (config: unknown): ((ep: string) => WatermarkConfig) => {
  const { watermark, episode_aliases = {}, episode_overrides = {} } = config as WatermarkSource;
  const byShortName = new Map(Object.entries(episode_overrides).map(([dir, o]) => [episode_aliases[dir] ?? dir, o?.watermark]));
  return (ep) => resolveWatermark(watermark, byShortName.get(ep));
};

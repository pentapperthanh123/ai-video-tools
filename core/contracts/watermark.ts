/** Channel mark drawn over the whole video. Ratios are of the frame, so one setting fits every aspect. */
export interface WatermarkConfig {
  readonly enabled: boolean;
  readonly kind: "text" | "image";
  readonly text: string;
  /** Path under the project public dir, e.g. "brand/watermark-1a2b3c4d.png". */
  readonly image: string;
  /** Centre of the mark (0–1 of width and height). */
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly opacity: number;
  readonly color: string;
}

/** What project.config.json stores: any subset, merged over the layer below (default → channel → episode). */
export type WatermarkOverride = Partial<WatermarkConfig>;

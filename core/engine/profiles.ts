import profilesJson from "../../config/qa_profiles.json";
import type { PlatformProfile } from "../contracts/layout";

type RawProfile = {
  label: string;
  aspect_ratio: [number, number];
  min_resolution: [number, number];
  target_fps: number[];
  allow_vfr: boolean;
  duration_sec: { min: number; max: number };
  audio: { integrated_lufs_target: number; lufs_tolerance: number; max_true_peak_dbtp: number };
  safe_zones_ratio: Record<"top_chrome" | "right_action_rail" | "bottom_caption_bar" | "left_edge_guard", [number, number, number, number]>;
  layout_regions: { margin_x_ratio: number; header_top_ratio: number; header_height_ratio: number; gap_ratio: number; stage_height_ratio: number };
};

const raw = profilesJson as unknown as { default_profile: string; aliases: Record<string, string>; profiles: Record<string, RawProfile> };

/** Platform profile from config/qa_profiles.json (single source for size, fps, safe zones, layout ratios). */
export const getProfile = (id?: string): PlatformProfile => {
  const key = raw.aliases[id ?? ""] ?? id ?? raw.default_profile;
  const p = raw.profiles[key];
  if (!p) throw new Error(`Unknown platform profile "${id}". Known: ${Object.keys(raw.profiles).join(", ")}`);
  return {
    id: key,
    label: p.label,
    aspectRatio: p.aspect_ratio,
    width: p.min_resolution[0],
    height: p.min_resolution[1],
    fps: p.target_fps[0],
    allowVfr: p.allow_vfr,
    durationSecMin: p.duration_sec.min,
    durationSecMax: p.duration_sec.max,
    audioTargetLufs: p.audio.integrated_lufs_target,
    audioLufsTolerance: p.audio.lufs_tolerance,
    audioMaxTruePeakDbtp: p.audio.max_true_peak_dbtp,
    safeZonesRatio: {
      topChrome: p.safe_zones_ratio.top_chrome,
      rightActionRail: p.safe_zones_ratio.right_action_rail,
      bottomCaptionBar: p.safe_zones_ratio.bottom_caption_bar,
      leftEdgeGuard: p.safe_zones_ratio.left_edge_guard,
    },
    layoutRegions: {
      marginXRatio: p.layout_regions.margin_x_ratio,
      headerTopRatio: p.layout_regions.header_top_ratio,
      headerHeightRatio: p.layout_regions.header_height_ratio,
      gapRatio: p.layout_regions.gap_ratio,
      stageHeightRatio: p.layout_regions.stage_height_ratio,
    },
  };
};

export const PROFILE_IDS = Object.keys(raw.profiles);

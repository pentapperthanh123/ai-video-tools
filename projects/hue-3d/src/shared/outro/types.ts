import type { MascotPose } from "../../three/spec";

export type OutroCameraPresetId = "outro_dual_nameplates" | "outro_outer_walkways";
export type OutroHighlightTone = "stone" | "steel" | "gold" | "red";

export type OutroHighlight = {
  readonly id: string;
  readonly label: string;
  /** Optional substring inside `label` to accentuate visually (e.g. "ƯỞ" vs "À"). */
  readonly accent?: string;
  readonly tone: OutroHighlightTone;
  readonly targetId: string;
  readonly offsetPx: readonly [number, number];
};

export type OutroData = {
  readonly nextEpisodeLabel: string;
  readonly teaserQuestion: string;
  readonly cameraPreset: OutroCameraPresetId;
  readonly mascotPose?: MascotPose;
  readonly highlights: readonly OutroHighlight[];
};

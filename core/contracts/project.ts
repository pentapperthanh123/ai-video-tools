import type { CameraIntent, Extensions, OrientationVariants, StoryBeat } from "./extensions";

export type EraMode = "historical" | "modern" | "transition" | "neutral";

export interface CaptionTrackRef {
  readonly srtPath: string;
  readonly language?: string;
}

export interface CameraKeyframe {
  readonly at: number;
  readonly zoom: number;
  readonly cx: number; // normalized or design coordinate in panel space
  readonly cy: number;
}

export interface EpisodeShot {
  readonly id: string;
  readonly from: number;
  readonly dur: number;
  readonly camera?: readonly CameraKeyframe[];
}

export interface SceneManifest {
  readonly id: string;
  readonly label: string;
  readonly purpose?: string;
  readonly spaceType?: string;
  readonly eraMode?: EraMode;
  readonly props?: readonly string[];
  readonly durationSec?: number;
  /** Optional story metadata (extension seam; ignored by the current renderer). */
  readonly beat?: StoryBeat;
  readonly cameraIntent?: CameraIntent;
  readonly orientationVariants?: OrientationVariants;
  readonly schemaVersion?: string;
  readonly extensions?: Extensions;
}

export interface EpisodeManifest {
  readonly ep: string;
  readonly name: string;
  readonly title: string;
  readonly profileId?: string;
  readonly voiceoverSrc?: string;
  readonly srtPath?: string;
  readonly durationInFrames?: number;
  readonly timeline?: readonly EpisodeShot[];
  readonly scenes?: readonly SceneManifest[];
  readonly schemaVersion?: string;
  readonly extensions?: Extensions;
}

export interface FactLockEntry {
  readonly id: string;
  readonly claim: string;
  readonly source: string;
  readonly verified: boolean;
  readonly notes?: string;
}

export interface ProjectIntroOutroConfig {
  readonly introSec: number;
  readonly outroSec: number;
  readonly seriesTitle: string;
  readonly channelTitle: string;
}

export interface ProjectManifest {
  readonly id: string;
  readonly title: string;
  readonly theme: string;
  readonly packs: readonly string[];
  readonly defaultProfile: string;
  readonly fontSubsets: readonly string[];
  readonly introOutro: ProjectIntroOutroConfig;
  readonly episodeIds: readonly string[];
  readonly rulesPath?: string;
  readonly schemaVersion?: string;
  /** Capabilities the project requires from packs/providers (checked with assertCapabilities). */
  readonly requires?: readonly string[];
  readonly extensions?: Extensions;
}


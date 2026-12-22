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
}


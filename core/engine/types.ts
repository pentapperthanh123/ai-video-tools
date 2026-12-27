import type React from "react";
import type { CaptionBoxMode, CaptionEffectId } from "../contracts/caption";
import type { ThemeTokens } from "../contracts/theme";
import type { WatermarkConfig } from "../contracts/watermark";

/**
 * Engine-level episode & project contracts. Projects (projects/<slug>/src) build a StudioProject;
 * core never imports a project — the engine host (video/src) passes projects in.
 */
export type CameraKey = { readonly at: number; readonly zoom: number; readonly cx: number; readonly cy: number };

export type StillDef = {
  readonly id: string;
  readonly label: string;
  readonly component: React.FC;
  /** Optional camera moves in the episode video (absolute seconds, frame coordinates). */
  readonly camera?: readonly CameraKey[];
};

/** One scene window in the episode video, in frames. */
export type Shot = { readonly id: string; readonly from: number; readonly dur: number };

/** Output of the VO step (core/audio/make_episode_vo.py) → <episode src>/timing.ts */
export type Timing = {
  readonly fps: number;
  readonly durationSec: number;
  readonly scenes: ReadonlyArray<{ readonly id: string; readonly start: number; readonly end: number }>;
};

export type EpisodeDef = {
  readonly ep: string;
  readonly name: string; // Studio folder name
  readonly title: string;
  readonly stills: readonly StillDef[];
  readonly videoId?: string;
  readonly timeline?: readonly Shot[];
  readonly durationInFrames?: number;
  readonly voiceoverSrc?: string; // public path of the master mix
  readonly srtPath?: string; // public path of the SRT
  /** false = this episode stops on a live frame even when the project has an endFade. */
  readonly endFade?: false;
  /** true = skip StudioComposition's outer CSS sceneEnterScale zoom (avoids fractional resampling on native 3D episodes). */
  readonly noEnterScale?: boolean;
  /** Extension seam (ignored by StudioComposition): capabilities this episode needs + namespaced data. */
  readonly requires?: readonly string[];
  readonly extensions?: Readonly<Record<string, unknown>>;
};

export type IntroProps = { readonly ep: string; readonly title: string };
export type OutroProps = { readonly nextLabel: string; readonly nextTitle: string };

/** Caption appearance; positions are ratios (0..1) of the composition size. */
export type CaptionStyle = {
  readonly leftRatio: number;
  readonly rightRatio: number;
  readonly bottomRatio: number;
  readonly fontFamily: string;
  readonly fontSizeRatio: number; // of the composition SHORT side (min(width, height))
  readonly fontWeight: number;
  readonly background: string;
  readonly color: string;
  readonly border: string;
  readonly shadow: string;
  readonly radiusRatio: number; // of the short side
  readonly paddingRatio: readonly [number, number]; // [vertical, horizontal] of the short side
  readonly effect?: CaptionEffectId;
  readonly boxMode?: CaptionBoxMode;
  readonly fontSizeScale?: number;
  readonly maxWordsPerLine?: number;
  readonly combineTokensMs?: number;
  readonly uppercase?: boolean;
  readonly highlightColor?: string;
  readonly strokeColor?: string;
  readonly strokeWidthScale?: number;
  readonly shadowColor?: string;
};

export type ExtraStill = {
  readonly id: string;
  readonly component: React.FC<Record<string, unknown>>;
  readonly width: number;
  readonly height: number;
  readonly defaultProps?: Record<string, unknown>;
};

export type StudioProject = {
  readonly id: string;
  readonly title: string;
  readonly theme: ThemeTokens;
  /** Resolved output size (from config/qa_profiles.json profile chosen by the project). */
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly profileId: string;
  readonly episodes: readonly EpisodeDef[];
  readonly introSec: number;
  readonly outroSec: number;
  /** The picture sinks into `color` over the last `sec` seconds; absent = the video stops on a live frame. */
  readonly endFade?: { readonly sec: number; readonly color: string };
  readonly Intro?: React.FC<IntroProps>;
  readonly Outro?: React.FC<OutroProps>;
  readonly episodeLabel?: (ep: string) => string;
  readonly caption?: CaptionStyle;
  /** Channel mark of an episode, usually `watermarkFromConfig(project)`; absent = no mark. */
  readonly watermark?: (ep: string) => WatermarkConfig;
  readonly background: string;
  /**
   * Extra output aspects (multi-aspect via profiles). Each registers "<videoId>-<profile-id>" with the
   * same scenes; only projects whose scenes use ratio layout (SceneLayoutShell + packs) should list any.
   */
  readonly variants?: ReadonlyArray<{ readonly profileId: string; readonly width: number; readonly height: number; readonly fps: number }>;
  /** Extension seam (ignored by the current renderer). */
  readonly schemaVersion?: string;
  readonly requires?: readonly string[];
  readonly extensions?: Readonly<Record<string, unknown>>;
  /** Extra Studio folders (character sheets, kits…). */
  readonly extraFolders?: ReadonlyArray<{ readonly name: string; readonly stills: readonly ExtraStill[] }>;
};

export const timelineFromTiming = (t: Timing): Shot[] =>
  t.scenes.map((s) => ({ id: s.id, from: Math.round(s.start * t.fps), dur: Math.max(1, Math.round((s.end - s.start) * t.fps)) }));

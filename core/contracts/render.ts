// Render-level contracts for the universal, data-driven composition ("studio-render"):
// PlatformProfileSpec, ThemeTokensSpec, AudioSpec/CueEvent, RenderJob (the --props file) and RenderLock
// (render.lock.json written next to every output). Everything is JSON; sizes are numbers from the job, never
// constants in core. Python validates the same shapes through core/contracts/generated/*.schema.json.
import { z } from "zod";
import { AssetRefSchema, CastMemberSchema, ExtensionsSchema, SceneSpecSchema } from "./extensions";

const ratio = z.number().min(0).max(1);

// --------------------------------------------------------------------------- platform profile

export const PlatformProfileSpecSchema = z.object({
  id: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive().max(120),
  /** Insets as ratios of the frame (0..1): UI chrome stays inside, the camera stage may bleed. */
  safeZone: z.object({ top: ratio, bottom: ratio, left: ratio, right: ratio }),
  audio: z.object({
    lufs: z.number(),
    tp: z.number(),
    lra: z.number().positive().optional(),
    sampleRate: z.number().int().positive().default(48000),
  }),
  codec: z.string().default("h264"),
  maxDurationSec: z.number().positive().optional(),
});
export type PlatformProfileSpec = z.infer<typeof PlatformProfileSpecSchema>;

// --------------------------------------------------------------------------- theme

export const ThemeTokensSpecSchema = z.object({
  id: z.string().min(1),
  /** Named colours; layers reference keys ("ink", "accent"…) or raw CSS colours. canvas + ink are required. */
  palette: z.record(z.string(), z.string()).refine((p) => "canvas" in p && "ink" in p, "palette cần ít nhất 'canvas' và 'ink'"),
  typography: z.object({
    displayFont: z.string().min(1), // core/fonts registry key (BeVietnamPro, Baloo2, Inter, Lora…) or a local family
    bodyFont: z.string().min(1),
    displayWeights: z.array(z.string()).min(1),
    bodyWeights: z.array(z.string()).min(1),
    subsets: z.array(z.string()).min(1),
  }),
  stroke: z.object({ main: z.number().nonnegative(), thin: z.number().nonnegative() }),
  shadow: z.object({ mode: z.enum(["hard", "soft", "none"]), offsetX: z.number(), offsetY: z.number(), blur: z.number().nonnegative(), color: z.string() }),
  radius: z.object({ card: z.number().nonnegative(), chip: z.number().nonnegative() }),
  texturePreset: z.string().default("none"), // none | paper | grain | halftone | <pack>.<preset>
  motionPreset: z.object({ enterDamping: z.number().positive(), enterStiffness: z.number().positive(), cameraEaseSec: z.number().nonnegative() }),
  extensions: ExtensionsSchema.optional(),
});
export type ThemeTokensSpec = z.infer<typeof ThemeTokensSpecSchema>;

// --------------------------------------------------------------------------- audio

export const AUDIO_BUSES = ["vo", "hero_sfx", "ui_sfx", "ambience", "bgm"] as const;
export type AudioBus = (typeof AUDIO_BUSES)[number];

export const CueEventSchema = z.object({
  id: z.string().min(1),
  bus: z.enum(AUDIO_BUSES),
  /** asset file (project-relative) OR a generator recipe for the sfx provider ("dsp:whoosh", "dsp:click"…) */
  asset: z.string().optional(),
  atMs: z.number().int().nonnegative(),
  durationMs: z.number().int().positive().optional(),
  gainDb: z.number().default(0),
  /** -1 (left) .. 1 (right) */
  pan: z.number().min(-1).max(1).default(0),
  pitchJitter: z.number().min(0).max(1).optional(),
  /** dip the BGM bus this many ms before the cue (hero accents) */
  bgmDropBeforeMs: z.number().int().nonnegative().optional(),
  bgmDropDb: z.number().max(0).optional(),
  loop: z.boolean().optional(),
  extensions: ExtensionsSchema.optional(),
});
export type CueEvent = z.infer<typeof CueEventSchema>;

export const AudioSpecSchema = z.object({
  schemaVersion: z.string().optional(),
  sampleRate: z.number().int().positive().default(48000),
  /** VO comes from DialogueTurns (TTS provider) unless voAsset is given */
  ttsProvider: z.string().default("silent_mock"),
  voAsset: z.string().optional(),
  cues: z.array(CueEventSchema).default([]),
  ducking: z.object({ threshold: z.number().positive().default(0.05), ratio: z.number().min(1).default(8), attackMs: z.number().positive().default(20), releaseMs: z.number().positive().default(350) }).default({ threshold: 0.05, ratio: 8, attackMs: 20, releaseMs: 350 }),
  exportStems: z.boolean().default(false),
  /** filled by the audio stage: public path of the mixed master the composition plays */
  masterSrc: z.string().optional(),
  extensions: ExtensionsSchema.optional(),
});
export type AudioSpec = z.infer<typeof AudioSpecSchema>;

// --------------------------------------------------------------------------- render job (--props file)

export const RenderJobSchema = z.object({
  schemaVersion: z.string(),
  id: z.string().regex(/^[a-z0-9_-]+$/),
  project: z.string().regex(/^[a-z0-9_-]+$/).optional(),
  title: z.string().optional(),
  profile: PlatformProfileSpecSchema,
  /** inline tokens, or { ref: "<theme-id>" } resolved through ExtensionRegistry "themes" (engine host) */
  theme: z.union([ThemeTokensSpecSchema, z.object({ ref: z.string().min(1) })]),
  seed: z.union([z.string(), z.number()]).default("studio"),
  cast: z.array(CastMemberSchema).default([]),
  assets: z.array(AssetRefSchema).default([]),
  scenes: z.array(SceneSpecSchema).min(1),
  audio: AudioSpecSchema.optional(),
  captions: z.object({ show: z.boolean().default(true), maxWordsPerLine: z.number().int().positive().default(6) }).default({ show: true, maxWordsPerLine: 6 }),
  /** unknown layer kinds: render a red placeholder (false) or fail calculateMetadata (true) */
  strict: z.boolean().default(false),
  requires: z.array(z.string()).optional(),
  extensions: ExtensionsSchema.optional(),
});
export type RenderJob = z.infer<typeof RenderJobSchema>;
export type RenderJobInput = z.input<typeof RenderJobSchema>;

/** Default scene length when neither the scene nor its turns give one. */
export const DEFAULT_SCENE_MS = 3000;

/** Scene duration: explicit durationMs, else last turn end, else DEFAULT_SCENE_MS. */
export const sceneDurationMs = (scene: RenderJob["scenes"][number]): number => {
  if (scene.durationMs) return scene.durationMs;
  const ends = scene.turns.map((t) => t.endMs ?? 0);
  return Math.max(DEFAULT_SCENE_MS, ...ends);
};

export const jobDurationMs = (job: RenderJob): number => job.scenes.reduce((sum, s) => sum + sceneDurationMs(s), 0);

// --------------------------------------------------------------------------- render lock

const sha = z.string().regex(/^[0-9a-f]{64}$/);
export const RenderLockSchema = z.object({
  schemaVersion: z.string(),
  createdAt: z.string(),
  job: z.object({ id: z.string(), path: z.string(), sha256: sha }),
  core: z.object({ gitCommit: z.string().nullable(), gitDirty: z.boolean().nullable(), contractVersion: z.string() }),
  engine: z.object({ remotion: z.string(), node: z.string().optional() }),
  profile: z.object({ id: z.string(), width: z.number(), height: z.number(), fps: z.number() }),
  theme: z.object({ id: z.string(), sha256: sha }),
  packs: z.array(z.object({ id: z.string(), version: z.string().optional(), sha256: sha })),
  fonts: z.array(z.object({ family: z.string(), weights: z.array(z.string()), subsets: z.array(z.string()), source: z.string() })),
  assets: z.array(z.object({ id: z.string(), uri: z.string(), sha256: sha.nullable() })),
  audio: z.array(z.object({ path: z.string(), sha256: sha })).default([]),
  seed: z.union([z.string(), z.number()]),
  outputs: z.array(z.object({ path: z.string(), sha256: sha })),
  extensions: ExtensionsSchema.optional(),
});
export type RenderLock = z.infer<typeof RenderLockSchema>;

// Extension seams: versioned, open-ended data contracts. Future media (external footage, pre-rendered 3D,
// game captures) and story formats (multi-voice, drama, explainers) plug in through these shapes and the
// ExtensionRegistry (core/engine/registry.ts) WITHOUT changing core. Legacy project data is upgraded in memory
// by core/contracts/normalize.ts. Python mirror: core/contracts/extensions.py. JSON Schema:
// core/contracts/generated/*.schema.json (scripts/export_zod_schemas.mjs).
import { z } from "zod";

/** Version written by normalize/migrate; data without a version is LEGACY_SCHEMA_VERSION. */
export const CONTRACT_SCHEMA_VERSION = "1.0";
export const LEGACY_SCHEMA_VERSION = "0.x";

/** Free-form, namespaced bag for pack/provider data ("<pack-id>.<key>" by convention). Core never reads it. */
export const ExtensionsSchema = z.record(z.string(), z.unknown());
export type Extensions = Record<string, unknown>;

/** Every extensible contract carries these two optional fields. */
export type Extensible = { readonly schemaVersion?: string; readonly extensions?: Extensions };

/** Well-known capability ids. Packs/providers may declare any other string ("<pack-id>.<feature>"). */
export const CAPABILITIES = {
  SINGLE_VOICE: "single_voice",
  MULTI_VOICE: "multi_voice",
  WORD_TIMING: "word_timing",
  LIPSYNC: "lipsync",
  EXTERNAL_MEDIA: "external_media",
  THREE_D: "three_d",
  CAPTIONS: "captions",
  SPATIAL_AUDIO: "spatial_audio",
  STEMS: "stems",
} as const;
export type Capability = string;

const ratio = z.number().min(0).max(1);
/** [x0, y0, x1, y1]-free rect: x/y/w/h as ratios (0..1) of the container. */
export const RatioRectSchema = z.object({ x: ratio, y: ratio, w: z.number().gt(0).max(1), h: z.number().gt(0).max(1) });
export type RatioRect = z.infer<typeof RatioRectSchema>;

// --------------------------------------------------------------------------- assets

export const FocalPointSchema = z.object({ x: ratio, y: ratio });
export const AssetRefSchema = z.object({
  id: z.string().min(1),
  /** "public:<path>" (staticFile of the project public dir), "store:<store-id>/<key>", http(s) URL, or a bare public path */
  uri: z.string().min(1),
  sha256: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  license: z.string().optional(),
  credit: z.string().optional(),
  mime: z.string().optional(),
  /** Point that must stay visible when the asset is cropped for 9:16 / 16:9 / 1:1 (ratios of the asset). */
  focalPoint: FocalPointSchema.optional(),
  extensions: ExtensionsSchema.optional(),
});
export type AssetRef = z.infer<typeof AssetRefSchema>;

// --------------------------------------------------------------------------- cast & dialogue

export const VoiceSpecSchema = z.object({
  provider: z.string().min(1), // TtsProvider id (registry "ttsProviders")
  voiceId: z.string().optional(),
  tempo: z.number().positive().optional(),
  refAudioAssetId: z.string().optional(),
});
export type VoiceSpec = z.infer<typeof VoiceSpecSchema>;

export const CastMemberSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().optional(),
  role: z.string().optional(), // narrator, host, guest, character…
  voice: VoiceSpecSchema.optional(),
  avatarAssetId: z.string().optional(),
  extensions: ExtensionsSchema.optional(),
});
export type CastMember = z.infer<typeof CastMemberSchema>;

/** Mouth shape window (Rhubarb / Preston-Blair letters A–H, X…). */
export const MouthCueSchema = z.object({ startMs: z.number().int().nonnegative(), endMs: z.number().int().positive(), shape: z.string().min(1) });
export type MouthCue = z.infer<typeof MouthCueSchema>;

export const WordTimingSchema = z.object({ w: z.string(), startMs: z.number().int().nonnegative(), endMs: z.number().int().nonnegative() });

export const DialogueTurnSchema = z.object({
  id: z.string().optional(),
  speakerId: z.string().min(1),
  /** What captions/screens show (keeps abbreviations, digits, foreign spelling). */
  displayText: z.string(),
  /** What the TTS reads (pronunciation dictionary applied: "TS." → "tiến sĩ", years spelled out…). */
  spokenText: z.string(),
  /** Indexes (in displayText words) where a caption line may break; prevents splitting compound words. */
  captionBreaks: z.array(z.number().int().nonnegative()).optional(),
  wordTimingsMs: z.array(WordTimingSchema).optional(),
  startMs: z.number().int().nonnegative().optional(),
  endMs: z.number().int().positive().optional(),
  /** ms this turn starts before the previous one ends (cross-talk); 0/absent = sequential */
  overlapMs: z.number().int().nonnegative().optional(),
  emotion: z.string().optional(),
  gestureTag: z.string().optional(),
  mouthCues: z.array(MouthCueSchema).optional(),
  audioAssetId: z.string().optional(),
  extensions: ExtensionsSchema.optional(),
});
export type DialogueTurn = z.infer<typeof DialogueTurnSchema>;

// --------------------------------------------------------------------------- camera & story

export const CameraIntentSchema = z.object({
  shotSize: z.string().optional(), // extreme-wide, wide, medium, close, extreme-close…
  angle: z.string().optional(), // eye, high, low, overhead, dutch…
  move: z.string().optional(), // static, push-in, pull-out, pan-left, pan-right, tilt, orbit, shake…
  targetId: z.string().optional(), // layer/cast id the camera frames
  axisGroup: z.string().optional(), // 180°-rule group: shots in one group keep screen direction
  lightingMood: z.string().optional(),
});
export type CameraIntent = z.infer<typeof CameraIntentSchema>;

export const StoryBeatSchema = z.object({
  beatRole: z.string().optional(), // hook, setup, conflict, proof, twist, cliffhanger, payoff, cta…
  tension: ratio.optional(),
  visualAction: z.string().optional(),
  /** Content Matrix seams: can this scene stand alone as a short / chapter / hook clip? */
  standalone: z.boolean().optional(),
  chapterTitle: z.string().optional(),
  extractableHook: z.boolean().optional(),
});
export type StoryBeat = z.infer<typeof StoryBeatSchema>;

// --------------------------------------------------------------------------- layers

export const PLANES = ["chrome", "stage"] as const;

/** Open layer: core knows the timing/placement envelope; the pack registered for `kind` validates `payload`. */
export const LayerEnvelopeSchema = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  startMs: z.number().int().nonnegative().default(0),
  /** absent = until the end of the scene */
  durationMs: z.number().int().positive().optional(),
  zLayer: z.number().int().default(0),
  /** chrome = fixed UI inside the safe zone (titles, captions, logos); stage = moved by the camera */
  plane: z.enum(PLANES).default("stage"),
  parentId: z.string().optional(),
  anchorMode: z.string().optional(),
  rect: RatioRectSchema.optional(),
  payload: z.record(z.string(), z.unknown()).default({}),
  requires: z.array(z.string()).optional(),
  extensions: ExtensionsSchema.optional(),
});
export type LayerEnvelope = z.infer<typeof LayerEnvelopeSchema>;
export type LayerEnvelopeInput = z.input<typeof LayerEnvelopeSchema>;

/** Per-orientation overrides: rect/hidden/payload patch by layer id, plus optional camera/focal changes. */
export const LayerOverrideSchema = z.object({
  rect: RatioRectSchema.optional(),
  hidden: z.boolean().optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});
export const OrientationVariantSchema = z.object({
  layers: z.record(z.string(), LayerOverrideSchema).optional(),
  camera: CameraIntentSchema.optional(),
});
export const OrientationVariantsSchema = z.object({
  portrait: OrientationVariantSchema.optional(),
  landscape: OrientationVariantSchema.optional(),
  square: OrientationVariantSchema.optional(),
});
export type OrientationVariants = z.infer<typeof OrientationVariantsSchema>;
export type Orientation = keyof OrientationVariants;

// --------------------------------------------------------------------------- scene / episode

export const SceneSpecSchema = z.object({
  schemaVersion: z.string().optional(),
  id: z.string().min(1),
  label: z.string().optional(),
  durationMs: z.number().int().positive().optional(),
  background: z.string().optional(), // palette key or CSS color
  beat: StoryBeatSchema.optional(),
  cameraIntent: CameraIntentSchema.optional(),
  turns: z.array(DialogueTurnSchema).default([]),
  layers: z.array(LayerEnvelopeSchema).default([]),
  orientationVariants: OrientationVariantsSchema.optional(),
  extensions: ExtensionsSchema.optional(),
});
export type SceneSpec = z.infer<typeof SceneSpecSchema>;
export type SceneSpecInput = z.input<typeof SceneSpecSchema>;

export const EpisodeSpecSchema = z.object({
  schemaVersion: z.string(),
  ep: z.string().min(1),
  title: z.string().optional(),
  cast: z.array(CastMemberSchema),
  scenes: z.array(SceneSpecSchema),
  assets: z.array(AssetRefSchema).optional(),
  requires: z.array(z.string()).optional(),
  /** Untouched legacy fields (tempo, gap_sec, engine…) so nothing is lost by the upgrade. */
  legacy: z.record(z.string(), z.unknown()).optional(),
  extensions: ExtensionsSchema.optional(),
});
export type EpisodeSpec = z.infer<typeof EpisodeSpecSchema>;

/** Capabilities an episode needs, derived from its content (used with assertCapabilities). */
export const requiredCapabilities = (ep: EpisodeSpec): Capability[] => {
  const req = new Set<Capability>(ep.requires ?? []);
  const speakers = new Set(ep.scenes.flatMap((s) => s.turns.map((t) => t.speakerId)));
  if (speakers.size) req.add(speakers.size > 1 ? CAPABILITIES.MULTI_VOICE : CAPABILITIES.SINGLE_VOICE);
  for (const s of ep.scenes) {
    for (const t of s.turns) if (t.mouthCues?.length) req.add(CAPABILITIES.LIPSYNC);
    for (const l of s.layers) for (const r of l.requires ?? []) req.add(r);
  }
  return [...req].sort();
};

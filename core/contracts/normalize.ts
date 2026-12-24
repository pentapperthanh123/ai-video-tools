// Backward-compatible normalizer + migration runner. Upgrades legacy episode/scene/layer/cue/job data to the
// 1.0 contracts (extensions.ts, render.ts) IN MEMORY. Pure: no I/O, inputs are never mutated, so existing
// project files keep working byte-for-byte without manual edits. Python mirror: core/contracts/extensions.py.
import type { AudioCueSheet } from "./audio";
import type { EpisodeManifest } from "./project";
import {
  CONTRACT_SCHEMA_VERSION,
  EpisodeSpecSchema,
  LEGACY_SCHEMA_VERSION,
  LayerEnvelopeSchema,
  SceneSpecSchema,
  type CastMember,
  type DialogueTurn,
  type EpisodeSpec,
  type Extensions,
  type LayerEnvelope,
  type SceneSpec,
} from "./extensions";
import { RenderJobSchema, type RenderJob } from "./render";

export const DEFAULT_NARRATOR_ID = "narrator";

export type NormalizeResult<T> = {
  readonly value: T;
  /** true when the input was not already in the 1.0 shape */
  readonly upgraded: boolean;
  /** schemaVersion the input declared (LEGACY_SCHEMA_VERSION when absent) */
  readonly from: string;
  readonly warnings: readonly string[];
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const cleanText = (s: string) => s.split(/\s+/).filter(Boolean).join(" ");
const extensionsOf = (o: Obj): Extensions | undefined => (isObj(o.extensions) ? { ...o.extensions } : undefined);

// --------------------------------------------------------------------------- deep merge

/**
 * Deep merge for building --props files: plain objects merge recursively, arrays and scalars from `patch`
 * replace `base`, `undefined` in patch is ignored. Remotion merges inputProps over defaultProps SHALLOWLY at
 * the top level, so the job builder must hand Remotion a fully merged object.
 */
export const deepMerge = <T>(base: T, ...patches: unknown[]): T => {
  let out: unknown = base;
  for (const patch of patches) out = mergeTwo(out, patch);
  return out as T;
};
const mergeTwo = (a: unknown, b: unknown): unknown => {
  if (b === undefined) return a;
  if (!isObj(a) || !isObj(b)) return b;
  const out: Obj = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = mergeTwo(a[k], v);
  return out;
};

// --------------------------------------------------------------------------- pronunciation

/** knowledge/<kb>/pronunciation_dict.json: { entries: [{ display, spoken, caseSensitive? }] } */
export type PronunciationEntry = { readonly display: string; readonly spoken: string; readonly caseSensitive?: boolean };
export type PronunciationDict = { readonly entries: readonly PronunciationEntry[] };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** displayText → spokenText: whole-token replacement (Unicode-aware, longest entries first). */
export const applyPronunciation = (text: string, dict?: PronunciationDict): string => {
  if (!dict?.entries.length) return text;
  let out = text;
  const entries = [...dict.entries].sort((a, b) => b.display.length - a.display.length);
  for (const e of entries) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(e.display)}(?![\\p{L}\\p{N}])`, e.caseSensitive === false ? "giu" : "gu");
    out = out.replace(re, e.spoken);
  }
  return out;
};

// --------------------------------------------------------------------------- turns / scenes / episodes

export type NormalizeOptions = { readonly narratorId?: string; readonly pronunciation?: PronunciationDict; readonly ep?: string };

/** Text of a legacy scene: `text`, `vo` (string) or `vo.text`. */
const legacySceneText = (s: Obj): string | undefined => str(s.text) ?? str(s.vo) ?? (isObj(s.vo) ? str(s.vo.text) : undefined);

const normalizeTurn = (t: Obj, narratorId: string, dict?: PronunciationDict): DialogueTurn => {
  const display = cleanText(str(t.displayText) ?? str(t.text) ?? "");
  const spoken = str(t.spokenText) !== undefined ? cleanText(str(t.spokenText) as string) : applyPronunciation(display, dict);
  const { text: _legacyText, ...rest } = t;
  return { ...(rest as Partial<DialogueTurn>), speakerId: str(t.speakerId) ?? narratorId, displayText: display, spokenText: spoken };
};

/** Legacy layer `{ type | layer, ...props }` → LayerEnvelope; envelopes get their defaults applied. */
export const normalizeLayer = (raw: unknown, index = 0): NormalizeResult<LayerEnvelope> => {
  if (!isObj(raw)) throw new Error("normalizeLayer: layer must be an object");
  if (typeof raw.kind === "string" && (raw.payload === undefined || isObj(raw.payload))) {
    return { value: LayerEnvelopeSchema.parse({ id: `layer-${index}`, ...raw }), upgraded: false, from: CONTRACT_SCHEMA_VERSION, warnings: [] };
  }
  const kind = str(raw.type) ?? str(raw.layer);
  if (!kind) throw new Error("normalizeLayer: layer needs `kind`, `type` or `layer`");
  const { type: _t, layer: _l, id, extensions, requires, startMs, durationMs, zLayer, plane, parentId, anchorMode, rect, ...payload } = raw;
  const env = { id: str(id) ?? `layer-${index}`, kind, payload, startMs, durationMs, zLayer, plane, parentId, anchorMode, rect, requires, extensions };
  const clean = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined));
  return { value: LayerEnvelopeSchema.parse(clean), upgraded: true, from: LEGACY_SCHEMA_VERSION, warnings: [] };
};

/** One scene → SceneSpec. A single `vo`/`text` becomes exactly one narrator turn with displayText/spokenText. */
export const normalizeScene = (raw: unknown, opts: NormalizeOptions = {}): NormalizeResult<SceneSpec> => {
  const narratorId = opts.narratorId ?? DEFAULT_NARRATOR_ID;
  const warnings: string[] = [];
  if (!isObj(raw)) throw new Error("normalizeScene: scene must be an object");
  const id = str(raw.id);
  if (!id) throw new Error("normalizeScene: scene.id is required");
  const from = str(raw.schemaVersion) ?? LEGACY_SCHEMA_VERSION;

  let turns: DialogueTurn[];
  let upgraded = false;
  if (Array.isArray(raw.turns)) {
    turns = raw.turns.filter(isObj).map((t) => {
      if (!("displayText" in t) || !("spokenText" in t)) upgraded = true;
      return normalizeTurn(t, narratorId, opts.pronunciation);
    });
  } else {
    upgraded = true;
    const text = legacySceneText(raw);
    if (text === undefined) {
      turns = [];
      if (!Array.isArray(raw.layers)) warnings.push(`scene ${id}: không có text/vo/turns → 0 turn`);
    } else {
      const voSpeaker = isObj(raw.vo) ? str(raw.vo.speakerId) : undefined;
      turns = [normalizeTurn({ text, speakerId: voSpeaker }, narratorId, opts.pronunciation)];
    }
  }
  const layers = Array.isArray(raw.layers) ? raw.layers.map((l, i) => normalizeLayer(l, i)) : [];
  if (layers.some((l) => l.upgraded)) upgraded = true;
  const durationMs = num(raw.durationMs) ?? (num(raw.durationSec) !== undefined ? Math.round((num(raw.durationSec) as number) * 1000) : undefined);
  const { text: _x, vo: _v, durationSec: _d, turns: _tu, layers: _la, schemaVersion: _s, ...rest } = raw;
  const scene = SceneSpecSchema.parse({ ...rest, schemaVersion: CONTRACT_SCHEMA_VERSION, id, ...(durationMs ? { durationMs } : {}), turns, layers: layers.map((l) => l.value), ...(extensionsOf(raw) ? { extensions: extensionsOf(raw) } : {}) });
  return { value: scene, upgraded: upgraded || from !== CONTRACT_SCHEMA_VERSION, from, warnings };
};

/** Keys of a legacy vo.json that belong to the voice step, kept verbatim under `legacy`. */
const VO_LEGACY_KEYS = ["engine", "voice", "tempo", "gap_sec", "lead_in_sec", "tail_sec", "seed", "temperature", "top_k", "top_p", "repetition_penalty", "use_ref_codes", "audio_profile", "pause_scale", "ref_audio", "viet_tts_url"] as const;

/** Builds the cast: explicit `cast`, else one narrator from the legacy global voice/engine/tempo. */
const castFrom = (raw: Obj): { cast: CastMember[]; upgraded: boolean } => {
  if (Array.isArray(raw.cast) && raw.cast.length) return { cast: raw.cast.filter(isObj).map((c) => ({ ...(c as CastMember) })), upgraded: false };
  const voice = { provider: str(raw.engine) ?? "default", ...(str(raw.voice) ? { voiceId: str(raw.voice) } : {}), ...(num(raw.tempo) ? { tempo: num(raw.tempo) } : {}) };
  return { cast: [{ id: DEFAULT_NARRATOR_ID, role: "narrator", voice }], upgraded: true };
};

const fillCast = (cast: CastMember[], scenes: readonly SceneSpec[], warnings: string[]) => {
  const known = new Set(cast.map((c) => c.id));
  for (const s of scenes)
    for (const t of s.turns)
      if (!known.has(t.speakerId)) {
        warnings.push(`scene ${s.id}: speaker '${t.speakerId}' chưa có trong cast → thêm placeholder`);
        cast.push({ id: t.speakerId });
        known.add(t.speakerId);
      }
};

/**
 * Episode voice script (legacy `episodes/<ep>/vo.json` or an EpisodeSpec) → EpisodeSpec.
 * Legacy: one global voice/engine/tempo → cast[narrator]; every scene's text → one turn.
 */
export const normalizeEpisodeScript = (raw: unknown, opts: NormalizeOptions = {}): NormalizeResult<EpisodeSpec> => {
  if (!isObj(raw)) throw new Error("normalizeEpisodeScript: input must be an object");
  const warnings: string[] = [];
  const from = str(raw.schemaVersion) ?? LEGACY_SCHEMA_VERSION;
  const ep = str(raw.ep) ?? opts.ep;
  if (!ep) throw new Error("normalizeEpisodeScript: `ep` missing (pass opts.ep)");
  const { cast, upgraded: castUpgraded } = castFrom(raw);
  let upgraded = castUpgraded;
  const narratorId = cast.find((c) => c.role === "narrator")?.id ?? cast[0]?.id ?? DEFAULT_NARRATOR_ID;
  const scenes = (Array.isArray(raw.scenes) ? raw.scenes : []).map((s) => {
    const r = normalizeScene(s, { ...opts, narratorId });
    if (r.upgraded) upgraded = true;
    warnings.push(...r.warnings);
    return r.value;
  });
  fillCast(cast, scenes, warnings);
  const legacy: Obj = {};
  for (const k of VO_LEGACY_KEYS) if (k in raw) legacy[k] = raw[k];
  const value = EpisodeSpecSchema.parse({
    schemaVersion: CONTRACT_SCHEMA_VERSION,
    ep,
    ...(str(raw.title) ? { title: str(raw.title) } : {}),
    cast,
    scenes,
    ...(Array.isArray(raw.assets) ? { assets: raw.assets } : {}),
    ...(Array.isArray(raw.requires) ? { requires: raw.requires } : {}),
    ...(Object.keys(legacy).length ? { legacy } : isObj(raw.legacy) ? { legacy: raw.legacy } : {}),
    ...(extensionsOf(raw) ? { extensions: extensionsOf(raw) } : {}),
  });
  return { value, upgraded: upgraded || from !== CONTRACT_SCHEMA_VERSION, from, warnings };
};

/** Episode manifest: stamps schemaVersion/extensions, keeps every original field. */
export const normalizeEpisodeManifest = (raw: EpisodeManifest): NormalizeResult<EpisodeManifest & { schemaVersion: string; extensions: Extensions }> => {
  const from = raw.schemaVersion ?? LEGACY_SCHEMA_VERSION;
  return { value: { ...raw, schemaVersion: CONTRACT_SCHEMA_VERSION, extensions: { ...(raw.extensions ?? {}) } }, upgraded: from !== CONTRACT_SCHEMA_VERSION, from, warnings: [] };
};

/** Audio cue sheet: accepts the `episode_id` alias some projects use; stamps schemaVersion. */
export const normalizeAudioCueSheet = (raw: unknown): NormalizeResult<AudioCueSheet & { schemaVersion: string }> => {
  if (!isObj(raw)) throw new Error("normalizeAudioCueSheet: input must be an object");
  const warnings: string[] = [];
  const from = str(raw.schemaVersion) ?? LEGACY_SCHEMA_VERSION;
  const episode = str(raw.episode) ?? str(raw.episode_id);
  if (!episode) throw new Error("normalizeAudioCueSheet: `episode` (or `episode_id`) is required");
  if (!str(raw.episode)) warnings.push("episode_id → episode");
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  const value = {
    ...raw,
    schemaVersion: CONTRACT_SCHEMA_VERSION,
    episode,
    title: str(raw.title) ?? episode,
    total_duration_s: (raw.total_duration_s as number | "auto" | undefined) ?? "auto",
    bus2_hero_sfx: arr(raw.bus2_hero_sfx),
    bus3_ui_sfx: arr(raw.bus3_ui_sfx),
    bus4_ambience: arr(raw.bus4_ambience),
    bus5_bgm: arr(raw.bus5_bgm),
  } as unknown as AudioCueSheet & { schemaVersion: string };
  return { value, upgraded: from !== CONTRACT_SCHEMA_VERSION, from, warnings };
};

// --------------------------------------------------------------------------- job migration runner

type Migration = { readonly from: string; readonly to: string; readonly up: (raw: Obj, opts: NormalizeOptions) => Obj };

/**
 * Ordered chain. Each step upgrades exactly one version; migrateJob() runs them in sequence until
 * CONTRACT_SCHEMA_VERSION. Add "1.0 → 1.1" here when a breaking change lands (never edit old steps).
 */
export const JOB_MIGRATIONS: readonly Migration[] = [
  {
    from: LEGACY_SCHEMA_VERSION,
    to: "1.0",
    up: (raw, opts) => {
      const { cast, upgraded: _u } = castFrom(raw);
      const narratorId = cast.find((c) => c.role === "narrator")?.id ?? DEFAULT_NARRATOR_ID;
      const scenes = (Array.isArray(raw.scenes) ? raw.scenes : []).map((s) => normalizeScene(s, { ...opts, narratorId }).value);
      fillCast(cast, scenes, []);
      const theme = typeof raw.theme === "string" ? { ref: raw.theme } : raw.theme;
      const { engine: _e, voice: _v, tempo: _t, ...rest } = raw;
      return { ...rest, schemaVersion: "1.0", theme, cast, scenes };
    },
  },
];

/** Any supported job version → validated RenderJob 1.0 (throws with the zod path on invalid data). */
export const migrateJob = (raw: unknown, opts: NormalizeOptions = {}): NormalizeResult<RenderJob> => {
  if (!isObj(raw)) throw new Error("migrateJob: job must be an object");
  const from = str(raw.schemaVersion) ?? LEGACY_SCHEMA_VERSION;
  let cur: Obj = raw;
  let version = from;
  const applied: string[] = [];
  for (let guard = 0; version !== CONTRACT_SCHEMA_VERSION; guard++) {
    const step = JOB_MIGRATIONS.find((m) => m.from === version);
    if (!step || guard > JOB_MIGRATIONS.length) throw new Error(`migrateJob: không có migration từ schemaVersion "${version}" (hỗ trợ: ${JOB_MIGRATIONS.map((m) => m.from).join(", ")} → ${CONTRACT_SCHEMA_VERSION})`);
    cur = step.up(cur, opts);
    version = step.to;
    applied.push(`${step.from}→${step.to}`);
  }
  const parsed = RenderJobSchema.safeParse(cur);
  if (!parsed.success) {
    throw new Error(`RenderJob không hợp lệ: ${parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ")}`);
  }
  return { value: parsed.data, upgraded: applied.length > 0, from, warnings: applied.map((a) => `migrated ${a}`) };
};

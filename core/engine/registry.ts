import type React from "react";
import type { ZodType } from "zod";
import type { AssetRef, Capability, DialogueTurn, LayerEnvelope, MouthCue, VoiceSpec } from "../contracts/extensions";
import type { RenderJob, ThemeTokensSpec } from "../contracts/render";

/**
 * Plug-in registry. Core defines the slots; packs, providers and the engine host register entries.
 * The universal composition ("studio-render") resolves layer kinds and theme refs here; the legacy
 * per-project compositions do not use it (their behaviour is unchanged).
 * Python mirror: core/contracts/extensions.py (ExtensionRegistry, StageHooks, assert_capabilities).
 */

export type ExtensionKind = "layers" | "themes" | "transitions" | "ttsProviders" | "sfxProviders" | "assetStores" | "stages" | "renderTargets";

export const EXTENSION_KINDS: readonly ExtensionKind[] = ["layers", "themes", "transitions", "ttsProviders", "sfxProviders", "assetStores", "stages", "renderTargets"];

export type ExtensionEntry = {
  readonly id: string;
  readonly version?: string;
  readonly description?: string;
  /** Capabilities this entry provides once registered. */
  readonly capabilities?: readonly Capability[];
  /** Capabilities this entry needs from others (checked by ExtensionRegistry.check()). */
  readonly requires?: readonly Capability[];
};

/** What a layer component receives besides its payload (all sizes in px of the current composition). */
export type LayerRenderContext = {
  readonly theme: ThemeTokensSpec;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly fonts: { readonly display: string; readonly body: string };
  readonly assets: ReadonlyMap<string, AssetRef>;
  readonly resolveAsset: (idOrUri: string) => string;
  readonly seed: string | number;
  /** box of this layer in px (from rect, or the full plane) */
  readonly box: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
};

export type LayerComponentProps<P = Record<string, unknown>> = { readonly payload: P; readonly layer: LayerEnvelope; readonly ctx: LayerRenderContext };

/** Renders LayerEnvelope payloads of one `kind`. payloadSchema validates the opaque payload. */
export type LayerRenderer<P = Record<string, unknown>> = ExtensionEntry & {
  readonly layerKind: string;
  readonly payloadSchema?: ZodType<P>;
  readonly component?: React.ComponentType<LayerComponentProps<P>>;
};

export type ThemeEntry = ExtensionEntry & { readonly tokens: ThemeTokensSpec };

/** Frame-pure transition: progress 0..1 → style. */
export type TransitionEntry = ExtensionEntry & { readonly style?: (progress: number) => Readonly<Record<string, string | number>> };

export type TtsRequest = { readonly turn: DialogueTurn; readonly voice: VoiceSpec; readonly outPath: string };
export type TtsResult = {
  readonly audioPath: string;
  readonly words?: ReadonlyArray<{ readonly w: string; readonly startMs: number; readonly endMs: number }>;
  readonly mouthCues?: readonly MouthCue[];
};
/** Voice synthesis provider (implemented out of process today: core/audio/tts_adapter.py). */
export type TtsProvider = ExtensionEntry & { readonly synthesize?: (req: TtsRequest) => Promise<TtsResult> };

export type SfxProvider = ExtensionEntry & { readonly fetch?: (query: string, outDir: string) => Promise<AssetRef[]> };

/** Resolves AssetRef.uri ("store:<id>/<key>") to a path/URL the renderer can load. Synchronous at render time. */
export type AssetStore = ExtensionEntry & { readonly scheme: string; readonly resolve: (ref: AssetRef) => string };

export type StageEntry = ExtensionEntry & { readonly run?: (ctx: StageContext) => Promise<unknown> | unknown };

/** Where a job renders. local_cpu is implemented by scripts/studio.py render-job; others are stubs. */
export type RenderTargetEntry = ExtensionEntry & {
  readonly status: "implemented" | "stub";
  readonly submit?: (job: RenderJob, opts: { readonly outDir: string }) => Promise<{ readonly outputs: readonly string[] }>;
};

export type ExtensionEntryMap = {
  layers: LayerRenderer;
  themes: ThemeEntry;
  transitions: TransitionEntry;
  ttsProviders: TtsProvider;
  sfxProviders: SfxProvider;
  assetStores: AssetStore;
  stages: StageEntry;
  renderTargets: RenderTargetEntry;
};

// --------------------------------------------------------------------------- capabilities

export class CapabilityError extends Error {
  readonly missing: readonly Capability[];
  constructor(missing: readonly Capability[], context: string) {
    super(`${context}: thiếu capability ${missing.map((m) => `"${m}"`).join(", ")} — đăng ký pack/provider cung cấp chúng trước khi chạy.`);
    this.name = "CapabilityError";
    this.missing = missing;
  }
}

export const missingCapabilities = (required: Iterable<Capability>, available: Iterable<Capability>): Capability[] => {
  const have = new Set(available);
  return [...new Set(required)].filter((c) => !have.has(c)).sort();
};

/** Throws CapabilityError listing every missing capability (no-op when all are available). */
export const assertCapabilities = (required: Iterable<Capability>, available: Iterable<Capability>, context = "assertCapabilities"): void => {
  const missing = missingCapabilities(required, available);
  if (missing.length) throw new CapabilityError(missing, context);
};

// --------------------------------------------------------------------------- stage hooks / runner

export type StageContext = {
  readonly stage: string; // "vo", "mix", "render", "qa-video", …
  readonly project?: string;
  readonly ep?: string;
  /** Hash of the stage inputs; reserved for a future skip-if-unchanged cache (not implemented). */
  readonly inputHash?: string;
  /** Same key ⇒ same side effect (paid API call, upload). A runner may skip a repeat with the same key. */
  readonly idempotencyKey?: string;
  readonly meta?: Readonly<Record<string, unknown>>;
};

export type StageOutcome = { readonly ok: boolean; readonly result?: unknown; readonly error?: unknown; readonly durationMs: number; readonly skipped?: boolean };

export type StageHooks = {
  readonly id: string;
  readonly beforeStage?: (ctx: StageContext) => void | Promise<void>;
  readonly afterStage?: (ctx: StageContext, outcome: StageOutcome) => void | Promise<void>;
};

/** Reserved interface: computes StageContext.inputHash. No default implementation (no cache engine yet). */
export type InputHasher = (stage: string, inputs: Readonly<Record<string, unknown>>) => string | Promise<string>;

/** Default hook: logs stage start/end through the given sink; does nothing else. */
export const loggingStageHooks = (log: (line: string) => void): StageHooks => ({
  id: "core.log",
  beforeStage: (ctx) => log(`[stage] ▶ ${ctx.stage}${ctx.project ? ` ${ctx.project}` : ""}${ctx.ep ? `/${ctx.ep}` : ""}${ctx.inputHash ? ` #${ctx.inputHash.slice(0, 8)}` : ""}`),
  afterStage: (ctx, o) => log(`[stage] ${o.skipped ? "↷" : o.ok ? "✔" : "✖"} ${ctx.stage} (${o.durationMs} ms)`),
});

/**
 * Runs stages between hooks. With idempotencyKey, a key that already SUCCEEDED in this runner is not run
 * again (its first result is returned and outcome.skipped=true). In-memory only; a persistent ledger is
 * core/audio/budget_ledger.py.
 */
export class StageRunner {
  private readonly hooks: StageHooks[] = [];
  private readonly done = new Map<string, unknown>();

  addHooks(hooks: StageHooks): this {
    if (this.hooks.some((h) => h.id === hooks.id)) throw new Error(`StageRunner: duplicate hooks "${hooks.id}"`);
    this.hooks.push(hooks);
    return this;
  }

  async run<T>(ctx: StageContext, fn: () => T | Promise<T>): Promise<T> {
    for (const h of this.hooks) await h.beforeStage?.(ctx);
    const t0 = performance.now();
    const elapsed = () => Math.round(performance.now() - t0);
    if (ctx.idempotencyKey && this.done.has(ctx.idempotencyKey)) {
      const result = this.done.get(ctx.idempotencyKey) as T;
      for (const h of this.hooks) await h.afterStage?.(ctx, { ok: true, result, durationMs: 0, skipped: true });
      return result;
    }
    try {
      const result = await fn();
      if (ctx.idempotencyKey) this.done.set(ctx.idempotencyKey, result);
      for (const h of this.hooks) await h.afterStage?.(ctx, { ok: true, result, durationMs: elapsed() });
      return result;
    } catch (error) {
      for (const h of this.hooks) await h.afterStage?.(ctx, { ok: false, error, durationMs: elapsed() });
      throw error;
    }
  }
}

// --------------------------------------------------------------------------- registry

export type LayerValidation = { readonly ok: true } | { readonly ok: false; readonly error: string };

export class ExtensionRegistry {
  private readonly entries: { [K in ExtensionKind]: Map<string, ExtensionEntryMap[K]> } = {
    layers: new Map(),
    themes: new Map(),
    transitions: new Map(),
    ttsProviders: new Map(),
    sfxProviders: new Map(),
    assetStores: new Map(),
    stages: new Map(),
    renderTargets: new Map(),
  };
  private readonly baseCapabilities = new Set<Capability>();
  readonly stages = new StageRunner();

  /** Capabilities provided outside the registry (e.g. PackRegistry.capabilities(), the built-in VO step). */
  provide(...caps: Capability[]): this {
    for (const c of caps) this.baseCapabilities.add(c);
    return this;
  }

  register<K extends ExtensionKind>(kind: K, entry: ExtensionEntryMap[K]): this {
    const map = this.entries[kind] as Map<string, ExtensionEntryMap[K]>;
    const key = kind === "layers" ? (entry as LayerRenderer).layerKind : entry.id;
    if (!key) throw new Error(`ExtensionRegistry: ${kind} entry needs an id${kind === "layers" ? " and layerKind" : ""}`);
    if (map.has(key)) throw new Error(`ExtensionRegistry: duplicate ${kind} "${key}"`);
    map.set(key, entry);
    return this;
  }

  unregister(kind: ExtensionKind, key: string): boolean {
    return this.entries[kind].delete(key);
  }

  has(kind: ExtensionKind, key: string): boolean {
    return this.entries[kind].has(key);
  }

  find<K extends ExtensionKind>(kind: K, key: string): ExtensionEntryMap[K] | undefined {
    return (this.entries[kind] as Map<string, ExtensionEntryMap[K]>).get(key);
  }

  get<K extends ExtensionKind>(kind: K, key: string): ExtensionEntryMap[K] {
    const e = this.find(kind, key);
    if (!e) throw new Error(`ExtensionRegistry: unknown ${kind} "${key}" (registered: ${[...this.entries[kind].keys()].join(", ") || "none"})`);
    return e;
  }

  list<K extends ExtensionKind>(kind: K): ExtensionEntryMap[K][] {
    return [...(this.entries[kind] as Map<string, ExtensionEntryMap[K]>).values()];
  }

  /** Every capability available: provided + declared by registered entries + "layer:<kind>". */
  capabilities(): Capability[] {
    const caps = new Set(this.baseCapabilities);
    for (const kind of EXTENSION_KINDS) for (const e of this.entries[kind].values()) for (const c of e.capabilities ?? []) caps.add(c);
    for (const kind of this.entries.layers.keys()) caps.add(`layer:${kind}`);
    return [...caps].sort();
  }

  assert(required: Iterable<Capability>, context?: string): void {
    assertCapabilities(required, this.capabilities(), context);
  }

  /** Every registered entry's `requires` must be satisfied by the registry as a whole. */
  check(): void {
    const have = this.capabilities();
    for (const kind of EXTENSION_KINDS) for (const e of this.entries[kind].values()) assertCapabilities(e.requires ?? [], have, `${kind} "${e.id}"`);
  }

  /** Renderer registered for the kind, required capabilities present, payload valid against the pack schema. */
  validateLayer(layer: Pick<LayerEnvelope, "kind" | "payload" | "requires">): LayerValidation {
    const r = this.entries.layers.get(layer.kind);
    if (!r) return { ok: false, error: `layer kind "${layer.kind}" chưa đăng ký (có: ${[...this.entries.layers.keys()].join(", ") || "none"})` };
    const missing = missingCapabilities(layer.requires ?? [], this.capabilities());
    if (missing.length) return { ok: false, error: `layer "${layer.kind}" thiếu capability: ${missing.join(", ")}` };
    if (r.payloadSchema) {
      const res = r.payloadSchema.safeParse(layer.payload);
      if (!res.success) return { ok: false, error: `payload "${layer.kind}" sai: ${res.error.issues.map((i) => `${i.path.join(".") || "(root)"} ${i.message}`).join("; ")}` };
    }
    return { ok: true };
  }
}
